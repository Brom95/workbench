// The test of run_measure for row 2.2 of the-rules-and-tools-are-measured-then-cut.
//
// The measures of this repository are scripts a run has to reach through the shell today. The tool hands them as
// tools: the reading arrives as text the run can read, an unknown measure is refused with the list of what exists,
// and a measure that failed is answered as a failure with the code it exited with.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMeasureTools } from "./measure-tools.js";

// deps.runCli is the OpenSpec command's own runner - it puts the openspec binary in front of
// what it is given, which is how the first live run of this tool answered "unknown command
// 'bun'". A measure is a script, so it has to go through deps.runProgram, the same runner the
// python tool uses.
function fakeRunner() {
  const calls = [];
  const deps = {
    measureDir: "<workspace>/pibot_project/pi-workbench/measure",
    runProgram: async (argv) => {
      calls.push(argv);
      if (String(argv[1] || "").includes("tool-wall-time")) return { code: 1, stdout: "", stderr: "the measure crashed" };
      return { code: 0, stdout: "2026-11: 74 sessions, 30864 tool answers", stderr: "" };
    },
  };
  return { deps: deps, calls: calls };
}

function said(answer) { return (answer.content || []).map((part) => part.text || "").join(""); }

test("TestRunMeasureHandsTheReadingTheMeasurePrinted", async () => {
  const { deps, calls } = fakeRunner();
  const tools = buildMeasureTools(deps);
  const answer = await tools.run.execute("t1", { measure: "session-scan", flags: ["--behaviour"] });
  assert.match(said(answer), /74 sessions/, "the reading the measure printed arrives as the answer: " + said(answer));
  assert(calls.length === 1 && String(calls[0][1]).endsWith("measure/session-scan.mjs"), `the in-tree script is what ran: ${JSON.stringify(calls[0])}`);
  assert(calls[0].includes("--behaviour"), `the flags reach the measure: ${JSON.stringify(calls[0])}`);
});

test("TestRunMeasureRefusesAMeasureTheRepositoryDoesNotHold", async () => {
  const { deps } = fakeRunner();
  deps.availableMeasures = ["session-scan", "tool-wall-time"];
  const tools = buildMeasureTools(deps);
  const answer = await tools.run.execute("t1", { measure: "cost-of-everything" });
  assert.match(said(answer), /no measure/, said(answer));
  assert.match(said(answer), /session-scan/, "the refusal names the measures that do stand: " + said(answer));
  assert.ok(answer.details && answer.details.refused, "it arrives as a refusal");
});

test("TestAMeasureThatCrashedIsAnsweredAsACrash", async () => {
  const { deps } = fakeRunner();
  const tools = buildMeasureTools(deps);
  const answer = await tools.run.execute("t1", { measure: "tool-wall-time" });
  assert.match(said(answer), /exited 1/, said(answer));
  assert.match(said(answer), /the measure crashed/, "what the measure wrote to stderr is carried: " + said(answer));
});
