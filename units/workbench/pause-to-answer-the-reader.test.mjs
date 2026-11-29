// The reader's word of 2026-11-28: «You set a goal for a pause, communicate with me, and then continue working. I
// would put this into the core/workbench rules.» A run that keeps calling tools after he asked what it is doing
// has not answered him, whatever it reports at the end; the standing rules the extension composes for every run
// have to state the pause, and no repository's own rules file may keep a second copy of it.
//
// Run: bun test units/workbench/pause-to-answer-the-reader.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { standingMachineRules } from "./index.ts";
import { skillBodiesFor } from "./kernel.js";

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
	// Row 1.6 of a-skill-is-carried-when-its-trigger-holds moved this rule out of the standing block onto the
	// trigger the kernel computes, at the reader's word of 2026-11-29: what moves out unambiguously moves out,
	// and the standing text keeps no copy of it. The shape is guarded where the run now meets it.
	const carried = pauseInCarriedBody();
	assert(carried !== null, "no carried skill body carries the pause: the rule left the standing block and nothing took it");
	const window = carried;
	assert(/stops|pauses/i.test(window), "the carried body names no stop in the tool work, so a run can keep digging and still satisfy it: " + window.slice(0, 300));
	assert(/goal/i.test(window), "the carried body names no goal for the pause, which is what the reader asked to be stated: " + window.slice(0, 300));
	assert(/resume|takes the work back|goes on|continues/i.test(window), "the carried body never says the work is taken back up after the answer: " + window.slice(0, 300));
	assert(bodies.every((entry) => !hasShape(entry)), "the standing block still carries the rule that moved out to a trigger: " + bodies.map((b) => b.body.slice(0, 60)).join(" | "));
});

// The body a run is handed when a reader message stands: the shipped skill that carries this rule, read the
// way the extension reads it.
function pauseInCarriedBody() {
	const skillsDir = new URL("../../skills/", import.meta.url).pathname;
	const source = { listDir: (dir) => readdirSync(dir), readFile: (file) => readFileSync(file, "utf8") };
	const skills = skillBodiesFor(source, [skillsDir], { "reader-message": true });
	const entry = skills.carried.find((item) => item.name === "answer-the-reader-before-going-on");
	if (!entry) return null;
	return entry.body;
}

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
