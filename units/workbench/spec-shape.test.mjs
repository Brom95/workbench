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

test("no requirement title stands in two capability specs of this repository (1.1)", () => {
	const byTitle = new Map();
	for (const part of specFiles().flatMap(requirementParts)) {
		byTitle.set(part.title, (byTitle.get(part.title) || []).concat(part.name));
	}
	const shared = [...byTitle.entries()].filter(([, specs]) => specs.length > 1).map(([title, specs]) => `${JSON.stringify(title)} stands in ${specs.join(" and ")}`);
	assert.deepEqual(shared, [], `a requirement is written into more than one capability spec, which means a delta carried it into the wrong capability:\n${shared.join("\n")}`);
});
