// Rows 1.1-1.2 of self-analysis-starts-at-a-boundary-and-ends-in-a-named-outcome. The reader's word of
// 2026-11-29 named the two boundaries self-analysis is allowed to open at - a session's settle boundary and the
// archiving of a change - and the machine already computes the second one. These cases hold the first one to the
// same standard: the name stands in the closed vocabulary, and whether it holds is read off the state of the work
// rather than asked of the run.
//
//   bun test units/workbench/skill-triggers.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { boundaryTriggersOf, makeDeps, makeWorkState, runBoundaryCarryOf } from "./index.ts";
import { SKILL_TRIGGERS } from "./kernel.js";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");
const SKILLS_DIR = join(SOURCE_ROOT, "skills");

test("the closed trigger vocabulary names the run's settle boundary (1.1)", () => {
	assert(SKILL_TRIGGERS.includes("run-ending"), "the trigger vocabulary does not name the run's own boundary: " + JSON.stringify(SKILL_TRIGGERS));
});

test("the boundary triggers are computed from the state of the work, not asked of the run (1.1)", () => {
	const deps = makeDeps({ cwd: () => SOURCE_ROOT });

	// A session that touched nothing owes itself no analysis.
	const idle = makeWorkState();
	const idleState = boundaryTriggersOf(deps, idle);
	assert(idleState["run-ending"] === false, "a session that made no tool call is reported as ending its work: " + JSON.stringify(idleState));
	assert(idleState["change-archived"] === false, "a session that archived nothing is reported as archiving: " + JSON.stringify(idleState));

	// A session that worked reaches the boundary where a run would finish.
	const worked = makeWorkState();
	worked.sawToolCall = true;
	const workedState = boundaryTriggersOf(deps, worked);
	assert(workedState["run-ending"] === true, "a session that made tool calls does not report its settle boundary: " + JSON.stringify(workedState));

	// The archive boundary is still its own fact, and one does not imply the other.
	const archived = makeWorkState();
	archived.archives = [{ change: "a-change", root: "/root/a", dir: "/root/a/openspec/changes/archive/a-change" }];
	const archivedState = boundaryTriggersOf(deps, archived);
	assert(archivedState["change-archived"] === true, "an archived change is not reported at the archive boundary: " + JSON.stringify(archivedState));
	assert(archivedState["run-ending"] === false, "an archive alone reports the run as ending its work: " + JSON.stringify(archivedState));
});

test("the settle boundary carries the analysis skill and names what it cost (1.2)", () => {
	const lines = [];
	const deps = makeDeps({ cwd: () => SOURCE_ROOT, log: (area, message) => { lines.push(area + ": " + message); } });
	const work = makeWorkState();
	work.sawToolCall = true;
	const carry = runBoundaryCarryOf(deps, work, [SKILLS_DIR]);
	const names = carry.carried.map((entry) => entry.name);
	assert(names.includes("session-harness-analysis"), "the settle boundary carried no analysis skill: " + JSON.stringify(carry));
	const body = carry.carried.find((entry) => entry.name === "session-harness-analysis");
	assert(body.trigger === "run-ending", "the carried body does not name the boundary that carried it: " + JSON.stringify(body));
	assert(body.characters > 0, "the carried body names no cost: " + JSON.stringify(body));
	assert(carry.entry !== null, "the boundary hand is empty although a body was carried: " + JSON.stringify(carry));
	const logged = lines.filter((line) => line.includes("self-analysis carry"));
	assert(logged.length === 1, "the carry wrote no single line naming skill, trigger and characters: " + JSON.stringify(lines));
	assert(/session-harness-analysis/.test(logged[0]) && /run-ending/.test(logged[0]) && /[0-9]+ characters/.test(logged[0]), "the carry line does not name skill, trigger and characters: " + logged[0]);
});

test("a session that settles twice is carried once (1.2)", () => {
	const deps = makeDeps({ cwd: () => SOURCE_ROOT, log: () => {} });
	const work = makeWorkState();
	work.sawToolCall = true;
	const first = runBoundaryCarryOf(deps, work, [SKILLS_DIR]);
	assert(first.carried.length === 1, "the first settle handed no carried body: " + JSON.stringify(first));
	const second = runBoundaryCarryOf(deps, work, [SKILLS_DIR]);
	assert(second.carried.length === 0 && second.entry === null, "a session settling twice was asked for a further turn twice over: " + JSON.stringify(second).slice(0, 200));
});

test("a run that neither worked nor archived is greeted with no analysis body (1.2)", () => {
	const deps = makeDeps({ cwd: () => SOURCE_ROOT });
	const carry = runBoundaryCarryOf(deps, makeWorkState(), [SKILLS_DIR]);
	assert(carry.carried.length === 0, JSON.stringify(carry));
	assert(carry.entry === null, "a boundary with nothing to carry still hands an entry: " + JSON.stringify(carry.entry));
});
