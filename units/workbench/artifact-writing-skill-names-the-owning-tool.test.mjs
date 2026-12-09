// Row 1.3 of change-artifacts-are-written-by-the-tools-that-own-them: the standing guidance for writing change
// artifacts names the way to a change's own files - the tool that owns them - and offers no other path to those
// files. The guidance stood in skills/openspec-artifact-writing until openspec-procedure-lives-in-native-skills
// retired the procedural skills; it now stands in the entry skill, and the guard reads that body.
//   bun test --timeout 30000 units/workbench/artifact-writing-skill-names-the-owning-tool.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SKILL_PATH = join(process.cwd(), "skills", "openspec-entry", "SKILL.md");

function skillText() {
	return readFileSync(SKILL_PATH, "utf8");
}

test("the guidance names the writing acts as the tool that owns them (1.3)", () => {
	const text = skillText();
	const acts = [
		[/openspec \{ action: "artifact"/, "no writing act for a whole artifact is named"],
		[/openspec \{ action: "row"/, "no writing act for a checklist row is named"],
		[/openspec \{ action: "requirement"/, "no writing act for one requirement of a delta is named"],
		[/openspec \{ action: "close", change, row, evidence \}/, "no act closes a row with its measurement"],
	];
	for (const [pattern, problem] of acts) assert(pattern.test(text), problem + ": " + text.slice(0, 400));
});

test("the guidance offers no other path to a change's own files (1.3)", () => {
	const text = skillText();
	assert(!/```bash/.test(text), "the guidance still carries a shell block for reaching change files: " + text.slice(0, 400));
	const handPaths = [/^cat /m, /^ls -1 openspec/m, /^grep -rhoE/m, /^grep -rEh/m, /^grep -nE/m, /^openspec validate/m, /^sed /m, /\bcmd\.\w*\(/];
	for (const pattern of handPaths) assert(!pattern.test(text), "the guidance names a hand path to a change file: " + String(pattern));
	assert(!/never by writing the tick/.test(text), "the guidance still leaves a hand-tick path standing beside the close act");
});

