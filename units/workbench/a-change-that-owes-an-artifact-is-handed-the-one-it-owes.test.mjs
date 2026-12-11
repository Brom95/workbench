// Rows 2.3-2.4 of the-machine-arms-the-goal-and-the-goal-carries-the-run: a change whose goal is active and whose
// checklist holds no row is not a change that is done - it is a change that owes an artifact, and the boundary
// that carries the run owes the hand naming the one it owes first.
//
// Today's answer, read from units/workbench/index.ts (boundaryContinue): a change with an active goal and an
// empty checklist settles the pushing with
//   { kind: "end", say: "every row of this change is closed (<change>): the change is done, and the archive is
//   the run's own next step" }
// and a change with no tasks.md at all answers
//   { kind: "none", say: "change <change> holds no tasks.md at <path>: the checklist is the work, and there is
//   none to hand" }
// - in both cases the artifact the change still owes is never named, and the goal the archive would clear
// stands active.
//
// Run: bun test --timeout 30000 units/workbench/a-change-that-owes-an-artifact-is-handed-the-one-it-owes.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { boundaryContinue, makeDeps, makeWorkState } from "./index.ts";

const EMPTY_TASKS = "# Tasks\n\n## 1. A group\n\n";
const ACTIVE_GOAL = { state: "active", reason: "armed by his approval of explore", at: "2026-12-04", set_at: "2026-12-04T15:11:29Z", set_by: "the reader", holder: "a-session", history: [] };

// A change directory holding exactly the artifacts the fixture names. `files` maps a path under the change
// directory to its text; the work record always holds an active goal, because the use case is about a goal that
// is standing.
function owedProject(name, files, goal) {
	const root = mkdtempSync(join(tmpdir(), "owed-artifact-"));
	const dir = join(root, "openspec", "changes", name);
	for (const rel of Object.keys(files)) {
		mkdirSync(join(dir, rel.split("/").slice(0, -1).join("/")), { recursive: true });
		writeFileSync(join(dir, rel), files[rel]);
	}
	mkdirSync(dir, { recursive: true });
	if (!files["work.json"]) {
		writeFileSync(join(dir, "work.json"), JSON.stringify({
			goal: goal === undefined ? ACTIVE_GOAL : goal,
			stages: { explore: { state: "approved", at: "2026-12-04", set_at: "2026-12-04T15:11:29Z", set_by: "the reader", reason: "the reading he judged" } },
		}, null, 2) + "\n");
	}
	return root;
}

function hand(root, work) {
	const deps = makeDeps({ cwd: () => root, log: () => undefined });
	return boundaryContinue(deps, work || makeWorkState())({ project: root, aborted: false, messages: [] });
}

// Row 2.3. The checklist is there and holds no row; the proposal is not there.
test("a change with an active goal and a checklist holding no row is handed the artifact it owes (2.3)", async () => {
	const root = owedProject("owe-change", { "tasks.md": EMPTY_TASKS });
	const work = makeWorkState();
	try {
		const got = await hand(root, work);
		assert.equal(got.kind, "continue", "an empty checklist under an active goal is not an end: " + got.kind + " - " + got.say);
		assert.equal(got.entry && got.entry.customType, "openspec-work-owed-artifact", "the hand names the owed artifact in the loop's own entry: " + JSON.stringify(got.entry && got.entry.customType));
		assert.match(String(got.entry.content), /openspec \{ action: "artifact", change: "owe-change", kind: "proposal"/, "the hand carries the call that writes the artifact it names: " + String(got.entry && got.entry.content).slice(0, 600));
		assert.match(String(got.entry.content), /proposal\.md/, "and it names the file the artifact lives in: " + String(got.entry && got.entry.content).slice(0, 600));
		const again = await hand(root, work);
		assert.equal(again.kind, "continue", "the owed-artifact hand repeats at every settling until the artifact lands: " + again.kind + " - " + again.say);
		assert.equal(again.entry && again.entry.customType, "openspec-work-owed-artifact", "and the hand is the owed artifact again: " + JSON.stringify(again.entry && again.entry.customType));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

// Row 2.4. The order the standing pipeline names - proposal, the specs delta, design, tasks - and the hand stops
// at the first one missing. The change below holds its proposal and owes its delta.
test("the owed artifact is the first one missing in the order the pipeline states (2.4)", async () => {
	const root = owedProject("delta-change", {
		"tasks.md": EMPTY_TASKS,
		"proposal.md": "# Why\n\nThe change owes its specs delta.\n\n## What changes\n\n- A requirement is added.\n",
	});
	try {
		const got = await hand(root);
		assert.equal(got.kind, "continue", "the change is handed the delta it owes: " + got.kind + " - " + got.say);
		assert.equal(got.entry && got.entry.customType, "openspec-work-owed-artifact", "in the loop's own entry: " + JSON.stringify(got.entry && got.entry.customType));
		assert.match(String(got.entry.content), /kind: "specs"/, "the first missing artifact is the delta, not the design that stands after it: " + String(got.entry && got.entry.content).slice(0, 600));
		assert.match(String(got.entry.content), /specs\/<capability>\/spec\.md/, "named by the path the layout keeps for a delta: " + String(got.entry && got.entry.content).slice(0, 600));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

// Row 2.4, the second half: today the boundary answers "change ... holds no tasks.md" and asks for nothing. The
// same state, with everything the pipeline states before the checklist already held, is the checklist owed.
test("the change that holds no tasks.md is handed the checklist it owes (2.4)", async () => {
	const root = owedProject("fresh-change", {
		"proposal.md": "# Why\n\nThe change owes its checklist.\n\n## What changes\n\n- A requirement is added.\n",
		"specs/one-capability/spec.md": "## ADDED Requirements\n\n### Requirement: The owed checklist\n\nThe change holds its rows.\n\n#### Scenario: The hand names the checklist\n\n- **WHEN** a change holds no checklist\n- **THEN** the boundary names the checklist as what it owes\n",
		"design.md": "# Design\n\n## Decisions\n\n1. The checklist is owed.\n",
	});
	try {
		const got = await hand(root);
		assert.equal(got.kind, "continue", "the state that used to answer \"holds no tasks.md\" is a handed turn: " + got.kind + " - " + got.say);
		assert.equal(got.entry && got.entry.customType, "openspec-work-owed-artifact", "the hand names what the change owes: " + JSON.stringify(got.entry && got.entry.customType));
		assert.match(String(got.entry.content), /tasks\.md/, "naming the checklist itself: " + String(got.entry && got.entry.content).slice(0, 600));
		assert.match(String(got.entry.content), /openspec \{ action: "row"/, "and the call that writes a row of it: " + String(got.entry && got.entry.content).slice(0, 600));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

// The two hands the loop makes stay apart: a change whose rows are all closed owes the archive, not an artifact.
// Row 2.1's test covers that hand; this one says the owed-artifact route does not swallow it.
test("a change that holds its rows closed is handed the archive, not an artifact (2.3, the boundary between the hands)", async () => {
	const root = owedProject("done-change", {
		"tasks.md": "# Tasks\n\n## 1. A group\n\n- [x] 1.1 The row that closed\n  Measured 2026-12-04: the case named it and passed.\n",
		"proposal.md": "# Why\n\nDone.\n",
		"specs/one-capability/spec.md": "## ADDED Requirements\n\n### Requirement: The closed row\n\nThe row stands closed.\n\n#### Scenario: The archive is handed\n\n- **WHEN** every row is closed\n- **THEN** the archive is handed\n",
		"design.md": "# Design\n\n## Decisions\n\n1. None left.\n",
	});
	try {
		const got = await hand(root);
		assert.equal(got.entry && got.entry.customType, "openspec-work-archive-change", "rows closed and nothing owed: the archive stands between the change and its end: " + JSON.stringify(got.entry && got.entry.customType));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

// Row 2.2 of the-open-change-holds-the-run-until-it-is-archived: a change that holds no checklist and a record
// holding no goal is an end that names the state it reads, not silence. Today the branch answers none in silence.
test("a change with no checklist and no goal ends naming the missing checklist (2.2)", async () => {
	const root = owedProject("fresh-no-goal", {
		"proposal.md": "# Why\n\nThe change owes its checklist.\n\n## What changes\n\n- A requirement is added.\n",
	}, null);
	try {
		const got = await hand(root);
		assert.equal(got.kind, "end", "a change with no checklist and no goal is an end that names it, not silence: " + got.kind + " - " + got.say);
		assert.match(got.say, /holds no tasks\.md/, "and the line names the missing checklist: " + got.say);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});
