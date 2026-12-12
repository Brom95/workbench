// Row 1 of the-research-rule-fires-for-any-research-the-run-works, under the reader's word of 2026-12-12:
// «Навык нужно использовать для любых исследований, и в правилах это должно быть четко прописано». Measured:
// the research rule line fires on what the answer carries and places the opening "before answering", so a run
// that works the search first and opens the skill at the end passes the line as it stands - this run's own turn
// of 2026-12-12 did it. The line must fire on any research the run works and place the opening before the
// search or reading begins. Red first: the check is read failing on the list as it stands.
//
// Run: bun test --timeout 30000 units/workbench/research-rule-fires-for-any-research-the-run-works.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE_ROOT = join(HERE, "..", "..");
const LIST = join(SOURCE_ROOT, "rules", "skill-and-tool-rules.md");

function researchLines() {
	const lines = readFileSync(LIST, "utf8").split("\n").filter((line) => /^-\s/.test(line));
	return lines.filter((line) => line.includes("research-and-analysis"));
}

test("the research rule line fires for any research the run works and places the opening before the work", () => {
	const found = researchLines();
	assert.equal(found.length, 1, "the list names " + found.length + " research lines where exactly one is expected");
	const line = found[0];
	const missing = [];
	if (!line.includes("Any research the run works")) {
		missing.push("the line fires on any research the run works - not only on an answer that carries material");
	}
	if (!line.includes("before the search or reading begins")) {
		missing.push("the line places the opening before the search or reading begins, not before the answer alone");
	}
	if (!line.includes("does not read its own material as already held")) {
		missing.push("the line states the run does not read its own material as already held to pass the opening by");
	}
	assert.equal(missing.length, 0, "the research rule line carries no new shape: " + missing.join(" | ") + " | the line as it stands: " + line);
});
