// Row 1.1 of the-machine-arms-the-goal-and-the-goal-carries-the-run: the settle boundary of a session that
// stands above child OpenSpec roots.
// Red first names what the code does today, measured in this machine's own journal: over 2026-12-03 and
// 2026-12-04 the boundary was reached 45 times (15 + 30 "openspec-settle: agent_before_settle reached" lines in
// ~/.pi/agent/journal/workbench-2026-12-03.log and .../workbench-2026-12-04.log), and 45 of 45 decisions were
// "openspec-work-loop: none - no OpenSpec root to ask about: No OpenSpec root here: this directory has no
// openspec directory and no store is configured." - zero turns asked for. The reason stands at
// units/workbench/index.ts:628 (locateRoot, called by boundaryContinue at :1239), which looks at one directory
// and never below it, while the sessions of this machine stand above pi-workbench/ and pibot/.
//
// Run: bun test --timeout 30000 units/workbench/boundary-reads-the-roots-under-its-directory.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { boundaryContinue, makeDeps, makeWorkState, default as activate } from "./index.ts";

const TASKS = [
	"# Tasks",
	"",
	"## 1. A group",
	"",
	"- [x] 1.1 A closed row",
	"  Measured 2026-12-04: the case named it and passed.",
	"- [ ] 1.2 An open row a session above the roots is working",
	"  - Verify: the boundary hands this row and names the root its decision read.",
	"",
].join("\n");
const STAGES = { explore: { state: "approved", at: "2026-12-04", set_at: "2026-12-04T15:11:29Z", set_by: "the reader", reason: "the reading he judged" } };

// The directory a session stands in: no openspec/ of its own, two children that each hold one. Only the first
// child holds an open change, so the pick is a fact about the tree and not a guess between two changes.
function aboveTree() {
	const above = mkdtempSync(join(tmpdir(), "above-roots-"));
	for (const name of ["alpha-repo", "beta-repo"]) mkdirSync(join(above, name, "openspec", "changes"), { recursive: true });
	const dir = join(above, "alpha-repo", "openspec", "changes", "alpha-change");
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "tasks.md"), TASKS);
	writeFileSync(join(dir, "work.json"), JSON.stringify({ stages: STAGES }, null, 2) + "\n");
	return above;
}

function driven(above, logs) {
	const deps = makeDeps({ cwd: () => above, log: (line) => { logs.push(String(line)); } });
	return boundaryContinue(deps, makeWorkState())({ project: above, aborted: false, messages: [] });
}

test("a settle boundary above two child roots hands the open row of the change it can see (1.1)", async () => {
	const above = aboveTree();
	const logs = [];
	const got = await driven(above, logs);
	try {
		const alphaRoot = join(above, "alpha-repo");
		assert.equal(got.kind, "continue", "a change standing in a child root is work the run is carried on with: " + got.kind + " - " + got.say);
		assert.equal(got.entry.customType, "openspec-work-next-task", "the hand is the loop's own row hand: " + JSON.stringify(got.entry && got.entry.customType));
		assert.match(got.entry.content, /row 1\.2: 1\.2 An open row a session above the roots is working/, "it carries that row whole: " + String(got.entry.content).slice(0, 200));
		assert.ok(got.say.includes(alphaRoot), "the line says which root its decision read, so two roots are not one silence: " + got.say);
		assert.match(got.entry.content, /store: "alpha-repo"/, "and the hand names the store a call above the roots has to pass: " + String(got.entry.content).slice(0, 400));
	} finally {
		rmSync(above, { recursive: true, force: true });
	}
});

// Row 1.3: the line the journal keeps of a decision is the record a later reading has, and today it can say
// "row 1.2 of alpha-change is still open" without saying which of two roots that change lives in.
test("the journal line of a decision above child roots names the root that decision read (1.3)", async () => {
	const above = aboveTree();
	const logs = [];
	const deps = makeDeps({ cwd: () => above, log: (line) => { logs.push(String(line)); } });
	const handlers = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, deps);
	const out = await handlers.agent_before_settle({ type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: true } }, { cwd: above });
	try {
		assert.ok(out && out.continue === true, "the run above the roots is asked for one further turn: " + JSON.stringify(out));
		const line = logs.filter((l) => String(l).startsWith("openspec-work-loop:")).join("\n");
		assert.match(line, /row 1\.2 of alpha-change is still open \(named from the project holds exactly one open change\)/, "the decision is written down in the words the next reader quotes: " + line);
		assert.ok(line.includes(join(above, "alpha-repo")), "and the line names the root it read: " + line);
	} finally {
		rmSync(above, { recursive: true, force: true });
	}
});


test("a directory holding no root and no child root names the directory it looked in (1.1)", async () => {
	const bare = mkdtempSync(join(tmpdir(), "no-roots-here-"));
	mkdirSync(join(bare, "scratch"), { recursive: true });
	const logs = [];
	const got = await driven(bare, logs);
	try {
		assert.equal(got.kind, "none", "a tree with no OpenSpec root under it asks for nothing: " + got.kind + " - " + got.say);
		assert.ok(got.say.includes(bare), "and the answer names the directory it looked in, which today it does not: " + got.say);
	} finally {
		rmSync(bare, { recursive: true, force: true });
	}
});
