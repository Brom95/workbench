import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const file = join(import.meta.dirname, "..", "..", "skills", "audit-surface", "SKILL.md");

test("audit-surface is a sequential read-only entry skill with the required routes", () => {
	assert.ok(existsSync(file), "skills/audit-surface/SKILL.md is missing");
	const text = existsSync(file) ? readFileSync(file, "utf8") : "";
	assert.match(text, /^name: audit-surface$/m);
	assert.match(text, /^description: .+/m);
	assert.match(text, /^disable-model-invocation: true$/m);
	const stages = ["## 1. Read the brief", "## 2. Gather evidence", "## 3. Analyze sequentially", "## 4. Place each proposal", "## 5. Weigh the graph", "## 6. Compare variants", "## 7. Hand off for approval"];
	const positions = stages.map((stage) => text.indexOf(stage));
	assert.ok(positions.every((position) => position >= 0), "one or more sequential stages are missing: " + JSON.stringify(stages));
	assert.deepEqual([...positions].sort((a, b) => a - b), positions, "the analysis stages are not sequential");
	for (const route of ["place-the-instruction", "build-the-skill-graph", "research-and-analysis", "long-steps-go-to-the-background", "working-with-code"]) {
		assert.ok(text.includes(route), "the skill does not route to " + route);
	}
	assert.match(text, /read-only|no write action|Nothing in this skill writes/i);
	assert.doesNotMatch(text, /await\s+tools\.(?:write|edit)\s*\(/, "the entry skill contains a direct file-write call");
	assert.doesNotMatch(text, /agent_rules\s*\([^\n]*action\s*:\s*["']write["']/i, "the entry skill contains a direct rules write");
});
