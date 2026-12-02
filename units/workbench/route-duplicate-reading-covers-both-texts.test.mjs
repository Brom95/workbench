// Row 1.4 of the-machine-rules-stand-as-a-catalogue, on the reader's word of 2026-12-02 that the catalogue
// shape holds for both live rules texts: the reading that names a situation carried twice reads both of them.
// Red first (2026-12-02, before the code): units/workbench/standing-prompt.js reads route lines out of the
// machine rules text only, so a situation routed once in the reader's text and once in the machine text is
// carried by the run twice and named by nothing.
//
//   bun test --timeout 30000 units/workbench/route-duplicate-reading-covers-both-texts.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps } from "./index.ts";
import { standingPromptReplacement } from "./standing-prompt.js";

const SITUATION = "A question the run cannot answer on its own";

function machineOf(readerLines, machineLines) {
	const home = mkdtempSync(join(tmpdir(), "both-texts-routes-"));
	const data = mkdtempSync(join(tmpdir(), "both-texts-routes-data-"));
	const skillDir = join(home, "skills", "ask-fixture");
	mkdirSync(skillDir, { recursive: true });
	writeFileSync(join(skillDir, "SKILL.md"), "---\nname: ask-fixture\ndescription: Ask the reader a question.\n---\n\nThe body of the fixture skill, long enough to be a body.\n");
	const route = "- " + SITUATION + " goes through the skill at " + join(skillDir, "SKILL.md");
	writeFileSync(join(home, "RULES.md"), readerLines.map((line) => (line === "DUPLICATE" ? route : line)).join("\n") + "\n");
	writeFileSync(join(home, "MACHINE_RULES.md"), machineLines.map((line) => (line === "DUPLICATE" ? route : line)).join("\n") + "\n");
	const logs = [];
	const deps = makeDeps({ cwd: () => home, dataHome: () => data, agentHome: () => home, log: (line) => { logs.push(String(line)); } });
	const event = { systemPromptOptions: { skills: [], contextFiles: [], cwd: home } };
	return { deps, home, logs, event };
}

function duplicateLogs(logs) {
	return logs.filter((line) => /route lines/.test(line) && /situation/.test(line));
}

test("a situation routed once in the reader's text and once in the machine text is named, with both texts", async () => {
	const { deps, logs, event } = machineOf(["DUPLICATE"], ["- **Writing code.** A rule of the machine that names no other skill file.", "DUPLICATE"]);
	await standingPromptReplacement(deps)(event);
	const named = duplicateLogs(logs);
	assert(named.length === 1, "the reading named " + named.length + " doubled situations where one is expected; logs: " + logs.filter((line) => /route|situation/.test(line)).join(" | ").slice(0, 400));
	assert(named[0].indexOf("RULES.md") !== -1 && named[0].indexOf("MACHINE_RULES.md") !== -1, "the finding names the two lines but not the texts they came from: " + named[0].slice(0, 500));
	assert(named[0].indexOf(SITUATION.toLowerCase()) !== -1 || named[0].indexOf(SITUATION) !== -1, "the finding does not name the situation it found doubled: " + named[0].slice(0, 400));
});

test("two catalogues naming disjoint situations leave the reading silent", async () => {
	const { deps, logs, event } = machineOf(["- " + SITUATION + " goes through the skill at " + join(tmpdir(), "nowhere", "ask-fixture", "SKILL.md")], ["- **Writing code.** The rules that govern code stand in the skill at " + join(tmpdir(), "nowhere", "working-with-code", "SKILL.md")]);
	await standingPromptReplacement(deps)(event);
	assert.deepEqual(duplicateLogs(logs), [], "the reading named a doubled situation for two disjoint catalogues: " + duplicateLogs(logs).join(" | ").slice(0, 400));
});
