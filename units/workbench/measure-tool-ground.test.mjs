// Rows 2.1 and 2.2 of the-installed-copy-carries-the-measures-its-own-tool-runs: the measure tool answers its own
// refusal naming the directory it looked in, and every answer names that directory. The fixture for the first case is
// the refusal this machine printed at 2026-11-30T07:34Z for an installed copy that held no measure directory:
//   run_measure: reminder-before-after exited 1. error: Module not found
//     "~/.pi/agent/packages/pi-workbench/measure/reminder-before-after.mjs"
//   bun test units/workbench/measure-tool-ground.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { buildMeasureTools } from "./measure-tools.js";

function scratch() {
	const dir = mkdtempSync(join(tmpdir(), "workbench-measure-"));
	return { dir: dir, measure: join(dir, "measure"), started: [] };
}

// The runner the tool is built with is recorded here: a command this test sees the tool start is the failure the row
// names, because the tool is to answer the missing measure by its own hand.
function deps(s, fake) {
	return {
		measureDir: s.measure,
		runProgram: async (argv) => {
			s.started.push(argv.join(" "));
			return fake ? fake(argv) : { code: 0, stdout: "", stderr: "" };
		},
	};
}

const MACHINE_FAILURE = 'Module not found "~/.pi/agent/packages/pi-workbench/measure/reminder-before-after.mjs"';

test("a measure the tool's own directory does not hold is refused by the tool, naming that directory (2.1)", async () => {
	const s = scratch();
	const tool = buildMeasureTools(deps(s, () => ({ code: 1, stdout: "", stderr: "error: " + MACHINE_FAILURE }))).run;
	const answer = await tool.execute("call-1", { measure: "reminder-before-after", flags: ["--since", "2026-11-30"] });
	const text = JSON.stringify(answer);
	assert.equal(s.started.length, 0, "the tool handed a measure it does not hold to a program instead of refusing it: " + s.started.join(" | "));
	assert(text.includes(s.measure), "the refusal names no measure directory it looked in: " + text);
	assert(!text.includes(MACHINE_FAILURE), "a program's failure stands in place of the tool's own answer: " + text);
	rmSync(s.dir, { recursive: true, force: true });
});

test("a measure that answers names the directory its script ran from (2.2)", async () => {
	const s = scratch();
	mkdirSync(s.measure, { recursive: true });
	writeFileSync(join(s.measure, "print-measure.mjs"), "console.log('PLANTED READING 42');\n");
	const tool = buildMeasureTools(deps(s, () => ({ code: 0, stdout: "PLANTED READING 42", stderr: "" }))).run;
	const answer = await tool.execute("call-2", { measure: "print-measure" });
	const text = String(answer.content[0].text);
	assert(text.includes("PLANTED READING 42"), "the reading the measure printed did not reach the answer: " + text);
	assert(text.includes(s.measure), "the answer names no directory the measure ran from: " + text);
	rmSync(s.dir, { recursive: true, force: true });
});
