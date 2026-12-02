// Row 1.6 of the-standing-rules-block-is-placed-and-counted: the standing rules block is carried inside the
// prompt section the harness renders as rules, beside the guidance the harness writes there itself, and not as
// a section of its own at the end of the prompt.
//
// Red first (2026-11-29, before the code): the composition answer was
//   AssertionError: the standing text does not stand inside the rules section the harness renders: rules, skills
// - the extension added machine_rules as its own top-level section, after the harness's own parts.
//
//   bun test units/workbench/rules-inside-the-harness-rules.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { makeDeps, liveRulesPathOf, default as activate } from "./index.ts";
import { RULES_MARK_CLOSE, RULES_MARK_OPEN } from "./kernel.js";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");
const HARNESS_GUIDANCE = "Use codemode to batch independent tool calls.";

function rulesText(marker) {
	const one = (index) => String(index + 1) + ". **Rule " + String(index + 1) + " " + marker + " states something a run checks.** Words a later run can verify.";
	return [0, 1, 2, 3, 4, 5].map(one).join("\n\n");
}

function host() {
	const handlers = {};
	const logs = [];
	const dataHome = mkdtempSync(join(tmpdir(), "rules-in-rules-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "rules-in-rules-home-"));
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
		watchFile: () => ({ close: () => undefined }),
	});
	const live = liveRulesPathOf(deps);
	writeFileSync(live, rulesText("standing"));
	activate(pi, deps);
	const fire = async (name, event) => {
		const results = [];
		for (const h of handlers[name] || []) results.push(await h(event || {}, { cwd: SOURCE_ROOT, pi }));
		return results;
	};
	return { deps, logs, fire, live };
}

test("the standing block stands inside the rules section the harness renders (1.6)", async () => {
	const f = host();
	const sections = { preamble: "You are a coding assistant.", rules: HARNESS_GUIDANCE, skills: "- a-skill: does a thing" };
	await f.fire("before_agent_start", { systemPromptOptions: { sections, contextFiles: [] } });
	const rules = String(sections.rules || "");
	assert(rules.indexOf(HARNESS_GUIDANCE) !== -1, "the harness's own guidance was pushed out of its section: " + rules.slice(0, 200));
	assert(rules.indexOf(RULES_MARK_OPEN) !== -1 && rules.indexOf(RULES_MARK_CLOSE) !== -1, "the standing text does not stand inside the rules section the harness renders: " + Object.keys(sections).join(", "));
	assert(!(sections.machine_rules && String(sections.machine_rules).trim() !== ""), "the standing text is still carried as a section of its own at the end: " + Object.keys(sections).join(", "));
	assert(f.logs.some((line) => line.indexOf("rules section") !== -1 || line.indexOf("machine-rules-section") !== -1), "the journal says nothing about where the block was put: " + f.logs.join(" | ").slice(0, 300));
});

test("the request guard rewrites the block where it now stands, beside the harness guidance (1.6)", async () => {
	const f = host();
	const sections = { preamble: "You are a coding assistant.", rules: HARNESS_GUIDANCE };
	await f.fire("before_agent_start", { systemPromptOptions: { sections, contextFiles: [] } });
	const composed = String(sections.rules || "");
	// pi renders a section as <name> content </name>; the block now rides inside that rendering.
	const rendered = "<rules>\n" + composed + "\n</rules>";
	writeFileSync(f.live, rulesText("moved"));
	const out = await f.fire("before_provider_request", { payload: { system: rendered, messages: [{ role: "user", content: "step" }] } });
	const withSystem = out.map((one) => (one && (one.system || (one.payload && one.payload.system))) || "").filter((one) => typeof one === "string" && one !== "");
	const system = withSystem.length ? String(withSystem[0]) : rendered;
	assert(system.indexOf(HARNESS_GUIDANCE) !== -1, "the rewrite dropped the harness's own guidance: " + system.slice(0, 200));
	assert(system.indexOf("Rule 1 moved") !== -1, "the rewrite did not reach the block where it stands inside the rules section: " + system.slice(0, 240));
	assert(system.indexOf(RULES_MARK_OPEN) !== -1, "the rewritten text left no marked block in the rules section: " + system.slice(0, 200));
});
