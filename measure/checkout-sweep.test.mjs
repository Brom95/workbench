// Row 1.1 of the-checkout-is-swept-of-what-no-run-uses: the sweep answers which tracked files nothing in the
// repository names, says for each candidate what kind it is and why no name was found, keeps out the files a
// test runner finds on its own, reaches the directory above the stores, and touches nothing.
//
// Red first: measure/checkout-sweep.mjs does not exist at commit f727d2d, so no case below can read an answer.
//
// Run: bun test measure/checkout-sweep.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runSweep, default as sweepCli } from "./checkout-sweep.mjs";

const HERE = dirname(new URL(import.meta.url).pathname);

// The case names every directory it reads: the checkout and the scratch directory above it, both built here.
function scratchRepo(name) {
	const parent = mkdtempSync(join(tmpdir(), name + "-above-"));
	const dir = join(parent, "store");
	mkdirSync(dir, { recursive: true });
	execFileSync("git", ["init", "-q", dir], { stdio: "ignore" });
	execFileSync("git", ["-C", dir, "config", "user.email", "sweep@example.invalid"], { stdio: "ignore" });
	execFileSync("git", ["-C", dir, "config", "user.name", "sweep"], { stdio: "ignore" });
	return { dir: dir, parent: parent };
}

function writeAndTrack(dir, rel, body) {
	mkdirSync(join(dir, dirname(rel)), { recursive: true });
	writeFileSync(join(dir, rel), body);
	execFileSync("git", ["-C", dir, "add", "-A"], { stdio: "ignore" });
}

function digests(dir) {
	const list = execFileSync("git", ["-C", dir, "ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);
	return list.map((f) => f + "=" + createHash("sha256").update(readFileSync(join(dir, f))).digest("hex")).join(";");
}

function fixtureRepo() {
	const repo = scratchRepo("workbench-sweep-repo");
	const dir = repo.dir;
	writeAndTrack(dir, "measure/live.mjs", "export function live() { return 1; }\n");
	writeAndTrack(dir, "measure/user.mjs", "import { live } from \"./live.mjs\";\nlive();\n");
	writeAndTrack(dir, "measure/orphan-probe.mjs", "// a probe of a change now archived\nconsole.log(1);\n");
	writeAndTrack(dir, "units/workbench/live.test.mjs", "// finds its fixture at run time\n");
	writeAndTrack(dir, "units/workbench/fixtures/answer.fixture.mjs", "export const answer = 1;\n");
	writeAndTrack(dir, "openspec/changes/archive/2026-01-01-done/tasks.md", "- [x] 1.1 A row measured with orphan-probe.mjs\n");
	return repo;
}

test("a file nothing names is reported with its kind and the reason, and a used file is not", () => {
	const repo = fixtureRepo();
	const answer = runSweep({ roots: [repo.dir], above: repo.parent });
	const names = answer.candidates.map((c) => c.path);
	assert(names.includes("measure/orphan-probe.mjs"), "the orphan probe was not named: " + names.join(", "));
	assert(!names.includes("measure/live.mjs"), "a file another file names was reported: " + names.join(", "));
	assert(!names.includes("units/workbench/live.test.mjs"), "a test file was reported although the runner finds tests: " + names.join(", "));
	assert(!names.includes("units/workbench/fixtures/answer.fixture.mjs"), "a fixture was reported although its test finds it: " + names.join(", "));
	const probe = answer.candidates.find((c) => c.path === "measure/orphan-probe.mjs");
	assert(probe.bytes > 0, "the candidate names no byte size: " + JSON.stringify(probe));
	assert(String(probe.kind).length > 0, "the candidate names no kind of file: " + JSON.stringify(probe));
	assert(String(probe.reason).length > 0, "the candidate names no reason no name was found: " + JSON.stringify(probe));
	assert(probe.reason.includes("archived change record"), "a file kept alive only by an archived record was not told as one: " + probe.reason);
	assert(answer.limits.some((line) => /computed path|built name/i.test(line)), "the answer prints no limit of the name search: " + answer.limits.join(" | "));
});

test("the sweep reaches a stray file standing above the stores", () => {
	const repo = fixtureRepo();
	writeFileSync(join(repo.parent, "[object Object]"), "undefined\n");
	const answer = runSweep({ roots: [repo.dir], above: repo.parent });
	const stray = answer.candidates.find((c) => c.path.includes("[object Object]"));
	assert(stray, "the stray file above the stores was not named: " + answer.candidates.map((c) => c.path).join(", "));
	assert(stray.bytes > 0, "the stray is named with no size: " + JSON.stringify(stray));
	assert(answer.rootsRead.includes(repo.parent), "the answer does not say which directories were read: " + answer.rootsRead.join(", "));
});

test("the sweep writes nothing", () => {
	const repo = fixtureRepo();
	const before = digests(repo.dir);
	runSweep({ roots: [repo.dir], above: repo.parent });
	assert.equal(digests(repo.dir), before, "a tracked file changed while the sweep was reading it");
});

test("the command line prints the answer for this checkout", () => {
	const out = sweepCli({ cwd: join(HERE, "..") });
	assert(/tracked files/i.test(out), "the printed answer names no file count: " + out.slice(0, 200));
	assert(/no other tracked file names it|nothing names it/i.test(out), "the printed answer does not say what a candidate is: " + out.slice(0, 200));
});
