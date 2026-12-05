// Rows 3.1-3.3 of the-machine-arms-the-goal-and-the-goal-carries-the-run: the row the boundary hands arms the
// record that holds no goal, and every write that moves a goal names the hand that moved it.
//
// Today's answer, read from units/workbench/index.ts (boundaryContinue) and units/workbench/openspec-core.js:
// the hand of a row writes nothing into the record, so a change the machine is working carries
//   goal: none recorded for this change
// and the goal a row close brings back to active is written by goalReturned(doc.goal, o, ...) with o.setBy unset,
// so the record names no hand for it at all (openspec-core.js:1538, 1541).
//
// Run: bun test --timeout 30000 units/workbench/the-machine-arms-the-goal-of-the-row-it-hands.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { boundaryContinue, makeDeps, makeWorkState } from "./index.ts";
import core from "./openspec-core.js";

const TASKS = [
	"# Tasks",
	"",
	"## 1. A group",
	"",
	"- [ ] 1.1 The row the boundary hands",
	"  Verify: the case names it and passes.",
	"- [ ] 1.2 The row after it",
	"  Verify: the case names it and passes.",
	"",
].join("\n");

function project(name, work, tasksText) {
	const root = mkdtempSync(join(tmpdir(), "arming-goal-"));
	const dir = join(root, "openspec", "changes", name);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "tasks.md"), tasksText || TASKS);
	if (work !== null) writeFileSync(join(dir, "work.json"), JSON.stringify(work, null, 2) + "\n");
	return root;
}

const STAGES_ONLY = { stages: { explore: { state: "approved", at: "2026-12-04", set_at: "2026-12-04T15:11:29Z", set_by: "the reader", reason: "the reading he judged" } } };

function hand(root, work, held) {
	const deps = makeDeps({ cwd: () => root, log: () => undefined });
	return boundaryContinue(deps, work || makeWorkState())({ project: root, aborted: false, messages: [], change: held || undefined });
}

function record(root, change) {
	return JSON.parse(readFileSync(join(root, "openspec", "changes", change, "work.json"), "utf8"));
}

// Row 3.1: the hand of a row is the machine taking the work, and a record that holds no goal gets its goal from
// that act - the state, the hand written down, and the moment to the second.
test("a row handed to a run arms a record that holds no goal, naming its hand and its moment (3.1)", async () => {
	const root = project("arm-change", STAGES_ONLY);
	try {
		const got = await hand(root);
		assert.equal(got.kind, "continue", "the row is handed as it is today: " + got.kind + " - " + got.say);
		const goal = record(root, "arm-change").goal;
		assert.ok(goal, "the record holds a goal after the hand: " + JSON.stringify(record(root, "arm-change")));
		assert.equal(goal.state, "active", "armed active: " + JSON.stringify(goal));
		assert.equal(goal.set_by, "agent", "the hand the record names is the machine's own: " + JSON.stringify(goal));
		assert.match(String(goal.set_at), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/, "with the moment to the second: " + JSON.stringify(goal.set_at));
		assert.match(String(goal.reason), /row 1\.1/, "and the reason names the row whose hand armed it: " + JSON.stringify(goal.reason));
		assert.match(String(got.entry.content), /goal: active - /, "the hand the run is given quotes the goal it armed: " + String(got.entry && got.entry.content).slice(0, 700));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

// Row 3.2: a goal a closing or unblocking write leaves moved is a goal the record must be able to say who moved.
test("a goal a closing or unblocking write brings back names the hand that moved it (3.2)", () => {
	const rows = core.parseTasks(TASKS);
	const closed = core.renderWork(JSON.stringify(STAGES_ONLY), { kind: "close", change: "arm-change", row: "1.1", setAt: "2026-12-04T18:40:07Z" }, rows);
	assert.ok(!closed.error, "the close wrote: " + (closed.error || ""));
	assert.equal(closed.goal && closed.goal.state, "active", "the close carries the work on: " + JSON.stringify(closed.goal));
	assert.equal(closed.goal.set_by, "agent", "and the record names the hand that moved it rather than naming none: " + JSON.stringify(closed.goal));
	const paused = { goal: { state: "paused", reason: "the run stopped for lunch", at: "2026-12-03", set_at: "2026-12-03T09:00:00Z", set_by: "agent", holder: "s", history: [] }, stages: STAGES_ONLY.stages, tasks: { "1.2": { block: { reason: "the transport is not merged", whose: "another change" } } } };
	const lifted = core.renderWork(JSON.stringify(paused), { kind: "unblock", change: "arm-change", row: "1.2", setAt: "2026-12-04T18:40:07Z" }, rows);
	assert.ok(!lifted.error, "the unblock wrote: " + (lifted.error || ""));
	assert.equal(lifted.goal.state, "active", "the lifted block returns the goal to active: " + JSON.stringify(lifted.goal));
	assert.equal(lifted.goal.set_by, "agent", "naming the hand that did it: " + JSON.stringify(lifted.goal));
	assert.equal(lifted.goal.history.length, 1, "and the state it replaced stands in the cleared trail: " + JSON.stringify(lifted.goal.history));
});

// Row 3.3, both halves. A rest the run left in the record is left where the run left it, and a change the loop
// is not handing - two changes open and none taken - is not armed by the loop that names the choice.
test("the arming leaves a rest where the run left it and arms no goal on a change the loop is not handing (3.3)", async () => {
	const rest = { goal: { state: "paused", reason: "the reader asked to stop for tonight", at: "2026-12-03", set_at: "2026-12-03T21:04:11Z", set_by: "agent", holder: "s", history: [] }, stages: STAGES_ONLY.stages };
	const root = project("rest-change", rest);
	try {
		const before = readFileSync(join(root, "openspec", "changes", "rest-change", "work.json"), "utf8");
		const got = await hand(root);
		assert.equal(got.kind, "end", "the rest ends the pushing as it does today: " + got.kind + " - " + got.say);
		const after = readFileSync(join(root, "openspec", "changes", "rest-change", "work.json"), "utf8");
		assert.equal(after, before, "the record stands byte for byte where the run left it: " + after.slice(0, 200));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}

	const pair = mkdtempSync(join(tmpdir(), "arming-pair-"));
	const held = makeWorkState();
	held.heldChange = "";
	const names = ["alpha-change", "beta-change"];
	try {
		for (const n of names) {
			const dir = join(pair, "openspec", "changes", n);
			mkdirSync(dir, { recursive: true });
			writeFileSync(join(dir, "tasks.md"), TASKS);
			writeFileSync(join(dir, "work.json"), JSON.stringify(STAGES_ONLY, null, 2) + "\n");
		}
		const deps = makeDeps({ cwd: () => pair, log: () => undefined });
		const got = await boundaryContinue(deps, held)({ project: pair, aborted: false, messages: [] });
		assert.equal(got.entry && got.entry.customType, "openspec-work-choose-change", "the loop hands the choice up, as it does today: " + JSON.stringify(got.entry && got.entry.customType));
		for (const n of names) {
			assert.ok(!record(pair, n).goal, "and the change the loop is not handing holds no goal after that turn: " + JSON.stringify(record(pair, n)));
		}
	} finally {
		rmSync(pair, { recursive: true, force: true });
	}
});
