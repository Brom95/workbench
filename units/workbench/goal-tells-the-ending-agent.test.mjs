// Row 1 of the-goal-asks-an-interruption-reason-before-a-run-ends, under the reader's word of 2026-12-12:
// «the goal must not let a run end unless an interruption reason is explicitly given and the report is not
// such a reason… the goal must tell the ending agent explicitly that the work is not yet finished». Red first: the mark of an
// unannounced end is spent by the next run, and the ending agent is told nothing at the moment it ends.
//
// Run: bun test --timeout 30000 units/workbench/goal-tells-the-ending-agent.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { default as activate } from "./index.ts";

function project() {
	const root = mkdtempSync(join(tmpdir(), "goal-end-test-"));
	const dir = join(root, "openspec", "changes", "delta-change");
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "tasks.md"), "- [ ] 1.2 the row the run was left on\n- [ ] 1.3 another open row\n");
	writeFileSync(join(dir, "work.json"), JSON.stringify({
		goal: { state: "active", reason: "the reader asked for the loop", at: "2026-12-12", set_by: "agent", holder: "test-session" },
		stages: { explore: { state: "approved", at: "2026-12-12", set_at: "2026-12-12T09:00:00Z", set_by: "the reader", reason: "the reader's word" } },
	}));
	return root;
}

test("a run that ends with open rows under an active goal tells the ending agent the work is not finished", async () => {
	const root = project();
	const sent = [];
	const logs = [];
	const handlers = {};
	const pi = {
		registerTool: () => undefined,
		on: (name, h) => { (handlers[name] = handlers[name] || []).push(h); },
		sendMessage: (message, options) => { sent.push({ message, options }); },
	};
	activate(pi, { cwd: () => root, log: (line) => { logs.push(String(line)); } });
	for (const h of handlers.agent_settled || []) {
		await h({ type: "agent_settled", outcome: {} }, { cwd: root });
	}
	const told = sent.map((s) => String((s.message && s.message.content) || "")).join("\n");
	assert.ok(sent.length > 0, "the ending agent is told nothing: the mark is spent by the next run and no message reaches the run that ended; sent: " + JSON.stringify(sent) + " | logs: " + logs.join(" | "));
	assert.match(told, /not finished/i, "the message tells the ending agent the work is not finished: " + told.slice(0, 400));
	assert.match(told, /1\.2/, "the message names the open row the run was left on: " + told.slice(0, 400));
	rmSync(root, { recursive: true, force: true });
});
