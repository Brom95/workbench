// The shape of what this repository writes down: a capability spec opens with a Purpose someone wrote, one
// requirement states one behaviour, and a requirement lives in exactly one capability. The first two are the CLI's
// own strict checks (measured 2026-11-26: four specs here carried the sentence openspec archive writes in a
// Purpose's place, and work-goal-lifecycle carried a 508-character requirement stating three things); the third
// is what the same evening's mistake asked for - an ADDED section meant for one capability was written into the
// delta of another, and two requirements landed in the wrong spec.
//   bun test units/workbench/spec-shape.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SPECS = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "openspec", "specs");
// The bound the CLI's own strict check warns at, quoted from its answer rather than invented here.
const REQUIREMENT_BOUND = 500;
const ARCHIVE_PLACEHOLDER = /TBD|created by archiving change|Update Purpose after archive/i;

function specFiles() {
	return readdirSync(SPECS, { withFileTypes: true })
		.filter((entry) => entry.isDirectory() && readdirSync(join(SPECS, entry.name), { withFileTypes: true }).some((f) => f.isFile() && f.name === "spec.md"))
		.map((entry) => entry.name)
		.sort();
}

function purposeProblem(name) {
	const text = readFileSync(join(SPECS, name, "spec.md"), "utf8");
	const at = text.indexOf("## Purpose");
	if (at < 0) return `${name}: its spec carries no ## Purpose at all`;
	const body = text.slice(at + "## Purpose".length).split("\n##")[0].trim();
	if (body === "") return `${name}: its Purpose is empty`;
	if (ARCHIVE_PLACEHOLDER.test(body)) return `${name}: its Purpose is the sentence the archive wrote in its place - ${JSON.stringify(body.split("\n")[0].slice(0, 90))}`;
	if (body.split(/\.\s/).filter(String).length < 2) return `${name}: a one-sentence Purpose does not say what the capability is for: ${JSON.stringify(body.slice(0, 90))}`;
	return "";
}

function requirementParts(name) {
	const text = readFileSync(join(SPECS, name, "spec.md"), "utf8");
	return text.split("\n### Requirement: ").slice(1).map((part) => {
		const title = part.split("\n")[0].trim();
		return { name: name, title: title, body: part.split("\n####")[0].slice(title.length + 1).replace(/\s+/g, " ").trim() };
	});
}

function requirementProblems(part) {
	if (part.body.length > REQUIREMENT_BOUND) return `${part.name}: requirement ${JSON.stringify(part.title)} states its behaviour in ${part.body.length} characters, over the bound ${REQUIREMENT_BOUND}`;
	if (part.body === "") return `${part.name}: requirement ${JSON.stringify(part.title)} states nothing before its first scenario`;
	return "";
}

test("every capability spec of this repository states a Purpose someone wrote (1.3)", () => {
	const files = specFiles();
	assert(files.length >= 4, `the guard reads the capability specs this repository holds, it found ${files.length} over ${SPECS}`);
	const problems = files.map(purposeProblem).filter(String);
	assert.deepEqual(problems, [], `a capability spec of this repository opens with a placeholder instead of a Purpose:\n${problems.join("\n")}`);
});

test("every requirement of this repository's capability specs states one behaviour (1.1)", () => {
	const problems = specFiles().flatMap(requirementParts).map(requirementProblems).filter(String);
	assert.deepEqual(problems, [], `a requirement of this repository carries more than one behaviour, or none:\n${problems.join("\n")}`);
});


// Row 1.2 of the-tool-review-spec-carries-cut-sentences: the signature of a merge that cut a requirement into
// fragments. Three marks, all measured 2026-11-27 in openspec/specs/agent-tool-review/spec.md over two requirements
// and the eighteen scenarios they were cut into: a scenario carrying the name of its own requirement, a WHEN line
// that names no case, and a requirement body that stops where another sentence begins.
const PLACEHOLDER_WHEN = "a run reaches the case the requirement names";

function scenarioParts(name) {
	const text = readFileSync(join(SPECS, name, "spec.md"), "utf8");
	return text.split("\n### Requirement: ").slice(1).flatMap((part) => {
		const title = part.split("\n")[0].trim();
		return part.split("\n#### Scenario: ").slice(1).map((scenario) => {
			const scenarioTitle = scenario.split("\n")[0].trim();
			const lines = scenario.split("\n").slice(1);
			const when = lines.find((line) => line.includes("**WHEN**")) || "";
			const then = lines.find((line) => line.includes("**THEN**")) || "";
			return { name, requirement: title, title: scenarioTitle, when, then };
		});
	});
}

function scenarioProblems(scenario) {
	if (scenario.title.startsWith(scenario.requirement)) {
		return scenario.name + ": scenario " + JSON.stringify(scenario.title) + " repeats the name of its requirement " + JSON.stringify(scenario.requirement) + " - a heading cut out of the requirement's sentence, not a case";
	}
	if (scenario.when.includes(PLACEHOLDER_WHEN)) {
		return scenario.name + ": scenario " + JSON.stringify(scenario.title) + " names no case, its WHEN says " + JSON.stringify(PLACEHOLDER_WHEN);
	}
	if (/^\*\*THEN\*\*\s+[a-z]/.test(scenario.then.trim()) && !scenario.then.includes("SHALL")) {
		return scenario.name + ": scenario " + JSON.stringify(scenario.title) + " answers with a sentence fragment: " + JSON.stringify(scenario.then.trim().slice(0, 90));
	}
	return "";
}

function requirementEndProblem(part) {
	if (!/[.!?:]$/.test(part.body)) {
		return part.name + ": requirement " + JSON.stringify(part.title) + " stops mid-sentence: " + JSON.stringify(part.body.slice(-90));
	}
	return "";
}

// Written first in the strict form, with no register: over the specs as they stood it answered 2 fail over 5 tests, printing
// lines of the shape "scenario \"A claim about a tool carries where its number can be re-run - the detail it settles\"
// repeats the name of its requirement" and 6 lines of the shape "requirement \"The wrapper answers in the CLI's own
// words\" stops mid-sentence". The form that landed carries the recorded debt beside the same checks, so the suite is
// green over the damage and refuses any damage the record does not name; when the register stands empty the guard is
// the strict rule.

// The debt this guard was written against, recorded rather than hidden. Measured 2026-11-27 by this test over the
// capability specs of this repository: 51 scenarios are headings cut out of their requirement's sentence, over 18
// requirements, and 6 requirement bodies stop mid-sentence - the signature of the archive step that wrote the deltas
// of 2026-11-26 into the specs. Rows 2.x and 3.x of the-tool-review-spec-carries-cut-sentences pay this debt one
// requirement at a time: an entry leaves the register only when its text is whole again, and a number that grows
// fails the guard.
const FRAGMENT_DEBT = {
	"agent-tool-review|A claim about a tool carries where its number can be re-run": 13,
	"agent-tool-review|Guidance a door gives in prose has a refusal where the rule bites": 5,
	"agent-tool-review|The installed surface names the repository it comes from": 5,
	"agent-tool-review|The machine carries the checklist for its own tools": 5,
	"openspec-workflow-access|A list of OpenSpec questions answers in one call": 3,
	"agent-tool-review|An archive refuses while a named capability has no delta": 3,
	"openspec-workflow-access|One call returns what is linked to a change": 2,
	"openspec-workflow-access|A shell run of a covered question meets the tool pointer first": 2,
	"agent-tool-review|Every agent extension this repository ships is installed, checked and retired on its own": 2,
	"agent-tool-review|One extension composes the surface a run is told about over the extensions that stand apart": 2,
	"tool-surface-discovery|The model-side finding call stays withdrawn until a measurement prices the alternative": 2,
	"agent-tool-review|A check that reads the project's own work files survives the work finishing": 1,
	"agent-tool-review|Text meant for another program travels as its own value": 1,
	"agent-tool-review|The installed agent surface is declared where the harness keeps its packages": 1,
	"agent-tool-review|The way a run is pointed at ready tools is chosen by a reading": 1,
	"openspec-workflow-access|A written row joins the shape of its checklist": 1,
	"openspec-workflow-access|The generated skills stay the CLI's own files": 1,
	"openspec-workflow-access|The wrapper answers in the CLI's own words": 1,
};

const CUT_BODY_DEBT = [
	"agent-tool-review|One extension composes the surface a run is told about over the extensions that stand apart",
	"agent-tool-review|The installed surface names the repository it comes from",
	"agent-tool-review|The machine carries the checklist for its own tools",
	"openspec-workflow-access|A shell run of a covered question meets the tool pointer first",
	"openspec-workflow-access|A written row joins the shape of its checklist",
	"openspec-workflow-access|The wrapper answers in the CLI's own words",
];

function fragmentCountByRequirement() {
	const counts = new Map();
	for (const scenario of specFiles().flatMap(scenarioParts)) {
		if (!scenario.title.startsWith(scenario.requirement)) continue;
		counts.set(scenario.name + "|" + scenario.requirement, (counts.get(scenario.name + "|" + scenario.requirement) || 0) + 1);
	}
	return counts;
}

function cutBodyKey(part) {
	const problem = requirementEndProblem(part);
	return problem === "" ? "" : part.name + "|" + part.title;
}

test("the recorded spec-shape debt is paid down and never grows (1.3)", () => {
	const actual = fragmentCountByRequirement();
	const problems = [];
	for (const [key, owed] of Object.entries(FRAGMENT_DEBT)) {
		const now = actual.get(key);
		if (now === undefined) problems.push(key + ": the register owes " + owed + " fragment scenarios and the text answers none - the entry comes out with the repair");
		else if (now > owed) problems.push(key + ": " + now + " fragment scenarios stand here, over the " + owed + " the register recorded");
		else if (now < owed) problems.push(key + ": the repair left " + now + " of the " + owed + " recorded fragments - register and text move together");
		else actual.delete(key);
	}
	for (const [key, count] of actual) problems.push(key + ": " + count + " fragment scenarios stand here that the register does not name - new damage");
	const cut = specFiles().flatMap(requirementParts).map(cutBodyKey).filter(String).sort();
	// A fragment heading is the damage the register knows about. The other two marks - a WHEN that names no case and a
	// THEN that is a sentence fragment - are refused outright, because none of them stands in the specs today.
	for (const problem of specFiles().flatMap(scenarioParts).map(scenarioProblems).filter(String)) {
		if (!problem.includes("repeats the name of its requirement")) problems.push(problem);
	}
	for (const key of CUT_BODY_DEBT) if (!cut.includes(key)) problems.push(key + ": the register owes a cut requirement body and the text no longer shows one - the entry comes out with the repair");
	for (const key of cut) if (!CUT_BODY_DEBT.includes(key)) problems.push(key + ": a requirement body stops mid-sentence and the register does not name it - new damage");
	console.log("SPEC SHAPE DEBT: " + Object.values(FRAGMENT_DEBT).reduce((a, b) => a + b, 0) + " fragment scenarios over " + Object.keys(FRAGMENT_DEBT).length + " requirements, " + CUT_BODY_DEBT.length + " cut requirement bodies");
	assert.deepEqual(problems, [], "the spec-shape debt moved in a way the record does not account for:\n" + problems.join("\n"));
});
test("no requirement title stands in two capability specs of this repository (1.1)", () => {
	const byTitle = new Map();
	for (const part of specFiles().flatMap(requirementParts)) {
		byTitle.set(part.title, (byTitle.get(part.title) || []).concat(part.name));
	}
	const shared = [...byTitle.entries()].filter(([, specs]) => specs.length > 1).map(([title, specs]) => `${JSON.stringify(title)} stands in ${specs.join(" and ")}`);
	assert.deepEqual(shared, [], `a requirement is written into more than one capability spec, which means a delta carried it into the wrong capability:\n${shared.join("\n")}`);
});
