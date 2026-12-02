// Rows 2.1-2.2 of self-analysis-starts-at-a-boundary-and-ends-in-a-named-outcome. The reader's word of
// 2026-11-29: the skill says which self-analysis instruments exist, what to look for in them, and what the
// outcome has to be; self-analysis starts at the call of the skill. These cases hold the text to that: a list of
// instruments that are actually in the store, each with what it answers, no path only this machine has, and an
// answer for every standing rule.
//
//   bun test units/workbench/analysis-skill.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");
// Row 2.10 of the-machine-rules-stand-as-a-catalogue: the split moved the instrument list into
// skills/session-harness-reading/SKILL.md and the outcome ladder into skills/session-harness-outcomes/SKILL.md,
// so each case reads the file that carries the text it guards.
const READING_FILE = join(SOURCE_ROOT, "skills", "session-harness-reading", "SKILL.md");
const OUTCOMES_FILE = join(SOURCE_ROOT, "skills", "session-harness-outcomes", "SKILL.md");

function sectionOf(file, name) {
	const SKILL_TEXT = readFileSync(file, "utf8");
	const headings = SKILL_TEXT.split("\n").filter((line) => line.startsWith("## ")).map((line) => line.slice(3));
	const at = SKILL_TEXT.indexOf("\n## " + name + "\n");
	assert(at !== -1, "the analysis skill carries no section named \"" + name + "\". It carries: " + headings.join(", "));
	const rest = SKILL_TEXT.slice(at + 4 + name.length);
	const end = rest.search(/\n## /);
	return (end === -1 ? rest : rest.slice(0, end)).trim();
}



test("the skill states what a finding may and may not buy (2.2)", () => {
	const body = sectionOf(OUTCOMES_FILE, "What an outcome is");
	assert(/measuring script|measuring reading/.test(body), "the outcome section places no bound on writing another measuring script: " + body.slice(0, 300));
	assert(/one sighting|single sighting/.test(body), "the outcome section names no floor below which nothing is written: " + body.slice(0, 300));
	assert(/three sessions|three or more sessions/.test(body), "the outcome section does not say when a repeat becomes a change with rows: " + body.slice(0, 300));
});

test("the instrument list reaches a machine that is not this one (2.1)", () => {
	const body = sectionOf(READING_FILE, "What the instruments answer");
	const absolute = body.split("\n").filter((line) => line.indexOf("/home/") !== -1 || /^\s*-\s+\/[A-Za-z]/.test(line));
	assert.deepEqual(absolute, [], "the instrument list names a path that only one machine has: " + absolute.join(" | "));
});


test("the ladder says what the analysis writes and what waits for the reader's word (1.3)", () => {
	const body = sectionOf(OUTCOMES_FILE, "What an outcome is");
	assert(/no task rows/.test(body), "the ladder lets an analysis write a checklist: " + body.slice(0, 400));
	assert(/store whose code the mistake lives in/.test(body), "the ladder does not name where the proposal is written: " + body.slice(0, 400));
	assert(/reader's named word/.test(body), "the ladder names nobody's word for opening a change with rows, working it and writing rules text: " + body.slice(0, 500));
	for (const shape of ["rule", "skill", "extension", "gate"]) {
		assert(body.indexOf(shape) !== -1, "the ladder no longer names " + shape + " among the shapes an analysis recommends");
	}
});
