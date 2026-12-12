// Row 1 of the-research-rule-line-keys-on-what-the-answer-carries, under the reader's word of 2026-12-12:
// «надо переформулировать правило». Measured: the research rule line keys on the run's own judgment -
// "an answer that rests on context the run does not hold" - and a run that reads its own material as
// already held passes the skill unopened. The line must key on what the answer carries and state the
// forbidden reading. Red first: the check is read failing on the list as it stands.
//
// Run: bun test --timeout 30000 units/workbench/research-rule-line-keys-on-what-the-answer-carries.test.mjs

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

test("the research rule line keys on what the answer carries and forbids the already-held reading", () => {
	const found = researchLines();
	assert.equal(found.length, 1, "the list names " + found.length + " research lines where exactly one is expected");
	const line = found[0];
	const missing = [];
	if (!line.includes("carries a measurement, a read, a run or a search the run made for it")) {
		missing.push("the line keys on what the answer carries - a measurement, a read, a run or a search the run made for it");
	}
	if (!line.includes("does not read its own material as already held")) {
		missing.push("the line states the run does not read its own material as already held to pass the opening by");
	}
	assert.equal(missing.length, 0, "the research rule line carries no new shape: " + missing.join(" | ") + " | the line as it stands: " + line);
});
