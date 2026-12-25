// Rows 1.2-1.3 of a-run-is-told-the-skills-it-chose: the skills a session is told about, chosen from what the session
// is working on, stated in the section the session already reads.
//
//   bun test --timeout 30000 units/workbench/skill-selection.test.mjs
//
// The measure behind this (the skill-offer-and-use reading (since removed with the measure directory), 48 sessions since 2026-11-18) says every run is handed
// 8.65 skills for 4594 characters of prompt and opens 62 files between them, four of the offered names never. The
// answer this change ships is a stated choice, not a shorter list: the run keeps every skill and is told which ones
// carry the work in front of it.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { skillSelectionSection, makeDeps } from "./index.ts";

const SKILLS = "<skills>\n<skill><name>review-agent-tools</name><description>p</description></skill>\n<skill><name>working-with-code</name><description>p</description></skill>\n<skill><name>pi-lens-ast-grep</name><description>p</description></skill>\n</skills>";

function eventWithSkills() {
	return { systemPromptOptions: { sections: { skills: SKILLS } } };
}

test("the skills section names only the skills a rule of the reader text carries (1.3)", async () => {
const dir = mkdtempSync(join(tmpdir(), "skill-selection-rules-"));
try {
const agentHome = join(dir, "agent");
const sourceRoot = join(dir, "source");
mkdirSync(agentHome, { recursive: true });
mkdirSync(join(sourceRoot, "skills", "working-with-code"), { recursive: true });
writeFileSync(join(agentHome, "RULES.md"), "Open the skill working-with-code before code work.\n");
writeFileSync(join(agentHome, "MACHINE_RULES.md"), "");
writeFileSync(join(sourceRoot, "skills", "working-with-code", "SKILL.md"), "---\nname: working-with-code\n---\n");
const log = [];
const section = skillSelectionSection(makeDeps({ cwd: () => dir, agentHome: () => agentHome, sourceRoot: () => sourceRoot, log: (line) => log.push(line) }));
const event = eventWithSkills();
await section(event, { cwd: dir });
const text = event.systemPromptOptions.sections.skills;
assert.ok(text.startsWith(SKILLS), "the skills the session was handed are no longer the ones it reads: " + text.slice(0, 120));
assert.match(text, /Named by a rule of the reader's rules text: working-with-code/, "the rule-named skill is not named: " + text.slice(-300));
assert.match(log.join("\n"), /skill-rules: working-with-code named by a rule/, "the reading did not report the named skill: " + log.join("\n"));
} finally {
rmSync(dir, { recursive: true, force: true });
}
});

test("a session whose rules name no skill is told plainly and keeps its list (1.3)", async () => {
const dir = mkdtempSync(join(tmpdir(), "skill-selection-no-rules-"));
try {
const agentHome = join(dir, "agent");
mkdirSync(agentHome, { recursive: true });
writeFileSync(join(agentHome, "RULES.md"), "No skill is named here.\n");
writeFileSync(join(agentHome, "MACHINE_RULES.md"), "");
const section = skillSelectionSection(makeDeps({ cwd: () => dir, agentHome: () => agentHome, sourceRoot: () => dir, log: () => {} }));
const event = eventWithSkills();
await section(event, { cwd: dir });
const text = event.systemPromptOptions.sections.skills;
assert.ok(text.startsWith(SKILLS), "the list was cut instead of explained: " + text.slice(0, 120));
assert.match(text, /none - the rules text this run works under names no skill by name/, "the answer invents work for skills that carry none: " + text.slice(-300));
} finally {
rmSync(dir, { recursive: true, force: true });
}
});

// Row 1.2 of the-specs-stop-ordering-readings-the-machine-no-longer-runs: the standing reading that printed a
// character figure beside every shipped body leaves the composed text, and the bound keeps its own test in
// entry-skill-body-bound.test.mjs. Red first: the section the code composes today carries the mark.
test("the skills section carries no character figure beside a shipped body (1.2)", async () => {
	const dir = mkdtempSync(join(tmpdir(), "skill-selection-no-figures-"));
	try {
		const section = skillSelectionSection(makeDeps({ cwd: () => dir, log: () => {} }));
		const event = eventWithSkills();
		await section(event, { cwd: dir });
		const text = event.systemPromptOptions.sections.skills;
		assert.ok(!text.includes("Shipped skill bodies"), "the composed text prints a figure beside every shipped body: " + text.slice(-260));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
