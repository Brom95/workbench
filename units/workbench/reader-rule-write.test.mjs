// Rows 1.1 and 1.3 of a-readers-message-becomes-work-or-a-rule.
// A message the reader sends while a run is working has to land somewhere a later run can read: a row in an open
// change, a rule in a rules file, or a new change proposal. This suite guards the middle of those three - the
// writing tool appending a rule to the file the call names, creating it when the project holds none.
// Red first (2026-11-26, before the code): the writing tool answered
//   «openspec_write: action is "artifact" or "row", not "rule"»
// and wrote no file, and a call that left out `change` was refused outright: "Invalid input for openspec_write:
// path [\"change\"]: Expected string, got undefined".
//   bun test units/workbench/reader-rule-write.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const RULE = "A message the reader sends during work becomes a row in an open change, a rule in a rules file, or a new change proposal, and the run says which one.";

function scratch() {
	return mkdtempSync(join(tmpdir(), "reader-rule-"));
}

function writeTool(root) {
	const tool = buildTools(makeDeps({ cwd: () => root }), makeWorkState()).find((t) => t.name === "openspec_write");
	return tool;
}

function body(res) { return (res.content || []).map((c) => String(c.text || "")).join("\n"); }

test("action rule creates the rules file a project does not have and writes the sentence into it", async () => {
	const root = scratch();
	const res = await writeTool(root).execute("rr-1", { action: "rule", file: "AGENTS.md", rule: RULE });
	const text = body(res);
	const path = join(root, "AGENTS.md");
	assert(existsSync(path), "the call named AGENTS.md and the project has no rules file to append to: " + text);
	const written = readFileSync(path, "utf8");
	assert(written.includes(RULE), "the sentence the reader wrote is not in the file the call named: " + written);
	assert.equal((res.details || {}).wrote, true, "the answer says a rule was written: " + JSON.stringify(res.details));
	rmSync(root, { recursive: true, force: true });
});

test("a rule the file already carries is refused and the file keeps one copy", async () => {
	const root = scratch();
	const tool = writeTool(root);
	await tool.execute("rr-2a", { action: "rule", file: "AGENTS.md", rule: RULE });
	const again = await tool.execute("rr-2b", { action: "rule", file: "AGENTS.md", rule: "  - " + RULE + "  " });
	const text = body(again);
	assert(/already/.test(text), "the second call repeats a rule the file carries and was accepted: " + text);
	const written = readFileSync(join(root, "AGENTS.md"), "utf8");
	const copies = written.split("\n").filter((l) => l.replace(/^\s*[-*]\s+/, "").replace(/\s+/g, " ").trim() === RULE).length;
	assert.equal(copies, 1, "the rule was written twice into " + join(root, "AGENTS.md") + ": " + JSON.stringify(written));
	assert.equal((again.details || {}).wrote, false, "the refusal says nothing was written: " + JSON.stringify(again.details));
	rmSync(root, { recursive: true, force: true });
});

test("a rule call that names no file says which argument it wants and writes nothing", async () => {
	const root = scratch();
	const res = await writeTool(root).execute("rr-3", { action: "rule", rule: RULE });
	const text = body(res);
	assert(/file/.test(text), "the refusal does not name the argument it needs: " + text);
	assert(!existsSync(join(root, "AGENTS.md")), "a refused rule call wrote a file anyway: " + text);
	assert.equal((res.details || {}).wrote, false, "the answer says nothing was written: " + JSON.stringify(res.details));
	rmSync(root, { recursive: true, force: true });
});

test("a rule lands in the rules file the call names under the root the call resolves", async () => {
	const root = scratch();
	const res = await writeTool(root).execute("rr-4", { action: "rule", file: "notes/RULES.md", rule: RULE });
	const path = join(root, "notes", "RULES.md");
	assert(existsSync(path), "the call named notes/RULES.md under the resolved root and nothing stands there: " + body(res));
	assert(readFileSync(path, "utf8").includes(RULE), "the file holds no rule: " + path);
	rmSync(root, { recursive: true, force: true });
});
