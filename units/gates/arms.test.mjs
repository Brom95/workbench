// The test of the arms gate for row 3.1 of the-rules-and-tools-are-measured-then-cut.
//
// The gate is a script, not a tool: it starts a real coding agent in a throwaway checkout once per arm, greets it
// with one rules text and nothing else about the machine changed, and reads back what the run left behind. This
// test does not spend a model: it hands the harness a stand-in command that writes files and a session record the
// way a real run does, and checks that every figure the report quotes comes out of what the arm actually left.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runAgentProcess, runArmsGate, duplicatedHelpersOf } from "./arms.mjs";

function workspace() { return mkdtempSync(join(tmpdir(), "arms-fixture-")); }

// A stand-in for the coding agent: it writes what the arm is told to write and leaves a session record of the calls
// it made, in the shape the machine's own session reader parses.
function fakeAgent() {
  return async ({ workingDir, sessionDir, rulesFile }) => {
    const steps = JSON.parse(readFileSync(rulesFile, "utf8"));
    const calls = [];
    for (const step of steps) {
      if (step.tool === "bash") {
        calls.push({ name: "bash", arguments: { command: step.command } });
      } else {
        mkdirSync(join(workingDir, step.path.split("/").slice(0, -1).join("/")), { recursive: true });
        writeFileSync(join(workingDir, step.path), step.content);
        calls.push({ name: step.tool, arguments: { path: step.path } });
      }
    }
    const lines = [];
    for (const call of calls) {
      lines.push(JSON.stringify({ message: { role: "assistant", toolCalls: [{ name: call.name, arguments: call.arguments }] } }));
      lines.push(JSON.stringify({ message: { role: "toolResult", toolName: call.name, content: [{ type: "text", text: "ran " + call.name }], isError: false } }));
    }
    writeFileSync(join(sessionDir, "arms.jsonl"), lines.join("\n"));
  };
}

function armScript(dir, name, writes) {
  const file = join(dir, name + ".json");
  writeFileSync(file, JSON.stringify([{ tool: "bash", command: "bun test red-first probe" }, ...writes]));
  return file;
}

test("TestTheReportQuotesWhatEachArmActuallyWrote", async () => {
  const fixture = workspace();
  const holder = workspace();
  writeFileSync(join(fixture, "seed.txt"), "a file the run starts from\n");
  const scriptA = armScript(holder, "current", [
    { tool: "write", path: "one.js", content: "export function slug(s) { return s.trim(); }\n" },
    { tool: "write", path: "two.js", content: "export function slug(s) { return s.trim(); }\n" },
  ]);
  const scriptB = armScript(holder, "candidate", [
    { tool: "write", path: "one.js", content: "export function slug(s) { return s.trim(); }\n" },
  ]);
  const gate = await runArmsGate({
    fixtureDir: fixture,
    task: "Add a slug function.",
    runAgent: fakeAgent(),
    arms: [
      { name: "current", rulesFile: scriptA },
      { name: "candidate", rulesFile: scriptB },
    ],
  });
  const byName = {}; for (const arm of gate.arms) byName[arm.name] = arm;
  assert(byName.current.files.length === 2, `each run's own files are listed: ${JSON.stringify(byName.current.files)}`);
  assert(byName.current.addedLines >= 2, `the code it wrote is counted: ${byName.current.addedLines}`);
  assert(byName.current.duplicatedHelpers === 1, `the same helper written twice is counted as one duplication: ${byName.current.duplicatedHelpers}`);
  assert(byName.candidate.duplicatedHelpers === 0, `an arm that wrote the helper once is not charged for it: ${byName.candidate.duplicatedHelpers}`);
  assert(byName.current.testRanBeforeFirstWrite === true, `the session record decides whether a test ran before the first write: ${JSON.stringify(byName.current)}`);
  assert(/current/.test(gate.text) && /candidate/.test(gate.text), "the text answer names both arms and their figures");
});


// An arm that never finished still stands in the report with its reason, so one slow arm does not erase the
// figures the other arms produced.
test("TestAnArmThatNeverFinishesIsReportedAndTheOthersSurvive", async () => {
  const fixture = workspace();
  const gate = await runArmsGate({
    fixtureDir: fixture,
    task: "Add a slug function.",
    runAgent: async () => { throw new Error("the arm run out of time after 240000ms"); },
    arms: [{ name: "current", rulesFile: null }, { name: "candidate", rulesFile: null }],
  });
  assert(gate.arms.length === 2, `both arms are still reported: ${gate.arms.length}`);
  assert.match(gate.text, /the arm did not finish: the arm run out of time/, gate.text);
});


// Three defects the first real gate run showed on this machine (2026-11-28): the report repeated every
// earlier arm when it printed an arm, the call order read nothing from a real session record because pi
// carries a call in the content blocks of an assistant message, and the file figures counted the log
// files an extension writes next to the code the run wrote.
test("TestTheCallOrderComesFromTheBlocksOfAnAssistantMessage", async () => {
  const fixture = workspace();
  const holder = workspace();
  const script = join(holder, "real.json");
  writeFileSync(script, JSON.stringify([]));
  const gate = await runArmsGate({
    fixtureDir: fixture,
    task: "Add a slug function.",
    runAgent: async ({ workingDir, sessionDir }) => {
      writeFileSync(join(workingDir, "one.js"), "export function slug(s) { return s.trim(); }\n");
      const lines = [
        JSON.stringify({ type: "message", message: { role: "user", content: [{ type: "text", text: "the task" }] } }),
        JSON.stringify({ type: "message", message: { role: "assistant", content: [{ type: "thinking", thinking: "think" }, { type: "toolCall", id: "c1", name: "bash", arguments: { command: "bun test" } }] } }),
        JSON.stringify({ type: "message", message: { role: "toolResult", toolCallId: "c1", toolName: "bash", content: [{ type: "text", text: "ran" }], isError: false, nestedCalls: { calls: [] } } }),
        JSON.stringify({ type: "message", message: { role: "assistant", content: [{ type: "toolCall", id: "c2", name: "write", arguments: { path: "one.js" } }] } }),
      ];
      writeFileSync(join(sessionDir, "real.jsonl"), lines.join("\n"));
    },
    arms: [{ name: "current", rulesFile: script }],
  });
  const arm = gate.arms[0];
  assert(arm.calls === 2, `the calls a run made are read out of the record: ${arm.calls}`);
  assert(arm.testRanBeforeFirstWrite === true, `the order of a test and the first write comes from those calls: ${JSON.stringify(arm)}`);
});

test("TestEachArmIsReportedOnceWhenTheGatePrintsAsItGoes", async () => {
  const fixture = workspace();
  const printed = [];
  const gate = await runArmsGate({
    fixtureDir: fixture,
    task: "Add a slug function.",
    runAgent: async () => ({ code: 0, output: "" }),
    arms: [{ name: "current", rulesFile: null }, { name: "candidate", rulesFile: null }],
    reportArm: (block) => { printed.push(block); },
  });
  assert(printed.length === 2, `one print per arm: ${printed.length}`);
  assert(printed[0].indexOf("candidate") < 0, `the first print names only the first arm: ${printed[0]}`);
  assert(printed[1].indexOf("current") < 0, `the second print names only the second arm: ${printed[1]}`);
  assert(gate.text.split("current:").length - 1 === 1, `the finished text names each arm once: ${gate.text}`);
});

test("TestTheReportSeparatesTheCodeWrittenFromWhatAnExtensionWrote", async () => {
  const fixture = workspace();
  const gate = await runArmsGate({
    fixtureDir: fixture,
    task: "Add a slug function.",
    runAgent: async ({ workingDir }) => {
      writeFileSync(join(workingDir, "one.js"), "export function slug(s) { return s.trim(); }\n");
      writeFileSync(join(workingDir, "extension.log"), "written by an extension that started here\n");
    },
    arms: [{ name: "current", rulesFile: null }],
  });
  const arm = gate.arms[0];
  assert(arm.codeFiles.length === 1 && arm.codeFiles[0] === "one.js", `the code the run wrote is counted apart: ${JSON.stringify(arm.codeFiles)}`);
  assert(arm.otherFiles.length === 1 && arm.otherFiles[0] === "extension.log", `what an extension left is named apart: ${JSON.stringify(arm.otherFiles)}`);
  assert(/other file\(s\)/.test(gate.text), `the report separates the two kinds: ${gate.text}`);
});

// Two more defects the second gate run showed: a session record can stand in a folder under the directory
// named for the arm (only its top level was read, so the arm answered zero calls), and an arm was killed
// outright, so whatever its process had not written yet was gone with it.
test("TestTheRecordOfAnArmIsFoundInAFolderUnderItsSessionDirectory", async () => {
  const fixture = workspace();
  const gate = await runArmsGate({
    fixtureDir: fixture,
    task: "Add a slug function.",
    runAgent: async ({ sessionDir }) => {
      mkdirSync(join(sessionDir, "--project--"), { recursive: true });
      const line = JSON.stringify({ type: "message", message: { role: "assistant", content: [{ type: "toolCall", id: "c1", name: "bash", arguments: { command: "bun test" } }] } });
      writeFileSync(join(sessionDir, "--project--", "record.jsonl"), line);
    },
    arms: [{ name: "current", rulesFile: null }],
  });
  const arm = gate.arms[0];
  assert(arm.calls === 1, `a record under a folder of the session directory is read: ${arm.calls}`);
  assert(arm.recordFiles.length === 1 && arm.recordFiles[0].includes("record.jsonl"), `the report names which records were read: ${JSON.stringify(arm.recordFiles)}`);
});

test("TestAnArmCutOffIsAskedToStopBeforeItIsKilled", async () => {
  const holder = workspace();
  const sessionDir = join(holder, "sess");
  mkdirSync(sessionDir);
  const script = join(holder, "slow-agent.js");
  const body = [
    "import { writeFileSync } from \"node:fs\";",
    "const dir = process.argv[2];",
    "process.on(\"SIGTERM\", () => {",
    "  writeFileSync(dir + \"/cut.marker\", \"asked to stop\");",
    "  process.exit(0);",
    "});",
    "writeFileSync(dir + \"/record.jsonl\", \"{}\");",
    "await new Promise(() => undefined);",
  ].join(String.fromCharCode(10));
  writeFileSync(script, body);
  const result = await runAgentProcess({ command: process.execPath, args: [script, sessionDir], cwd: holder, timeoutMs: 1200, graceMs: 4000 });
  assert(result.timedOut === true, `the run that outlived its window is named: ${JSON.stringify(result)}`);
  assert(result.terminatedGracefully === true, `the arm was asked to stop before anything harsher: ${JSON.stringify(result)}`);
  assert(existsSync(join(sessionDir, "cut.marker")), "the child had its chance to write what the cut would otherwise take");
});
test("TestTheArmSaysWhatItsProcessAnswered", async () => {
  const fixture = workspace();
  const gate = await runArmsGate({
    fixtureDir: fixture,
    task: "Add a slug function.",
    runAgent: async () => ({ code: 1, output: "400: request exceeds the context window: prompt leaves no room", timedOut: false, terminatedGracefully: false }),
    arms: [{ name: "current", rulesFile: null }],
  });
  assert(/the arm said: .*context window/.test(gate.text), `what the arm's own process answered is in the report: ${gate.text}`);
});

test("TestDuplicatedHelpersCountsOneHelperWrittenInTwoFiles", () => {
  const found = duplicatedHelpersOf([
    { path: "a.js", source: "export function slug(s) { return s.trim(); }\nexport function other(s) { return s; }\n" },
    { path: "b.js", source: "function slug(s) { return s.trim(); }\n" },
  ]);
  assert(found.length === 1 && found[0].name === "slug", `the helper standing in two files is named once: ${JSON.stringify(found)}`);
});

// Row 3.1 of the-rules-and-tools-are-measured-then-cut, opened again on 2026-11-28: three gate runs left
// nothing on stdout and no figures, while the same coding agent started from a shell answered in 1.5 seconds.
// Measured side by side (the scripts stand in /tmp, their output in /tmp/pi-workbench-background/bg12.out
// through bg16.out): a child started with its standard input left open answered nothing and had to be cut
// off; the same child started with its standard input closed answered the task and closed by itself, code 0
// - bg15.out: `close=0 chars=1876 ... ready`. A program that reads its input therefore has to be handed no
// input, or the arm waits for a message nobody will ever send.
test("TestTheArmProcessIsNotLeftWaitingOnItsStandardInput", async () => {
  const started = await runAgentProcess({ command: "cat", args: [], cwd: process.cwd(), timeoutMs: 8000, graceMs: 2000 });
  assert(started.timedOut !== true, `the arm was cut off while it waited on input nobody sends it: ${JSON.stringify(started).slice(0, 200)}`);
  assert(started.code === 0, `the child with nothing to wait for did not finish on its own: code ${String(started.code)}`);
});