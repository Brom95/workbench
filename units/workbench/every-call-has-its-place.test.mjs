// units/workbench/every-call-has-its-place.test.mjs - row 4.3 of
// the-base-tools-are-named-and-the-finding-tool-searches-skills: every call a script of this machine may write is
// named somewhere a run reaches for that work, and the reading fails on the call no place carries. Red first is
// the import: index.ts answers no callCoverageReadingOf.
//   bun test --timeout 30000 units/workbench/every-call-has-its-place.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTools, makeDeps, makeWorkState, callCoverageReadingOf } from "./index.ts";
import { buildBackgroundTools } from "./background-work.js";
import { BASE_CALL_NAMES } from "./kernel.js";
import { callShapePartOf } from "./standing-prompt.js";
import { skillCallTableOf } from "./skill-call-pairs.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const SKILLS_DIR = join(ROOT, "skills");

// The calls a script of this machine may write: every tool this repository registers, and every base call the
// standing text names. The registered names come off the declarations the unit hands the session.
function machineCalls() {
	const names = new Set(BASE_CALL_NAMES);
	for (const tool of buildTools(makeDeps({ log: () => {}, sourceRoot: () => HERE }), makeWorkState())) names.add(String(tool.name));
	for (const tool of buildBackgroundTools({ start: () => ({}), status: () => ({}), take: () => ({}), stop: () => ({}), list: () => [], deliverFinished: () => [], end: () => ({}) }).all) names.add(String(tool.name));
	return [...names].sort();
}

const bodyOf = (skill) => {
	const path = join(SKILLS_DIR, skill, "SKILL.md");
	return existsSync(path) ? readFileSync(path, "utf8") : "";
};

const calls = machineCalls();
const reading = callCoverageReadingOf(calls, { shapeText: callShapePartOf(), pairs: skillCallTableOf(), bodyOf });

test("the reading answers a place for every call a session of this machine can write (4.3)", () => {
	assert(calls.length >= 20, "the reading weighed only " + calls.length + " calls: " + calls.join(", "));
	assert(reading.readings.length === calls.length, "the reading answered " + reading.readings.length + " of the " + calls.length + " calls it was given");
	console.log(reading.readings.map((one) => one.call + " -> " + one.places.map((place) => place.kind + ": " + place.detail).join(" | ")).join("\n"));
	assert.deepEqual(reading.uncovered, [], "no place of this machine names the call: " + reading.uncovered.join(", "));
});

test("a call no place carries is named by the reading (4.3)", () => {
	const invented = callCoverageReadingOf(calls.concat(["tool_that_nothing_names"]), { shapeText: callShapePartOf(), pairs: skillCallTableOf(), bodyOf });
	assert(invented.uncovered.indexOf("tool_that_nothing_names") !== -1, "the reading passed over a call no place names: " + JSON.stringify(invented.uncovered));
	const placeless = invented.readings.find((one) => one.call === "tool_that_nothing_names");
	assert(placeless === undefined || placeless.places.length === 0, "the reading invented a place for a call nothing names: " + JSON.stringify(placeless));
});
