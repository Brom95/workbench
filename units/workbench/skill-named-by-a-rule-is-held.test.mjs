// Row 3.3 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing skill reading reads both live
// rules texts for the skills they name by name, and names a rule whose skill the machine does not hold.
import { test } from "node:test";
import assert from "node:assert";
import { ruleSkillsDanglingOf } from "./kernel.js";

const HELD = [{ name: "working-with-code", file: "/machine/packages/pi-workbench/skills/working-with-code/SKILL.md" }];
const PACKAGES = [{ id: "other-agent", skillsDir: "/machine/packages/other-agent/skills", names: ["ask-the-master"] }];

test("a rule naming a skill a declared package installs is named with the path that package gives (3.3)", () => {
	const text = "- **Skills carry the standing procedures.** A question the agent cannot answer on its own goes through the skill ask-the-master.";
	const found = ruleSkillsDanglingOf([{ path: "/agent/RULES.md", text: text }], HELD, PACKAGES);
	assert.equal(found.length, 1, "the reading found " + found.length + " dangling rules where one is expected: " + JSON.stringify(found));
	assert.equal(found[0].name, "ask-the-master", "the reading names " + found[0].name + " where ask-the-master is expected");
	assert.equal(found[0].rulesText, "/agent/RULES.md", "the reading names " + found[0].rulesText + " as the text holding the rule");
	assert(found[0].line.indexOf("ask-the-master") >= 0, "the answer does not carry the rule line it read: " + found[0].line);
	assert.equal(found[0].path, "/machine/packages/other-agent/skills/ask-the-master/SKILL.md", "the answer carries no path the declared package gives: " + JSON.stringify(found[0]));
});

test("a rule naming a skill nobody holds is named as pointing at a skill the machine does not hold (3.3)", () => {
	const text = "- a step that needs more time goes through the skill long-steps-go-to-the-background";
	const found = ruleSkillsDanglingOf([{ path: "/agent/MACHINE_RULES.md", text: text }], HELD, PACKAGES);
	assert.equal(found.length, 1, "the reading found " + found.length + " dangling rules where one is expected");
	assert.equal(found[0].name, "long-steps-go-to-the-background", "the reading names " + found[0].name);
	assert.equal(found[0].path, "", "the answer named a path it did not read: " + found[0].path);
});

test("rules that name held skills leave the answer saying no rule dangles (3.3)", () => {
	const text = "- **Writing code.** The rules that govern code stand in the skill at `~/.pi/agent/packages/pi-workbench/skills/working-with-code/SKILL.md`"
		+ "\n- the reader asks for a rule goes through the skill working-with-code";
	const found = ruleSkillsDanglingOf([{ path: "/agent/MACHINE_RULES.md", text: text }], HELD, PACKAGES);
	assert.deepEqual(found, [], "the reading named a dangling rule where none is expected: " + JSON.stringify(found));
});
