// Row 3.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills, on the reader's word of 2026-12-04
// («Skills in the same answer»): the finding answer names the skill that carries the asked work beside the tools it
// ranks, with the path a run opens it by. Red first is the import: index.ts answers no skillFindingOf yet, so the
// file fails at load.
//   bun test --timeout 30000 units/workbench/finding-answer-names-a-skill.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTools, makeDeps, makeWorkState, findingAnswerOf, skillFindingOf } from "./index.ts";
import { routeSituationOf, skillRoutesOf, skillsListedFor } from "./kernel.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const source = { listDir: (dir) => (existsSync(dir) ? readdirSync(dir) : []), readFile: (path) => readFileSync(path, "utf8") };
const listed = skillsListedFor(source, [join(ROOT, "skills")]);
const routes = skillRoutesOf(readFileSync(join(ROOT, "rules", "skill-and-tool-rules.md"), "utf8"), listed).map((route) => ({ skill: route.skill, file: route.file, situation: routeSituationOf(route.line) }));

test("the machine reads each skill's own description and the route line that reaches it (3.1)", () => {
	assert(listed.length >= 10, "the reading read " + listed.length + " skills from " + join(ROOT, "skills") + " - it is not reading the machine's own skills");
	const withDescription = listed.filter((entry) => typeof entry.description === "string" && entry.description.trim() !== "");
	assert(withDescription.length === listed.length, "the skill reading carries no description for: " + listed.filter((entry) => !entry.description).map((entry) => entry.name).join(", "));
	assert(routes.length >= 5, "the route reading reached " + routes.length + " lines from the machine's own rule list");
	assert(routes.every((route) => typeof route.situation === "string" && route.situation !== ""), "a route line reached the reading with no situation: " + JSON.stringify(routes));
});

test("the reading names the skill whose own description carries the asked work (3.1)", () => {
	assert.equal(typeof skillFindingOf, "function", "index.ts answers no skillFindingOf(listed, routes, query)");
	const named = skillFindingOf(listed, routes, "how do I finish a step that needs more time than one turn, a test suite that takes minutes");
	assert(named.length >= 1, "the reading named no skill for the work its description states: " + JSON.stringify(named));
	assert.equal(named[0].name, "long-steps-go-to-the-background", "the reading ranked another skill first: " + JSON.stringify(named.map((one) => one.name)));
	assert(/skills\/long-steps-go-to-the-background\/SKILL\.md$/.test(named[0].file), "the named skill carries no path a run opens it by: " + JSON.stringify(named[0]));
	assert(named[0].situation !== "" || named[0].line !== "", "the named skill carries no line of the situation it is for: " + JSON.stringify(named[0]));
	assert(named.length <= 2, "the reading named more skills than one answer may carry: " + JSON.stringify(named.map((one) => one.name)));
});

test("a query no skill carries names no skill (3.1)", () => {
	const named = skillFindingOf(listed, routes, "play a beep sound through the speakers");
	assert.deepEqual(named, [], "the reading forced a skill for work no skill of this machine carries: " + JSON.stringify(named));
});

// The tool set is the calls this unit registers, read off their own declarations, plus two bare names the live
// surface reports the same way it reports the harness's own calls.
function declaredEntries() {
	return buildTools(makeDeps({ log: () => {}, sourceRoot: () => HERE }), makeWorkState()).map((tool) => {
		const props = ((tool.parameters || {}).properties) || {};
		const actionValues = Array.isArray(props.action && props.action.enum) ? props.action.enum.map(String) : null;
		return { name: String(tool.name), args: Object.keys(props), actionValues, description: typeof tool.description === "string" ? tool.description : "" };
	}).concat(["bash", "bg_start"]);
}

test("the finding answer names the tool it ranked first and the skill that carries the work after it (3.1)", () => {
	const entries = declaredEntries();
	const query = "work this run starts and does not wait for, a test suite that takes minutes";
	const plain = findingAnswerOf(entries, query);
	const answer = findingAnswerOf(entries, query, { listed, routes });
	assert(plain.text !== answer.text || (answer.skills || []).length > 0, "the same query answered the same with the skill reading handed in: " + String(answer.text).slice(0, 200));
	const skills = answer.skills || [];
	assert(skills.length >= 1, "the finding answer named no skill for the work the machine's own skill states: " + String(answer.text || answer.refused).slice(0, 300));
	assert.equal(skills[0], "long-steps-go-to-the-background", "the answer named another skill first: " + JSON.stringify(skills));
	const text = String(answer.text);
	assert(text.indexOf("skills/long-steps-go-to-the-background/SKILL.md") !== -1, "the answer names the skill with no path a run opens it by: " + text.slice(0, 400));
	const toolAt = text.indexOf(answer.tool);
	const skillAt = text.indexOf("long-steps-go-to-the-background");
	assert(toolAt !== -1 && skillAt > toolAt, "the skill line stands above the tool line it was ranked beside: " + text.slice(0, 400));
	assert(text.length <= 4500, "the answer crossed its own bound of 4500 characters with the skill lines added: " + text.length);
});
