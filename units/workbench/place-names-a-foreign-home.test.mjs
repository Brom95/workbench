// Row 5.1 of the-rule-the-readers-word-is-written-by-its-own-tool: the place answer weighs a tool or a skill
// another extension ships and names the home it chose - the rules text carrying the sentence and the entry-skill
// route that reaches the work - and writes nothing into that package.
// Red first (2026-12-02, before the code): the machine answers no place reading.
import test from "node:test";
import assert from "node:assert/strict";
import { foreignPlaceReadingOf } from "./openspec-core.js";

const ROUTES = [{ skill: "appeal-to-the-reader", file: "/p/skills/appeal-to-the-reader/SKILL.md", rulesText: "/agent/MACHINE_RULES.md", situation: "an appeal to the reader - a report or a question" }];
const PACKAGES = [{ id: "other-agent", skillsDir: "/agent/packages/other-agent/skills", names: ["ask-the-master"] }];

test("the place answer names the entry skill and the rules text for a foreign skill (5.1)", () => {
	const said = foreignPlaceReadingOf({ name: "ask-the-master", work: "an appeal to the reader with a question" }, ROUTES, PACKAGES);
	assert.equal(said.entrySkill, "/p/skills/appeal-to-the-reader/SKILL.md", "the answer names no entry skill a run opens: " + JSON.stringify(said));
	assert.equal(said.rulesText, "/agent/MACHINE_RULES.md", "the answer names no rules text: " + JSON.stringify(said));
	assert.equal(said.package, "other-agent", "the answer names no package that ships the skill: " + JSON.stringify(said));
	assert.equal(said.wrote, false, "the place answer wrote something: " + JSON.stringify(said));
});

test("a foreign tool no earlier reading named is answered with the home weighed for it (5.1)", () => {
	const said = foreignPlaceReadingOf({ name: "pi_lens_do_report", package: "pi-lens", work: "a report to the reader" }, ROUTES, PACKAGES);
	assert(said.name === "pi_lens_do_report", "the answer does not name the tool: " + said.name);
	assert(said.home.indexOf("appeal-to-the-reader") >= 0, "the answer names no home for the tool: " + said.home);
	assert.equal(said.package, "pi-lens", "the answer names no package: " + said.package);
	assert.equal(said.grows, "", "the answer named a file to grow where a route carries the work: " + said.grows);
});

test("work no route carries names the skill file the machine would have to grow, without growing it (5.1)", () => {
	const said = foreignPlaceReadingOf({ name: "chart-render", package: "other-agent", work: "draw a chart of the session" }, ROUTES, PACKAGES, "/pibot/skills");
	assert.match(said.home, /no route/i, "the answer claims a route that was not read: " + said.home);
	assert.equal(said.grows, "/pibot/skills/chart-render/SKILL.md", "the answer names no skill file it would have to grow: " + said.grows);
	assert.equal(said.wrote, false, "the answer wrote a file: " + JSON.stringify(said));
});

