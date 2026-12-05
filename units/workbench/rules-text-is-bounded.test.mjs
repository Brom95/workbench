// Row 1.2 of the-standing-rules-block-is-placed-and-counted: the standing rules text is bounded, and a run
// that would push it past a bound says so instead of writing.
//
// Red first (2026-11-29, before the code): the writing tool appended without a bound — with the live text at
// 28 rules and 21,839 characters a 29th rule went in silently, and nothing anywhere stated the limit.
//
//   bun test units/workbench/rules-text-is-bounded.test.mjs

// Row 1.2 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing-rule write goes through agent_rules;
// every case here reaches the same guards through that tool (openspec_write refuses the shape now).
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";
import { RULES_LIMITS, rulesLimitsViolation } from "./kernel.js";

function scratch() { return mkdtempSync(join(tmpdir(), "rules-bounded-")); }

function writeTool(root) {
	return buildTools(makeDeps({ cwd: () => root }), makeWorkState()).find((t) => t.name === "agent_rules");
}

function body(res) { return (res.content || []).map((c) => String(c.text || "")).join("\n"); }

// A rules text holding `count` rules, each one line long.
function rulesText(count) {
	let out = "# Rules\n\n";
	for (let i = 1; i <= count; i += 1) out += "- **Rule number " + i + " stands on its own.** It says something a run can act on.\n\n";
	return out;
}

test("the bounds are named in one place and the live text sits inside them", () => {
	assert(RULES_LIMITS.characters > 0 && RULES_LIMITS.lines > 0 && RULES_LIMITS.rules > 0, "the bounds are named with the numbers they hold: " + JSON.stringify(RULES_LIMITS));
	assert.equal(rulesLimitsViolation(rulesText(RULES_LIMITS.rules)), null, "a text at the rule bound is held: " + JSON.stringify(rulesLimitsViolation(rulesText(RULES_LIMITS.rules))));
});

test("a rule that would push the rules text past the rule-count bound is refused, naming the rule it could not keep", async () => {
	const root = scratch();
	try {
		const path = join(root, "AGENTS.md");
		writeFileSync(path, rulesText(RULES_LIMITS.rules));
		const res = await writeTool(root).execute("rb-1", { action: "write", target: "project", rule: "A rule the reader cannot keep beside the ones he already holds has to be traded for one of them, and the run says which." });
		const text = body(res);
		assert.equal((res.details || {}).wrote, false, "the call wrote past the rule bound: " + text);
		assert.equal((res.details || {}).refused, true, "the answer does not say it refused: " + text);
		assert(text.indexOf("rule") !== -1 && text.indexOf(String(RULES_LIMITS.rules)) !== -1, "the refusal does not name the rule count it reached: " + text);
		assert(text.indexOf("A rule the reader cannot keep") !== -1, "the refusal does not name the rule it could not keep: " + text);
		const held = readFileSync(path, "utf8");
		assert(held.indexOf("A rule the reader cannot keep") === -1, "the refused rule was written anyway: " + held.slice(-200));
	} finally { rmSync(root, { recursive: true, force: true }); }
});

test("a rule that would push the rules text past the character bound is refused and names the bound", async () => {
	const root = scratch();
	try {
		// Sit just under the character bound, then try to cross it.
		let count = 1;
		while (rulesText(count + 1).length + 200 < RULES_LIMITS.characters) count += 1;
		const path = join(root, "AGENTS.md");
		writeFileSync(path, rulesText(count));
		const res = await writeTool(root).execute("rb-2", { action: "write", target: "project", rule: "A".repeat(RULES_LIMITS.characters) });
		const text = body(res);
		assert(text.indexOf("character") !== -1, "the refusal does not name the character bound it crossed: " + text);
		assert((readFileSync(path, "utf8")).length === rulesText(count).length, "the refused rule was written anyway");
	} finally { rmSync(root, { recursive: true, force: true }); }
});
