// Row 3.3 of the-system-prompt-holds-rules-not-tool-or-skill-lists, on the reader's word of 2026-11-30 that the
// skills leave the model's context. The flag is the harness's own mechanism (dist/core/skills.js filters
// disableModelInvocation out of the list a run is shown, and docs/skills.md says such a skill is offered only
// through its explicit /skill:name), so a machine skill that wants out of the choice states it in its own
// frontmatter. The second case reads the standing measure, which row 3.3 owes the column to.
//   bun test --timeout 30000 units/workbench/skill-hides-itself-from-the-models-choice.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";

const HERE = dirname(new URL(import.meta.url).pathname);
const REPO_SKILLS = join(HERE, "..", "..", "skills");
const SCAN = join(HERE, "..", "..", "measure", "skill-structure-scan.mjs");

function skillFiles(dir) {
	const found = [];
	for (const entry of readdirSync(dir).sort()) {
		const file = join(dir, entry, "SKILL.md");
		try {
			if (readFileSync(file, "utf8")) found.push({ name: entry, file, text: readFileSync(file, "utf8") });
		} catch {
			continue;
		}
	}
	return found;
}

function frontMatterOf(text) {
	const lines = text.split("\n");
	assert.equal(lines[0].trim(), "---", "the skill does not open with a frontmatter block: " + lines[0]);
	const end = lines.findIndex((line, index) => index > 0 && line.trim() === "---");
	assert(end !== -1, "the frontmatter block is never closed: " + text.slice(0, 120));
	return lines.slice(1, end).join("\n");
}

test("every skill this checkout ships states that the model does not choose it (3.3)", () => {
	const skills = skillFiles(REPO_SKILLS);
	assert(skills.length >= 5, "the checkout holds " + skills.length + " skills where at least five are expected: " + skills.map((s) => s.name).join(", "));
	const unflagged = [];
	for (const skill of skills) {
		const fields = frontMatterOf(skill.text);
		if (!/^disable-model-invocation:\s*true\s*$/m.test(fields)) unflagged.push(skill.name);
	}
	assert.deepEqual(unflagged, [], "these machine skills are still offered to the model's own choice: " + unflagged.join(", "));
});

