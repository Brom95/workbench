// Row 1.1 of the-machine-stops-measuring-its-runs: the standing readings leave the repository, and the unit that
// used to run them stops pointing at them. Two answers are guarded here: the measure directory no longer stands,
// and no source file of the unit carries a path to a script under it - a comment naming such a path is a pointer
// to a file that no longer exists, and a run would follow it into nothing.
// Red first (2026-12-02, before the deletion): the directory stands with its scripts, and index.ts and kernel.js
// carry paths into it.

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const UNIT_DIR = join(import.meta.dirname);
const REPO_ROOT = join(UNIT_DIR, "..", "..");
const MEASURE_DIR = join(REPO_ROOT, "measure");
// The path shape a run would follow: measure/<file>.<extension>, not a name inside another directory's name.
const MEASURE_PATH = /(?:^|[^\w-])measure\/[A-Za-z0-9_.-]+\.(?:mjs|py|sh|js|ts)/g;

// Every code file the directory carries - the unit's own sources and the tests that guard them. The fixtures
// subtree is left out: it holds whole documents copied out of archived records, and rewriting a copied document
// would falsify the record rather than remove a pointer.
function unitSources(dir = UNIT_DIR) {
	const found = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (entry.name === "fixtures") continue;
		const path = join(dir, entry.name);
		if (entry.isDirectory()) found.push(...unitSources(path));
		else if (/\.(ts|js|mjs)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) found.push(path);
	}
	return found;
}

test("the measure directory no longer stands in the repository", () => {
	const stands = existsSync(MEASURE_DIR);
	const held = stands ? readdirSync(MEASURE_DIR).length + " files stand there" : "";
	assert(!stands, "the standing readings are still in the repository: " + MEASURE_DIR + " - " + held);
});

test("no source file of the unit names a script under the measure directory", () => {
	const files = unitSources();
	assert(files.length > 0, "no source file of the unit was read: " + UNIT_DIR);
	const hits = [];
	for (const path of files) {
		const body = readFileSync(path, "utf8");
		const lines = body.split("\n");
		for (let i = 0; i < lines.length; i += 1) {
			if (MEASURE_PATH.test(lines[i])) hits.push(path.slice(REPO_ROOT.length + 1) + ":" + (i + 1) + ": " + lines[i].trim().slice(0, 90));
			MEASURE_PATH.lastIndex = 0;
		}
	}
	assert(hits.length === 0, "the unit still points at a reading: " + hits.slice(0, 8).join(" | ") + " (" + hits.length + " lines)");
});
