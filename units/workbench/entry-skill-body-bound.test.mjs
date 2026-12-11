// Row 4.1 of the-rule-the-readers-word-is-written-by-its-own-tool: the bound an entry skill splits at is
// stated, and the shipped entry bodies are guarded against it. A leaf skill is read once when a run opens it
// and is not bounded by this figure (design.md decision 7).
// Red first (2026-12-02, before the code): the machine states no such bound, so the import below fails.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { ENTRY_SKILL_BODY_BOUND, entrySkillSplitsOf, skillsListedFor } from "./kernel.js";

const SKILLS_DIR = join(import.meta.dirname, "..", "..", "skills");
// Row 2.7 of the-machine-rules-stand-as-a-catalogue: openspec-entry routes to the native stage skills and names
// them by path, so the bound guards it beside the entries the rules name directly.
const ENTRY_SKILLS = ["openspec-entry", "review-agent-tools", "place-the-instruction", "working-with-code", "long-steps-go-to-the-background", "research-and-analysis", "review-a-change", "test-driven"]; // rows 2.8 and 2.9 of the-machine-rules-stand-as-a-catalogue: a skill a route line of the machine rules text names is an entry the bound guards
const source = { listDir: (dir) => (existsSync(dir) ? readdirSync(dir) : []), readFile: (path) => readFileSync(path, "utf8") };

test("the bound is stated and the shipped entry skills stand under it (4.1)", () => {
	assert.equal(ENTRY_SKILL_BODY_BOUND, 8000, "the machine states no 8000-character bound for an entry skill body");
	const bodies = skillsListedFor(source, [SKILLS_DIR]).filter((entry) => ENTRY_SKILLS.includes(entry.name));
	assert.equal(bodies.length, ENTRY_SKILLS.length, "the guard read " + bodies.length + " of the " + ENTRY_SKILLS.length + " entry skills the rules name");
	const over = entrySkillSplitsOf(bodies, ENTRY_SKILLS, ENTRY_SKILL_BODY_BOUND);
	assert.deepEqual(over, [], "an entry skill body passes the bound and calls for the child split: " + JSON.stringify(over));
});

test("the bound names an entry body that passes it and leaves a leaf alone (4.1)", () => {
	const bodies = [
		{ name: "openspec-entry", file: join(SKILLS_DIR, "openspec-entry", "SKILL.md"), characters: 9000 },
		// review-agent-tools became an entry skill (row 2.9); the leaf in this fixture is one named only inside an entry skill.
		{ name: "review-agent-tool-measurement", file: join(SKILLS_DIR, "review-agent-tool-measurement", "SKILL.md"), characters: 13121 },
	];
	const over = entrySkillSplitsOf(bodies, ENTRY_SKILLS, ENTRY_SKILL_BODY_BOUND);
	assert.equal(over.length, 1, "the bound named " + over.length + " bodies where one is expected: " + JSON.stringify(over));
	assert.equal(over[0].name, "openspec-entry", "the bound named " + over[0].name + " instead of the entry skill");
	assert.equal(over[0].characters, 9000, "the answer carries no figure: " + JSON.stringify(over[0]));
	assert.equal(over[0].bound, 8000, "the answer carries no bound: " + JSON.stringify(over[0]));
});
