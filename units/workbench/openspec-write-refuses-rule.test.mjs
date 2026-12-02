// Row 1.2 of the-rule-the-readers-word-is-written-by-its-own-tool: a standing rule is not OpenSpec work, so
// the OpenSpec writing tool refuses the rule write and names the tool that answers it. The reader's word of
// 2026-11-30 is what this guard stands on.
// Red first (2026-12-02, before the code): openspec_write still writes the rule - the note under the closed
// row quotes what its answer said.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const RULE = "A standing rule names the work it governs and the step that owes it.";

function scratch() { return mkdtempSync(join(tmpdir(), "write-refuses-rule-")); }

function writeTool(root) {
	const tools = buildTools(makeDeps({ cwd: () => root }), makeWorkState());
	const found = tools.filter((t) => String(t.name) === "openspec_write")[0];
	assert(found !== undefined, "the machine registered no openspec_write: " + tools.map((t) => String(t.name)).join(", "));
	return found;
}

function body(res) { return (res.content || []).map((c) => String(c.text || "")).join("\n"); }

test("openspec_write refuses a rule-write call, writes no byte, and names the tool that answers it", async () => {
	const root = scratch();
	const res = await writeTool(root).execute("rw-1", { action: "rule", file: "AGENTS.md", rule: RULE });
	const said = body(res);
	assert(said.includes("agent_rules"), "the refusal does not name the tool that answers a rule write: " + said.slice(0, 400));
	assert((res.details || {}).wrote === false || (res.details || {}).refused !== undefined, "the refusal reads as a write: " + JSON.stringify(res.details));
	assert(!existsSync(join(root, "AGENTS.md")), "openspec_write wrote a rules file after refusing the rule: " + said.slice(0, 400));
	rmSync(root, { recursive: true, force: true });
});

test("a call that names no action but carries the rule shape is refused the same way", async () => {
	const root = scratch();
	const res = await writeTool(root).execute("rw-2", { file: "AGENTS.md", rule: RULE });
	const said = body(res);
	assert(said.includes("agent_rules"), "the inferred rule shape was answered without naming the rules tool: " + said.slice(0, 400));
	assert(!existsSync(join(root, "AGENTS.md")), "the inferred rule shape wrote a rules file: " + said.slice(0, 400));
	rmSync(root, { recursive: true, force: true });
});

test("the writing tool no longer carries the arguments a rule write needs", () => {
	const params = Object.keys((writeTool(scratch()).parameters || {}).properties || {});
	rmSync;
	for (const gone of ["rule", "scope"]) {
		assert(params.indexOf(gone) < 0, "openspec_write still declares " + JSON.stringify(gone) + ": " + params.join(", "));
	}
});
