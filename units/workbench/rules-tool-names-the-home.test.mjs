// Row 3.1 of the-rule-the-readers-word-is-written-by-its-own-tool: the rules tool weighs the four homes an
// instruction can live in and names the one it chose with the fact the choice was read from.
import { test } from "node:test";
import assert from "node:assert";
import { ruleHomeReadingOf } from "./openspec-core.js";

const SKILLS = [
	{ name: "appeal-to-the-reader", file: "/machine/packages/pi-workbench/skills/appeal-to-the-reader/SKILL.md" },
	{ name: "session-harness-analysis", file: "/machine/packages/pi-workbench/skills/session-harness-analysis/SKILL.md" },
];

test("a rule for a situation an entry skill carries chooses the skill and names its path (3.1)", () => {
	const said = ruleHomeReadingOf("A finished run of this machine is analysed through the skill session-harness-analysis", "", SKILLS);
	assert.equal(said.home, "skill", "the answer chose " + said.home);
	assert.equal(said.path, "/machine/packages/pi-workbench/skills/session-harness-analysis/SKILL.md", "the answer names " + said.path);
	assert.equal(said.sentence, "A finished run of this machine is analysed through the skill session-harness-analysis", "the answer carries no sentence the skill body would carry: " + said.sentence);
});

test("a rule about one repository chooses that file and names the call that named it (3.1)", () => {
	const said = ruleHomeReadingOf("Every checkout of this repository is committed with a signed tag", "AGENTS.md", SKILLS);
	assert.equal(said.home, "repository rules file", "the answer chose " + said.home);
	assert.match(said.fact, /AGENTS\.md/, "the fact does not name what the call handed: " + said.fact);
});

test("a rules text chosen over a skill names the skill it passed over (3.1)", () => {
	const said = ruleHomeReadingOf("The workbench tool that writes a rule must refuse a duplicate, and the appeal draft goes through the skill appeal-to-the-reader", "RULES.md", SKILLS);
	assert.equal(said.home, "machine rules text", "the answer chose " + said.home);
	assert.deepEqual(said.passedOver.map((s) => s.name), ["appeal-to-the-reader"], "the answer names no passed-over skill: " + JSON.stringify(said.passedOver));
	const none = ruleHomeReadingOf("The workbench tool that writes a rule must refuse a duplicate", "RULES.md", SKILLS);
	assert.deepEqual(none.passedOver, [], "the answer named a skill the rule never named");
	assert.match(none.fact, /no skill of the machine carries the situation/, "the fact does not state the weighing: " + none.fact);
});
