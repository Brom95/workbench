// Row 2.1 of the-goal-follows-his-approval-and-the-archive: the archive clears the goal of the change it moves.
// Red-first names what the code did before this row: the archive moved the record with the goal held active -
// measured 2026-11-30 in this repository's own archive, where
// openspec/changes/archive/2026-11-30-no-analysis-is-offered-to-a-run-unasked/work.json carries
// goal.state "active", set_by "agent", set_at "2026-11-30T12:59:42Z" after the move.
//
// Run: bun test --timeout 30000 units/workbench/archive-clears-the-goal.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync, renameSync, rmSync } from "node:fs";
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
	const record = { stages: { explore: { state: "approved", at: "2026-11-30", set_at: "2026-11-30T09:00:00Z", set_by: "the reader", reason: "his word on the explore" } } };
	if (goal) { record.goal = goal; record.tasks = { "1.1": { files: ["units/workbench/index.ts"], notes: [] } }; }
	writeFileSync(join(dir, "work.json"), JSON.stringify(record, null, 2) + "\n");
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
	const tool = buildTools(deps, makeWorkState()).filter((t) => t.name === "openspec")[0];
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

// Rows 2.1-2.2 of the-explore-approval-carries-the-change-to-its-archive: the sentences that hand the archive to
// the reader's named word, named in the source the tools answer from and in the answers themselves. Read 2026-12-03
// in units/workbench/index.ts: 2653 "only the reader's named word entitles it" (the archive refusal), 2947
// "Archiving it is the reader's named word" (the row ask that finds the checklist closed), 3059 "a change's archive
// is openspec_change's on the reader's named word" (the work tool's action refusal). The live spec already says the
// other thing - openspec/specs/openspec-workflow-access/spec.md:167, "A run that has closed every row of its change
// is a caller that may ask for the archive itself" - so every case below is red until the source agrees with it.
const ARCHIVE_SENTENCES = [
	"only the reader's named word entitles it",
	"Archiving it is the reader's named word",
	"a change's archive is openspec_change's on the reader's named word",
];
// The wording the re-cut sentences carry instead: the archive belongs to the run that closed the rows.
const HANDS_THE_ARCHIVE = "closed every row";

// A change whose checklist is shut and whose explore carries his word: the shape the archive is asked for.
function closedFixture() {
	const root = mkdtempSync(join(tmpdir(), "archive-hands-itself-"));
	const dir = join(root, "openspec", "changes", CHANGE);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "proposal.md"), PROPOSAL);
	writeFileSync(join(dir, "tasks.md"), TASKS);
	writeFileSync(join(dir, ".openspec.yaml"), "schema: spec-driven\n");
	writeFileSync(join(dir, "work.json"), JSON.stringify({
		goal: { state: "active", reason: "the rows are closed", at: "2026-12-03", set_at: "2026-12-03T10:00:00Z", set_by: "the reader", holder: "a-session-that-finished", history: [] },
		tasks: {},
		stages: { explore: { state: "approved", at: "2026-12-03", set_at: "2026-12-03T09:45:17Z", set_by: "the reader", reason: "one word on the explore" } },
	}, null, 2) + "\n");
	return root;
}

function toolNamed(root, name, runs) {
	const deps = makeDeps({
		cwd: () => root,
		log: () => undefined,
		runCli: (argv) => {
			runs.push(argv);
			return Promise.resolve({ code: 1, stdout: "", stderr: "the fixture runs no CLI", killed: false, failedToStart: null });
		},
	});
	const tool = buildTools(deps, makeWorkState()).filter((t) => t.name === name)[0];
	if (!tool) throw new Error("no tool named " + name);
	return async (args) => {
		const res = await tool.execute("call-" + name, args);
		return (res.content || []).map((c) => String(c.text || "")).join("\n");
	};
}

test("the source carries no sentence that hands the archive to a word the reader must say (2.1)", () => {
	const src = readFileSync(new URL("./index.ts", import.meta.url), "utf8");
	const archiveLines = src.split(/\r?\n/).filter((line) => /archiv/i.test(line));
	for (const sentence of ARCHIVE_SENTENCES) {
		const hits = archiveLines.filter((line) => line.includes(sentence)).map((line) => line.trim().slice(0, 160));
		assert.equal(hits.length, 0, "units/workbench/index.ts still hands the archive to the reader's word with " + JSON.stringify(sentence) + ": " + hits.join(" | "));
	}
	const hands = archiveLines.filter((line) => line.includes(HANDS_THE_ARCHIVE));
	assert.ok(hands.length >= 4, "the source names the run that closed the rows in " + hands.length + " of the lines that speak of archiving, and the three answers that must say it are not among them: " + hands.map((l) => l.trim().slice(0, 120)).join(" | "));
});

test("the archive refusal says who archives a finished change, without asking for his word (2.1)", async () => {
	const root = closedFixture();
	const runs = [];
	try {
		const ask = toolNamed(root, "openspec", runs);
		const text = await ask({ action: "archive", change: CHANGE });
		assert.match(text, /archive needs confirm equal to the change name/, "the refusal lost the repeated name: " + text.slice(0, 400));
		assert.match(text, /0 of 1/, "the refusal stopped quoting the open-row count: " + text.slice(0, 400));
		for (const sentence of ARCHIVE_SENTENCES) assert.ok(!text.includes(sentence), "the refusal still says " + JSON.stringify(sentence) + ": " + text.slice(0, 400));
		assert.match(text, new RegExp(HANDS_THE_ARCHIVE), "the refusal never names the hand that archives a change whose rows are closed: " + text.slice(0, 400));
		assert.equal(runs.length, 0, "the refused archive ran the CLI anyway: " + JSON.stringify(runs));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

test("the row ask that finds the checklist closed hands the archive to the run that closed it (2.1)", async () => {
	const root = closedFixture();
	const runs = [];
	try {
		const ask = toolNamed(root, "openspec", runs);
		const text = await ask({ action: "next", change: CHANGE });
		assert.match(text, /every row of this change is closed - 1 of 1/, "the row ask stopped reporting the shut checklist: " + text.slice(0, 500));
		for (const sentence of ARCHIVE_SENTENCES) assert.ok(!text.includes(sentence), "the row ask still says " + JSON.stringify(sentence) + ": " + text.slice(0, 500));
		assert.match(text, new RegExp(HANDS_THE_ARCHIVE), "the row ask hands the archive to someone else: " + text.slice(0, 500));
		assert.match(text, /openspec/, "the row ask names no tool for the archive: " + text.slice(0, 500));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

test("the work tool's own refusal sends an archived change to openspec_change, not to the reader (2.1)", async () => {
	const root = closedFixture();
	const runs = [];
	try {
		const ask = toolNamed(root, "openspec", runs);
		const text = await ask({ action: "next", change: CHANGE });
		assert.match(text, /Take the archive yourself/, "the answer is not the one the tool speaks: " + text.slice(0, 400));
		for (const sentence of ARCHIVE_SENTENCES) assert.ok(!text.includes(sentence), "the answer still says " + JSON.stringify(sentence) + ": " + text.slice(0, 400));
		assert.match(text, new RegExp(HANDS_THE_ARCHIVE), "the answer does not say which run takes the archive: " + text.slice(0, 400));
		assert.match(text, /openspec \{ action: "archive"/, "the answer names the call that takes the archive: " + text.slice(0, 400));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

test("a change that holds his approval but no goal is moved as it stands, and no goal is cleared", async () => {
	const logs = [];
	const root = fixture(null);
	const answer = await ask(root, logs);
	const moved = join(root, "openspec", "changes", "archive", ARCHIVED);
	assert.ok(existsSync(moved), "the fixture's archive moved nothing: " + answer.text.slice(0, 200));
	const record = readMoved(root);
	assert.ok(record && !record.goal, "the moved record holds a goal it should not: " + JSON.stringify(record && record.goal));
	assert.match(answer.text, /no goal to clear/, "the answer does not say the change held no goal: " + answer.text.slice(0, 400));
	assert.ok(!logs.some((l) => /cleared the goal/.test(l)), "the log claims a clearing that never happened: " + logs.join(" | "));
});
