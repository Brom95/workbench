// Row 2.2 of change-artifacts-are-written-by-the-tools-that-own-them: a refusal of an OpenSpec tool names what
// went wrong and stops there. The reader's word of 2026-12-01 - «Мы отменяем надзор и измерения и советы»,
// «И здесь тоже», «Широко» - cancels the advice half: a refusal carries no sentence telling the caller what to do
// next, and it carries no call shape for the next call to copy.
//   bun test --timeout 30000 units/workbench/refusal-stops-at-what-went-wrong.test.mjs
//
// Red first against today's text: cases 1 and 8 quote units/workbench/openspec-core.js as it stands, where a
// refusal ends with "tasks.md stays yours to edit by hand for prose, a retitle, or a row you mean to retire".
// Every fixture lives under a scratch directory; nothing here reads the live sessions home or this repository.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const NL = String.fromCharCode(10);
const CH = "a-change-whose-refusal-advises";
const TWO_ROWS = "# Tasks" + NL + NL + "## 1. Work" + NL + NL + "- [ ] 1.1 The first row." + NL + "  Verify: a planted check ran." + NL + "- [ ] 1.2 The second row." + NL + "  Verify: a planted check ran." + NL;
const ONE_ROW_LOSS = "# Tasks" + NL + NL + "## 1. Work" + NL + NL + "- [ ] 1.1 The first row." + NL + "  Verify: a planted check ran." + NL;

function scratchRoot() { return mkdtempSync(join(homedir(), ".pi", "agent", "scratch", "refusal-stops-")); }

/** A tool door of the workbench, asked inside one scratch root. */
async function ask(root, name, params) {
	const deps = makeDeps({ cwd: () => root, log: () => {} });
	const tool = buildTools(deps, makeWorkState()).filter((t) => t.name === name)[0];
	const answer = await tool.execute("call-1", params);
	return String(answer.content[0].text);
}

function planted(options = {}) {
	const root = scratchRoot();
	const dir = join(root, "openspec", "changes", CH);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "proposal.md"), "# Proposal" + NL + NL + "## Why" + NL + NL + "A planted change." + NL);
	if (options.tasks !== false) writeFileSync(join(dir, "tasks.md"), TWO_ROWS);
	// The refusals under test are the ones behind his word of explore, so the planted record carries it;
	// the missing-approval case plants an empty one.
	const record = options.record === undefined ? { stages: { explore: { state: "approved", at: "2026-12-01", set_at: "2026-12-01T00:00:00Z", set_by: "the reader", reason: "planted word of explore" } } } : options.record;
	writeFileSync(join(dir, "work.json"), JSON.stringify(record, null, 2) + NL);
	if (options.archived) {
		const arch = join(root, "openspec", "changes", "archive", "2026-01-01-planted-archive");
		mkdirSync(arch, { recursive: true });
		writeFileSync(join(arch, "tasks.md"), TWO_ROWS);
	}
	return { root, dir };
}

const ADVICE_SHAPES = [
	[/openspec_(write|read|close|work|change|project|installed|update) \{/, "the refusal carries a call shape for the next call to copy"],
	[/\bAsk openspec/, "the refusal tells the caller what to ask next"],
	[/stays yours to edit by hand/, "the refusal tells the reader to edit the file by hand"],
	[/Carry those rows whole into the content/, "the refusal carries an instruction instead of naming the loss"],
	[/the fix - or add a row|Make this call instead|Open it with|Name the root to work in|lists both|re-attach one with/, "the refusal names a next step"],
];

function assertStopsAtTheRefusal(text, label) {
	for (const [pattern, problem] of ADVICE_SHAPES) {
		assert(!pattern.test(text), label + ": " + problem + " - the answer read: " + text.slice(0, 400));
	}
}

test("a refused checklist rewrite names the rows it would drop and stops there (2.2)", async () => {
	const { root } = planted();
	const text = await ask(root, "openspec_write", { action: "artifact", kind: "tasks", change: CH, content: ONE_ROW_LOSS });
	assert(/would drop 1 row/.test(text), "the refusal did not name the row it would drop: " + text.slice(0, 400));
	assertStopsAtTheRefusal(text, "the checklist-rewrite refusal");
});

test("an unknown artifact kind is named without a pointer to the guidance call (2.2)", async () => {
	const { root } = planted();
	const text = await ask(root, "openspec_write", { action: "artifact", kind: "tasks-two", change: CH, content: TWO_ROWS });
	assert(/knows no artifact kind/.test(text), "the refusal did not name the kind: " + text.slice(0, 400));
	assertStopsAtTheRefusal(text, "the unknown-kind refusal");
});

test("an empty artifact content is named without sending the caller to read a shape first (2.2)", async () => {
	const { root } = planted();
	const text = await ask(root, "openspec_write", { action: "artifact", kind: "proposal", change: CH, content: "" });
	assert(/came empty/.test(text), "the refusal did not name the empty argument: " + text.slice(0, 400));
	assertStopsAtTheRefusal(text, "the empty-content refusal");
});

test("a write asked without his word of explore names the stage and stops there (2.2)", async () => {
	const { root } = planted({ record: { stages: {} } });
	const text = await ask(root, "openspec_write", { action: "artifact", kind: "proposal", change: CH, content: "# Proposal" + NL + NL + "## Why" + NL + NL + "Rewritten." + NL });
	assert(/explore/.test(text), "the refusal did not name the stage whose word is missing: " + text.slice(0, 400));
	assertStopsAtTheRefusal(text, "the missing-approval refusal");
});

test("a store named as a directory is refused without a pointer to the store list (2.2)", async () => {
	const { root } = planted();
	const text = await ask(root, "openspec_read", { action: "changes", args: { store: root } });
	assert(/the stores it knows/.test(text), "the refusal did not list the stores it knows: " + text.slice(0, 400));
	assertStopsAtTheRefusal(text, "the store-path refusal");
});

test("a question asked of an archived change names the archive and stops there (2.2)", async () => {
	const { root } = planted({ archived: true });
	const text = await ask(root, "openspec_read", { action: "instructions", args: { change: "planted-archive", kind: "proposal" } });
	assert(/lives in the archive/.test(text), "the refusal did not name the archive: " + text.slice(0, 400));
	assertStopsAtTheRefusal(text, "the archived-change refusal");
});

test("the advice half is gone from the text of the tools that refuse (2.2)", () => {
	const sentences = [
		"tasks.md stays yours to edit by hand",
		"Carry those rows whole into the content",
		"Ask openspec_read for the shape first",
		"lists both. Nothing was read or written",
		"Open it with openspec_change",
		"Ask the row question there",
		"His word is taken with openspec_work",
	];
	for (const file of ["units/workbench/openspec-core.js", "units/workbench/index.ts"]) {
		const text = readFileSync(join(process.cwd(), file), "utf8");
		for (const sentence of sentences) {
			assert(!text.includes(sentence), file + " still carries a refusal sentence that names the next step: " + sentence);
		}
	}
});

