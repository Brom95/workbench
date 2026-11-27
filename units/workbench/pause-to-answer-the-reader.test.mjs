// The reader's word of 2026-11-28: «You set a goal for a pause, communicate with me, and then continue working. I
// would put this into the core/workbench rules.» A run that keeps calling tools after he asked what it is doing
// has not answered him, whatever it reports at the end; the standing rules the extension composes for every run
// have to state the pause, and no repository's own rules file may keep a second copy of it.
//
// Run: bun test units/workbench/pause-to-answer-the-reader.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { standingMachineRules } from "./index.ts";

test("the standing rules say a question from the reader is answered before the work goes on", () => {
	const standing = standingMachineRules();
	// Read the text rule by rule: the numbered headings are the rules, and one of them has to carry the whole
	// shape - the stop, the stated goal of the pause, the answer, and the work taken back up - rather than the
	// shape being scattered over three rules that no single run joins.
	// the standing text is a plain list since 2026-12-03 at the reader's word, so a rule starts at "- **" rather than at a number
	const starts = [...standing.matchAll(/^- \*\*/gm)];
	assert(starts.length >= 11, "the standing text reads as " + starts.length + " rules, which is fewer than the rules it ships with");
	const ruleTextAt = (i) => {
		const next = starts.find((later) => later.index > starts[i].index);
		return standing.slice(starts[i].index, next ? next.index : standing.length);
	};
	const bodies = starts.map((_, i) => ({ number: i + 1, body: ruleTextAt(i) }));
	const hasShape = ({ body }) => /reader/i.test(body.slice(0, 220)) && /stops|pauses/i.test(body) && /goal/i.test(body) && /resume|takes the work back|goes on|continues/i.test(body);
	const pause = bodies.find(hasShape);
	assert(pause !== undefined, "no rule in the standing list opens by naming the reader's question or report. Headings read: " + bodies.map((b) => b.body.slice(0, 60)).join(" | "));
	const window = pause.body;
	assert(/stops|pauses/i.test(window), "the rule names no stop in the tool work, so a run can keep digging and still satisfy it: " + window.slice(0, 300));
	assert(/goal/i.test(window), "the rule names no goal for the pause, which is what the reader asked to be stated: " + window.slice(0, 300));
	assert(/resume|takes the work back|goes on|continues/i.test(window), "the rule never says the work is taken back up after the answer: " + window.slice(0, 300));
});

test("the pause rule stands in the standing text alone, not copied into a repository's rules file", () => {
	const copies = [
		"../../../AGENTS.md",
		"../../../pibot/AGENTS.md",
		"../../../pi-workbench/AGENTS.md",
		"../../../pi-translator/AGENTS.md",
	];
	const shape = /report[^.\n]{0,120}(stops|immediately)|stops (its )?(tool )?(work|calls)[^.\n]{0,80}(report|answer)/i;
	for (const rel of copies) {
		let text = "";
		try {
			text = readFileSync(new URL(rel, import.meta.url), "utf8");
		} catch {
			continue; // a repository with no rules file of its own carries no copy either
		}
		assert(!shape.test(text), rel + " keeps a copy of the standing rule about answering the reader before the work goes on: " + (text.match(shape)?.[0] ?? ""));
	}
});
