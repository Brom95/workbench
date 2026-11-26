// The shape of what this repository writes down: a capability spec opens with a Purpose someone wrote, and one
// requirement states one behaviour. Both are the CLI's own strict checks (measured 2026-11-26: four specs here
// carried the sentence openspec archive writes in a Purpose's place, and work-goal-lifecycle carried a 560-character
// requirement stating three things), and this file is what keeps them from coming back with the next archive.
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
	if (at < 0) return name + ": its spec carries no ## Purpose at all";
	const body = text.slice(at + "## Purpose".length).split("\n##")[0].trim();
	if (body === "") return name + ": its Purpose is empty";
	if (ARCHIVE_PLACEHOLDER.test(body)) return name + ": its Purpose is the sentence the archive wrote in its place - " + JSON.stringify(body.split("\n")[0].slice(0, 90));
	if (body.split(/\.\s/).filter(String).length < 2) return name + ": a one-sentence Purpose does not say what the capability is for: " + JSON.stringify(body.slice(0, 90));
	return "";
}

function requirementProblems(name) {
	const text = readFileSync(join(SPECS, name, "spec.md"), "utf8");
	const out = [];
	const parts = text.split("\n### Requirement: ").slice(1);
	for (const part of parts) {
		const title = part.split("\n")[0].trim();
		const body = part.split("\n####")[0].slice(title.length + 1).replace(/\s+/g, " ").trim();
		if (body.length > REQUIREMENT_BOUND) out.push(name + ": requirement " + JSON.stringify(title) + " states its behaviour in " + body.length + " characters, over the bound " + REQUIREMENT_BOUND);
		if (body === "") out.push(name + ": requirement " + JSON.stringify(title) + " states nothing before its first scenario");
	}
	return out;
}

test("every capability spec of this repository states a Purpose someone wrote (1.2)", () => {
	const files = specFiles();
	assert(files.length >= 4, "the guard reads the capability specs this repository holds, it found " + files.length + " over " + SPECS);
	const problems = files.map(purposeProblem).filter(String);
	assert.deepEqual(problems, [], "a capability spec of this repository opens with a placeholder instead of a Purpose:\n" + problems.join("\n"));
});

test("every requirement of this repository's capability specs states one behaviour (1.1, 1.3)", () => {
	const problems = specFiles().flatMap(requirementProblems);
	assert.deepEqual(problems, [], "a requirement of this repository carries more than one behaviour, or none:\n" + problems.join("\n"));
});
