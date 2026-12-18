// Row 1.1 of the-rule-the-readers-word-is-written-by-its-own-tool.
// A standing rule is written by a tool that answers no OpenSpec question: the call names its place by target
// and carries one rule sentence, a rules file that does not exist is created with a rules heading, a rule the
// file already carries is refused, a call that names no target is refused, and the answer carries how many
// rules the file now holds.
// Red first (2026-12-02, before the code was written): the machine registers no such tool, so every case here
// fails on the missing door - the note under the closed row quotes the failure this run printed.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const RULE = "A standing rule written for a run of this machine names the work it governs and the step that owes it.";

function scratch() { return mkdtempSync(join(tmpdir(), "agent-rules-")); }

function rulesTool(root) {
	const tools = buildTools(makeDeps({ cwd: () => root }), makeWorkState());
	const found = tools.filter((t) => String(t.name) === "agent_rules")[0];
	assert(found !== undefined, "the machine registered no agent_rules: " + tools.map((t) => String(t.name)).join(", "));
	return found;
}

function body(res) { return (res.content || []).map((c) => String(c.text || "")).join("\n"); }

test("the rules tool creates the rules file a project does not have and names the path it wrote", async () => {
	const root = scratch();
	const res = await rulesTool(root).execute("ar-1", { action: "write", target: "project", rule: RULE });
	const said = body(res);
	const path = join(root, "AGENTS.md");
	assert(existsSync(path), "the call targeted the project and no rules file stands there: " + said);
	const written = readFileSync(path, "utf8");
	assert(written.includes(RULE), "the sentence the call carried is not in " + path + ": " + written);
	assert.equal((res.details || {}).wrote, true, "the answer does not say a rule was written: " + JSON.stringify(res.details));
	assert(said.includes(path), "the answer does not name the file it wrote: " + said.slice(0, 300));
	rmSync(root, { recursive: true, force: true });
});

test("a rule the file already carries is refused and the file keeps one copy", async () => {
	const root = scratch();
	const tool = rulesTool(root);
	await tool.execute("ar-2a", { action: "write", target: "project", rule: RULE });
	const again = await tool.execute("ar-2b", { action: "write", target: "project", rule: "  - " + RULE + "  " });
	const said = body(again);
	assert(/already/.test(said), "the second call repeats a rule the file carries and was accepted: " + said);
	assert.equal((again.details || {}).wrote, false, "the duplicate refusal says a rule was written: " + JSON.stringify(again.details));
	const copies = readFileSync(join(root, "AGENTS.md"), "utf8").split("\n").filter((l) => l.replace(/^\s*[-*]\s+/, "").replace(/\s+/g, " ").trim() === RULE).length;
	assert.equal(copies, 1, "the rule was written twice into " + join(root, "AGENTS.md") + ": " + JSON.stringify(readFileSync(join(root, "AGENTS.md"), "utf8")));
	rmSync(root, { recursive: true, force: true });
});

test("a rule write that names no target names the argument it wants and writes nothing", async () => {
	const root = scratch();
	const res = await rulesTool(root).execute("ar-3", { action: "write", rule: RULE });
	const said = body(res);
	assert(/target/.test(said), "the refusal does not name the argument it needs: " + said);
	assert.equal((res.details || {}).wrote, false, "a refused rule write reported a write: " + JSON.stringify(res.details));
	assert(!existsSync(join(root, "AGENTS.md")), "a refused rule write created a rules file anyway: " + said);
	rmSync(root, { recursive: true, force: true });
});

test("the answer of a rule write carries the count of rules the file now holds", async () => {
	const root = scratch();
	const tool = rulesTool(root);
	await tool.execute("ar-4a", { action: "write", target: "project", rule: RULE });
	const res = await tool.execute("ar-4b", { action: "write", target: "project", rule: "A second rule for the same file names the step a run is in." });
	const said = body(res);
	const details = res.details || {};
	assert.equal(typeof details.rules, "number", "the answer carries no count of the rules the file now holds: " + JSON.stringify(details));
	assert.equal(details.rules, 2, "the count beside the second write is not the number of rules " + join(root, "AGENTS.md") + " now holds: " + JSON.stringify(details));
	assert(said.includes("2"), "the written answer prints no rule count: " + said.slice(0, 400));
	rmSync(root, { recursive: true, force: true });
});

test("a rule line carrying non-Latin script is refused and nothing is written", async () => {
	const root = scratch();
	const tool = rulesTool(root);
	// The rule text carries non-Latin script - "pravilo" in Cyrillic, built from code points so this file's own text
	// holds no Russian (row 2.1 of the-repositories-hold-no-russian-except-data-under-test).
	const nonLatinRule = String.fromCodePoint(0x43f, 0x440, 0x430, 0x432, 0x438, 0x43b, 0x43e);
	const res = await tool.execute("ar-5", { action: "write", target: "project", rule: nonLatinRule });
	const said = body(res);
	assert(/English/.test(said), "the refusal does not name the language the rule must stand in: " + said);
	assert.equal((res.details || {}).wrote, false, "a refused non-Latin rule write reported a write: " + JSON.stringify(res.details));
	assert(!existsSync(join(root, "AGENTS.md")), "a refused non-Latin rule write created a rules file anyway: " + said);
	rmSync(root, { recursive: true, force: true });
});
