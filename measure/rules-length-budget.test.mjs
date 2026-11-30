// Rows 1.2-1.3 of the-standing-rules-block-is-placed-and-counted: the standing rules text is counted against
// its bounds, and each rule is triaged - a check in this repository names it, or it carries characters with
// nothing beside it.
//
// Red first (2026-11-29, before the measure existed): the reading answered
//   Cannot find module '.../measure/rules-length-budget.mjs'
// - nothing in the repository printed a rule count beside a character count, and nothing said which standing
// rules no test answers.
//
//   bun test measure/rules-length-budget.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { rulesBudgetReading, rulesBudgetReport } from "./rules-length-budget.mjs";

const GUARDED = "**A ledger row is written before the work it stands for.** It names the file it touches.";
const BARE = "**A diagram is drawn only when a table would not carry the shape.** Nothing else in this machine says so.";

test("the reading counts rules beside characters and names the rule no test answers (1.2, 1.3)", () => {
	const dir = mkdtempSync(join(tmpdir(), "rules-budget-"));
	const repo = join(dir, "repo");
	const units = join(repo, "units");
	mkdirSync(units, { recursive: true });
	// One test names the first rule's own words; nothing anywhere names the second.
	writeFileSync(join(units, "ledger-rule.test.mjs"), "test('a ledger row is written before the work it stands for', () => {});\n");
	const rulesPath = join(dir, "RULES.md");
	writeFileSync(rulesPath, "# Rules\n\n- " + GUARDED + "\n\n- " + BARE + "\n");
	const reading = rulesBudgetReading({ rulesPath, repo });
	assert.equal(reading.shape.rules, 2, "the rule count the reading reports: " + JSON.stringify(reading.shape));
	assert(reading.shape.characters > 0, "the character count beside it: " + JSON.stringify(reading.shape));
	const bare = reading.rows.filter((row) => row.guards.length === 0);
	assert.equal(bare.length, 1, "exactly one rule stands with no check beside it: " + JSON.stringify(reading.rows.map((r) => r.heading + "=" + r.guards.length)));
	assert(bare[0].heading.indexOf("A diagram is drawn") !== -1, "the rule nothing guards is not named: " + JSON.stringify(bare.map((r) => r.heading)));
	const report = rulesBudgetReport(reading);
	assert(report.indexOf("A diagram is drawn") !== -1, "the report does not print the ungarded rule: " + report);
	assert(report.indexOf("NO CHECK") !== -1, "the report prints no marker for an ungarded rule: " + report);
	assert(report.indexOf("rules 2 of") !== -1, "the report prints no rule count beside the bound: " + report.split("\n")[1]);
});

// The bounds beside this machine's own rules text are a fact about the rig it stands on, not about the reading.
// That question moved to measure/live-rig-check.mjs (row 1.3 of the-workbench-extension-installs-on-any-machine),
// which the operator runs: a published suite must not fail because a machine has no such text.
