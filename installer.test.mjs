// Row 3.1 of the-standing-rules-come-from-a-file-the-extension-re-reads: this repository's extension is installed
// into the agent home as its own declared package, so the machine loads an installed copy and the checkout stays
// source - the reader's architecture word of 2026-11-27 (the workbench is separated from everything it has
// created for itself) in the order he named: the translator first, then the workbench. Measured before the row:
// pi list named ../../../../media/.../pi-workbench, a checkout path, and no installer of this repository existed.
//   bun test installer.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, appendFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { callShapePartOf } from "./units/workbench/standing-prompt.js";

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
	assert(existsSync(join(s.pkg, "skills", "openspec-entry", "SKILL.md")), "the installed package holds none of the skills its manifest declares: " + ran.stdout);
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
	for (const want of ["openspec", "openspec", "openspec", "agent_files"]) {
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

// Row 2.1 of the-specs-stop-ordering-readings-the-machine-no-longer-runs: retiring a file this installer wrote
// leaves its directory standing when this run ships no name under it - the empty measure/ and
// skills/answer-the-reader-before-going-on/ in the installed copy at 2026-12-04 are the shells of retired names.
// An empty directory under the installed copy is such a shell, and the installer removes it.
test("an empty directory a retired name leaves behind is removed, and a declared directory is untouched (2.1)", () => {
	const s = agentScratch();
	assert.equal(runExt([], s).status, 0);
	const retiredSkill = join(s.pkg, "skills", "answer-the-reader-before-going-on");
	mkdirSync(retiredSkill, { recursive: true });
	writeFileSync(join(retiredSkill, "SKILL.md"), "---\nname: answer-the-reader-before-going-on\ndescription: a retired name.\n---\n\nA body an older install wrote.\n");
	appendFileSync(s.record, join(retiredSkill, "SKILL.md") + "\tdeadbeef\t" + join(CHECKOUT, "skills", "answer-the-reader-before-going-on", "SKILL.md") + "\n");
	mkdirSync(join(s.pkg, "measure"), { recursive: true });
	writeFileSync(join(s.pkg, "measure", "skill-structure-scan.mjs"), "// a measure an older install wrote\n");
	appendFileSync(s.record, join(s.pkg, "measure", "skill-structure-scan.mjs") + "\tdeadbeef\t" + join(CHECKOUT, "measure", "skill-structure-scan.mjs") + "\n");
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	assert(!existsSync(retiredSkill), "the empty directory a retired skill name leaves behind still stands: " + ran.stdout);
	assert(!existsSync(join(s.pkg, "measure")), "the empty directory a retired measure name leaves behind still stands: " + ran.stdout);
	assert(existsSync(join(s.pkg, "skills", "openspec-entry", "SKILL.md")), "a declared directory was taken with the empty one: " + ran.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});

// Row 1.1 and row 1.2 of the-installed-copy-carries-the-measures-its-own-tool-runs: the measure tool of an
// installed copy reads its measures from the package the harness loaded, so the installer ships them. The
// fixture is the measure this repository keeps for the rules reminder (measure/reminder-before-after.mjs) and the
// scanner it starts through import.meta.dir (measure/wrapper-call-scan.py) - the pair that failed on the installed
// machine at 2026-11-30T07:34Z with "Module not found".


// Rows 1.1-1.2 of the-workbench-installer-writes-its-skill-and-tool-rules, under the reader's word of 2026-11-30:
// "the rules for the workbench's skills and tools must be included in the installer".
// The installer writes the rule lines the checkout names for the workbench's own skills and tools into the agent
// home's one rules file, adds only what is missing, says the counts it added and the counts that already stood,
// and touches no other line of that file.
function namedRuleLines() {
	const where = join(CHECKOUT, "rules", "skill-and-tool-rules.md");
	assert(existsSync(where), "the checkout names no file of rule lines for the installer to write: " + where);
	return readFileSync(where, "utf8").split("\n").filter((line) => /^- /.test(line));
}

// Row 4.1 of rules-carry-routes-and-machine-rules-stand-alone moved the target: the named lines go into the
// machine's own rules text, and the reader's RULES.md is left as he wrote it.
test("the installer writes the named skill and tool rules into the machine rules text (1.1)", () => {
	const named = namedRuleLines();
	assert(named.length >= 3, "the checkout names " + named.length + " rule lines for the installer where at least three are expected: " + named.join(" | "));
	const s = agentScratch();
	const readerFile = join(s.dir, "RULES.md");
	const rulesFile = join(s.dir, "MACHINE_RULES.md");
	const readerBefore = "# Reader" + "\n" + "- a rule the reader wrote himself" + "\n";
	writeFileSync(readerFile, readerBefore);
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	const after = readFileSync(rulesFile, "utf8");
	for (const line of named) assert(after.split("\n").indexOf(line) !== -1, "the installer left " + line + " out of the machine rules text: " + after);
	assert(readFileSync(readerFile, "utf8") === readerBefore, "the installer wrote into the reader's own rules text: " + readFileSync(readerFile, "utf8"));
	assert(after.indexOf("- a rule the reader wrote himself") < 0, "the machine rules text took a line the installer does not name: " + after);
	const doubled = after.split("\n").filter((line) => line === named[0]).length;
	assert(doubled === 1, "the named line was written " + doubled + " times into the machine rules text: " + after);
	assert(/rules: [0-9]+ added/.test(ran.stdout), "the installer did not say how many rule lines it added: " + ran.stdout);
	const again = runExt([], s);
	assert(readFileSync(rulesFile, "utf8") === after, "a second install changed the agent home's rules file: " + readFileSync(rulesFile, "utf8"));
	assert(/rules: 0 added/.test(again.stdout), "the second install did not say every named line already stood: " + again.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});


// Row 3.1 of the-system-prompt-holds-rules-not-tool-or-skill-lists, under the reader's word of 2026-11-30:
// "the most important thing: we must have a description of using codemode and a description of finding the right tools.
// the minimum rules needed to work must be recorded in RULES.MD whole and as they are (without them a tool
// would not find read)". Row 2.1 of 2026-12-03-the-standing-prompt-carries-the-call-shape-when-codemode-stands moved the
// words about calling a tool out of the rule lines the installer copies and into the part the standing prompt
// composes, so what stands here is the other half of the same claim: the named lines carry no such line, no second
// finding call, no tool list and no shell name, and the words do reach the run - through the composed part.
// Row 3.5 tests are appended below the rules tests.
test("the named rules carry no call-shape line, and the standing prompt composes the shape a run needs (3.1)", () => {
	const named = namedRuleLines();
	const carried = named.filter((l) => /Calling a tool|await tools\.|find_tool|@options/.test(l));
	assert.deepEqual(carried, [], "the named rules carry a line about calling or finding a tool that the standing prompt composes as its own part: " + carried.map((l) => l.slice(0, 80)).join(" | "));
	const extra = named.filter((l) => /searchTools|describeTool|ALL_TOOLS|`bash`/.test(l));
	assert.deepEqual(extra, [], "the named rules name a second finding call, a tool list or the shell beside the one finding answer: " + extra.map((l) => l.slice(0, 80)).join(" | "));
	const bare = named.filter((l) => /`(read|bash|edit|write)`/.test(l));
	assert.deepEqual(bare, [], "a named rule prints a tool of the script as a bare name, where the reader's word of 2026-12-02 keeps the tool list out of the standing text (bash leaves the rules): " + bare.map((l) => l.slice(0, 80)).join(" | "));
	// The words the retired rule line held stand in the part the standing prompt composes for a script-call session.
	const part = callShapePartOf();
	for (const piece of ["await tools.<name>({ ...args })", 'await tools.read({ path: "src/app.ts" })', "// @options:", "await tools.find_tool({ query })", "no file system, no network, no timer and no Node API"]) {
		assert(part.indexOf(piece) !== -1, "the composed call-shape part leaves out " + JSON.stringify(piece) + ": " + part.slice(0, 200));
	}
	const s = agentScratch();
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	const after = readFileSync(join(s.dir, "MACHINE_RULES.md"), "utf8");
	for (const line of named) assert(after.indexOf(line) !== -1, "the machine rules text does not hold " + line + ": " + after);
	assert(after.indexOf("await tools.") === -1, "the installed machine rules text carries a call shape the standing prompt composes: " + after.slice(0, 300));
	assert(/rules: [0-9]+ added/.test(ran.stdout), "the install answer names no count over the named lines: " + ran.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});

// The guard 'a named rule says where the reader's rules live and how they are written' stood here and is taken out
// on the reader's word of 2026-12-02: «remove it; from now on we write tests only for the use case, we do not fence everything off
// with guards». The fact it read - where your rules live and which tool writes them - stands in that tool's own
// declaration, which every request carries, and no line of the rules text repeats it.

test("an agent home with no rules file is given one carrying the named lines, and the check says what stands (1.2)", () => {
	const named = namedRuleLines();
	const s = agentScratch();
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	const after = readFileSync(join(s.dir, "MACHINE_RULES.md"), "utf8").split("\n");
	for (const line of named) assert(after.indexOf(line) !== -1, "an agent home with no machine rules text was left without " + line + ": " + after.join(" | "));
	assert(!existsSync(join(s.dir, "RULES.md")), "the installer wrote the reader's own rules text on a home that had none, where the named lines belong in MACHINE_RULES.md only");
	const check = runExt(["--check"], s);
	assert(/rules: /.test(check.stdout), "the check says nothing about the named rule lines: " + check.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});
// The installer aligns with the structure of the skills: a route line sends a run to a skill the checkout must
// ship. A route naming a skill the checkout does not hold is refused before anything is written, the same as a
// route naming a skill by a bare name. Red first against the installer as it stood: the route was written and the
// only refusal came later, for a file the fixture checkout did not hold, naming no skill.
test("the installer refuses a route line naming a skill the checkout does not ship", () => {
	const s = agentScratch();
	const repo = mkdtempSync(join(tmpdir(), "workbench-repo-"));
	writeFileSync(join(repo, "package.json"), '{\n  "name": "@brom95/pi-workbench",\n  "pi": { "extensions": ["./units/workbench/index.ts"], "skills": ["./skills"] }\n}\n');
	mkdirSync(join(repo, "rules"), { recursive: true });
	mkdirSync(join(repo, "skills"), { recursive: true });
	writeFileSync(
		join(repo, "rules", "skill-and-tool-rules.md"),
		"- **A situation a run meets.** Open the entry skill ghost-skill at `~/.pi/agent/packages/pi-workbench/skills/ghost-skill/SKILL.md` and follow it.\n"
	);
	const ran = spawnSync("bash", [EXT_INSTALL, "--agent-dir", s.dir, "--repo-dir", repo, "--pi", s.stub], { encoding: "utf8" });
	assert.notEqual(ran.status, 0, "a route naming a skill the checkout does not ship was installed: " + ran.stdout);
	assert(String(ran.stdout + ran.stderr).includes("ghost-skill"), "the refusal does not name the skill the route points at: " + ran.stdout + ran.stderr);
	const rulesFile = join(s.dir, "MACHINE_RULES.md");
	assert(!existsSync(rulesFile) || !readFileSync(rulesFile, "utf8").includes("ghost-skill"), "the installer wrote the bad route into the machine rules text before refusing: " + (existsSync(rulesFile) ? readFileSync(rulesFile, "utf8") : ""));
	rmSync(repo, { recursive: true, force: true });
	rmSync(s.dir, { recursive: true, force: true });
});

// Row 3.5 of the-system-prompt-holds-rules-not-tool-or-skill-lists, on the reader's word of 2026-11-30 that the
// settings are the installer's to write, read again by the-installer-keeps-built-in-tools-callable-from-a-script:
// defaultTools decides which tools the session enables, so the install adds the script door with "+codemode" and
// leaves the harness's own set enabled; codemode.mode "only" is what keeps those tools out of the model's view, and
// codemode.inlineBudget 0 keeps the codemode description from spending its budget on tool text.
test("the install writes the three settings that leave the script door the only declaration (3.5)", () => {
	const s = agentScratch();
	writeFileSync(join(s.dir, "settings.json"), JSON.stringify({ foreignSetting: { keptWhole: "as the reader wrote it" } }, null, 2));
	const ran = runExt([], s);
	assert.equal(ran.status, 0, ran.stdout + ran.stderr);
	const settings = JSON.parse(readFileSync(join(s.dir, "settings.json"), "utf8"));
	// Row 5.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills, on the reader's word of 2026-12-04
	// that the base calls are named in the settings so a user can add his own: the additions list carries the script
	// door and the harness's three search calls, each with a "+" so the harness's own set stays enabled beside them.
	assert.deepEqual(settings.defaultTools, ["+codemode", "+grep", "+find", "+ls"], "the install left an additions list that switches the harness's own tools off or names no search call: " + JSON.stringify(settings.defaultTools));
	assert.equal(((settings.codemode || {}).mode) || "", "only", "the install wrote no codemode mode: " + JSON.stringify(settings.codemode));
	assert.equal(settings.codemode && settings.codemode.inlineBudget !== undefined ? settings.codemode.inlineBudget : "missing", 0, "the install wrote no codemode.inlineBudget 0: " + JSON.stringify(settings.codemode));
	assert.equal(((settings.foreignSetting || {}).keptWhole) || "", "as the reader wrote it", "the install rewrote a setting that is not its own: " + JSON.stringify(settings));
	assert(/settings: [0-9]+ written/.test(ran.stdout), "the install answer names no count of settings it wrote: " + ran.stdout);
	const before = readFileSync(join(s.dir, "settings.json"), "utf8");
	const again = runExt([], s);
	assert.equal(again.status, 0, again.stdout + again.stderr);
	assert(readFileSync(join(s.dir, "settings.json"), "utf8") === before, "a second install changed the settings the first one wrote: " + readFileSync(join(s.dir, "settings.json"), "utf8"));
	assert(/settings: 0 written/.test(again.stdout), "the second install did not say it wrote nothing: " + again.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});

test("the check names a plain tool list that switches the harness's own tools off (3.5)", () => {
	const s = agentScratch();
	assert.equal(runExt([], s).status, 0);
	const settings = JSON.parse(readFileSync(join(s.dir, "settings.json"), "utf8"));
	settings.defaultTools = ["codemode"];
	writeFileSync(join(s.dir, "settings.json"), JSON.stringify(settings, null, 2));
	const check = runExt(["--check"], s);
	assert.notEqual(check.status, 0, "a plain defaultTools that switches the harness's own tools off passed the check: " + check.stdout);
	assert(check.stdout.includes('defaultTools stands as ["codemode"]'), "the check does not name the plain defaultTools it refuses: " + check.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});

// Row 5.1: the additions list as it stood before this change - the script door alone - is a list the check now
// refuses, because the search calls it left out are calls a script of this machine writes.
test("the check names an additions list that carries the script door and no search call (5.1)", () => {
	const s = agentScratch();
	assert.equal(runExt([], s).status, 0);
	const settings = JSON.parse(readFileSync(join(s.dir, "settings.json"), "utf8"));
	settings.defaultTools = ["+codemode"];
	writeFileSync(join(s.dir, "settings.json"), JSON.stringify(settings, null, 2));
	const check = runExt(["--check"], s);
	assert.notEqual(check.status, 0, "the additions list of the earlier install passed the check: " + check.stdout);
	assert(check.stdout.includes('defaultTools stands as ["+codemode"]'), "the check does not name the additions list it refuses: " + check.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});

test("the check names a setting that stands wrong or is missing (3.5)", () => {
	const s = agentScratch();
	assert.equal(runExt([], s).status, 0);
	const settings = JSON.parse(readFileSync(join(s.dir, "settings.json"), "utf8"));
	settings.defaultTools = ["read", "bash"];
	delete settings.codemode.inlineBudget;
	writeFileSync(join(s.dir, "settings.json"), JSON.stringify(settings, null, 2));
	const check = runExt(["--check"], s);
	assert.notEqual(check.status, 0, "settings that are not what the install writes passed the check: " + check.stdout);
	assert(/settings:/.test(check.stdout), "the check says nothing about the settings: " + check.stdout);
	assert(check.stdout.includes("defaultTools"), "the check does not name the defaultTools that stands wrong: " + check.stdout);
	assert(check.stdout.includes("inlineBudget"), "the check does not name the missing inlineBudget: " + check.stdout);
	rmSync(s.dir, { recursive: true, force: true });
});

// Row 3.1 of 2026-12-02-code-rules-gathered-into-one-skill-the-machine-names, on the reader's word of 2026-12-02
// that the paths to the skills are stated fully: a named line that sends a run to a skill names the file the run
// opens, and a list whose route line names a skill by a bare name is refused before anything is written.
test("a named rule that sends a run to a skill names that skill's file, and a list that does not is refused (3.1)", () => {
	const named = namedRuleLines();
	const routes = named.filter((line) => /[Ss]kill/.test(line));
	assert(routes.length >= 4, "the named rules carry " + routes.length + " skill routes where at least four are expected: " + named.join(" | "));
	const bare = routes.filter((line) => line.indexOf("SKILL.md") === -1);
	assert.deepEqual(bare, [], "a named rule names a skill without the path a run opens: " + bare.join(" | "));
	const s = agentScratch();
	const checkout = mkdtempSync(join(tmpdir(), "workbench-list-"));
	mkdirSync(join(checkout, "rules"), { recursive: true });
	writeFileSync(join(checkout, "package.json"), '{\n  "name": "pi-workbench",\n  "pi": { "skills": ["./skills"] }\n}\n');
	writeFileSync(join(checkout, "install-extension.sh"), readFileSync(EXT_INSTALL, "utf8"));
	writeFileSync(join(checkout, "rules", "skill-and-tool-rules.md"), "# list\n\n- a step that needs more time goes through the skill named for it\n");
	const ran = spawnSync("bash", [join(checkout, "install-extension.sh"), "--agent-dir", s.dir, "--repo-dir", checkout, "--pi", s.stub], { encoding: "utf8" });
	const said = String(ran.stdout || "") + String(ran.stderr || "");
	assert.notEqual(ran.status, 0, "an install accepted a route line that names no skill file: " + said);
	assert(/without naming the file a run opens/.test(said), "the refusal did not name the line it refused: " + said);
	assert(/skill named for it/.test(said), "the refusal named no line: " + said);
	const wroteRules = existsSync(join(s.dir, "MACHINE_RULES.md"));
	assert.equal(wroteRules, false, "the install wrote the machine rules text before refusing the list");
	const checked = spawnSync("bash", [join(checkout, "install-extension.sh"), "--agent-dir", s.dir, "--repo-dir", checkout, "--pi", s.stub, "--check"], { encoding: "utf8" });
	assert.notEqual(checked.status, 0, "--check accepted a list whose route line names no skill file: " + checked.stdout + checked.stderr);
	rmSync(checkout, { recursive: true, force: true });
	rmSync(s.dir, { recursive: true, force: true });
});

// Row 1.2 of 2026-12-02-the-codemode-description-stands-in-the-rules-alone, on the reader's word of 2026-12-02
// that the tool catalog and the shell name leave the standing text ("bash leaves the rules"). The installer only
// appended until this row (ensure_rule_lines, install-extension.sh); the checkout now names the lines it retires in
// rules/retired-rule-lines.md, and the install takes them out of the live text and says the count. Every line the
// list does not name - the reader's own words included - keeps its bytes and its place.
// Row 5.1 of the-finding-tool-ranks-the-tools-the-script-reports, on the reader's word of 2026-12-02 ("fix it here"),
// re-cuts the count this guard tripwires: 2026-12-03-find-tool-three-results-ranked-by-declaration retired a third
// line - the line about calling a tool as it stood after the ask-first step grew into it - and left this guard
// asking for two. Row 2.1 of 2026-12-03-the-standing-prompt-carries-the-call-shape-when-codemode-stands retires that
// line as it last stood, and the guard asks for four. Row 1.6 of 2026-12-03-the-appeal-to-the-reader-leaves-the-shipped-package
// retires the line that routed an appeal to the reader to a shipped skill, and the guard asks for five. Row 1.1 of the-route-lines-state-a-duty-to-apply-the-skill re-cuts it once more: the six lines the list itself reworded join the record, and the guard asks for eleven. Measured the
// same day over the live text of this machine (~/.pi/agent/MACHINE_RULES.md): none of the retired lines
// stands there byte for byte, and no line the checkout names is also retired. The
// claim the guard holds - every retired line out, every other line untouched - is the one the row 1.2 named.
test("the installer takes the retired lines out of the machine rules text and leaves every other line as it is", () => {
	const s = agentScratch();
	const rulesFile = join(s.dir, "MACHINE_RULES.md");
	const named = readFileSync(join(CHECKOUT, "rules", "skill-and-tool-rules.md"), "utf8").split("\n").filter((line) => /^- /.test(line));
	const retired = readFileSync(join(CHECKOUT, "rules", "retired-rule-lines.md"), "utf8").split("\n").filter((line) => /^> /.test(line)).map((line) => line.slice(2));
	assert.equal(retired.length, 28, "the checkout names " + retired.length + " retired lines where the file names twenty-eight in its own text are asked for");
	const header = "# The machine rules text";
	const readerLine = "- **A line the reader wrote.** His own text, which no installer of this repository names.";
	writeFileSync(rulesFile, [header, readerLine].concat(retired).concat([named[0]]).join("\n") + "\n");
	const ran = runExt([], s);
	const said = String(ran.stdout || "") + String(ran.stderr || "");
	assert.equal(ran.status, 0, "the install refused a list that holds its retired lines: " + said);
	const after = readFileSync(rulesFile, "utf8").split("\n");
	for (const line of retired) assert(after.indexOf(line) === -1, "a line the checkout retires still stands in the live text: " + line.slice(0, 80));
	for (const line of named) assert(after.indexOf(line) !== -1, "a named line is missing from the live text after the install: " + line.slice(0, 80));
	assert(after[0] === header, "the install rewrote the top of the live text: " + String(after[0]).slice(0, 80));
	assert(after.indexOf(readerLine) !== -1, "the install removed a line it does not name: " + readerLine.slice(0, 80));
	assert(/retired/.test(said), "the install said nothing about the lines it took out: " + said);
	appendFileSync(rulesFile, retired[0] + "\n");
	const check = runExt(["--check"], s);
	const checkSaid = String(check.stdout || "") + String(check.stderr || "");
	assert(/retired/.test(checkSaid), "--check accepted a live text holding a line the checkout retires: " + checkSaid);
	rmSync(s.dir, { recursive: true, force: true });
});

// Row 2.2 of the-installer-retires-the-last-line-of-the-live-text: a retired line that stands as the last line of
// the live text, so taking it out leaves the text empty. grep -Fxv answers 1 for an empty result, and the && chain
// read that 1 as a failure and left the line standing - why one install once left a line for a second pass to
// retire. The installer must take it out on the first pass.
test("the installer retires a retired line that stands as the last line of the live text", () => {
	const s = agentScratch();
	const rulesFile = join(s.dir, "MACHINE_RULES.md");
	const retired = readFileSync(join(CHECKOUT, "rules", "retired-rule-lines.md"), "utf8").split("\n").filter((line) => /^> /.test(line)).map((line) => line.slice(2));
	const target = retired[retired.length - 1];
	writeFileSync(rulesFile, target + "\n");
	const ran = runExt([], s);
	const said = String(ran.stdout || "") + String(ran.stderr || "");
	assert.equal(ran.status, 0, "the install refused a live text holding one retired line: " + said);
	const after = readFileSync(rulesFile, "utf8").split("\n");
	assert(after.indexOf(target) === -1, "a retired line standing last in the live text was left standing: " + target.slice(0, 80));
	rmSync(s.dir, { recursive: true, force: true });
});

// Row 2.1 of a-repl-door-the-codemode-block-names: the installer keeps the mode and the built-in in step. Pi
// resolves any codemode.mode it does not know to its default (dist/extensions/codemode/index.js:14), so while the
// mode is repl the built-in codemode stands disabled by the extensions entry -builtin:codemode, and when the mode
// leaves repl that one entry leaves. The reader's own extensions entries stand byte for byte.
//   bun test --timeout 30000 installer.test.mjs
//
// Red first: the installer overwrote codemode.mode "repl" with "only" and knew nothing of the extensions entry.

function runSettings(agentDir, args) {
	return spawnSync("node", [join(HERE, "install-settings.mjs"), "--agent-dir", agentDir].concat(args || []), { encoding: "utf8" });
}

test("the installer stands a repl mode and disables the built-in codemode beside it (2.1)", () => {
	const dir = mkdtempSync(join(tmpdir(), "workbench-settings-"));
	try {
		const settingsFile = join(dir, "settings.json");
		writeFileSync(settingsFile, JSON.stringify({
			extensions: ["-builtin:tool-search", "my-own-extension"],
			codemode: { mode: "repl", inlineBudget: 0 },
			customSetting: { keep: true },
		}, null, 2));
		const ran = runSettings(dir);
		assert.equal(ran.status, 0, ran.stdout + ran.stderr);
		const after = JSON.parse(readFileSync(settingsFile, "utf8"));
		assert.deepEqual(after.extensions, ["-builtin:tool-search", "my-own-extension", "-builtin:codemode"], "the reader's extensions entries did not stand byte for byte: " + JSON.stringify(after.extensions));
		assert.equal(after.codemode.mode, "repl", "the installer overwrote the repl mode: " + JSON.stringify(after.codemode));
		assert.deepEqual(after.customSetting, { keep: true }, "a setting the reader wrote did not stand: " + JSON.stringify(after.customSetting));
		const check = runSettings(dir, ["--check"]);
		assert.equal(check.status, 0, "--check refused what the install left standing: " + check.stdout);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("the installer removes the built-in disabling when the mode leaves repl (2.1)", () => {
	const dir = mkdtempSync(join(tmpdir(), "workbench-settings-"));
	try {
		const settingsFile = join(dir, "settings.json");
		writeFileSync(settingsFile, JSON.stringify({
			extensions: ["-builtin:codemode", "-builtin:tool-search", "my-own"],
			codemode: { mode: "only", inlineBudget: 0 },
		}, null, 2));
		const ran = runSettings(dir);
		assert.equal(ran.status, 0, ran.stdout + ran.stderr);
		const after = JSON.parse(readFileSync(settingsFile, "utf8"));
		assert.deepEqual(after.extensions, ["-builtin:tool-search", "my-own"], "the disabling entry did not leave while the reader's entries stood: " + JSON.stringify(after.extensions));
		const check = runSettings(dir, ["--check"]);
		assert.equal(check.status, 0, "--check refused what the install left standing: " + check.stdout);

		// When the entry is all the array held, the key leaves with it.
		writeFileSync(settingsFile, JSON.stringify({ extensions: ["-builtin:codemode"], codemode: { mode: "only" } }));
		assert.equal(runSettings(dir).status, 0);
		const emptied = JSON.parse(readFileSync(settingsFile, "utf8"));
		assert.equal("extensions" in emptied, false, "an emptied extensions array stood as a key: " + JSON.stringify(emptied));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("the installer writes the machine's mode when the block stands none or a wrong one (2.1)", () => {
	const dir = mkdtempSync(join(tmpdir(), "workbench-settings-"));
	try {
		const settingsFile = join(dir, "settings.json");
		writeFileSync(settingsFile, JSON.stringify({ extensions: ["my-own"], codemode: { mode: "foo", inlineBudget: 0 } }));
		assert.equal(runSettings(dir).status, 0);
		const after = JSON.parse(readFileSync(settingsFile, "utf8"));
		assert.equal(after.codemode.mode, "only", "a wrong mode was not written over: " + JSON.stringify(after.codemode));
		assert.deepEqual(after.extensions, ["my-own"], "the extensions array was touched while the mode stood no repl: " + JSON.stringify(after.extensions));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
