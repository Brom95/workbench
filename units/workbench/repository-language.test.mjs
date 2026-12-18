// units/workbench/repository-language.test.mjs - the repository's tracked text holds no Russian outside the named
// exceptions. Row 1.1 of the-repositories-hold-no-russian-except-data-under-test.
//
// Red first: against the inventory measured 2026-12-18 (git grep -IlP for Cyrillic), the guard fails on the files
// outside the archive - its count and its first lines quoted below.
//
// The boundary: openspec/changes/** stands unwritten - a record of what the reader said is not rewritten into what
// he might have said, active change or archived - and scratch/ is working ground, not the repository's text. The
// exceptions the guard names by path hold the files whose Russian is data under test; this repository needs none
// today: the finding door's Cyrillic fixture builds its strings from code points (row 1.2).
//
// Run: bun test --timeout 30000 units/workbench/repository-language.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ROOT = dirname(dirname(dirname(new URL(import.meta.url).pathname)));

/** Paths whose Russian is data under test: snapshots of finished work records the reading tests open, kept in
 * the language the work was written in (row 2.1 of the-repositories-hold-no-russian-except-data-under-test). */
const DATA_UNDER_TEST = ["units/workbench/fixtures/"];

function leftOut(path) {
	return path.startsWith("openspec/changes/") || path.startsWith("scratch/") || path.startsWith("node_modules/") || DATA_UNDER_TEST.some((prefix) => path.startsWith(prefix));
}

function cyrillicLines(file) {
	let text;
	try { text = readFileSync(join(ROOT, file), "utf8"); } catch { return []; }
	if (text.includes("\u0000")) return []; // binary
	const hits = [];
	text.split("\n").forEach((line, i) => { if (/\p{Script=Cyrillic}/u.test(line)) hits.push(`${file}:${i + 1}: ${line.trim().slice(0, 80)}`); });
	return hits;
}

test("the tracked text of this repository holds no Cyrillic outside the named exceptions (1.1)", () => {
	const tracked = execSync("git ls-files", { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
	const hits = [];
	for (const file of tracked) {
		if (leftOut(file)) continue;
		hits.push(...cyrillicLines(file));
	}
	assert.equal(hits.length, 0, `the repository carries Cyrillic in ${new Set(hits.map((h) => h.split(":")[0])).size} tracked files outside the exceptions; first lines: ${hits.slice(0, 5).join(" | ")}`);
});
