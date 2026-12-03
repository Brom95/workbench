// Row 3.2 of the-system-prompt-holds-rules-not-tool-or-skill-lists, under the reader's words of 2026-11-30:
// "Мы заменяем промпт целиком. Я хочу, чтобы агент знал только те правила, что мы ему сообщим" and "Самое главное,
// у нас должно быть описание использование codemode и описание поиска нужных инструментов". The machine composes
// its own text and sets it as the forced prompt (docs/extensions.md: "Returning systemPrompt, or setting
// forceSystemPrompt, replaces the whole prompt for the run ... the session transcript keeps recording the
// structured sections"), and the test asks the harness's own builder what such a run is greeted with. The second
// case is the rollback shape named in design.md row 2: with nothing to compose the machine forces nothing, and
// pi's own sections stand.
//   bun test --timeout 30000 units/workbench/prompt-is-ours.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { makeDeps, liveRulesPathOf, machineRulesPathOf, default as activate } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

// The builder is the harness's own, found through the binary the machine runs.
function piPromptBuilder() {
	const which = Bun.which("pi");
	if (!which) throw new Error("no harness binary on PATH, so the harness's own prompt builder cannot be called");
	const real = realpathSync(which);
	let dir = dirname(real);
	for (let hop = 0; hop < 8; hop += 1) {
		const candidate = join(dir, "dist", "core", "system-prompt.js");
		if (existsSync(candidate)) return import(pathToFileURL(candidate).href);
		dir = dirname(dir);
	}
	throw new Error("no dist/core/system-prompt.js above the harness binary at " + real);
}

const prompt = await piPromptBuilder();

const FIXTURE_RULES = Array.from({ length: 8 }, (_unused, index) =>
	String(index + 1) + ". **Rule " + String(index + 1) + " states something a run checks.** How a run behaves when it meets this case, in words a later run can verify. ".repeat(6)).join("\n\n") + "\n";
const FIXTURE_PROJECT_RULE = "A task row that asks for a live run of the whole system is added to a checklist only on the reader's named word.";
const FIXTURE_SKILL_NAME = "fixture-question-door";
// Row 2.1 of rules-carry-routes-and-machine-rules-stand-alone: the standing text names a skill only through a route
// line of the machine rules text, so the fixture plants the skill the route names in a skills root of its own.
const FIXTURE_SKILLS_ROOT = mkdtempSync(join(tmpdir(), "standing-prompt-skills-"));
const FIXTURE_SKILL_PATH = join(FIXTURE_SKILLS_ROOT, "skills", FIXTURE_SKILL_NAME, "SKILL.md");
mkdirSync(dirname(FIXTURE_SKILL_PATH), { recursive: true });
writeFileSync(FIXTURE_SKILL_PATH, "---\nname: " + FIXTURE_SKILL_NAME + "\ndescription: Ask the reader a question through the dialog bridge.\n---\n\nThe body of the fixture skill.\n");
// Row 1.2 of the-standing-text-holds-only-rules-and-machine-rules: the way to call a tool and the door to a tool the
// run was not shown reach the run as lines of the machine rules text, which is the shape rows 2.1 and 2.2 give the
// real machine rules file.
const FIXTURE_MACHINE_RULES = "1. **A base line of the machine.** A tool is called from a codemode script - await tools.<name>({ ...args }), for example await tools.read({ path: \"src/app.ts\" }) - and a tool the run was not shown is found through the named door.\n\n2. **Asking the reader.** A question the run cannot answer on its own goes through the entry skill " + FIXTURE_SKILL_NAME + " at " + FIXTURE_SKILL_PATH + ".\n\n3. **The door to a tool the run was not shown.** await tools.find_tool({ query }) answers exactly one tool or names bash; await searchTools(query, { limit }) answers a capped list of names; ALL_TOOLS is the dear route and is read last.\n";

function host(overrides, tunePi) {
	const handlers = {};
	const logs = [];
	const dataHome = mkdtempSync(join(tmpdir(), "standing-prompt-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "standing-prompt-agent-"));
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		sourceRoot: () => FIXTURE_SKILLS_ROOT,
		stat: () => ({ size: 0, mtimeMs: 0 }),
		watchFile: () => ({ close: () => undefined }),
		...(overrides || {}),
	});
	writeFileSync(liveRulesPathOf(deps), FIXTURE_RULES);
	writeFileSync(machineRulesPathOf(deps), FIXTURE_MACHINE_RULES);
	if (tunePi) tunePi(pi);
	activate(pi, deps);
	return { handlers, logs, deps, live: liveRulesPathOf(deps), fire: async (name, event, ctx) => { for (const h of handlers[name] || []) await h(event || {}, ctx || {}); } };
}

function promptOptions(overrides) {
	return prompt.normalizeBuildSystemPromptOptions({
		cwd: SOURCE_ROOT,
		selectedTools: ["codemode", "read"],
		hiddenTools: [],
		toolSnippets: { codemode: "Run JavaScript that calls other tools.", read: "Read the contents of a file." },
		toolGuidelines: {},
		promptGuidelines: [],
		sections: {},
		contextFiles: [{ path: join(SOURCE_ROOT, "AGENTS.md"), content: FIXTURE_PROJECT_RULE }],
		// A model-invocable fixture: this row asks what pi's own mechanisms do, and the flag row 3.3 adds is a separate reading.
		skills: [{ name: FIXTURE_SKILL_NAME, description: "Ask the reader a question through the dialog bridge.", filePath: FIXTURE_SKILL_PATH, baseDir: dirname(FIXTURE_SKILL_PATH), sourceInfo: { source: "test" }, disableModelInvocation: false }],
		...(overrides || {}),
	});
}

async function greeted(options, overrides) {
	const f = host(overrides);
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	await f.fire("before_agent_start", { type: "before_agent_start", prompt: "carry on", images: [], systemPromptOptions: options }, { cwd: SOURCE_ROOT });
	return f;
}

test("the machine sets its own text as the whole prompt, and the harness's builder returns no section of pi (3.2)", async () => {
	const options = promptOptions();
	const f = await greeted(options);
	assert(typeof options.forceSystemPrompt === "string" && options.forceSystemPrompt.length > 0, "the run-start handlers left the prompt to the harness and forced nothing: " + JSON.stringify(Object.keys(options)));
	const state = prompt.buildSystemPromptState(options);
	assert.equal(state.content, options.forceSystemPrompt, "the forced text the machine composed is not the content the builder hands to the provider: " + String(state.content).slice(0, 120));
	assert(state.sections === undefined, "a forced prompt still carries structured sections, so pi's blocks stand beside it: " + Object.keys(state.sections || {}).join(", "));
	const text = prompt.buildSystemPrompt(options);
	assert(text.includes("Rule 4 states something a run checks"), "the composed prompt carries none of the machine's rules text: " + text.slice(0, 200));
	assert(text.includes("codemode") && text.includes("await tools."), "the composed prompt names no way to call a tool: " + text.slice(0, 300));
	assert(text.includes("searchTools") && text.includes("ALL_TOOLS"), "the composed prompt names no door to a tool the run was not shown: " + text.slice(0, 300));
	assert(text.includes(FIXTURE_SKILL_NAME) && text.includes(FIXTURE_SKILL_PATH), "the composed prompt names no skill with the path a run opens: " + text.slice(0, 300));
	// The project's own instruction no longer travels in the composed text: row 1.3 of
	// the-standing-text-holds-only-rules-and-machine-rules measures it in its own case, and the rule that names the
	// AGENTS.md file a run reads stands in row 4.1.
	for (const mark of ["<rules>", "<docs>", "<skills>", "<project_context>", "<tools>", "<addendum>", "Additional docs:", "Be concise in your responses", "Show file paths clearly"]) {
		assert(!text.includes(mark), "pi's own text still stands in a run greeted by the machine's text: " + mark);
	}
	const line = f.logs.find((l) => /standing prompt/.test(l));
	assert(Boolean(line), "the machine forced a prompt and said nothing about it in its own journal: " + f.logs.join(" | "));
	console.log("composed prompt: " + options.forceSystemPrompt.length + " characters, rules text " + FIXTURE_RULES.length);
});

// Row 1.1 of the-standing-text-holds-only-rules-and-machine-rules, on the reader's words of 2026-12-01: "Системный
// промпт должен состоять только из rules и machine rules, всё, что сейчас описывается за их пределами, должно быть
// либо удалено, либо превращено в правила". The section marks quoted below are copied from the standing text a run
// of this machine is greeted with today.
test("the composed text carries no section of its own beside the rules blocks (1.1)", async () => {
	const options = promptOptions();
	await greeted(options);
	const text = String(options.forceSystemPrompt || "");
	assert(text.length > 0, "nothing was composed for this fixture");
	for (const mark of ["# The machine this run works in", "This is the standing text this run is given", "## Calling a tool", "## Finding a tool you were not shown", "## Skills: the routes the machine names", "## The project own instructions"]) {
		assert(!text.includes(mark), "the composed text still carries text no rule asked for: " + mark);
	}
	// Row 1.1 of 2026-12-03-the-standing-prompt-carries-the-call-shape-when-codemode-stands grew one part beside the
	// two rules blocks - the shape of a call written from a script, composed for the mode this fixture's host reports
	// (getSettings answers codemode.mode "only"). No part beside those two headings is carried.
	const headings = text.split("\n").filter((line) => line.startsWith("#"));
	assert.deepEqual(headings, ["## Rules", "## Writing a call from a script"], "the composed text carries headings beside the rules blocks and the one part row 1.1 names: " + headings.join(" | "));
	assert(text.includes(SOURCE_ROOT), "the composed text names no directory the run works in: " + text.slice(-200));
});

// Row 1.3 of the-standing-text-holds-only-rules-and-machine-rules: the host's project-instruction text is not part
// of the composed prompt, and the file a run reads it from is named by a standing rule (row 4.1).
test("the project-instruction text the host hands reaches no part of the composed prompt (1.3)", async () => {
	const options = promptOptions();
	await greeted(options);
	const text = String(options.forceSystemPrompt || "");
	const handed = (options.contextFiles || []).filter((file) => String(file.content).includes(FIXTURE_PROJECT_RULE));
	assert(handed.length > 0, "the fixture stopped handing the host's project instruction to the composition: " + JSON.stringify((options.contextFiles || []).map((file) => file.path)));
	assert(!text.includes("These instructions belong to the project"), "the composed prompt still carries the project-instructions header: " + text.slice(0, 200));
	const held = text.split("\n\n").filter((block) => block.includes(FIXTURE_PROJECT_RULE));
	assert.equal(held.length, 0, "the project's own instruction stands in the composed prompt: " + String(held[0] || "").slice(0, 200));
});

test("with no rules text to compose the machine forces nothing, and the harness's sections stand (3.2 rollback)", async () => {
	const options = promptOptions();
	await greeted(options, { readFile: () => "" });
	assert(options.forceSystemPrompt === undefined, "the machine forced a prompt composed out of nothing: " + String(options.forceSystemPrompt).slice(0, 120));
	const sections = prompt.buildSystemPromptSections(options);
	assert(typeof sections.preamble === "string" && sections.preamble.length > 0, "the rollback shape carries no preamble of the harness: " + Object.keys(sections).join(", "));
	assert(sections.rules && sections.rules.includes("Be concise in your responses"), "the rollback shape lost the rules section the harness builds: " + String(sections.rules).slice(0, 120));
	assert(sections.project_context && sections.project_context.includes(FIXTURE_PROJECT_RULE), "the rollback shape lost the project instructions: " + String(sections.project_context).slice(0, 160));
	assert(sections.skills && sections.skills.includes(FIXTURE_SKILL_NAME), "the rollback shape lost the skills section: " + String(sections.skills).slice(0, 160));
	assert(String(sections.cwd).includes(SOURCE_ROOT), "the rollback shape lost the working directory: " + String(sections.cwd));
});

// Row 3.7 of the-system-prompt-holds-rules-not-tool-or-skill-lists, on the reader's words of 2026-11-30: "Вместо
// объявления должен быть наш текст правил" and his word for the mechanism - a carrier of the prepareLoadout hook.
// The harness fills _hiddenDeclarations only from prepareLoadout hooks (dist/core/agent-session.js:1273-1290) and
// overwrites options.hiddenTools with that set (agent-session.js:1379, 1397), so the decision has to stand on a tool
// in the active set (agent-session.js:1253-1256). A hidden declaration leaves the tool active and callable, which is
// what this machine needs: the run calls tools from a codemode script.
test("the extension registers a carrier of the loadout decision, and the script door stays selected (3.7)", async () => {
	const registered = [];
	const f = host({}, (pi) => { pi.registerTool = (tool) => registered.push(String(tool.name)); });
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	assert(registered.indexOf("prompt_surface") !== -1, "the extension registers no carrier of the loadout decision; it registers: " + registered.join(", "));
	const options = promptOptions();
	await f.fire("before_agent_start", { type: "before_agent_start", prompt: "carry on", images: [], systemPromptOptions: options }, { cwd: SOURCE_ROOT });
	assert((options.selectedTools || []).indexOf("codemode") !== -1, "the composed run left the script door out of the selected set: " + (options.selectedTools || []).join(", "));
});

test("the carrier's hook takes every other declaration out of the request and rewrites nothing (3.7)", async () => {
	const carrierModule = await import("./declaration-carrier.js");
	const logs = [];
	const deps = { log: (line) => logs.push(String(line)) };
	const carrier = carrierModule.declarationCarrierTool(deps);
	assert.equal(carrier.exposure, "model-only", "the carrier is not registered as a tool the model may not call: " + carrier.exposure);
	const loadout = {
		declared: [{ name: "codemode" }, { name: "read" }, { name: "bash" }, { name: "edit" }, { name: "write" }, { name: "prompt_surface" }, { name: "tool_search" }],
		callable: [{ name: "read" }, { name: "bash" }],
		registered: [{ name: "codemode" }, { name: "read" }],
	};
	const answer = carrier.prepareLoadout(loadout);
	assert.deepEqual(Object.keys(answer), ["hiddenDeclarations"], "the carrier answers with something besides the declarations it hides: " + Object.keys(answer).join(", "));
	assert.deepEqual(answer.hiddenDeclarations, ["read", "bash", "edit", "write", "prompt_surface", "tool_search"], "the carrier leaves a declaration standing where our text should stand: " + answer.hiddenDeclarations.join(", "));
	assert(answer.hiddenDeclarations.indexOf(carrierModule.KEEP_DECLARED) === -1, "the carrier hid " + carrierModule.KEEP_DECLARED + ", and a run without the script door can call nothing");
	carrier.prepareLoadout(loadout);
	assert.equal(logs.length, 1, "the same decision was logged " + logs.length + " times: " + logs.join(" | "));
	assert(logs[0].indexOf("declaration(s) leave the request") !== -1, "the carrier hid declarations and said nothing: " + logs.join(" | "));
	const called = await carrier.execute("id-1", {});
	assert(String(called.content[0].text).indexOf("codemode") !== -1, "a call to the carrier does not answer with the standing sentence about the script door: " + String(called.content[0].text));
});
