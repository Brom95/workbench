// The check the standing measure used to carry: every skill this repository installs for the machine states
// three parts - when it applies, what following it consists of, and where it ends (agent-tool-review,
// "A machine skill states its three parts"). The machine runs no standing measure since
// the-machine-stops-measuring-its-runs (2026-12-02); the test is the check.
//   bun test --timeout 30000 units/workbench/skill-states-its-three-parts.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SKILLS_DIR = join(import.meta.dirname, "..", "..", "skills");
const PARTS = [
	{ heading: "## When this skill applies", label: "when this skill applies" },
	{ heading: "## What following it consists of", label: "what following it consists of" },
	{ heading: "## Where this skill ends", label: "where this skill ends" },
];

function skillBodies() {
	const found = [];
	for (const entry of readdirSync(SKILLS_DIR).sort()) {
		const file = join(SKILLS_DIR, entry, "SKILL.md");
		try {
			found.push({ name: entry, text: readFileSync(file, "utf8") });
		} catch {
			continue;
		}
	}
	return found;
}

test("every skill this checkout ships states its three parts", () => {
	const skills = skillBodies();
	assert(skills.length >= 5, "the checkout holds " + skills.length + " skills where at least five are expected");
	const missing = [];
	for (const skill of skills) {
		const absent = PARTS.filter((part) => !skill.text.includes(part.heading)).map((part) => part.label);
		if (absent.length) missing.push(skill.name + " lacks: " + absent.join(", "));
	}
	assert.deepEqual(missing, [], "these machine skills do not state all three parts: " + missing.join(" | "));
});
