// Rows 1.1-1.2 of the-goal-starts-only-after-confirmation-of-the-change. The reader's word of 2026-12-09:
// «Цель стартует только после подтверждения изменения» - the goal starts only after his confirmation of the
// change, so the close of a row is held until that word lands. A change whose record holds no approval of its
// explore stage is not closed: the refusal names explore and the call that carries his word, and nothing is
// written. A change carrying his word closes as it does today.
//
// Against the 2026-12-09 tree the first case is red: units/workbench/index.ts (openspec_close) ticks the row and
// arms the goal on a record holding no approval, so a close with no word ticks the row instead of refusing.
//
// Run: bun test --timeout 30000 units/workbench/goal-starts-only-after-confirmation.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const NL = String.fromCharCode(10);
const CHANGE = "the-change-confirmed-before-it-closes";
const TASKS = "# Tasks" + NL + NL + "## 1. A group" + NL + NL + "- [ ] 1.1 A row that wants closing" + NL + "  Verify: a planted test ran and said what it printed." + NL;
const EVIDENCE = "Measured: the planted test ran and printed 2 pass 0 fail.";
const PROPOSAL = "# Proposal" + NL + NL + "## Why" + NL + NL + "A reason read off the checkout alone." + NL + NL + "## What Changes" + NL + NL + "- One planted row is worked." + NL + NL + "## Capabilities" + NL + NL + "### New Capabilities" + NL + NL + "- none." + NL + NL + "### Modified Capabilities" + NL + NL + "- none." + NL + NL + "## Impact" + NL + NL + "- The planted files." + NL;
const APPROVED = { change: CHANGE, tasks: {}, stages: { explore: { state: "approved", at: "2026-12-09", set_at: "2026-12-09T09:00:00Z", set_by: "the reader", reason: "the plan he judged" } } };

function planted(work) {
	const root = mkdtempSync(join(tmpdir(), "goal-starts-only-"));
	const change = join(root, "openspec", "changes", CHANGE);
	mkdirSync(join(change, "specs"), { recursive: true });
	writeFileSync(join(root, "openspec", "projects.json"), JSON.stringify({ defaultStore: "root", stores: { root: { path: "." } } }, null, 2) + NL);
	writeFileSync(join(change, "tasks.md"), TASKS);
	writeFileSync(join(change, "proposal.md"), PROPOSAL);
	writeFileSync(join(change, "work.json"), JSON.stringify(work) + NL);
	const tools = buildTools(makeDeps({ cwd: () => root, log: () => {} }), makeWorkState());
	const named = (name) => { const tool = tools.filter((t) => t.name === name)[0]; assert(tool !== undefined, "no " + name + " tool was registered"); return tool; };
	return { change, close: named("openspec"), root };
}

function bodyOf(answer) {
	return String(((answer && answer.content) || [])[0] ? answer.content[0].text : answer);
}

test("a close on a change whose record holds no approval is refused and writes nothing (1.1)", async () => {
	const f = planted({ change: CHANGE, tasks: {} });
	try {
		const answer = await f.close.execute("close-1", { action: "close", change: CHANGE, row: "1.1", evidence: EVIDENCE });
		const body = bodyOf(answer);
		assert.equal(answer.details.refused, true, "the close ticked a row of a change holding no approval: " + body.slice(0, 300));
		assert.match(body, /explore/, "the refusal names the stage whose word is missing: " + body.slice(0, 300));
		assert.match(body, /whose/, "the refusal names the call that carries his word: " + body.slice(0, 300));
		const tasks = readFileSync(join(f.change, "tasks.md"), "utf8");
		assert(tasks.indexOf("- [x] 1.1") === -1, "the refused close ticked the row: " + tasks.slice(0, 300));
		const record = JSON.parse(readFileSync(join(f.change, "work.json"), "utf8"));
		assert(!record.goal, "the refused close armed a goal: " + JSON.stringify(record));
	} finally {
		rmSync(f.root, { recursive: true, force: true });
	}
});

test("the same close on a change carrying his approval ticks the row and is not refused (1.1)", async () => {
	const f = planted(APPROVED);
	try {
		const answer = await f.close.execute("close-2", { action: "close", change: CHANGE, row: "1.1", evidence: EVIDENCE });
		const body = bodyOf(answer);
		assert.notEqual(answer.details.refused, true, "the close refused a change carrying his word: " + body.slice(0, 300));
		const tasks = readFileSync(join(f.change, "tasks.md"), "utf8");
		assert(tasks.indexOf("- [x] 1.1") !== -1, "the row was not ticked: " + tasks.slice(0, 300));
	} finally {
		rmSync(f.root, { recursive: true, force: true });
	}
});