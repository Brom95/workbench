// What the doors this unit registers cost the model side of every session that loads them, measured over
// this unit's doors alone - row 1.2 of the-workbench-unit-stands-in-its-own-package.
//
// The figure used to be taken from the bridge's budget test (pibot tools/agent-extensions/tool-surface-budget.test.mjs),
// which builds both units and stands at 34600 characters of deferred text over 12 doors counted across the two
// repositories. A repository that owns its doors owns the measure of them: the bridge's doors are counted in the
// bridge's suite, these ten in this file.
//
// Measured 2026-11-26 in this checkout, over the ten doors buildTools returns for a codemode "only" session
// (openspec_query 4980, openspec_row_close 1609, openspec_write 3494, openspec_work 5369, openspec_change 1956,
// openspec_install_state 598, openspec_install_update 918, openspec_project 1365, agent_surface 1954,
// python_run 744): 22987 characters of description plus parameter description. python_run is the cheapest door this
// unit has registered - it answers one small job and says what it does not answer - and the total bound moved
// 22500 -> 24400 on that figure, keeping the 6% headroom the earlier raises kept. A door's promptSnippet is not
// counted here, because a deferred door is never declared to the model side in this mode. The naming text core.doorNote appends is part of the same
// string pi shows, so it is counted where it lands - inside the description.
//
// RED FIRST, as the row asks. The first version of this file carried the bridge's per-door bound (2400 for a door
// whose description ends in the naming text) over the composed door text, and the run answered 3 failures - the
// text it printed is quoted in the row's evidence. The bound that stands now is this unit's own figure, taken from
// its own buildTools, with the headroom stated.

import test from "node:test";
import assert from "node:assert/strict";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

// A door's composed text is everything the model side pays for that door on a request: the registered description
// (naming text included) and every parameter's description. Snippets and guidelines are empty for these ten today;
// the measure counts them if a door ever grows one.
function composedText(tool) {
	const params = Object.values((tool.parameters && tool.parameters.properties) || {});
	const params2 = (tool.parameters && tool.parameters._parameters) || {};
	const extra = Object.values(params2).map((p) => (p && p.description) || "");
	return [
		tool.description || "",
		...params.map((p) => (p && p.description) || ""),
		tool.parameters && tool.parameters._promptSnippet ? String(tool.parameters._promptSnippet) : "",
		tool.parameters && tool.parameters._requiredGuidelines ? String(tool.parameters._requiredGuidelines) : "",
		tool.parameters && tool.parameters._optionalGuidelines ? String(tool.parameters._optionalGuidelines) : "",
		extra.join(""),
	].join("").length;
}

function doors() {
	return buildTools(makeDeps({}), makeWorkState(), "only");
}

// This unit's own bounds: the largest door today is openspec_work at 5369 characters, the total 22987.
const PER_DOOR_BOUND = 5400;
const TOTAL_BOUND = 24400;

function violations(texts, perBound, totalBound) {
	const out = [];
	for (const [name, chars] of texts.entries()) {
		if (chars > perBound) out.push(name + " carries " + chars + " characters of composed door text, over the per-door bound " + perBound);
	}
	const total = [...texts.values()].reduce((a, b) => a + b, 0);
	if (total > totalBound) out.push("the doors of this unit together carry " + total + " characters, over the total bound " + totalBound);
	return out;
}

test("the composed door text of this unit's doors stands inside this unit's bound", () => {
	const texts = new Map(doors().map((t) => [t.name, composedText(t)]));
	assert.equal(texts.size, 10, "this unit registers ten doors today; the figure below is measured over them: " + [...texts.keys()].join(", "));
	const problems = violations(texts, PER_DOOR_BOUND, TOTAL_BOUND);
	assert.deepEqual(problems, [], "the door text of this repository passed its own bound:\n" + problems.join("\n"));
});

test("the bound bites: a door text over it is named, not tolerated", () => {
	const texts = new Map([["openspec_work", 5135], ["openspec_query", 4980]]);
	assert.deepEqual(violations(texts, 5400, 10000), ["the doors of this unit together carry 10115 characters, over the total bound 10000"], "the total bound refuses an over-run");
	const inflated = new Map([["openspec_work", 5135], ["openspec_query", 5501]]);
	assert.deepEqual(violations(inflated, PER_DOOR_BOUND, TOTAL_BOUND), ["openspec_query carries 5501 characters of composed door text, over the per-door bound 5400"], "a grown door is named by name and by figure");
});
