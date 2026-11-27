// Row 1.2 of the-rules-file-is-one-file-in-the-agent-home: the reader's word of 2026-11-27 is that the machine's
// rules text is one file at the agent home, compiled from what the machine carries today - the rules text under the
// state home and the text it appends to every run - with the originals removed. A line the compiled text would pay
// for twice is folded into the rule that already carries it, and the fold is named.
//
// Run: bun test units/workbench/rules-compiled-into-one-file.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { compileRulesText, liveRulesPathOf, otherGlobalRulesTextsOf } from "./kernel.js";
import { makeDeps } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

const BASE = [
	"1. **Documentation and code are written in English.** Every artifact of this project is written in English.",
	"2. **A test goes red before the code turns it green.** Write the test, run it, read the failure it names.",
	"3. **Be recklessly ambitious.** Do not aim small because a step looks long.",
	"4. **Keep decisions simple.** A decision should be simple, and unnecessary complexity is removed where it is found.",
].join("\n");
const EXTRA = [
	"# Rules",
	"- Your decisions should be simple.",
	"- Be recklessly ambitious",
	"- Documentation and code are written in English.",
	"- Keep a written map of the trails around the house.",
].join("\n");

test("the compile folds a line a numbered rule already carries and keeps the line no rule carries", () => {
	const out = compileRulesText(BASE, EXTRA);
	const folded = out.folded.map((item) => item.line);
	const kept = out.carried;
	console.log("folded: " + JSON.stringify(out.folded));
	console.log("kept as new rules: " + JSON.stringify(kept));
	assert(folded.some((line) => line.includes("Be recklessly ambitious")), "a line a numbered rule already states was not folded: " + JSON.stringify(folded));
	assert(folded.some((line) => line.includes("Documentation and code are written in English")), "a second line carried by a rule was kept and would be paid for twice: " + JSON.stringify(folded));
	const foldOfAmbition = out.folded.find((item) => item.line.includes("recklessly"));
	assert(foldOfAmbition && String(foldOfAmbition.rule) === "3", "the fold did not name the numbered rule that carries the line: " + JSON.stringify(foldOfAmbition));
	assert(kept.some((line) => line.includes("trails around the house")), "a line no rule carries was dropped instead of kept: " + JSON.stringify(kept));
	assert(out.text.includes("Documentation and code are written in English"), "the compiled text lost a rule it was given: " + out.text.slice(0, 200));
	assert(out.text.includes("trails around the house"), "the compiled text carries no new rule for the line nothing carried: " + out.text.slice(0, 400));
	const doubled = out.text.split("Be recklessly ambitious").length - 1;
	assert(doubled === 1, "the compiled text states \"Be recklessly ambitious\" " + doubled + " times: a fold that adds a copy is not a fold");
});

test("the compile keeps every numbered rule it was given, in order", () => {
	const out = compileRulesText(BASE, EXTRA);
	const numbers = [...out.text.matchAll(/^\d+\. \*\*/gm)].map((match) => String(match[0]).replace(/[^0-9]/g, ""));
	assert(numbers.slice(0, 4).join(",") === "1,2,3,4", "the compiled text reordered or lost the rules it was given: " + numbers.join(","));
	assert(numbers.length === 5, "the compiled text holds " + numbers.length + " numbered rules, want the 4 given plus the 1 line nothing carried");
	assert(out.text.includes("unnecessary complexity is removed"), "a numbered rule the compile was given is gone from the compiled text: " + out.text.slice(0, 400));
});

test("no second global rules text stands beside the one file on this machine", () => {
	const deps = makeDeps({ cwd: () => SOURCE_ROOT });
	const live = liveRulesPathOf(deps);
	assert(existsSync(live), "the one rules file is not standing at " + live + " - the compile has not run on this machine");
	const standing = otherGlobalRulesTextsOf(deps).filter((text) => existsSync(text.path));
	console.log("rules file: " + live + " (" + readFileSync(live, "utf8").length + " characters)");
	console.log("others still standing: " + (standing.length === 0 ? "none" : standing.map((t) => t.path).join(", ")));
	assert(standing.length === 0, "the machine still carries " + standing.length + " global rules text beside " + live + ": " + standing.map((t) => t.path + " (" + t.kind + ")").join(", "));
});
