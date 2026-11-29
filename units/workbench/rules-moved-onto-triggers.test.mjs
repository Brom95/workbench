// Rows 1.5-1.7 of a-skill-is-carried-when-its-trigger-holds, under the reader's word of 2026-11-29: what can
// be moved out unambiguously as a skill with a trigger is moved out, the rest stays in the rules. A move is
// unambiguous when the kernel already computes the trigger and the body has one home - the OpenSpec step order
// (change-open), answering the reader before going on (reader-message), the long step to the background
// (step-over-bound).
//
// Red first (2026-11-29, before the moves): the shipped skills declared no trigger at all -
//   AssertionError: openspec-pipeline declares no trigger: {"declared":[],"unknown":[]}
// and the two rules were still standing in the rules text.
//
//   bun test units/workbench/rules-moved-onto-triggers.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { makeDeps } from "./index.ts";
import { skillBodiesFor, skillTriggersOf } from "./kernel.js";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");
const SKILLS_DIR = join(SOURCE_ROOT, "skills");
const RULES_FILE = join(process.env.HOME || "~", ".pi", "agent", "RULES.md");

function frontmatterOf(name) {
	const text = readFileSync(join(SKILLS_DIR, name, "SKILL.md"), "utf8");
	const at = text.startsWith("---") ? text.indexOf("\n---", 3) : -1;
	assert(at > 0, "the shipped skill " + name + " has no frontmatter to read a trigger from");
	return text.slice(0, at);
}

function declares(name, trigger) {
	const parsed = skillTriggersOf(frontmatterOf(name));
	assert(parsed.declared.indexOf(trigger) !== -1, name + " declares no " + trigger + ": " + JSON.stringify(parsed));
	return parsed;
}

// The OpenSpec pair moved out of the rules text and stayed uncarried on purpose. Measured 2026-11-29 before
// this decision: the two shipped bodies together are 24,959 characters, the paragraph the rules text dropped is
// 909, and change-open holds in nearly every run of this project - carrying them would have paid twenty-seven
// times what the move saved. The prose lives in the skills the run opens when it does pipeline work, and the
// order itself is named by the tools that enforce it.
test("the pipeline prose left the rules text for the skills and the tools, and is not carried (1.5)", () => {
	const found = skillBodiesFor(makeDeps({ cwd: () => SOURCE_ROOT }), [SKILLS_DIR], { "change-open": true });
	const carried = found.carried.map((entry) => entry.name);
	for (const name of ["openspec-pipeline", "openspec-artifact-writing"]) {
		assert(carried.indexOf(name) === -1, "the body of " + name + " is carried while change-open holds, paying " + name + " whole in every run that has a change open");
		assert(found.offered.some((entry) => entry.name === name), "the shipped skill " + name + " is neither carried nor offered: it left the run entirely");
	}
	const pipeline = readFileSync(join(SKILLS_DIR, "openspec-pipeline", "SKILL.md"), "utf8");
	assert(/propose/i.test(pipeline) && /apply/i.test(pipeline) && /archive/i.test(pipeline), "the shipped pipeline skill no longer holds the step order the rules text gave up: " + pipeline.slice(0, 200));
	const price = found.offered.filter((entry) => entry.name === "openspec-pipeline" || entry.name === "openspec-artifact-writing").length;
	assert(price === 2, "the reading does not report both skills as offered: " + JSON.stringify(found.offered.map((entry) => entry.name)));
});

test("answering the reader first and the long step to the background ride their triggers (1.6, 1.7)", () => {
	declares("answer-the-reader-before-going-on", "reader-message");
	declares("long-steps-go-to-the-background", "step-over-bound");
	const deps = makeDeps({ cwd: () => SOURCE_ROOT });
	const reader = skillBodiesFor(deps, [SKILLS_DIR], { "reader-message": true });
	const readerNames = reader.carried.map((entry) => entry.name);
	assert(readerNames.indexOf("answer-the-reader-before-going-on") !== -1, "the reader rule was not carried while a reader message stood: " + JSON.stringify(readerNames));
	assert(readerNames.indexOf("long-steps-go-to-the-background") === -1, "the background rule rode the reader's message instead of its own trigger");
	const bound = skillBodiesFor(deps, [SKILLS_DIR], { "step-over-bound": true });
	const boundNames = bound.carried.map((entry) => entry.name);
	assert(boundNames.indexOf("long-steps-go-to-the-background") !== -1, "the background rule was not carried while a step crossed the bound: " + JSON.stringify(boundNames));
	assert(boundNames.indexOf("answer-the-reader-before-going-on") === -1, "the reader rule rode the bound instead of the reader");
});

test("what moved out of the rules text is gone from it, what stayed is still there", () => {
	const rules = readFileSync(RULES_FILE, "utf8");
	assert(rules.indexOf("A question the reader asks is answered before the work goes on") === -1, "the moved reader rule still stands in the rules text");
	assert(rules.indexOf("A long task goes into a background run") === -1, "the moved background rule still stands in the rules text");
	assert(rules.indexOf("Then write the behaviour down before building it - proposal, spec delta") === -1, "the pipeline paragraph the skills carry still stands in the rules text");
	assert(rules.indexOf("goes through the OpenSpec workflow") !== -1, "the sentence the standing block keeps is gone: the gate itself");
	assert(rules.indexOf("No change skips the explore step") !== -1, "the explore boundary went out with the paragraph it sat beside");
	assert(rules.indexOf("a report carries no fixed structure") !== -1, "the report rule moved out although its draft-due trigger is not computed yet");
});
