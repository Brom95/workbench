// Row 3.1 of the-rule-tool-is-findable-and-named-in-its-skill, on the reader's word of 2026-12-05: «Вообще, через
// поиск должны быть доступны все инструменты». A question that names a tool by the whole name the process reports
// reaches that tool - separators of the name and of the question folded the one way - and the reading stands over
// every reported tool, whether or not a catalog group carries it.
//   bun test --timeout 30000 units/workbench/finding-reaches-every-reported-tool-by-its-name.test.mjs
//
// Red first, measured 2026-12-05 against the ranking as it stood: the case below failed on every reported name
// carrying a separator - «openspec_read -> the answer said: []» among them - because the exact-name bonus compares
// a cut word (split on /[^a-z0-9]+/) against the whole name, and the bonus is read inside the catalog-group loop
// only, so a name with a separator is never met and a tool in no group is never scored.
import test from "node:test";
import assert from "node:assert/strict";
import { buildTools, makeDeps, makeWorkState, findingAnswerOf } from "./index.ts";

const HERE = new URL(".", import.meta.url).pathname;

// The set the ranking reads: the tools this unit registers, read off their own declarations, plus two names the
// harness reports that no catalog group carries - the withdrawn finding call and the prompt surface.
function reportedEntries() {
	const ours = buildTools(makeDeps({ log: () => {}, sourceRoot: () => HERE }), makeWorkState()).map((tool) => {
		const props = ((tool.parameters || {}).properties) || {};
		return { name: String(tool.name), args: Object.keys(props), actionValues: null, description: typeof tool.description === "string" ? tool.description : "" };
	});
	return ours.concat([
		{ name: "tool_search", args: ["query"], actionValues: null, description: "The harness's own model-side finding call, hidden from a script-only session." },
		{ name: "prompt_surface", args: [], actionValues: null, description: "The reading of the tools this session was declared." },
	]);
}

test("a whole-name question reaches every tool the process reports (3.1)", () => {
	const entries = reportedEntries();
	const missed = [];
	for (const entry of entries) {
		const answer = findingAnswerOf(entries, entry.name);
		const shown = answer.tools || [];
		if (!shown.includes(entry.name)) missed.push(entry.name + " -> the answer said: " + JSON.stringify(shown));
	}
	assert.deepEqual(missed, [], "a question naming a tool by its whole name does not reach it:\n" + missed.join("\n"));
});

// The old reading (a part of a name reached nothing) is retired: the search now ranks by the description each tool
// carries, so a word that stands in a tool's description reaches that tool. Measured 2026-12-10: "agent" answered
// agent_files and agent_rules, whose descriptions carry the word.
test("a word in a tool's description reaches that tool by the description reading (3.1)", () => {
	const entries = reportedEntries();
	const answer = findingAnswerOf(entries, "agent");
	const shown = answer.tools || [];
	assert(shown.includes("agent_files") || shown.includes("agent_rules"), "the description reading did not reach the tools whose description carries the word: " + JSON.stringify(shown));
});
