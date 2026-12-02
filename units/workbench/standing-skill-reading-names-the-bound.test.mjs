// Row 4.3 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing skill reading prints the bound
// beside every shipped body, and names the child split a body passing it calls for.
// Red first (2026-12-02, before the code): the reading answers no such figures.
import test from "node:test";
import assert from "node:assert/strict";
import { skillBodyFiguresOf } from "./kernel.js";

const SKILLS = [
	{ name: "openspec", file: "/p/skills/openspec/SKILL.md", characters: 967 },
	{ name: "working-with-code", file: "/p/skills/working-with-code/SKILL.md", characters: 5732 },
	{ name: "review-agent-tools", file: "/p/skills/review-agent-tools/SKILL.md", characters: 14412 },
];
const ENTRIES = ["openspec", "working-with-code"];

test("the reading prints the bound beside every shipped body (4.3)", () => {
	const said = skillBodyFiguresOf(SKILLS, ENTRIES);
	assert(said.indexOf("bound 8000") >= 0, "the answer states no bound: " + said);
	for (const skill of SKILLS) {
		assert(said.indexOf(skill.name + " " + skill.characters) >= 0, "the answer prints no figure beside " + skill.name + ": " + said);
	}
});

test("a body passing the bound is named for the child split it calls for (4.3)", () => {
	const wide = [{ name: "openspec", file: "/p/skills/openspec/SKILL.md", characters: 9100 }];
	const said = skillBodyFiguresOf(wide, ENTRIES);
	assert(/child skill/i.test(said), "the answer names no child split for a body over the bound: " + said);
	assert(said.indexOf("openspec 9100") >= 0, "the answer prints no figure beside the passing body: " + said);
	const leaves = [{ name: "review-agent-tools", file: "/p/skills/review-agent-tools/SKILL.md", characters: 14412 }];
	const saidLeaf = skillBodyFiguresOf(leaves, ENTRIES);
	assert(!/child skill/i.test(saidLeaf), "the reading bounded a leaf skill, which is read once when opened: " + saidLeaf);
});

