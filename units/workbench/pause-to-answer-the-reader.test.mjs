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
