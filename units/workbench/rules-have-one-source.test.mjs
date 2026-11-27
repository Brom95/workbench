// Rows 2.1 and 2.3 of the-rules-file-is-one-file-in-the-agent-home, on the reader's words of 2026-11-27: "I want
// your rules to be in RULES.md as well ... Your rules are those you currently store in source files; I want this
// file to be the source of all rules." A rules text kept in the checkout, or copied out of it when the machine has
// none, is a second source: it is reviewed like source but read as data, and a rule the reader writes never reaches
// it. So the extension ships no rules text, keeps none in its own source, and names the missing file instead of
// inventing one.
//
// Run: bun test units/workbench/rules-have-one-source.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { makeDeps, standingMachineRules } from "./index.ts";
import { liveRulesPathOf, rulesReading } from "./kernel.js";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

test("the checkout holds no rules text of its own", () => {
	const rulesDir = join(SOURCE_ROOT, "rules");
	const shippedHere = existsSync(rulesDir) ? readdirSync(rulesDir).filter((name) => name.endsWith(".md")) : [];
	console.log("rules text standing in the checkout: " + (shippedHere.length ? shippedHere.join(", ") : "none"));
	assert(shippedHere.length === 0, "the repository still ships a rules text: " + shippedHere.map((name) => join(rulesDir, name)).join(", ") + " - the one file at the agent home is its source");
	for (const sourceFile of ["kernel.js", "index.ts"]) {
		const source = readFileSync(join(HERE, sourceFile), "utf8");
		const numbered = [...source.matchAll(/^\s*(?:\/\/|\*)?\s*\d+\. \*\*[^*]+\*\*/gm)].slice(0, 3);
		assert(numbered.length === 0, sourceFile + " carries a numbered rule in its source: " + numbered.map((match) => match[0].trim()).join(" | "));
	}
});

test("a machine with no rules file is named as missing rather than handed rules the extension composed", () => {
	const agentHome = mkdtempSync(join(tmpdir(), "workbench-no-rules-"));
	const dataHome = mkdtempSync(join(tmpdir(), "workbench-no-rules-data-"));
	const logs = [];
	const deps = makeDeps({ cwd: () => SOURCE_ROOT, log: (line) => logs.push(String(line)), dataHome: () => dataHome, agentHome: () => agentHome });
	const live = liveRulesPathOf(deps);
	const reading = rulesReading(deps);
	console.log("the answer says: " + reading.problem);
	assert(reading.text === "", "the extension composed " + reading.text.length + " characters of rules for a machine that has no rules file");
	assert(standingMachineRules(deps) === "", "a run would still be handed rules the machine never wrote: " + standingMachineRules(deps).length + " characters");
	assert(reading.problem.includes(live), "the answer does not name the rules file that is missing: " + reading.problem);
	assert(!existsSync(live), "the reading wrote a rules text the machine never had: " + live);
});
