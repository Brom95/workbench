// Row 1.2 of the-tool-surface-answers-its-own-failures: the workflow tools this repository registers read an
// action's arguments from one place, and the refusal that remains quotes the shape it accepts.
//
// Red first (2026-11-29, before the code): the reading tool answered
//   openspec_read: "change" arrived at the top level of the call; an action's own arguments belong under args
// while the change tool answered a nested call with
//   Validation failed for tool "openspec_change": - change: missing
// - two tools of one family, two shapes, and 42 refusals in one session record.
//
//   bun test units/workbench/workflow-call-shape.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const TASKS = "# Tasks\n\n## 1. A group\n\n- [ ] 1.1 The row a shape test reads\n  Verify: a call answered the same way from either level\n";

function scratchProject() {
	const root = mkdtempSync(join(tmpdir(), "call-shape-"));
	mkdirSync(join(root, "openspec", "changes", "the-shape-change"), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", "the-shape-change", "tasks.md"), TASKS);
	const deps = makeDeps({ cwd: () => root });
	const toolsByName = buildTools(deps, makeWorkState());
	return {
		root,
		call: (name, params) => toolsByName.find((t) => t.name === name).execute("shape-1", params),
	};
}

function body(res) { return (res.content || []).map((c) => String(c.text || "")).join("\n"); }

test("the reading tool answers the same question whether the action's argument sits beside it or under args (1.2)", async () => {
	const p = scratchProject();
	const flat = body(await p.call("openspec_read", { action: "rows", change: "the-shape-change" }));
	const nested = body(await p.call("openspec_read", { action: "rows", args: { change: "the-shape-change" } }));
	assert(flat.indexOf("1.1 The row a shape test reads") !== -1, `the flat call did not read the change: ${flat.slice(0, 240)}`);
	assert(nested.indexOf("1.1 The row a shape test reads") !== -1, `the nested call did not read the change: ${nested.slice(0, 240)}`);
	assert(flat.replace(/\s+/g, " ").trim() === nested.replace(/\s+/g, " ").trim(), `the two levels answered differently:\nflat: ${flat.slice(0, 200)}\nnested: ${nested.slice(0, 200)}`);
});

test("the change tool takes its own arguments from either level and a refusal quotes the accepted shape (1.2)", async () => {
	const p = scratchProject();
	const nested = body(await p.call("openspec_change", { action: "archive", args: { change: "the-shape-change" } }));
	assert(nested.indexOf("openspec_change") === 0, `the nested call was not answered by the tool: ${nested.slice(0, 240)}`);
	assert(/confirm/i.test(nested), `the refusal for a missing confirm does not say what the call still needs: ${nested.slice(0, 300)}`);
	const missing = body(await p.call("openspec_change", { action: "new" }));
	assert(missing.indexOf("openspec_change") === 0, `the tool let a shape refusal come from elsewhere: ${missing.slice(0, 200)}`);
	assert(/\{ action: "new", change:/.test(missing), `the refusal does not quote a shape the next call can copy: ${missing.slice(0, 300)}`);
});

test("the work tool answers the row question from either level", async () => {
	const p = scratchProject();
	const flat = body(await p.call("openspec_work", { action: "next", change: "the-shape-change" }));
	const nested = body(await p.call("openspec_work", { action: "next", args: { change: "the-shape-change" } }));
	assert(flat.indexOf("the-shape-change") !== -1, `the flat call missed the change: ${flat.slice(0, 200)}`);
	assert(nested.indexOf("the-shape-change") !== -1, `the nested call missed the change: ${nested.slice(0, 200)}`);
});
