// Rows 1.1 to 1.3 of a-standing-review-opens-a-change-for-each-repeated-mistake: the reading that turns a
// repeated mistake into a change proposal, standing on its own - no project directory, no running bridge, no live
// session. It reads the machine's own session records, groups the script failures by family, says which families a
// change already covers, and states the proposal a family that repeats deserves. It writes no code, edits no rule,
// closes no row and archives nothing.
// Run: bun test units/self-review/review.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { FAMILIES, scanSessions, coveredBy, proposalFor } from "./review-core.js";

const HERE = dirname(new URL(import.meta.url).pathname);

function fixture() {
	const dir = mkdtempSync(join(tmpdir(), "review-sessions-"));
	// A failure is what a call reported: the record carries the error of the call, and the answer carries it too.
	const line = (text) => JSON.stringify({ type: "message", message: { role: "toolResult", isError: true, content: [{ type: "text", text: text }], details: { calls: [{ name: "tool", error: text }] } } }) + "\n";
	const prose = (text) => JSON.stringify({ type: "message", message: { role: "assistant", content: [{ type: "text", text: text }] } }) + "\n";
	writeFileSync(join(dir, "a.jsonl"), [
		line("Script error:\nSyntaxError: Unexpected token '\\'"),
		line("Error: ⚠️ PARTIAL APPLY — 1 edit committed; edits[1].oldText appears 2 times"),
		line("Error: Validation failed for tool \"openspec_close\": evidence: expected string, got array"),
		line("a plain tool answer with nothing wrong in it"),
		prose("The run failed on PARTIAL APPLY and on a SyntaxError, and I wrote a guard about quoting"),
	].join(""));
	writeFileSync(join(dir, "b.jsonl"), [
		line("Script error:\nSyntaxError: Unexpected token"),
		line("Edit without read: you have not read /media/x/index.ts in this conversation"),
		line("Error: Validation failed for tool \"openspec_read\": action: expected one of [\"changes\"]"),
	].join(""));
	const store = mkdtempSync(join(tmpdir(), "review-store-"));
	const archived = join(store, "openspec", "changes", "archive", "2026-11-27-the-quoting-habit");
	mkdirSync(archived, { recursive: true });
	mkdirSync(join(archived, "specs", "self-review"), { recursive: true });
	writeFileSync(join(archived, "specs", "self-review", "spec.md"), "## ADDED Requirements\n\n### Requirement: A script call that never parsed is answered with the shape that broke\n\nThe machine SHALL answer a script call that never parsed with one line naming the shape that broke the script and the cheaper way to hand the text over.\n");
	return { dir: dir, store: store };
}


// Rows 1.1 and 1.2 of the-session-review-says-what-each-family-actually-counts. A family is counted by the shape its
// name claims: an answer that only reports an absent path is a plain reading, and the family named for a measure that
// could not run holds only answers carrying the shape of a measurement that did not execute.
function pathFixture() {
	const dir = mkdtempSync(join(tmpdir(), "review-paths-"));
	const line = (text) => JSON.stringify({ type: "message", message: { role: "toolResult", isError: true, content: [{ type: "text", text: text }], details: { calls: [{ name: "tool", error: text }] } } }) + "\n";
	writeFileSync(join(dir, "a.jsonl"), [
		line("ls: cannot access '/media/x/pibot': No such file or directory"),
		line("ENOENT: no such file or directory, open '/media/x/index.ts'"),
		line("Script error: Error: Cannot find module '/media/x/measure.mjs' from '/media/x/other.mjs'"),
		line("Script failed\nScript error: Error: ENOENT: no such file or directory, access '/media/x/index.ts'"),
		line('error: script "test" exited with code 1'),
	].join(""));
	return dir;
}

test("an answer reporting an absent path is a plain reading, not a measure that could not run", () => {
	const reading = scanSessions(pathFixture());
	const family = reading.groups.find((group) => group.family === "a measure that could not run");
	const plain = (reading.readings || []).find((group) => group.name === "a path that is not there");
	assert(family && family.count === 3, `the family named for a measure that could not run counted ${(family ? family.count : 0)} answers where 3 carry the shape of a measurement that did not execute: ${(family ? family.samples || [] : []).join(" | ").slice(0, 300)}`);
	assert(plain && plain.count === 2, `the two answers that only report an absent path are counted apart as plain readings: ${plain ? plain.count : 0}`);
	assert(!(reading.readings || []).some((group) => group.family !== undefined), "a plain reading carries family fields and would be offered as a family a proposal is owed for: " + JSON.stringify(reading.readings).slice(0, 200));
});

test("the reading keeps the answers a family matched, so its claim can be checked in the repository", () => {
	const reading = scanSessions(pathFixture());
	const family = FAMILIES.find((f) => f.family === "a measure that could not run");
	const group = reading.groups.find((g) => g.family === "a measure that could not run");
	assert(Array.isArray(group.samples) && group.samples.length > 0, "the reading keeps no matched answers for the family, so the claim about what it counts cannot be checked here");
	assert(group.samples.length <= 3, `the printed samples are capped at 3, the reading kept ${group.samples.length}`);
	const unmatched = group.samples.filter((sample) => !family.patterns.some((p) => p.test(sample)));
	assert(unmatched.length === 0, "a sample the family did not match is handed out as its evidence: " + unmatched.join(" | ").slice(0, 240));
});

test("the review groups the failures of the machine's session records by family (1.1)", () => {
	const f = fixture();
	const reading = scanSessions(f.dir);
	assert(reading.records >= 2, "the review read " + reading.records + " session records");
	const byName = {};
	for (const group of reading.groups) byName[group.family] = group.count;
	assert.equal(byName["the script's own quoting"], 2, "the quoting family was not grouped across the two records: " + JSON.stringify(byName));
	assert.equal(byName["a half-applied edit"], 1, "the partial-apply family is not named: " + JSON.stringify(byName));
	assert(reading.calls > 0, "the review counts no script calls to measure the failures against");
	assert.equal(reading.calls, 7, "the review counted " + reading.calls + " calls: a run's own prose about a failure is not a tool answer");
	assert(FAMILIES.length >= 4, "the review carries too few families to group what it reads: " + FAMILIES.length);
});

// Row 3.1 of a-half-applied-edit-keeps-repeating, measured 2026-12-09 over the machine's own records: 33 of the 40
// answers carrying the words of a half-applied edit in the window 2026-12-02..2026-12-09 were not failures at all -
// a tool declaration quoting the edit tool's own description, or this review's own source read back by a script. The
// count takes the error a call reported, and not the words an answer happens to carry.
function quotedFixture() {
	const dir = mkdtempSync(join(tmpdir(), "review-quoted-"));
	const failed = (text) => JSON.stringify({ type: "message", message: { role: "toolResult", isError: true, content: [{ type: "text", text: text }], details: { calls: [{ name: "edit", error: text }] } } }) + "\n";
	const answered = (text) => JSON.stringify({ type: "message", message: { role: "toolResult", content: [{ type: "text", text: text }] } }) + "\n";
	writeFileSync(join(dir, "a.jsonl"), [
		failed("Error: \u26a0\ufe0f PARTIAL APPLY - 1 edit committed; edits[1].oldText appears 2 times"),
		answered("it does: Edit a single file using exact text replacement. Every edits[].oldText must match a unique, non-overlapping region of the original file."),
		answered('{ family: "a half-applied edit", patterns: [/PARTIAL APPLY/, /appears \\d+ times/, /must match a unique/] }'),
	].join(""));
	return dir;
}

test("an answer that carries the words of a family without a failure is not counted (3.1)", () => {
	const group = scanSessions(quotedFixture()).groups.find((g) => g.family === "a half-applied edit");
	assert.equal(group ? group.count : 0, 1, "the count takes the words an answer carries and not the failure a call reported: " + JSON.stringify(group));
});

test("a family a change already covers is told as covered, naming that change (1.2)", () => {
	const f = fixture();
	const reading = scanSessions(f.dir);
	const quoting = reading.groups.find((g) => g.family === "the script's own quoting");
	const covered = coveredBy(quoting, [f.store]);
	assert.equal(covered.change, "2026-11-27-the-quoting-habit", "the covering change was not named: " + JSON.stringify(covered));
	assert(covered.file.endsWith("spec.md"), "the coverage claim is not read from the requirement the change wrote: " + covered.file);
	const refusal = reading.groups.find((g) => g.family === "a refused argument");
	assert.equal(coveredBy(refusal, [f.store]), null, "a family nothing covers was told as covered: " + refusal.family);
	// A proposal that only names a mistake guards nothing: the family it names stays owed.
	const queued = join(f.store, "openspec", "changes", "a-queued-proposal");
	mkdirSync(queued, { recursive: true });
	writeFileSync(join(queued, "proposal.md"), "# Proposal\n\nA refused argument keeps repeating.\n");
	mkdirSync(join(queued, "specs", "self-review"), { recursive: true });
	writeFileSync(join(queued, "specs", "self-review", "spec.md"), "## ADDED Requirements\n\n### Requirement: A refused argument is owed a change\n\nA refused argument repeats, so a change is owed for it.\n");
	assert.equal(coveredBy(refusal, [f.store]), null, "a queued proposal that only names the mistake was told as coverage: " + refusal.family);
});

test("a family that repeats and is uncovered becomes one proposal, and a family seen once does not (1.3)", () => {
	const f = fixture();
	const reading = scanSessions(f.dir);
	const openable = reading.groups.filter((g) => g.count > 1 && coveredBy(g, [f.store]) === null);
	const names = openable.map((g) => g.family);
	assert(names.includes("a refused argument"), "the argument-refusal family seen twice is not offered: " + JSON.stringify(names));
	assert(!names.includes("an edit without a read"), "a family seen once is offered as a change: " + JSON.stringify(names));
	const one = reading.groups.find((g) => g.family === "a refused argument");
	const text = proposalFor(one, reading);
	assert(text.includes("## Why"), "the proposal the family deserves has no Why section:\n" + text.slice(0, 200));
	assert(text.includes(one.measure), "the proposal does not name the reading that counted it: " + text.slice(0, 300));
	assert(text.includes(one.count + " times"), "the proposal does not carry the count: " + text.slice(0, 300));
	assert(!text.includes("## Tasks"), "the review wrote a checklist, which is the reader's named word: " + text.slice(0, 200));
});

// Row 3.1 of self-analysis-starts-at-a-boundary-and-ends-in-a-named-outcome: a count the machine reports about
// its own runs carries the window it was counted over, and either carries a window beside it or says that none
// exists. The CLI is run over a scratch fixture rather than this machine's records, and the split date arrives as
// an argument so no measurement waits on a hand.
const REVIEW_CLI = join(HERE, "review.mjs");

function datedSession(dir, name, day, lines) {
	const file = join(dir, name);
	writeFileSync(file, lines.map((text) => JSON.stringify({ type: "message", message: { role: "toolResult", isError: true, content: [{ type: "text", text: text }], details: { calls: [{ name: "tool", error: text }] } } }) + "\n").join(""));
	const stamp = new Date(day + "T12:00:00Z");
	utimesSync(file, stamp, stamp);
}

function runReview(args) {
	const spawned = spawnSync(process.execPath, [REVIEW_CLI].concat(args), { encoding: "utf8" });
	return String(spawned.stdout || "") + String(spawned.stderr || "");
}

function windowFixture() {
	const dir = mkdtempSync(join(tmpdir(), "review-window-"));
	datedSession(dir, "old.jsonl", "2026-11-20", [
		"Script error:\nSyntaxError: Unexpected token",
		"Script error:\nSyntaxError: Unexpected identifier",
		"Edit without read: you have not read /media/x/index.ts in this conversation",
	]);
	datedSession(dir, "new.jsonl", "2026-11-27", [
		"Script error:\nSyntaxError: Unexpected token",
		"a plain tool answer with nothing wrong in it",
		"another plain tool answer with nothing wrong in it",
	]);
	return dir;
}

test("a family line names the window it was counted over (3.1)", () => {
	const out = runReview(["--sessions=" + windowFixture()]);
	const families = out.split("\n").filter((line) => line.startsWith("family: "));
	assert(families.length > 0, "the reading printed no families over the fixture: " + out.slice(0, 300));
	const bare = families.filter((line) => !/window [0-9]{4}-[0-9]{2}-[0-9]{2} to [0-9]{4}-[0-9]{2}-[0-9]{2}, [0-9]+ records, [0-9]+ script calls/.test(line));
	assert.deepEqual(bare, [], "a family line carries a count with no window beside it: " + bare.join(" | "));
	assert(/no comparison window/.test(out), "the reading leaves a fix with no window beside it unstated instead of saying the comparison does not exist: " + out.slice(0, 400));
});

test("a split date prints the same families on both sides with the rate each was measured at (3.1)", () => {
	const out = runReview(["--sessions=" + windowFixture(), "--split=2026-11-24"]);
	assert(/both windows/.test(out), "the reading printed no comparison over the split date: " + out.slice(0, 400));
	const rows = out.split("\n").filter((line) => /before 2026-11-24: [0-9]+ \([0-9.]+ per 1000/.test(line));
	assert(rows.length > 0, "no family was counted on both sides of the split: " + out.slice(0, 500));
	const oneSide = rows.filter((line) => !/after 2026-11-24: [0-9]+ \([0-9.]+ per 1000/.test(line));
	assert.deepEqual(oneSide, [], "a comparison row names one side only: " + oneSide.join(" | "));
	assert(/higher per 1000 script calls: (before|after|level)/.test(rows[0]), "the comparison does not say which side is higher: " + rows[0]);
});
