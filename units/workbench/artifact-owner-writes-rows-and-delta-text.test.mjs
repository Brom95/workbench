// Row 1.1 of change-artifacts-are-written-by-the-tools-that-own-them: the doors that own a change's artifacts write
// its rows and its delta text. A planted change is asked all three acts - add a row, close a row with its evidence,
// replace one requirement whole - and after each act the planted files still answer the CLI's own strict check. The
// assertions read the row text and the heading structure, never a byte count.
//
// The strict check is asked through this repository's own door (openspec_read action validate, strict) against the
// planted root, by the real OpenSpec CLI this unit wraps: a planted change the CLI cannot read is the damage this
// change is about. RED FIRST: today the writing tool has no way to replace one requirement whole, so the third act
// is refused and its case fails.
//
//   bun test --timeout 30000 units/workbench/artifact-owner-writes-rows-and-delta-text.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const NL = String.fromCharCode(10);
const CHANGE = "artifact-owner-planted-change";
const CAPABILITY = "planted-artifact-capability";

const PROPOSAL = [
	"# Proposal", "", "## Why", "",
	"A planted change stands for one row and one requirement.", "",
	"## What Changes", "", "- A planted row is worked.", "",
	"## Capabilities", "", "### New Capabilities", "",
	"- `planted-artifact-capability`: one planted requirement.", "",
	"### Modified Capabilities", "", "None.", "",
	"## Impact", "", "- The planted files.",
].join(NL) + NL;

const TASKS = [
	"# Tasks", "",
	"## 1. The owning tool writes this change", "",
	"- [ ] 1.1 A planted row waits for its work.",
].join(NL) + NL;

const DELTA = [
	"## ADDED Requirements", "",
	"### Requirement: A planted requirement",
	"The planted requirement SHALL hold in its first form.", "",
	"#### Scenario: The planted case",
	"- **WHEN** the planted case runs",
	"- **THEN** the first form holds", "",
	"### Requirement: Another planted requirement",
	"The other requirement SHALL hold.", "",
	"#### Scenario: The other case",
	"- **WHEN** the other case runs",
	"- **THEN** it holds",
].join(NL) + NL;

const REPLACEMENT = [
	"### Requirement: A planted requirement",
	"The planted requirement SHALL hold in its second form, whole and with its scenario.", "",
	"#### Scenario: The planted case in its second form",
	"- **WHEN** the planted case runs again",
	"- **THEN** the second form holds",
].join(NL);

/** The planted change, under a scratch root the CLI can resolve, with the tools of this unit standing on it. */
function planted() {
	const root = mkdtempSync(join(tmpdir(), "artifact-owner-"));
	const dir = join(root, "openspec", "changes", CHANGE);
	mkdirSync(join(dir, "specs", CAPABILITY), { recursive: true });
	const stores = { defaultStore: "root", stores: { root: { path: "." } } };
	writeFileSync(join(root, "openspec", "projects.json"), JSON.stringify(stores, null, 2) + NL);
	writeFileSync(join(dir, "proposal.md"), PROPOSAL);
	writeFileSync(join(dir, "tasks.md"), TASKS);
	writeFileSync(join(dir, "specs", CAPABILITY, "spec.md"), DELTA);
	// The gate over a change his word has not cleared is proved in goal-arms-on-approved-propose.test.mjs; here the
	// change stands on his word so the writing door is reached at all.
	const stages = { stages: { explore: { state: "approved", at: "2026-12-01", set_at: "2026-12-01T14:30:00Z", set_by: "the reader", reason: "planted for row 1.1" }, propose: { state: "approved", at: "2026-12-01", set_at: "2026-12-01T14:30:00Z", set_by: "the reader", reason: "planted for row 1.1" } } };
	writeFileSync(join(dir, "work.json"), JSON.stringify(stages, null, 2) + NL);
	const tools = buildTools(makeDeps({ cwd: () => root, log: () => {} }), makeWorkState());
	const named = (name) => {
		const tool = tools.filter((t) => t.name === name)[0];
		assert(tool !== undefined, "no " + name + " tool was registered: " + tools.map((t) => t.name).join(", "));
		return tool;
	};
	return { root, dir, write: named("openspec_write"), close: named("openspec_close"), read: named("openspec_read") };
}

function bodyOf(answer) {
	return String(((answer && answer.content) || [])[0] ? answer.content[0].text : answer);
}

function refused(answer) {
	return !!(answer.details && answer.details.refused === true);
}

/** The planted files still answer the CLI strict check: this repository own reading tool, asked strictly. */
async function assertStrictlyReadable(f, tag, after) {
	const answer = await f.read.execute(tag, { action: "validate", args: { item: CHANGE, strict: true }, project: f.root });
	const text = bodyOf(answer);
	assert(!refused(answer), "the planted files no longer answer the strict check after " + after + ": " + text.slice(0, 500));
	assert(/"valid": true/.test(text) && /"passed": 1/.test(text), "the strict check did not pass after " + after + ": " + text.slice(0, 500));
}

function deltaOf(f) {
	return readFileSync(join(f.dir, "specs", CAPABILITY, "spec.md"), "utf8");
}

test("the owning tool adds a row and the checklist keeps its groups (1.1)", async () => {
	const f = planted();
	const answer = await f.write.execute("row-1", {
		action: "row", change: CHANGE, project: f.root,
		title: "A second planted row.",
		files: ["units/workbench/openspec-core.js"],
		notes: ["planted for row 1.1"],
	});
	assert(!refused(answer), "the row was refused: " + bodyOf(answer).slice(0, 400));
	const tasks = readFileSync(join(f.dir, "tasks.md"), "utf8");
	assert(/- \[ \] 1\.2 A second planted row\./.test(tasks), "the new row is not in the checklist: " + tasks.slice(0, 400));
	// Row 2.1 of the-verify-line-leaves-the-checklist: a written row is its labelled line, and the group's shape
	// survives without a criterion line under it.
	assert(!/Verify:/ .test(tasks), "a Verify line was written under the new row: " + tasks.slice(0, 400));
	assert((tasks.match(/^## /gm) || []).length === 1, "the checklist lost or gained a group heading: " + tasks.slice(0, 400));
	await assertStrictlyReadable(f, "strict-after-row", "a row was added");
});

test("the owning tool closes that row with its evidence and the checklist keeps its shape (1.1)", async () => {
	const f = planted();
	const answer = await f.close.execute("close-1", { change: CHANGE, project: f.root, row: "1.1", evidence: "Measured: the planted check printed 1 pass 0 fail." });
	assert(!refused(answer), "the close refused: " + bodyOf(answer).slice(0, 400));
	const tasks = readFileSync(join(f.dir, "tasks.md"), "utf8");
	assert(/- \[x\] 1\.1 A planted row waits for its work\./.test(tasks), "the row was not ticked: " + tasks.slice(0, 400));
	assert(tasks.indexOf("Measured: the planted check printed 1 pass 0 fail.") !== -1, "the evidence was not written under the row: " + tasks.slice(0, 400));
	// Row 2.1 of the-verify-line-leaves-the-checklist: the closed row carries its evidence and nothing else.
	assert(!/Verify:/.test(tasks), "a Verify line stands in the checklist the closer wrote: " + tasks.slice(0, 400));
	await assertStrictlyReadable(f, "strict-after-close", "a row was closed");
});

test("the owning tool replaces one requirement whole and the delta keeps its headings (1.1)", async () => {
	const f = planted();
	const answer = await f.write.execute("requirement-1", {
		action: "requirement", change: CHANGE, project: f.root, capability: CAPABILITY,
		heading: "A planted requirement", content: REPLACEMENT,
	});
	assert(!refused(answer), "the owning tool refuses to replace one requirement whole: " + bodyOf(answer).slice(0, 600));
	const delta = deltaOf(f);
	assert(delta.indexOf("### Requirement: A planted requirement") !== -1, "the replaced requirement lost its heading: " + delta.slice(0, 500));
	assert(/second form/.test(delta) && !/first form/.test(delta), "the requirement body was not replaced whole: " + delta.slice(0, 500));
	assert(delta.indexOf("## ADDED Requirements") !== -1, "the delta lost the section heading it carried: " + delta.slice(0, 500));
	assert(delta.indexOf("### Requirement: Another planted requirement") !== -1 && /#### Scenario: The other case/.test(delta), "a requirement this call did not name was damaged: " + delta.slice(0, 500));
	assert((delta.match(/^#### Scenario: /gm) || []).length === 2, "the delta no longer carries one scenario for each requirement: " + delta.slice(0, 500));
	await assertStrictlyReadable(f, "strict-after-requirement", "a requirement was replaced");
});

test("a whole-requirement call naming no requirement the delta holds is refused, and the delta stands (1.1)", async () => {
	const f = planted();
	const answer = await f.write.execute("requirement-2", {
		action: "requirement", change: CHANGE, project: f.root, capability: CAPABILITY,
		heading: "A requirement the delta does not hold", content: REPLACEMENT,
	});
	assert(refused(answer), "a replacement of a requirement nobody holds was allowed: " + bodyOf(answer).slice(0, 500));
	const text = bodyOf(answer);
	assert(/A planted requirement/.test(text) && /Another planted requirement/.test(text), "the refusal names no requirement the delta does hold: " + text.slice(0, 500));
	assert(deltaOf(f) === DELTA, "the refused call touched the delta");
});

test("a whole-requirement call whose content carries no scenario is refused (1.1)", async () => {
	const f = planted();
	const answer = await f.write.execute("requirement-3", {
		action: "requirement", change: CHANGE, project: f.root, capability: CAPABILITY,
		heading: "A planted requirement",
		content: "### Requirement: A planted requirement" + NL + "The planted requirement SHALL hold in its second form.",
	});
	assert(refused(answer), "a requirement without a scenario was written: " + bodyOf(answer).slice(0, 500));
	assert(/scenario/i.test(bodyOf(answer)), "the refusal does not name the scenario the CLI requires: " + bodyOf(answer).slice(0, 500));
	assert(deltaOf(f) === DELTA, "the refused call touched the delta");
});
