// Rows 1.1, 1.2, 2.1 and 2.2 of a-checklist-rewrite-refuses-to-drop-rows: a whole-file rewrite of a change's
// checklist cannot lose a row that checklist already holds, and the rewrite that carries the rows whole says the
// record beside the checklist was checked against it.
//   bun test --timeout 30000 units/workbench/tasks-rewrite-keeps-rows.test.mjs
//
// The fixture rows are copied from the checklist shape the writing tool already writes and reads
// (units/workbench/workbench.wiring.test.mjs "the writing tool writes the four artifacts ..."): a closed row with
// its Verify line and its Measured line, an open row with its Verify line.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps } from "./index.ts";

const CHANGE = "rewrite-guard-change";
const HELD = [
	"# Tasks",
	"",
	"## 1. The tool exists",
	"",
	"- [x] 1.1 The tool answers what it writes.",
	"  Verify: `bun test` names the case that closed it.",
	"  Measured 2026-11-25: 3 pass 0 fail over the tool's own cases.",
	"",
	"- [ ] 1.2 A row still open waits for its work.",
	"  Verify: the test named in the row runs red first.",
	"",
].join("\n");

// Row 1.1 of the-goal-follows-his-approval-and-the-archive: the rewrite cases stand on a change his word has
// cleared - the gate over a change he has not approved is proved in goal-arms-on-approved-propose.test.mjs.
const APPROVED_STAGES = JSON.stringify({
	stages: {
		explore: { state: "approved", at: "2026-11-17", set_at: "2026-11-17T09:00:00Z", set_by: "the reader", reason: "the reader's word, recorded by the tool" },
		propose: { state: "approved", at: "2026-11-17", set_at: "2026-11-17T09:05:00Z", set_by: "the reader", reason: "the reader's word, recorded by the tool" },
	},
});

function project(opts) {
	const o = opts || {};
	const root = mkdtempSync(join(tmpdir(), "rewrite-guard-project-"));
	const dir = join(root, "openspec", "changes", CHANGE);
	mkdirSync(dir, { recursive: true });
	if (o.tasks !== undefined) writeFileSync(join(dir, "tasks.md"), o.tasks);
	// A fixture that names its own record still stands on his word unless it says it does not (approved: false).
	let record = o.work === undefined ? APPROVED_STAGES : (o.work === false ? "" : o.work);
	if (typeof record === "string" && record !== "" && o.approved !== false) {
		const held = JSON.parse(record);
		if (!held.stages) held.stages = JSON.parse(APPROVED_STAGES).stages;
		record = JSON.stringify(held);
	}
	writeFileSync(join(dir, "work.json"), record);
	return root;
}

function writeTool() {
	const dir = mkdtempSync(join(tmpdir(), "rewrite-guard-deps-"));
	const deps = makeDeps({
		cwd: () => dir,
		stateFile: join(dir, "state.json"),
		runCli: async () => ({ code: 0, stdout: "{\"ok\":true}", stderr: "", killed: false, failedToStart: null }),
	});
	const w = buildTools(deps).find((t) => t.name === "openspec_write");
	assert.ok(w, "the writing tool is built");
	return { tool: w, answer: (res) => (res.content || []).map((c) => String(c.text || "")).join("\n") };
}

const taskLine = (id, done, title) => "- [" + (done ? "x" : " ") + "] " + id + " " + title;

test("a checklist rewrite that would drop a closed row is refused and names that row (1.1)", async () => {
	const root = project({ tasks: HELD });
	const { tool, answer } = writeTool();
	// The shape of the incident: a second heading added by a whole-file write that stops carrying the closed row.
	const NEW = ["# Tasks", "", "## 1. The tool exists", "", taskLine("1.2", false, "A row still open waits for its work."), "  Verify: the test named in the row runs red first.", "", "## 2. The heading the rewrite meant to add", "", taskLine("2.1", false, "A new row."), "  Verify: the tool writes.", ""].join("\n");
	const res = await tool.execute("drop-closed", { change: CHANGE, action: "artifact", kind: "tasks", content: NEW, project: root });
	const out = answer(res);
	assert.ok(res.details && res.details.refused && !res.details.created, "the losing rewrite must be refused, got: " + JSON.stringify(res.details || {}).slice(0, 240) + " / " + out.slice(0, 240));
	assert.equal(readFileSync(join(root, "openspec", "changes", CHANGE, "tasks.md"), "utf8"), HELD, "a refused rewrite writes no byte");
	assert.ok(out.includes("1.1"), "the refusal names the row number it would lose: " + out.slice(0, 400));
	assert.match(out, /closed/i, "and says the row it would lose was closed: " + out.slice(0, 400));
	assert.ok(out.includes("`bun test` names the case that closed it."), "and quotes that row's Verify line: " + out.slice(0, 500));
	assert.ok(out.includes("Measured 2026-11-25"), "and quotes the evidence the row carries: " + out.slice(0, 500));
	rmSync(root, { recursive: true, force: true });
});

test("a checklist rewrite that would drop an open row is refused the same way (1.2)", async () => {
	const root = project({ tasks: HELD });
	const { tool, answer } = writeTool();
	const NEW = ["# Tasks", "", "## 1. The tool exists", "", taskLine("1.1", true, "The tool answers what it writes."), "  Verify: `bun test` names the case that closed it.", "  Measured 2026-11-25: 3 pass 0 fail over the tool's own cases.", ""].join("\n");
	const res = await tool.execute("drop-open", { change: CHANGE, action: "artifact", kind: "tasks", content: NEW, project: root });
	const out = answer(res);
	assert.ok(res.details && res.details.refused && !res.details.created, "an open row is protected too, got: " + out.slice(0, 240));
	assert.equal(readFileSync(join(root, "openspec", "changes", CHANGE, "tasks.md"), "utf8"), HELD, "a refused rewrite writes no byte");
	assert.ok(out.includes("1.2"), "the refusal names the open row it would lose: " + out.slice(0, 400));
	rmSync(root, { recursive: true, force: true });
});

test("a rewrite that carries every row number is accepted: a retitle and a new group are not drops (1.2)", async () => {
	const root = project({ tasks: HELD });
	const { tool, answer } = writeTool();
	const NEW = ["# Tasks", "", "## 1. The tool exists", "", taskLine("1.1", true, "The tool answers what it writes, retitled."), "  Verify: `bun test` names the case that closed it.", "  Measured 2026-11-25: 3 pass 0 fail over the tool's own cases.", "", "## 2. The heading the rewrite meant to add", "", taskLine("1.2", false, "A row still open waits for its work, moved under the new heading."), "  Verify: the test named in the row runs red first.", "", taskLine("2.1", false, "A new row, carrying its own criterion."), "  Verify: the tool writes.", ""].join("\n");
	const res = await tool.execute("keep-rows", { change: CHANGE, action: "artifact", kind: "tasks", content: NEW, project: root });
	const out = answer(res);
	assert.ok(res.details && res.details.created, "a rewrite that keeps the row numbers is written, got: " + out.slice(0, 300));
	assert.match(out, /1\/3 closed, 2 open of 3/, "the answer carries the counts of the file it wrote: " + out.slice(0, 400));
	rmSync(root, { recursive: true, force: true });
});

test("a checklist the change does not hold yet is written whole, with no guard to pass (1.2)", async () => {
	const root = project({});
	const { tool, answer } = writeTool();
	const NEW = "# Tasks\n\n## 1. A first group\n\n" + taskLine("1.1", false, "The first row of a fresh checklist.") + "\n  Verify: the tool writes.\n";
	const res = await tool.execute("fresh", { change: CHANGE, action: "artifact", kind: "tasks", content: NEW, project: root });
	assert.ok(res.details && res.details.created, "a fresh checklist is written as it was: " + answer(res).slice(0, 240));
	rmSync(root, { recursive: true, force: true });
});

test("an accepted rewrite names the record it checked beside the checklist, and any entry whose row is gone (2.1, 2.2)", async () => {
	const root = project({
		tasks: HELD,
		work: JSON.stringify({ goal: { state: "active", reason: "holding the change", at: "2026-11-26", holder: "s" }, tasks: { "1.1": { files: ["units/workbench/openspec-core.js"], notes: [] }, "2.9": { files: [], notes: ["An entry left by a checklist that has since been rewritten."] } } }),
	});
	const { tool, answer } = writeTool();
	const NEW = [HELD.replace(/\n$/, ""), "", "## 2. The heading the rewrite meant to add", "", taskLine("2.1", false, "A new row, carrying its own criterion."), "  Verify: the tool writes.", ""].join("\n");
	const res = await tool.execute("record-check", { change: CHANGE, action: "artifact", kind: "tasks", content: NEW, project: root });
	const out = answer(res);
	assert.ok(res.details && res.details.created, "the rewrite is accepted: it carries the rows whole, got: " + out.slice(0, 240));
	assert.match(out, /record/i, "the answer says the record beside the checklist was checked: " + out.slice(0, 600));
	assert.ok(out.includes("2.9"), "and it names the record entry whose row the new checklist does not hold: " + out.slice(0, 600));
	rmSync(root, { recursive: true, force: true });
});
