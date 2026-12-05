// Row 2.2 of the-standing-prompt-carries-the-call-shape-when-codemode-stands: the shape of a call written from a
// script is stated once in the text a run is greeted with. The reading takes the composed standing text, splits it
// into the marked rules blocks and what stands beside them, and names every call shape that stands in both - which
// is what a machine rules text an installer left behind, still carrying the line this checkout retired, is caught by.
//
// Red first: units/workbench/kernel.js holds no such reading yet, so the import answers nothing to call.
//   bun test --timeout 30000 units/workbench/call-shape-stands-once.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps } from "./index.ts";
import { markedMachineRulesBlock, rulesReadingsOf, standingShapeDuplicationOf, CALL_SHAPE_MARKS } from "./kernel.js";
import { callShapePartOf, standingPromptReplacement } from "./standing-prompt.js";

const HERE = new URL(".", import.meta.url).pathname;
const RETIRED = join(HERE, "..", "..", "rules", "retired-rule-lines.md");
const LIST = join(HERE, "..", "..", "rules", "skill-and-tool-rules.md");
const READER_RULES = "- **A rule of the reader.** The reader's own rule, as it stands in his text.\n";

// The standing text a run of the fixture is greeted with: the mode the host reports is the script call, and the
// machine rules text is handed in - the retired line, or the list this checkout ships.
async function greetedWith(machineRulesText, tag) {
	const home = join(tmpdir(), "call-shape-once-" + tag);
	mkdirSync(home, { recursive: true });
	writeFileSync(join(home, "RULES.md"), READER_RULES);
	writeFileSync(join(home, "MACHINE_RULES.md"), machineRulesText);
	const logs = [];
	const deps = makeDeps({ cwd: () => home, dataHome: () => home, agentHome: () => home, log: (line) => { logs.push(String(line)); }, sessionMode: () => "only" });
	const event = { systemPromptOptions: { skills: [], contextFiles: [], cwd: home } };
	const outcome = await standingPromptReplacement(deps)(event);
	return { text: String(event.systemPromptOptions.forceSystemPrompt || ""), logs, outcome };
}

const retiredLines = readFileSync(RETIRED, "utf8").split("\n").filter((entry) => /^> /.test(entry)).map((entry) => entry.slice(2));
const retiredCallingLine = String(retiredLines.find((entry) => /await tools\.<name>/.test(entry)));
const listLines = readFileSync(LIST, "utf8").split("\n").filter((line) => /^- /.test(line));

test("a machine rules text still carrying the retired calling line is caught, and the reading names both places", async () => {
	const { text, outcome } = await greetedWith(retiredCallingLine + "\n", "retired");
	assert.equal(outcome, "forced", "no standing text was composed for this fixture");
	const duplicates = standingShapeDuplicationOf(text);
	assert(duplicates.length >= 1, "a rules text carrying the retired calling line composed no duplicated call shape: " + text.slice(0, 300));
	const shapes = duplicates.map((one) => one.shape);
	for (const shape of ["await tools.<name>({ ...args })", "await tools.read(", "await tools.find_tool(", "// @options:"]) {
		assert(shapes.indexOf(shape) !== -1, "the reading left out a shape standing in both places: " + shape + " -> " + shapes.join(" | "));
	}
	for (const one of duplicates) {
		assert(one.inside >= 1 && one.outside >= 1, "the reading names a shape without naming both places it stands in: " + JSON.stringify(one));
	}
});

// Row 1.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the base calls the composed part names
// are marks too, so a rules text that repeats one of them beside the part is caught as the generic shape is.
const BASE_SHAPE_MARKS = ["await tools.bash(", "await tools.write(", "await tools.edit(", "await tools.python(", "await tools.grep(", "await tools.find(", "await tools.ls("];

test("the standing text composed from this checkout's list states each call shape once", async () => {
	const { text, outcome } = await greetedWith(listLines.join("\n") + "\n", "checkout");
	assert.equal(outcome, "forced", "no standing text was composed for this fixture");
	const duplicates = standingShapeDuplicationOf(text);
	assert.deepEqual(duplicates, [], "the composed text states a call shape in the rules blocks and beside them: " + JSON.stringify(duplicates));
	for (const shape of BASE_SHAPE_MARKS) assert(CALL_SHAPE_MARKS.indexOf(shape) !== -1, "CALL_SHAPE_MARKS holds no mark for the base call shape " + shape);
	for (const shape of CALL_SHAPE_MARKS) {
		assert.equal(text.split(shape).length - 1, 1, "the composed text states " + JSON.stringify(shape) + " " + (text.split(shape).length - 1) + " times");
	}
});

test("the installed machine rules text the machine reads carries no call shape beside the composed part", () => {
	// The machine's own reading of the installed text - the file the installer wrote row 2.1's retirement into - met
	// with the part the standing prompt composes beside it, in the shape the greeting carries them.
	const deps = makeDeps({ log: () => {} });
	const readings = rulesReadingsOf(deps);
	assert(readings.machine.text.length > 0, "the machine has no installed machine rules text to read: " + readings.machine.problem);
	const composed = markedMachineRulesBlock(deps) + "\n\n" + callShapePartOf();
	assert.deepEqual(standingShapeDuplicationOf(composed), [], "the installed machine rules text carries a call shape the standing prompt composes beside it");
	const carried = CALL_SHAPE_MARKS.filter((shape) => readings.machine.text.indexOf(shape) !== -1);
	assert.deepEqual(carried, [], "the installed machine rules text still carries a call shape: " + carried.join(" | "));
});
