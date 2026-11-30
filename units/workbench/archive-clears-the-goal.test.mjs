// Row 2.1 of the-goal-follows-his-approval-and-the-archive: the archive clears the goal of the change it moves.
// Red-first names what the code did before this row: the archive moved the record with the goal held active -
// measured 2026-11-30 in this repository's own archive, where
// openspec/changes/archive/2026-11-30-no-analysis-is-offered-to-a-run-unasked/work.json carries
// goal.state "active", set_by "agent", set_at "2026-11-30T12:59:42Z" after the move.
//
// Run: bun test --timeout 30000 units/workbench/archive-clears-the-goal.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync, renameSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const CHANGE = "a-finished-change-with-a-goal";
const ARCHIVED = "2026-11-30-" + CHANGE;
const TASKS = "# Tasks\n\n## 1. Work\n\n- [x] 1.1 The row is closed.\n  Verify: it was measured.\n  Measured 2026-11-30: the case named it and passed.\n";
const PROPOSAL = "# Why\n\nThe change did its work.\n";

// The goal shapes the three cases plant: an armed goal the agent's own hand set, a rest the reader's hand set,
// and no record at all.
const GOALS = {
	active: { state: "active", reason: "the work is carried on: the closing of row 1.1", at: "2026-11-30", set_at: "2026-11-30T12:59:42Z", set_by: "agent", holder: "a-session-that-finished", history: [] },
	rest: { state: "paused", reason: "the reader asked to stop it", at: "2026-11-30", set_at: "2026-11-30T13:04:11Z", set_by: "the reader", holder: "a-session-that-stopped", history: [] },
};

function fixture(goal) {
	const root = mkdtempSync(join(tmpdir(), "archive-clears-goal-"));
	const dir = join(root, "openspec", "changes", CHANGE);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "proposal.md"), PROPOSAL);
	writeFileSync(join(dir, "tasks.md"), TASKS);
	if (goal) writeFileSync(join(dir, "work.json"), JSON.stringify({ goal: goal, tasks: { "1.1": { files: ["units/workbench/index.ts"], notes: [] } } }, null, 2) + "\n");
	return root;
}

// The CLI the fixture answers with: the archive moves the directory, as the real one does, and nothing else -
// no capability is promised by the proposal, so no delta is asked for.
function ask(root, logs) {
	const runs = [];
	const deps = makeDeps({
		cwd: () => root,
		log: (line) => { logs.push(String(line)); },
		runCli: (argv) => {
			runs.push(argv);
			renameSync(join(root, "openspec", "changes", CHANGE), join(root, "openspec", "changes", "archive", ARCHIVED));
			return Promise.resolve({ code: 0, stdout: JSON.stringify({ archive: { change: CHANGE, archivedAs: ARCHIVED, specsUpdated: true } }), stderr: "", killed: false, failedToStart: null });
		},
	});
	mkdirSync(join(root, "openspec", "changes", "archive"), { recursive: true });
	const tool = buildTools(deps, makeWorkState()).filter((t) => t.name === "openspec_change")[0];
	return tool.execute("call-1", { action: "archive", change: CHANGE, confirm: CHANGE }).then((res) => ({
		text: (res.content || []).map((c) => String(c.text || "")).join("\n"),
		details: res.details || {},
		runs: runs,
	}));
}

function readMoved(root) {
	const file = join(root, "openspec", "changes", "archive", ARCHIVED, "work.json");
	if (!existsSync(file)) return null;
	return JSON.parse(readFileSync(file, "utf8"));
}

test("an archive moves an active goal into the record's cleared trail and names the change in the log", async () => {
	const logs = [];
	const root = fixture(GOALS.active);
	const answer = await ask(root, logs);
	const record = readMoved(root);
	assert.ok(record, "the moved record was not written at all: " + answer.text.slice(0, 300));
	assert.ok(!record.goal, "the moved record still holds a goal of its own: " + JSON.stringify(record.goal));
	const trail = record.cleared_goal || [];
	assert.ok(trail.length >= 1, "the cleared trail holds nothing: " + JSON.stringify(record));
	const last = trail[trail.length - 1];
	assert.equal(last.state, "active", "the trail does not end with the state the record held: " + JSON.stringify(trail));
	assert.equal(last.set_by, "agent", "the cleared entry lost the hand that set it: " + JSON.stringify(last));
	assert.equal(last.set_at, "2026-11-30T12:59:42Z", "the cleared entry lost the moment it was set: " + JSON.stringify(last));
	const line = logs.filter((l) => /the archive of .* cleared the goal/.test(l));
	assert.equal(line.length, 1, "the machine's log says nothing about the goal the archive cleared: " + logs.join(" | "));
	assert.ok(line[0].includes(CHANGE), "the log line does not name the change whose goal was cleared: " + line[0]);
	assert.ok(line[0].includes("active"), "and it does not name the state it cleared: " + line[0]);
	assert.match(answer.text, /cleared the goal/, "the answer says nothing about the clearing: " + answer.text.slice(0, 400));
	assert.equal(answer.details.goalCleared, "active", "the answer carries no cleared goal in its details: " + JSON.stringify(answer.details));
});

test("a rest the reader's own hand set is cleared by the archive with that hand named", async () => {
	const logs = [];
	const root = fixture(GOALS.rest);
	const answer = await ask(root, logs);
	assert.match(answer.text, /cleared the goal .*paused, set by the reader/, "the answer does not name the rest it cleared: " + answer.text.slice(0, 400));
	const record = readMoved(root);
	assert.ok(record && !record.goal, "the moved record still holds the rest: " + JSON.stringify(record && record.goal));
	const trail = record.cleared_goal || [];
	const last = trail[trail.length - 1];
	assert.ok(last && last.state === "paused", "the cleared trail does not carry the rest the record held: " + JSON.stringify(trail));
	assert.equal(last.set_by, "the reader", "the cleared entry lost the hand that set it: " + JSON.stringify(last));
	assert.ok(logs.some((l) => /the archive of .* cleared the goal it held - paused, set by the reader/.test(l)), "the log does not name the hand the rest was set by: " + logs.join(" | "));
});

test("a change that holds no work record is moved as it stands, and no record is written for it", async () => {
	const logs = [];
	const root = fixture(null);
	const answer = await ask(root, logs);
	const moved = join(root, "openspec", "changes", "archive", ARCHIVED);
	const invented = join(moved, "work.json");
	const inventedText = existsSync(invented) ? readFileSync(invented, "utf8") : "";
	assert.ok(existsSync(moved), "the fixture's archive moved nothing: " + answer.text.slice(0, 200));
	assert.ok(!existsSync(invented), "a work record was invented for a change that held none: " + inventedText.slice(0, 200));
	assert.match(answer.text, /no goal to clear/, "the answer does not say the change held no goal: " + answer.text.slice(0, 400));
	assert.ok(!logs.some((l) => /cleared the goal/.test(l)), "the log claims a clearing that never happened: " + logs.join(" | "));
});
