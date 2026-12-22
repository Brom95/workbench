// Rows 2.1 and 2.3 of the-rules-file-is-one-file-in-the-agent-home, on the reader's words of 2026-11-27: "I want
// your rules to be in RULES.md as well ... Your rules are those you currently store in source files; I want this
// file to be the source of all rules." A rules text kept in the checkout, or copied out of it when the machine has
// none, is a second source: it is reviewed like source but read as data, and a rule the reader writes never reaches
// it. So the extension ships no rules text, keeps none in its own source, and names the missing file instead of
// inventing one. Row 1.2 of the-workbench-installer-writes-its-skill-and-tool-rules adds the one list the checkout
// does name: rules/skill-and-tool-rules.md holds rule lines the installer copies into the live file, and nothing in
// the machine reads it (units/workbench/rules-from-its-own-home.test.mjs keeps that true).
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

const INSTALLER_LIST = "skill-and-tool-rules.md";
// Row 1.2 of the-codemode-description-stands-in-the-rules-alone: the installer reads a second file by name, the
// lines an older shape of the text left standing in the live file. Both are the installer's lists, not rules texts
// a run is greeted with.
const RETIRED_LIST = "retired-rule-lines.md";

test("the checkout holds no rules text the machine reads, and names one list the installer writes from", () => {
	const rulesDir = join(SOURCE_ROOT, "rules");
	const standingHere = existsSync(rulesDir) ? readdirSync(rulesDir).filter((name) => name.endsWith(".md")) : [];
	const readAsData = standingHere.filter((name) => name !== INSTALLER_LIST && name !== RETIRED_LIST);
	console.log("rules text standing in the checkout: " + (standingHere.length ? standingHere.join(", ") : "none"));
	assert(readAsData.length === 0, "the repository ships a rules text the machine could read as data: " + readAsData.map((name) => join(rulesDir, name)).join(", ") + " - the one file at the agent home is its source");
	assert(standingHere.includes(INSTALLER_LIST), "the checkout names no list of rule lines for the installer to write into the one live file: " + rulesDir);
	const list = readFileSync(join(rulesDir, INSTALLER_LIST), "utf8");
	const bullets = list.split("\n").filter((line) => /^- /.test(line));
	assert(bullets.length >= 3, "the installer's list names " + bullets.length + " rule lines where at least three are expected: " + list.slice(0, 200));
	const installer = readFileSync(join(SOURCE_ROOT, "install-extension.sh"), "utf8");
	assert(installer.includes("rules/" + INSTALLER_LIST), "install-extension.sh does not read the named list by name, so the rules that bind the workbench's own skills are nobody's to install: " + join(SOURCE_ROOT, "install-extension.sh"));
	assert(installer.includes("rules/" + RETIRED_LIST), "install-extension.sh does not name the file of retired rule lines it removes from the live text: " + join(SOURCE_ROOT, "install-extension.sh"));
	const retired = readFileSync(join(rulesDir, RETIRED_LIST), "utf8").split("\n").filter((entry) => /^> /.test(entry)).map((entry) => entry.slice(2));
	const stillNamed = retired.filter((entry) => bullets.includes(entry));
	assert.deepEqual(stillNamed, [], "a line the installer retires also stands in the list it ensures: " + stillNamed.map((entry) => entry.slice(0, 80)).join(" | "));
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
