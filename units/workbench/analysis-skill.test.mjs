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
const SKILL_FILE = join(SOURCE_ROOT, "skills", "session-harness-analysis", "SKILL.md");
const SKILL_TEXT = readFileSync(SKILL_FILE, "utf8");

function sectionOf(name) {
	const headings = SKILL_TEXT.split("\n").filter((line) => line.startsWith("## ")).map((line) => line.slice(3));
	const at = SKILL_TEXT.indexOf("\n## " + name + "\n");
	assert(at !== -1, "the analysis skill carries no section named \"" + name + "\". It carries: " + headings.join(", "));
	const rest = SKILL_TEXT.slice(at + 4 + name.length);
	const end = rest.search(/\n## /);
	return (end === -1 ? rest : rest.slice(0, end)).trim();
}

test("the skill names the instruments that answer for it, and every one of them is in the store (2.1)", () => {
	const body = sectionOf("What the instruments answer");
	const listed = [...body.matchAll(/\`([A-Za-z0-9_./-]+\.(?:mjs|py))\`/g)].map((match) => match[1]);
	assert(listed.length >= 10, "the instrument list names " + listed.length + " readings where the analysis needs at least ten: " + body.slice(0, 300));
	const missing = listed.filter((rel) => !existsSync(join(SOURCE_ROOT, rel)));
	assert.deepEqual(missing, [], "the skill names instruments that do not stand in the store: " + missing.join(", "));
	const lines = body.split("\n").filter((line) => line.trim().startsWith("- "));
	const bare = lines.filter((line) => !/\`.+\`.*—/.test(line));
	assert.deepEqual(bare, [], "an instrument is named without the sentence saying what it answers: " + bare.join(" | "));
});

test("the skill checks the standing rules instead of only describing them (2.2)", () => {
	assert(SKILL_TEXT.indexOf("never as a conduct report") === -1, "the skill still says the rules are never read as conduct, which is the stance this row replaces: " + SKILL_TEXT.slice(SKILL_TEXT.indexOf("The rules the run worked under"), SKILL_TEXT.indexOf("The rules the run worked under") + 240));
	const body = sectionOf("How the rules are checked");
	for (const kind of ["trace", "untraceable"]) {
		assert(body.indexOf(kind) !== -1, "the rules section carries no word \"" + kind + "\", so a rule could be restated instead of checked: " + body.slice(0, 200));
	}
	for (const instrument of ["units/self-review/review.mjs", "measure/session-scan.mjs", "measure/rules-length-budget.mjs"]) {
		assert(body.indexOf(instrument) !== -1, "the rules section names no reading for the trace that " + instrument + " produces");
	}
	for (const outcome of ["check", "gate", "drop"]) {
		assert(body.indexOf(outcome) !== -1, "the rules section does not name " + outcome + " among the three outcomes an untraceable rule may receive: " + body.slice(0, 300));
	}
	assert(/paragraph/.test(body), "the rules section does not say that writing another paragraph about the rule is none of the three outcomes");
});

test("the skill states what a finding may and may not buy (2.2)", () => {
	const body = sectionOf("What an outcome is");
	assert(/measuring script|measuring reading/.test(body), "the outcome section places no bound on writing another measuring script: " + body.slice(0, 300));
	assert(/one sighting|single sighting/.test(body), "the outcome section names no floor below which nothing is written: " + body.slice(0, 300));
	assert(/three sessions|three or more sessions/.test(body), "the outcome section does not say when a repeat becomes a change with rows: " + body.slice(0, 300));
});

test("the instrument list reaches a machine that is not this one (2.1)", () => {
	const body = sectionOf("What the instruments answer");
	const absolute = body.split("\n").filter((line) => line.indexOf("/home/") !== -1 || /^\s*-\s+\/[A-Za-z]/.test(line));
	assert.deepEqual(absolute, [], "the instrument list names a path that only one machine has: " + absolute.join(" | "));
});

test("the readings a finding has to start from are among the named instruments (2.1)", () => {
	const body = sectionOf("What the instruments answer");
	for (const rel of ["units/self-review/review.mjs", "measure/skill-offer-and-use.mjs", "measure/rules-length-budget.mjs", "measure/tool-call-friction.mjs", "measure/wrapper-call-scan.py"]) {
		assert(body.indexOf(rel) !== -1, "the instrument list leaves out " + rel + ", the reading a finding about that shape starts from");
	}
});

test("the ladder says what the analysis writes and what waits for the reader's word (1.3)", () => {
	const body = sectionOf("What an outcome is");
	assert(/no task rows/.test(body), "the ladder lets an analysis write a checklist: " + body.slice(0, 400));
	assert(/store whose code the mistake lives in/.test(body), "the ladder does not name where the proposal is written: " + body.slice(0, 400));
	assert(/reader's named word/.test(body), "the ladder names nobody's word for opening a change with rows, working it and writing rules text: " + body.slice(0, 500));
	for (const shape of ["rule", "skill", "extension", "gate"]) {
		assert(body.indexOf(shape) !== -1, "the ladder no longer names " + shape + " among the shapes an analysis recommends");
	}
});
