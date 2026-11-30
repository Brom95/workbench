// Row 1.8 of rules-are-complied-with-and-reconciled-at-every-boundary: a change whose own writing names no
// reading beyond its checkout cannot have a row closed. The reader's word of 2026-11-30 is "Делай все" over the
// gate this row names, written into the change on 2026-11-30 as "The close of a row refuses while the change names
// no reading beyond its own checkout". The explore stage owes a reading that came from outside the tree - a web
// source, this machine's own records, the installed machine - and the close is where a change that never paid it
// can still be stopped. Every file this test writes is planted under a scratch root; the live rules file of this
// machine is named nowhere in it.
//
//   bun test units/workbench/openspec-close-research-gate.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const NL = String.fromCharCode(10);
const CHANGE = "the-planted-change-without-a-reading";
const TASKS = "# Tasks" + NL + NL + "## 1. A group" + NL + NL + "- [ ] 1.1 A row that wants closing" + NL + "  Verify: a planted test ran and said what it printed." + NL;

function planted() {
	const root = mkdtempSync(join(tmpdir(), "close-gate-"));
	const change = join(root, "openspec", "changes", CHANGE);
	mkdirSync(join(change, "specs"), { recursive: true });
	writeFileSync(join(root, "openspec", "projects.json"), JSON.stringify({ defaultStore: "root", stores: { root: { path: "." } } }, null, 2) + NL);
	writeFileSync(join(change, "tasks.md"), TASKS);
	writeFileSync(join(change, "proposal.md"), "# Proposal: The planted change" + NL + NL + "## Why" + NL + NL + "A reason read off the checkout alone." + NL + NL + "## What Changes" + NL + NL + "- One planted row is worked." + NL + NL + "## Capabilities" + NL + NL + "### New Capabilities" + NL + NL + "- none." + NL + NL + "### Modified Capabilities" + NL + NL + "- planning-tools: a planted requirement is added." + NL + NL + "## Impact" + NL + NL + "- The planted files." + NL);
	writeFileSync(join(change, "work.json"), JSON.stringify({ change: CHANGE, rows: [] }) + NL);
	const calls = [];
	const tools = buildTools(makeDeps({ cwd: () => root, log: (line) => calls.push(String(line)) }), makeWorkState());
	const named = (name) => { const tool = tools.filter((t) => t.name === name)[0]; assert(tool !== undefined, "no " + name + " tool was registered: " + tools.map((t) => t.name).join(", ")); return tool; };
	return { calls, change, close: named("openspec_close"), root, work: named("openspec_work") };
}

function bodyOf(answer) {
	return String(((answer && answer.content) || [])[0] ? answer.content[0].text : answer);
}

test("the close of a row is refused while the change names no reading beyond its own checkout (1.8)", async () => {
	const f = planted();
	const answer = await f.close.execute("close-1", { change: CHANGE, row: "1.1", evidence: "Measured: the planted test ran and printed 2 pass 0 fail." });
	const body = bodyOf(answer);
	assert(answer.details.refused === true, "the close of a change that names no reading beyond its checkout was allowed: " + body.slice(0, 400));
	assert(/no reading beyond/i.test(body), "the refusal does not say what is missing: " + body.slice(0, 400));
	assert(/web_search|run_measure|journal|installed/.test(body), "the refusal names no ask that would pay the reading: " + body.slice(0, 500));
	const tasks = readFileSync(join(f.change, "tasks.md"), "utf8");
	assert(tasks.indexOf("- [ ] 1.1") !== -1, "the refused close ticked the row anyway: " + tasks.slice(0, 300));
	const record = readFileSync(join(f.change, "work.json"), "utf8");
	assert(record.indexOf("1.1") === -1, "the refused close wrote the row into the work record: " + record.slice(0, 300));
});

test("the same row closes once the change's record carries a reading named beyond the checkout (1.8)", async () => {
	const f = planted();
	const noted = await f.work.execute("note-1", { action: "note", change: CHANGE, row: "1.1", reason: "the explore stage's reading beyond the checkout", notes: ["Read on 2026-11-30 through Yandex: what a reusable skill carries beside a tool - https://example.com/agent-skills - and the answer names the engine and the day."] });
	assert(noted && bodyOf(noted).length > 0, "the note that pays the reading wrote nothing: " + bodyOf(noted));
	const answer = await f.close.execute("close-2", { change: CHANGE, row: "1.1", evidence: "Measured: the planted test ran and printed 2 pass 0 fail." });
	const body = bodyOf(answer);
	assert(answer.details.refused !== true, "the row stayed refused after the record carried a named reading: " + body.slice(0, 500));
	const tasks = readFileSync(join(f.change, "tasks.md"), "utf8");
	assert(tasks.indexOf("- [x] 1.1") !== -1, "the close did not tick the row: " + tasks.slice(0, 300));
});
