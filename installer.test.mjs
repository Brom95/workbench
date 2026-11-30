// Row 3.1 of the-standing-rules-come-from-a-file-the-extension-re-reads: this repository's extension is installed
// into the agent home as its own declared package, so the machine loads an installed copy and the checkout stays
// source - the reader's architecture word of 2026-11-27 (the workbench is separated from everything it has
// created for itself) in the order he named: the translator first, then the workbench. Measured before the row:
// pi list named ../../../../media/.../pi-workbench, a checkout path, and no installer of this repository existed.
//   bun test installer.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync, appendFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const HERE = import.meta.dirname;
const EXT_INSTALL = join(HERE, "install-extension.sh");
const CHECKOUT = HERE;

function agentScratch() {
	const dir = mkdtempSync(join(tmpdir(), "workbench-agent-"));
	const log = join(dir, "pi-calls.log");
	const stub = join(dir, "pi");
	const listFile = join(dir, "pi-list.txt");
	const stubLines = [
		"#!/bin/sh",
		'echo "$@" >> ' + JSON.stringify(log),
		'if [ "$1" = "list" ]; then cat ' + JSON.stringify(listFile) + ' 2>/dev/null; exit 0; fi',
		'if [ "$1" = "remove" ] && [ ! -e ' + JSON.stringify(join(dir, "pi-immutable")) + ' ]; then',
		'  grep -v "$2" ' + JSON.stringify(listFile) + ' > ' + JSON.stringify(listFile) + '.tmp && mv ' + JSON.stringify(listFile) + '.tmp ' + JSON.stringify(listFile),
		'fi',
		"exit 0",
	];
	writeFileSync(stub, stubLines.join("\n") + "\n");
	chmodSync(stub, 0o755);
	return {
		dir: dir,
		pkg: join(dir, "packages", "pi-workbench"),
		record: join(dir, "packages", "pi-workbench", ".installed-record"),
		log: log,
		stub: stub,
		listFile: listFile,
	};
}

function runExt(a, s) {
	return spawnSync("bash", [EXT_INSTALL, "--agent-dir", s.dir, "--repo-dir", CHECKOUT, "--pi", s.stub].concat(a || []), { encoding: "utf8" });
}

test("the installer writes the extension into the agent home as a package and records what it wrote (3.1)", () => {
	const s = agentScratch();
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	const manifest = JSON.parse(readFileSync(join(s.pkg, "package.json"), "utf8"));
	assert((manifest.pi.extensions || []).some((p) => String(p).includes("units/workbench/index.ts")), "the installed manifest names no entry point: " + JSON.stringify(manifest.pi));
	for (const rel of ["units/workbench/index.ts", "units/workbench/openspec-core.js"]) {
		assert(existsSync(join(s.pkg, rel)), "the installed package holds no " + rel + ": " + ran.stdout);
	}
	assert(!existsSync(join(s.pkg, "rules", "machine-rules.md")), "the installed package ships a rules text of its own while the machine's rules stand in one file at the agent home: " + join(s.pkg, "rules", "machine-rules.md"));
	assert(existsSync(join(s.pkg, "skills", "openspec-pipeline", "SKILL.md")), "the installed package holds none of the skills its manifest declares: " + ran.stdout);
	const lines = readFileSync(s.record, "utf8").trim().split("\n");
	assert(lines.length >= 7, "the record names too few of the files this installer wrote: " + lines.length);
	assert(lines.every((l) => String(l.split("\t")[2] || "").startsWith(CHECKOUT)), "a record line names no source in this checkout: " + lines.join(" | "));
	assert(readFileSync(s.log, "utf8").includes("install " + s.pkg), "the installer never asked the harness to declare the package it wrote: " + readFileSync(s.log, "utf8"));
});

test("the installed copy loads and registers the tools this repository ships (3.1)", async () => {
	const s = agentScratch();
	assert.equal(runExt([], s).status, 0);
	const mod = await import(join(s.pkg, "units", "workbench", "index.ts"));
	const tools = mod.buildTools(mod.makeDeps(), mod.makeWorkState());
	const names = tools.map((t) => t.name);
	for (const want of ["openspec_read", "openspec_write", "openspec_close", "agent_files"]) {
		assert(names.includes(want), "the installed copy answers no " + want + "; it answers: " + names.join(", "));
	}
	// The installed copy reads the one rules file the machine owns. Nothing is shipped to seed it: the rules a machine
	// runs on are written by that machine.
	const rulesHome = join(s.dir, "rules-home");
	mkdirSync(rulesHome, { recursive: true });
	const ruleLines = [];
	for (let index = 0; index < 8; index += 1) {
		const head = String(index + 1) + ". **Rule " + String(index + 1) + " states something a run checks.** ";
		ruleLines.push(head + "How a run behaves when it meets this case, in words a later run can verify. ".repeat(11));
	}
	writeFileSync(join(rulesHome, "RULES.md"), ruleLines.join("\n\n") + "\n");
	const rules = mod.rulesReading(mod.makeDeps({ agentHome: () => rulesHome, dataHome: () => join(s.dir, "data") }));
	assert(rules.livePath === join(rulesHome, "RULES.md"), "the installed copy reads its rules from somewhere besides the one file: " + rules.livePath);
	assert(rules.liveChars > 3000, "the installed copy brings no rules text with it: " + rules.liveChars);
});

test("a checkout declaration is removed, and a machine that keeps it is not called a success (3.1)", () => {
	const s = agentScratch();
	writeFileSync(s.listFile, "User packages:\n  " + CHECKOUT + "\n    " + CHECKOUT + "\n");
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	const calls = readFileSync(s.log, "utf8");
	assert(calls.includes("remove " + CHECKOUT), "the checkout declaration was left in the harness listing: " + calls);
	assert(ran.stdout.includes("declaration: removed ") && ran.stdout.includes(CHECKOUT), "the removal is not named with its path: " + ran.stdout);
	writeFileSync(join(s.dir, "pi-immutable"), "the harness will not let this one go\n");
	writeFileSync(s.listFile, "User packages:\n  " + CHECKOUT + "\n    " + CHECKOUT + "\n");
	const stuck = runExt([], s);
	assert.notEqual(stuck.status, 0, "the installer called it a success while the checkout stayed declared: " + stuck.stdout);
	assert(String(stuck.stdout + stuck.stderr).includes("still declared " + CHECKOUT), "the stuck declaration is not named: " + stuck.stdout + stuck.stderr);
});

test("the check answers what differs, and a copy somebody else edited is kept until --force (3.1)", () => {
	const s = agentScratch();
	assert.equal(runExt([], s).status, 0);
	const edited = join(s.pkg, "units", "workbench", "openspec-core.js");
	writeFileSync(edited, "fixed in the installed copy by a run\n");
	const check = runExt(["--check"], s);
	assert.notEqual(check.status, 0, "a copy that is not what this repository ships did not fail the check: " + check.stdout);
	assert(check.stdout.includes("differs") && check.stdout.includes("openspec-core.js"), "the differing file is not named: " + check.stdout);
	assert(readFileSync(edited, "utf8").includes("fixed in the installed copy"), "the check wrote over a copy it only reported on");
	const plain = runExt([], s);
	assert.notEqual(plain.status, 0, "an install over an edited copy ran without being told to: " + plain.stdout);
	const forced = runExt(["--force"], s);
	assert.equal(forced.status, 0, forced.stdout + forced.stderr);
	assert(!readFileSync(edited, "utf8").includes("fixed in the installed copy"), "--force installs the shipped bytes");
	writeFileSync(join(s.pkg, "units", "workbench", "retired-thing.js"), "written by an older installer run\n");
	appendFileSync(s.record, join(s.pkg, "units", "workbench", "retired-thing.js") + "\tdeadbeef\t" + join(CHECKOUT, "units", "workbench", "retired-thing.js") + "\n");
	writeFileSync(join(s.pkg, "units", "workbench", "someone-else.ts"), "not this installer's\n");
	const again = runExt([], s);
	assert.equal(again.status, 0, again.stdout + again.stderr);
	assert(!existsSync(join(s.pkg, "units", "workbench", "retired-thing.js")), "a file this installer wrote and no longer ships is still installed: " + again.stdout);
	assert(again.stdout.includes("retired ") && again.stdout.includes("retired-thing.js"), "the retirement is not named: " + again.stdout);
	assert(existsSync(join(s.pkg, "units", "workbench", "someone-else.ts")), "a foreign file was deleted: " + again.stdout);
	assert(again.stdout.includes("kept ") && again.stdout.includes("someone-else.ts"), "the kept foreign file is not named: " + again.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});

// Row 1.1 and row 1.2 of the-installed-copy-carries-the-measures-its-own-tool-runs: the measure tool of an
// installed copy reads its measures from the package the harness loaded, so the installer ships them. The
// fixture is the measure this repository keeps for the rules reminder (measure/reminder-before-after.mjs) and the
// scanner it starts through import.meta.dir (measure/wrapper-call-scan.py) - the pair that failed on the installed
// machine at 2026-11-30T07:34Z with "Module not found".
test("the installed package carries the measures its measure tool runs, and the record names each (1.1)", () => {
	const s = agentScratch();
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	const MEASURES = ["measure/reminder-before-after.mjs", "measure/wrapper-call-scan.py"];
	for (const rel of MEASURES) {
		assert(existsSync(join(s.pkg, rel)), "the installed package holds no " + rel + ", so the measure tool of an installed copy has nothing to run: " + ran.stdout);
		assert(readFileSync(join(s.pkg, rel), "utf8") === readFileSync(join(CHECKOUT, rel), "utf8"), "the shipped copy of " + rel + " is not the checkout's bytes: " + join(s.pkg, rel));
	}
	const lines = readFileSync(s.record, "utf8").trim().split("\n").map((l) => l.split("\t"));
	for (const rel of MEASURES) {
		assert(lines.some((l) => l[0] === join(s.pkg, rel) && l[2] === join(CHECKOUT, rel)), "the install record names no " + rel + " with the source it came from: " + lines.map((l) => l[0]).join(" | "));
	}
	const every = readdirSync(join(CHECKOUT, "measure")).filter((n) => n.endsWith(".mjs") && !n.endsWith(".test.mjs"));
	for (const name of every) assert(existsSync(join(s.pkg, "measure", name)), "the installed package holds no measure script " + name + ": " + ran.stdout);
	for (const rel of ["measure/reminder-before-after.test.mjs", "measure/session-scan.test.mjs"]) {
		assert(!existsSync(join(s.pkg, rel)), "a measure's own test reached the installed package: " + join(s.pkg, rel));
	}
});

test("the check names a shipped measure that is missing from the installed copy (1.2)", () => {
	const s = agentScratch();
	assert.equal(runExt([], s).status, 0);
	rmSync(join(s.pkg, "measure", "wrapper-call-scan.py"), { force: true });
	const check = runExt(["--check"], s);
	assert.notEqual(check.status, 0, "a shipped measure missing from the installed copy did not fail the check: " + check.stdout);
	assert(check.stdout.includes("missing") && check.stdout.includes("wrapper-call-scan.py"), "the check names no missing measure: " + check.stdout);
});

// Rows 1.1-1.2 of the-workbench-installer-writes-its-skill-and-tool-rules, under the reader's word of 2026-11-30:
// "Написание правил, связанных с навыками и инструментами привязанным к workbench нужно включить в инсталятор".
// The installer writes the rule lines the checkout names for the workbench's own skills and tools into the agent
// home's one rules file, adds only what is missing, says the counts it added and the counts that already stood,
// and touches no other line of that file.
function namedRuleLines() {
	const where = join(CHECKOUT, "rules", "skill-and-tool-rules.md");
	assert(existsSync(where), "the checkout names no file of rule lines for the installer to write: " + where);
	return readFileSync(where, "utf8").split("\n").filter((line) => /^- /.test(line));
}

test("the installer writes the named skill and tool rules into the agent home's rules file (1.1)", () => {
	const named = namedRuleLines();
	assert(named.length >= 3, "the checkout names " + named.length + " rule lines for the installer where at least three are expected: " + named.join(" | "));
	const s = agentScratch();
	const rulesFile = join(s.dir, "RULES.md");
	writeFileSync(rulesFile, "# Reader" + "\n" + "- a rule the reader wrote himself" + "\n" + named[0] + "\n");
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	const after = readFileSync(rulesFile, "utf8");
	for (const line of named) assert(after.split("\n").indexOf(line) !== -1, "the installer left " + line + " out of the agent home's rules file: " + after);
	assert(after.includes("- a rule the reader wrote himself"), "the installer dropped a line it does not name: " + after);
	const doubled = after.split("\n").filter((line) => line === named[0]).length;
	assert(doubled === 1, "the named line that already stood was written " + doubled + " times: " + after);
	assert(/rules: [0-9]+ added/.test(ran.stdout), "the installer did not say how many rule lines it added: " + ran.stdout);
	const again = runExt([], s);
	assert(readFileSync(rulesFile, "utf8") === after, "a second install changed the agent home's rules file: " + readFileSync(rulesFile, "utf8"));
	assert(/rules: 0 added/.test(again.stdout), "the second install did not say every named line already stood: " + again.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});

test("an agent home with no rules file is given one carrying the named lines, and the check says what stands (1.2)", () => {
	const named = namedRuleLines();
	const s = agentScratch();
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	const after = readFileSync(join(s.dir, "RULES.md"), "utf8").split("\n");
	for (const line of named) assert(after.indexOf(line) !== -1, "an agent home with no rules file was left without " + line + ": " + after.join(" | "));
	const check = runExt(["--check"], s);
	assert(/rules: /.test(check.stdout), "the check says nothing about the named rule lines: " + check.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});
