// Row 2.1 of the-machine-arms-the-goal-and-the-goal-carries-the-run: a change whose rows are all closed is not
// an end while its goal is active - the archive is the step that clears that goal, and the boundary owes it.
// Red first names today's answer, read from units/workbench/index.ts:1318:
//   return { kind: "end", entry: null, say: "every row of this change is closed (" + change + "): the change is
//   done, and the archive is the run's own next step" };
// - the archive is named in a sentence and never handed, so the goal the archive clears stands active and the
// run settles. The same answer is what the reader's word of 2026-12-04 rules out: the goal carries the run until
// the goal is cleared or a reason is named.
//
// Run: bun test --timeout 30000 units/workbench/an-active-goal-carries-the-run-to-its-archive.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { boundaryContinue, makeDeps, makeWorkState } from "./index.ts";

const CLOSED_TASKS = [
	"# Tasks",
	"",
	"## 1. A group",
	"",
	"- [x] 1.1 The first row of the change",
	"  Measured 2026-12-04: the case named it and passed.",
	"- [x] 1.2 The second row of the change",
	"  Measured 2026-12-04: the case named it and passed.",
	"",
].join("\n");

function closedProject(name, goal) {
	const root = mkdtempSync(join(tmpdir(), "closed-goal-"));
	const dir = join(root, "openspec", "changes", name);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "tasks.md"), CLOSED_TASKS);
	writeFileSync(join(dir, "work.json"), JSON.stringify({
		goal: goal,
		stages: { explore: { state: "approved", at: "2026-12-04", set_at: "2026-12-04T15:11:29Z", set_by: "the reader", reason: "the reading he judged" } },
	}, null, 2) + "\n");
	return root;
}

const ACTIVE_GOAL = { state: "active", reason: "armed by his approval of explore", at: "2026-12-04", set_at: "2026-12-04T15:11:29Z", set_by: "the reader", holder: "a-session", history: [] };

function hand(root, work) {
	const deps = makeDeps({ cwd: () => root, log: () => undefined });
	return boundaryContinue(deps, work || makeWorkState())({ project: root, aborted: false, messages: [] });
}

// Row 2.2: the hand is made once. pi's docs warn that an unconditional `continue: true` "can create an endless
// loop" (quoted at units/workbench/index.ts:1230), and pi itself sets no cap - dist/core/agent-session.js:1653-1668
// re-checks canContinue and honours the handler. So the end of this pushing is a fact about the session: the
// archive was named to this run, and the change still stands.
test("the archive is handed once per change per session, and the next settling names that it was handed (2.2)", async () => {
	const root = closedProject("nu-change", ACTIVE_GOAL);
	const work = makeWorkState();
	try {
		const first = await hand(root, work);
		assert.equal(first.kind, "continue", "the first settling hands the archive: " + first.kind + " - " + first.say);
		const second = await hand(root, work);
		assert.equal(second.kind, "end", "the second settling ends rather than handing the same archive again: " + second.kind + " - " + second.say);
		assert.match(second.say, /the archive was handed to this session and the change still stands/, "and the end names the fact it rests on: " + second.say);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

// Row 2.5 stands at the end of this file.
// Row 2.5: an end the pushing takes names the reason the record carries for the state it ends on, and says out
// loud when the record carries none. Today's line (units/workbench/index.ts, HEAD cb5bdf3) reads
//   change + ": its goal is " + goal.state + (goal.reason ? " - " + goal.reason : "") + " - the work is at rest
//   by the agent's own record"
// - with no reason recorded the sentence drops the fact and the reader cannot tell an unnamed rest from a
// reading that failed to reach the record.
const REST_TASKS = [
	"# Tasks",
	"",
	"## 1. A group",
	"",
	"- [ ] 1.1 The row the rest leaves open",
	"  Verify: the case names it and passes.",
	"",
].join("\n");

function restProject(name, reason) {
	const root = mkdtempSync(join(tmpdir(), "rest-reason-"));
	const dir = join(root, "openspec", "changes", name);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "tasks.md"), REST_TASKS);
	writeFileSync(join(dir, "work.json"), JSON.stringify({
		goal: { state: "paused", reason: reason, at: "2026-12-04", set_at: "2026-12-04T15:11:29Z", set_by: "agent", holder: "a-session", history: [] },
		stages: { explore: { state: "approved", at: "2026-12-04", set_at: "2026-12-04T15:11:29Z", set_by: "the reader", reason: "the reading he judged" } },
	}, null, 2) + "\n");
	return root;
}

test("an end quotes the reason the record carries, and names it when the record carries none (2.5)", async () => {
	const named = restProject("said-change", "the reader asked to stop for tonight");
	try {
		const got = await hand(named);
		assert.equal(got.kind, "end", "a rest ends the pushing: " + got.kind + " - " + got.say);
		assert.match(got.say, /its goal is paused - the reader asked to stop for tonight/, "the reason the record holds travels into the line: " + got.say);
	} finally {
		rmSync(named, { recursive: true, force: true });
	}
	const silent = restProject("silent-change", "");
	try {
		const got = await hand(silent);
		assert.equal(got.kind, "end", "a rest with no reason still ends the pushing: " + got.kind + " - " + got.say);
		assert.match(got.say, /the record names no reason for it/, "and the silence is said rather than dropped: " + got.say);
	} finally {
		rmSync(silent, { recursive: true, force: true });
	}
});

test("a change whose rows are all closed while its goal is active is handed the archive that clears the goal (2.1)", async () => {
	const root = closedProject("mu-change", ACTIVE_GOAL);
	try {
		const got = await hand(root);
		assert.equal(got.kind, "continue", "closed rows with an active goal are not an end: " + got.kind + " - " + got.say);
		assert.equal(got.entry.customType, "openspec-work-archive-change", "the step handed is the archive, in the loop's own entry: " + JSON.stringify(got.entry && got.entry.customType));
		assert.match(got.entry.content, /openspec_change { action: "archive", change: "mu-change", confirm: "mu-change" }/, "the hand carries the call that clears the goal: " + String(got.entry.content).slice(0, 500));
		assert.match(got.entry.content, /goal: active/, "and it says which goal the archive clears: " + String(got.entry.content).slice(0, 600));
		assert.match(got.say, /every row of this change is closed/, "the line still names the state the checklist is in: " + got.say);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});
