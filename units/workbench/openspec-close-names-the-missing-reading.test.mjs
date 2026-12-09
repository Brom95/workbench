// Row 1.1 of rules-are-kept-by-reminders-at-the-step: a change whose own writing names no reading beyond its
// checkout still gets its row closed, and the tool's answer says what is missing. The reader's word of 2026-11-30,
// taken through the question dialog, is «Убрать»: the refusal added to openspec_close the same day is taken out,
// and the fact travels as a line in the answer. Every file this test writes is planted under a scratch root; the
// live rules file of this machine is named nowhere in it.
//
//   bun test units/workbench/openspec-close-names-the-missing-reading.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const NL = String.fromCharCode(10);
const CHANGE = "the-planted-change-of-row-1-1";
const TASKS = "# Tasks" + NL + NL + "## 1. A group" + NL + NL + "- [ ] 1.1 A row that wants closing" + NL + "  Verify: a planted test ran and said what it printed." + NL;
const EVIDENCE = "Measured: the planted test ran and printed 2 pass 0 fail.";

function planted() {
	const root = mkdtempSync(join(tmpdir(), "close-names-"));
	const change = join(root, "openspec", "changes", CHANGE);
	mkdirSync(join(change, "specs"), { recursive: true });
	writeFileSync(join(root, "openspec", "projects.json"), JSON.stringify({ defaultStore: "root", stores: { root: { path: "." } } }, null, 2) + NL);
	writeFileSync(join(change, "tasks.md"), TASKS);
	writeFileSync(join(change, "proposal.md"), "# Proposal: The planted change" + NL + NL + "## Why" + NL + NL + "A reason read off the checkout alone." + NL + NL + "## What Changes" + NL + NL + "- One planted row is worked." + NL + NL + "## Capabilities" + NL + NL + "### New Capabilities" + NL + NL + "- none." + NL + NL + "### Modified Capabilities" + NL + NL + "- planning-tools: a planted requirement is added." + NL + NL + "## Impact" + NL + NL + "- The planted files." + NL);
	writeFileSync(join(change, "work.json"), JSON.stringify({ change: CHANGE, tasks: {}, stages: { explore: { state: "approved", at: "2026-12-09", set_at: "2026-12-09T09:00:00Z", set_by: "the reader", reason: "the reader's word, recorded by the tool" } } }) + NL);
	const tools = buildTools(makeDeps({ cwd: () => root, log: () => {} }), makeWorkState());
	const named = (name) => { const tool = tools.filter((t) => t.name === name)[0]; assert(tool !== undefined, "no " + name + " tool was registered: " + tools.map((t) => t.name).join(", ")); return tool; };
	return { change, close: named("openspec"), root, work: named("openspec") };
}

function bodyOf(answer) {
	return String(((answer && answer.content) || [])[0] ? answer.content[0].text : answer);
}

test("a row of a change with no reading beyond its checkout closes, and the answer names the gap (1.1)", async () => {
	const f = planted();
	const answer = await f.close.execute("close-1", { action: "close", change: CHANGE, row: "1.1", evidence: EVIDENCE });
	const body = bodyOf(answer);
	assert(answer.details.refused !== true, "the close refused a row instead of naming the gap: " + body.slice(0, 400));
	const tasks = readFileSync(join(f.change, "tasks.md"), "utf8");
	assert(tasks.indexOf("- [x] 1.1") !== -1, "the row was not ticked: " + tasks.slice(0, 300));
	assert(tasks.indexOf(EVIDENCE) !== -1, "the evidence was not written under the row: " + tasks.slice(0, 400));
	assert(/no reading beyond/i.test(body), "the answer names nothing about the missing reading: " + body.slice(0, 500));
	assert(/web_search|run_measure|journal|agent_files/.test(body), "the answer names no call that would pay the reading: " + body.slice(0, 500));
	assert(/proposal\.md/.test(body) && /work\.json/.test(body), "the answer does not name the files it read for a reading: " + body.slice(0, 500));
});

test("a change whose record carries a named reading is closed without a word about it (1.1)", async () => {
	const f = planted();
	await f.work.execute("note-1", { action: "note", change: CHANGE, row: "1.1", reason: "the explore reading beyond the checkout", notes: ["Read on 2026-11-30 through Yandex: how a model uses long contexts - https://arxiv.org/abs/2307.03172."] });
	const answer = await f.close.execute("close-2", { action: "close", change: CHANGE, row: "1.1", evidence: EVIDENCE });
	const body = bodyOf(answer);
	assert(answer.details.refused !== true, "the close refused: " + body.slice(0, 300));
	assert(/no reading beyond/i.test(body) === false, "the answer still claims a missing reading: " + body.slice(0, 500));
	const tasks = readFileSync(join(f.change, "tasks.md"), "utf8");
	assert(tasks.indexOf("- [x] 1.1") !== -1, "the row was not ticked: " + tasks.slice(0, 300));
});

// Row 1.2 of the-verify-line-leaves-the-checklist: the refusal of a tick without evidence names the row,
// what the call lacks and the closer that takes it, and quotes no criterion - not even the one the planted
// checklist still carries under its row.
test("a row closed without evidence is still refused, and the refusal names the row, the gap and the closer (1.2)", async () => {
	const f = planted();
	const answer = await f.close.execute("close-3", { action: "close", change: CHANGE, row: "1.1", evidence: "" });
	const body = bodyOf(answer);
	assert(answer.details.refused === true, "a tick without evidence was allowed: " + body.slice(0, 300));
	assert(body.includes('refusing to tick "1.1"'), "the refusal does not name the row it refused: " + body.slice(0, 400));
	assert(/no evidence/.test(body), "the refusal does not say what the call lacks: " + body.slice(0, 400));
	assert(/openspec \{ action: "close"/.test(body), "the refusal does not name the closer to send: " + body.slice(0, 400));
	assert(answer.details.row === "1.1", "the refusal answer does not carry the row number: " + JSON.stringify(answer.details).slice(0, 200));
	assert(!/Verify/.test(body), "the refusal quotes a criterion: " + body.slice(0, 400));
	const tasks = readFileSync(join(f.change, "tasks.md"), "utf8");
	assert(tasks.indexOf("- [ ] 1.1") !== -1, "the refused close ticked the row: " + tasks.slice(0, 300));
});
