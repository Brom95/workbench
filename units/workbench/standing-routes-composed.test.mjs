// Row 2.1 of rules-carry-routes-and-machine-rules-stand-alone: the standing text carries the machine's skills as
// route lines - one situation, one entry skill, the path of the file the run opens - and stops carrying a line per
// installed skill. Red first is this machine's own composed greeting: it carries a line for every skill the machine
// holds (units/workbench/standing-prompt.js:47-59 composes them from the skills the harness hands in).
//
// Run: bun test --timeout 30000 units/workbench/standing-routes-composed.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps } from "./index.ts";
import { callShapePartOf, standingPromptReplacement } from "./standing-prompt.js";

const READER_RULES = "- **A rule of the reader.** The reader's own rule, as it stands in his text.\n";
const FIXTURE_HOME = join(tmpdir(), "standing-routes-home");
// Row 1.2 of the-standing-text-holds-only-rules-and-machine-rules: the route lines and the door line are lines of
// the machine rules text itself, each naming the path a run opens, and the composition carries no skills section.
const DOOR_LINE = "- **The door to a tool the run was not shown.** await tools.find_tool({ query }) answers one tool or names bash; await searchTools(query, { limit }) answers a capped list; describeTool(name) answers one declaration; ALL_TOOLS is read last.";

const MACHINE_ROUTES = [
	"- **What a run works with.** Open the entry skill openspec-pipeline at " + join(FIXTURE_HOME, "skills", "openspec-pipeline", "SKILL.md") + "; the skills under it are named there.",
	"- **A step longer than one turn.** Open the entry skill long-steps-go-to-the-background at " + join(FIXTURE_HOME, "skills", "long-steps-go-to-the-background", "SKILL.md") + ".",
	DOOR_LINE,
].join("\n");

const SHIPPED_SKILLS = ["openspec-pipeline", "long-steps-go-to-the-background", "unused-skill-one", "unused-skill-two", "unused-skill-three", "unused-skill-four", "unused-skill-five", "unused-skill-six", "unused-skill-seven", "unused-skill-eight", "unused-skill-nine"];

function machineOf(machineRules) {
	const home = FIXTURE_HOME;
	mkdirSync(home, { recursive: true });
	writeFileSync(join(home, "RULES.md"), READER_RULES);
	writeFileSync(join(home, "MACHINE_RULES.md"), machineRules + "\n");
	for (const name of SHIPPED_SKILLS) {
		mkdirSync(join(home, "skills", name), { recursive: true });
		writeFileSync(join(home, "skills", name, "SKILL.md"), "---\nname: " + name + "\ndescription: The " + name + " skill.\n---\n\nThe body of " + name + ", long enough to be a body.\n");
	}
	const logs = [];
	const deps = makeDeps({ cwd: () => home, dataHome: () => home, agentHome: () => home, log: (line) => { logs.push(String(line)); } });
	const skills = SHIPPED_SKILLS.map((name) => ({ name: name, filePath: join(home, "skills", name, "SKILL.md") }));
	return { deps, home, logs, event: { systemPromptOptions: { skills, contextFiles: [], cwd: home } } };
}

test("the standing text carries a route line naming one entry skill with its file path", async () => {
	const { deps, home, event } = machineOf(MACHINE_ROUTES);
	const outcome = await standingPromptReplacement(deps)(event);
	const text = String(event.systemPromptOptions.forceSystemPrompt || "");
	assert.equal(outcome, "forced", "no standing text was composed: " + JSON.stringify({ outcome, logs: deps.logs }));
	assert.ok(text.indexOf("skills/openspec-pipeline/SKILL.md") !== -1, "the route line naming the entry skill is not in the standing text: " + text.slice(0, 400));
	assert.ok(text.indexOf("skills/long-steps-go-to-the-background/SKILL.md") !== -1, "the second route line is missing: " + text.slice(0, 400));
	assert.ok(text.indexOf(join(home, "skills", "openspec-pipeline", "SKILL.md")) !== -1, "the route names a skill without the path of the file the run opens: " + text.slice(0, 400));
	assert.ok(text.indexOf("What a run works with.") !== -1, "the standing text does not carry the machine's own route line, only a path: " + text.slice(0, 400));
	assert.ok(text.indexOf("These are the skills this machine ships") === -1, "the plain skill list still stands in the standing text: " + text.slice(0, 400));
});

test("no line of the standing text lists the installed skills it was handed", async () => {
	const { deps, event } = machineOf(MACHINE_ROUTES);
	await standingPromptReplacement(deps)(event);
	const text = String(event.systemPromptOptions.forceSystemPrompt || "");
	const listed = SHIPPED_SKILLS.filter((name) => text.indexOf(name) !== -1);
	const routes = ["openspec-pipeline", "long-steps-go-to-the-background"];
	const extra = listed.filter((name) => routes.indexOf(name) === -1);
	assert.deepEqual(extra, [], "the standing text still composes a line per installed skill: " + extra.join(", "));
});


test("two route lines naming two entry skills for one situation are named, not carried quietly", async () => {
	const doubled = [
		"- **OpenSpec work.** Open the entry skill openspec at " + join(FIXTURE_HOME, "skills", "openspec", "SKILL.md") + ".",
		"- **OpenSpec work.** Open the entry skill openspec-pipeline at " + join(FIXTURE_HOME, "skills", "openspec-pipeline", "SKILL.md") + ".",
	].join("\n");
	const { deps, event, logs: logsOf } = machineOf(doubled);
	await standingPromptReplacement(deps)(event);
	const text = String(event.systemPromptOptions.forceSystemPrompt || "");
	// Row 3.1 of the-standing-text-holds-only-rules-and-machine-rules: the two lines stand where they were read from,
	// and the machine says the duplication instead of carrying it quietly.
	assert.ok(logsOf.some((line) => /named by two route lines/i.test(String(line))), "the machine carried two route lines for one situation without saying so: " + logsOf.join(" | "));
	assert.ok(text.indexOf("OpenSpec work.") !== -1, "a route line of the machine rules text is missing from the standing text: " + text.slice(0, 600));
	assert.ok(text.indexOf(join(FIXTURE_HOME, "skills", "openspec", "SKILL.md")) !== -1 && text.indexOf(join(FIXTURE_HOME, "skills", "openspec-pipeline", "SKILL.md")) !== -1, "the composition dropped one of the two lines naming one situation: " + text.slice(0, 600));
});

test("a machine whose rules text names no route says so plainly", async () => {
	const plain = "- **A base line.** The minimum a run of this machine needs to work.\n";
	const { deps, event } = machineOf(plain);
	await standingPromptReplacement(deps)(event);
	const text = String(event.systemPromptOptions.forceSystemPrompt || "");
	// Row 3.1 of the-standing-text-holds-only-rules-and-machine-rules: a machine whose rules text names no route composes
	// no line about skills at all - the filler sentence this guard used to ask for is gone with the skills section.
	assert(!/skill/i.test(text), "a machine with no route named still composes a sentence about skills: " + text.slice(0, 400));
	const listed = SHIPPED_SKILLS.filter((name) => text.indexOf(name) !== -1);
	assert.deepEqual(listed, [], "skills were listed although no route names them: " + listed.join(", "));
});

// Row 3.4 of rules-carry-routes-and-machine-rules-stand-alone: the way to a tool the run was not shown is named as
// concrete calls in the order of their price, and the standing text carries no price of them - his word of
// 2026-12-01: the machine uses the concrete tools and takes a figure only when it means to optimise one.
test("the finding part names the calls cheap one first, find_tool among them", async () => {
	const { deps, event } = machineOf(MACHINE_ROUTES);
	await standingPromptReplacement(deps)(event);
	const text = String(event.systemPromptOptions.forceSystemPrompt || "");
	const order = ["find_tool", "searchTools", "describeTool", "ALL_TOOLS"];
	const at = order.map((name) => text.indexOf(name));
	assert(at.every((n) => n >= 0), "the standing text leaves out a call its door rule is meant to name: " + JSON.stringify(order) + " -> " + JSON.stringify(at) + " in " + text.slice(0, 400));
	assert(at[0] < at[1] && at[1] < at[2] && at[2] < at[3], "the calls are not named cheap one first: " + JSON.stringify(order) + " -> " + JSON.stringify(at));
});

test("no measured size of a finding call stands in the standing text", async () => {
	const { deps, event } = machineOf(MACHINE_ROUTES);
	await standingPromptReplacement(deps)(event);
	const text = String(event.systemPromptOptions.forceSystemPrompt || "");
	const figures = [/[0-9]+ characters/, /measured 20[0-9][0-9]/, /over [0-9]+ named tools/].filter((re) => re.test(text)).map(String);
	assert.deepEqual(figures, [], "the standing text carries a price of the finding route: " + figures.join(", ") + " in " + text.slice(0, 500));
});

// Row 2.1 of 2026-12-03-the-standing-prompt-carries-the-call-shape-when-codemode-stands retired the checkout's
// calling line: the finding answer is named by the part the standing prompt composes for a script-call session, and
// the rule list names no call at all.
test("the checkout names no calling line, and the standing part names the finding answer with no figure", () => {
	const file = new URL("../../rules/skill-and-tool-rules.md", import.meta.url);
	const carried = readFileSync(file, "utf8").split("\n").filter((l) => /^- /.test(l) && (/find_tool|await tools\.<name>|@options/.test(l)));
	assert.deepEqual(carried, [], "the checkout's rule list carries a calling line the standing prompt composes: " + carried.map((l) => l.slice(0, 80)).join(" | "));
	const part = callShapePartOf();
	assert(part.indexOf("await tools.find_tool(") !== -1, "the standing part does not name the registered finding answer in the form a script writes: " + part.slice(0, 300));
	assert(!/characters|measured 20[0-9][0-9]|named tools/.test(part), "the standing part carries a measured size of the finding route: " + part.slice(0, 400));
});
