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

const SKILLS = "<skills>\n<skill><name>openspec-pipeline</name><description>p</description></skill>\n<skill><name>openspec-artifact-writing</name><description>p</description></skill>\n<skill><name>pi-lens-ast-grep</name><description>p</description></skill>\n</skills>";

function rootWithAChange() {
	const dir = mkdtempSync(join(tmpdir(), "skill-selection-"));
	const change = join(dir, "openspec", "changes", "demo-change");
	mkdirSync(change, { recursive: true });
	writeFileSync(join(change, "proposal.md"), "# Proposal\n\n## Why\n\nA row exists to be read.\n\n## What Changes\n\n- It is read.\n\n## Capabilities\n\n### New Capabilities\n\n- none\n\n## Impact\n\n- nothing\n");
	writeFileSync(join(change, "tasks.md"), "# Tasks\n\n## 1. Work\n\n- [ ] 1.1 Do it.\n  Verify: the work is done.\n\n## Workflow follow-up\n\n- Archive on the reader's word.\n");
	return dir;
}

function eventWithSkills() {
	return { systemPromptOptions: { sections: { skills: SKILLS } } };
}

test("a project holding an active change names the skills that carry it, in the section the run reads (1.3)", async () => {
	const root = rootWithAChange();
	try {
		const log = [];
		const section = skillSelectionSection(makeDeps({ cwd: () => root, log: (line) => log.push(line) }));
		const event = eventWithSkills();
		await section(event, { cwd: root });
		const text = event.systemPromptOptions.sections.skills;
		assert.ok(text.startsWith(SKILLS), "the skills the session was handed are no longer the ones it reads: " + text.slice(0, 120));
		assert.match(text, /Skills in play for this session: openspec-pipeline and openspec-artifact-writing/, "the carrying skills are not named: " + text.slice(-260));
		assert.match(text, /demo-change/, "and the answer does not name the change that makes them carry it: " + text.slice(-260));
		assert.match(text, /stands for the moment/, "and the rest of the list is not named as what it is: " + text.slice(-260));
		assert.ok(!/in play[^\n]*pi-lens-ast-grep/.test(text), "a skill that carries nothing of this project was named as carrying it: " + text.slice(-260));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

test("a session standing in no OpenSpec root is told that plainly, and keeps its list (1.3)", async () => {
	const dir = mkdtempSync(join(tmpdir(), "skill-selection-no-root-"));
	try {
		const section = skillSelectionSection(makeDeps({ cwd: () => dir, log: () => {} }));
		const event = eventWithSkills();
		await section(event, { cwd: dir });
		const text = event.systemPromptOptions.sections.skills;
		assert.ok(text.startsWith(SKILLS), "the list was cut instead of explained: " + text.slice(0, 120));
		assert.match(text, /Skills in play for this session: none/, "the answer invents work for skills that carry none: " + text.slice(-260));
		assert.ok(!text.includes("openspec-pipeline and openspec-artifact-writing"), "the pipeline skills were named for a project with no change: " + text.slice(-260));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("the selection is stated once per run, not stacked across runs (1.3)", async () => {
	const root = rootWithAChange();
	try {
		const section = skillSelectionSection(makeDeps({ cwd: () => root, log: () => {} }));
		const event = eventWithSkills();
		await section(event, { cwd: root });
		await section(event, { cwd: root });
		await section(event, { cwd: root });
		const text = event.systemPromptOptions.sections.skills;
		const marks = text.match(/Skills in play for this session:/g) || [];
		assert.equal(marks.length, 1, "a run that began twice was told three times: " + marks.length);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

test("a run that hands no skills section says it could not speak, and nothing else changes (1.3)", async () => {
	const log = [];
	const section = skillSelectionSection(makeDeps({ cwd: () => process.cwd(), log: (line) => log.push(line) }));
	await section({ systemPromptOptions: {} }, { cwd: process.cwd() });
	const said = log.find((l) => l.indexOf("skill-selection") >= 0);
	assert.ok(said, "the run was left to wonder whether the selection reached it: " + JSON.stringify(log));
	assert.match(said, /no skills section/, "and the journal line does not name what was missing: " + said);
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
