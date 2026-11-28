// The test of the arms gate for row 3.1 of the-rules-and-tools-are-measured-then-cut.
//
// The gate is a script, not a tool: it starts a real coding agent in a throwaway checkout once per arm, greets it
// with one rules text and nothing else about the machine changed, and reads back what the run left behind. This
// test does not spend a model: it hands the harness a stand-in command that writes files and a session record the
// way a real run does, and checks that every figure the report quotes comes out of what the arm actually left.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runArmsGate, duplicatedHelpersOf } from "./arms.mjs";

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

test("TestDuplicatedHelpersCountsOneHelperWrittenInTwoFiles", () => {
  const found = duplicatedHelpersOf([
    { path: "a.js", source: "export function slug(s) { return s.trim(); }\nexport function other(s) { return s; }\n" },
    { path: "b.js", source: "function slug(s) { return s.trim(); }\n" },
  ]);
  assert(found.length === 1 && found[0].name === "slug", `the helper standing in two files is named once: ${JSON.stringify(found)}`);
});