// Rows 1.1 to 1.4 of the-standing-rules-come-from-a-file-the-extension-re-reads, and rows 1.1 and 2.1 of
// the-rules-file-is-one-file-in-the-agent-home: the machine rules a run is greeted with are read from one file
// the reader can open - RULES.md in the agent home - and the extension keeps no rules text in its own source,
// ships none, and writes none for a machine that has none yet. Measured before the changes: 5110 characters of
// rules stood as constants inside units/workbench/index.ts, and 2653 more in a file no repository owns.
//
// Run: bun test units/workbench/rules-from-its-own-home.test.mjs
// Row 1.2 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing-rule write goes through agent_rules;
// every case here reaches the same guards through that tool (openspec_write refuses the shape now).
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTools, makeDeps, makeWorkState, rulesReading, standingMachineRules } from "./index.ts";
import { liveRulesPathOf } from "./kernel.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE_ROOT = join(HERE, "..", "..");
// Named only so a rules write aimed at the checkout can be refused: nothing here reads it as a default.
const IN_SOURCE_TREE = join(SOURCE_ROOT, "rules", "machine-rules.md");

// The rules a fixture machine has: written by that machine, not shipped to it.
const SENTENCE = "How a run works when it meets this case, stated in words a later run can check. ";
const FIXTURE_RULES = Array.from({ length: 8 }, (_unused, index) => String(index + 1) + ". **Rule " + String(index + 1) + " carries a stated behaviour.** " + SENTENCE.repeat(11)).join("\n\n");

function homeFixture() {
	const dataHome = mkdtempSync(join(tmpdir(), "workbench-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "workbench-agent-home-"));
	const logs = [];
	const deps = makeDeps({ cwd: () => SOURCE_ROOT, log: (line) => logs.push(String(line)), dataHome: () => dataHome, agentHome: () => agentHome });
	const live = join(agentHome, "RULES.md");
	writeFileSync(live, FIXTURE_RULES + "\n");
	return { dataHome: dataHome, agentHome: agentHome, logs: logs, deps: deps, live: live };
}

test("a composition re-reads the live rules text only when that file changed", () => {
	const dataHome = mkdtempSync(join(tmpdir(), "workbench-rules-reads-"));
	const agentHome = mkdtempSync(join(tmpdir(), "workbench-agent-home-reads-"));
	const logs = [];
	const opened = [];
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		readFile: (p) => { opened.push(String(p)); return readFileSync(p, "utf8"); },
		stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
	});
	const live = join(agentHome, "RULES.md");
	writeFileSync(live, FIXTURE_RULES + "\n");
	const first = rulesReading(deps);
	assert(first.problem === "", "the reading could not read the fixture rules file: " + first.problem);
	const afterFirst = opened.length;
	const second = rulesReading(deps);
	const unchangedReads = opened.length - afterFirst;
console.log("file opens measured: " + afterFirst + " to read the rules file, " + unchangedReads + " for the composition that followed an unchanged file");
	assert(unchangedReads === 0, "a composition over an unchanged rules file opened " + unchangedReads + " files: " + opened.slice(afterFirst).map((p) => p.split("/").pop()).join(", "));
	assert(second.text === first.text, "the held text differs from the text that was read: " + second.text.length + " against " + first.text.length);
	assert(second.livePath === live && second.liveChars === first.liveChars, "the held answer lost the file it came from or its character figure: " + JSON.stringify({ livePath: second.livePath, liveChars: second.liveChars }));
	const extra = "9. **A composition re-reads the rules text when the file changed.** It re-reads because the file said it changed.";
	writeFileSync(live, readFileSync(live, "utf8").replace(/\s+$/, "") + "\n\n" + extra + "\n");
	const third = rulesReading(deps);
	const changedReads = opened.length - afterFirst - unchangedReads;
console.log("file opens after a rule was written: " + changedReads);
	assert(third.text.includes("A composition re-reads the rules text when the file changed"), "the composition after a write carried no new rule: " + third.text.slice(-200));
	assert(changedReads > 0, "a write to the live rules file was not noticed at all: the composition read nothing");
});

test("the live rules text stands as RULES.md in the agent home, and the reading wrote nothing there", () => {
	const agentHome = mkdtempSync(join(tmpdir(), "workbench-agent-home-"));
	const dataHome = mkdtempSync(join(tmpdir(), "workbench-state-home-"));
	const deps = makeDeps({ cwd: () => SOURCE_ROOT, log: () => undefined, dataHome: () => dataHome, agentHome: () => agentHome });
	const wanted = join(agentHome, "RULES.md");
	writeFileSync(wanted, FIXTURE_RULES + "\n");
	const reading = rulesReading(deps);
console.log("the reading names: " + reading.livePath);
	assert(reading.livePath === wanted, "the live rules text stands at " + reading.livePath + ", not at the agent-home file " + wanted);
	assert(reading.liveChars === FIXTURE_RULES.trimEnd().length, "the reading reports " + reading.liveChars + " characters for a file holding " + FIXTURE_RULES.trimEnd().length); 
	assert(!existsSync(join(dataHome, "pi-workbench")), "the reading still wrote a rules text under the state home: " + join(dataHome, "pi-workbench"));
});

test("the reading reads the one rules file and names it with the characters it brought", () => {
	const opened = [];
	const dataHome = mkdtempSync(join(tmpdir(), "workbench-one-file-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "workbench-one-file-agent-"));
	const deps = makeDeps({ cwd: () => SOURCE_ROOT, log: () => undefined, dataHome: () => dataHome, agentHome: () => agentHome, readFile: (p) => { opened.push(String(p)); return readFileSync(p, "utf8"); } });
	const live = join(agentHome, "RULES.md");
	writeFileSync(live, FIXTURE_RULES + "\n");
	const r = rulesReading(deps);
	assert(r.liveChars > 3000, "no figure for the live rules text: " + JSON.stringify(r.liveChars));
	assert(standingMachineRules(deps).length === r.liveChars, "the composed text and the figure the reading reports disagree: " + standingMachineRules(deps).length + " against " + r.liveChars);
	const others = opened.filter((p) => p !== live);
	assert(others.length === 0, "the reading opened " + others.length + " rules files beside the one file: " + others.join(", "));
});

test("a rule written into the live text reaches the next reading, and no second rules text appears", () => {
	const f = homeFixture();
	rulesReading(f.deps);
	const extra = "9. **A run reads its rules from the one file it owns.** Nothing else holds a copy of them.";
	f.deps.writeFile(f.live, readFileSync(f.live, "utf8").replace(/\s+$/, "") + "\n\n" + extra + "\n");
	const after = rulesReading(f.deps);
	assert(after.text.includes("A run reads its rules from the one file it owns"), "the second reading did not carry the rule written since the first: " + after.text.slice(-200));
	assert(!existsSync(join(f.dataHome, "pi-workbench")), "a second rules text was written under the state home while the one file stands: " + join(f.dataHome, "pi-workbench"));
	assert(!existsSync(IN_SOURCE_TREE), "the checkout holds a rules text of its own: " + IN_SOURCE_TREE);
});

test("a rule write aimed at the extension's own source tree is refused, naming the one file", async () => {
	const f = homeFixture();
	const tool = buildTools(f.deps, makeWorkState()).filter((t) => t.name === "agent_rules")[0];
	const answer = await tool.execute("call-1", { action: "write", file: IN_SOURCE_TREE, rule: "A run rewrites its rules in the one file the machine reads." });
	const body = String(answer.content[0].text);
	assert(answer.details.wrote === false, "a rule was written inside the extension's source tree: " + body.slice(0, 200));
	assert(body.includes(f.live), "the refusal does not name the one rules file the write belongs in: " + body.slice(0, 300));
	assert(!existsSync(IN_SOURCE_TREE), "the refusal still wrote a rules file into the checkout: " + IN_SOURCE_TREE);
});

test("the home the rules text stands in is not the source tree", () => {
	const f = homeFixture();
	const r = rulesReading(f.deps);
	assert(!r.livePath.startsWith(SOURCE_ROOT + "/"), "the live rules text stands inside the source tree: " + r.livePath);
	assert(liveRulesPathOf(f.deps) === f.live, "the path the kernel names is not the agent-home file: " + liveRulesPathOf(f.deps));
});

// Row 1.2 of the-workbench-installer-writes-its-skill-and-tool-rules: the rule list is the installer's input, not a
// second rules text. The reader's word of 2026-11-30 puts those lines in the installer; the machine's rules stay the
// one file at the agent home.
test("no part of the extension reads the rule list the installer writes from (1.2)", () => {
	const list = join(SOURCE_ROOT, "rules", "skill-and-tool-rules.md");
	assert(existsSync(list), "the checkout names no rule list for the installer to write: " + list);
	const sourceFiles = [];
	for (const dir of ["units"]) {
		for (const rel of readdirSync(join(SOURCE_ROOT, dir), { recursive: true })) {
			const p = join(SOURCE_ROOT, dir, String(rel));
			if (!statSync(p).isFile() || !/\.(mjs|js|ts)$/.test(p) || p.endsWith(".test.mjs")) continue;
			sourceFiles.push(p);
		}
	}
	const readers = sourceFiles.filter((p) => readFileSync(p, "utf8").includes("skill-and-tool-rules.md"));
	assert.deepEqual(readers, [], "a part of the extension reads the installer's rule list, which hands the machine a second rules text: " + readers.join(", "));
});
