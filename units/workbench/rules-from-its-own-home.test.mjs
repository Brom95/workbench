// Rows 1.1 to 1.4 of the-standing-rules-come-from-a-file-the-extension-re-reads: the machine rules the extension
// hands every run are read from the home the installed extension owns, seeded from a default the repository ships,
// and the extension writes none of what it produces for itself into its own source tree. The reader's architecture
// word of 2026-11-27: once the extension is installed it must be able to work on its own material, and the
// workbench is separated from everything it has created for itself. Measured before the change: 5110 characters of
// rules stood as constants inside units/workbench/index.ts, and 2653 more stood in a file no repository owns.
// Run: bun test units/workbench/rules-from-its-own-home.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTools, makeDeps, makeWorkState, rulesReading, standingMachineRules } from "./index.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE_ROOT = join(HERE, "..", "..");
const SHIPPED = join(SOURCE_ROOT, "rules", "machine-rules.md");

function homeFixture() {
	const dataHome = mkdtempSync(join(tmpdir(), "workbench-data-"));
	const logs = [];
	const deps = makeDeps({ cwd: () => SOURCE_ROOT, log: (line) => logs.push(String(line)), dataHome: () => dataHome });
	return { dataHome: dataHome, logs: logs, deps: deps, live: join(dataHome, "pi-workbench", "rules", "machine-rules.md") };
}

test("the rules text is seeded into the home the extension owns and read from there afterwards", () => {
	const f = homeFixture();
	const first = rulesReading(f.deps);
	assert(first.livePath === f.live, "the live rules path is not under the data home the caller named: " + first.livePath);
	assert(first.seeded === true, "the first reading did not seed the state text from the shipped default: " + first.livePath);
	assert(first.liveChars > 3000, "the seeded text carries too little to be the machine rules: " + first.liveChars + " characters");
	assert(first.shippedPath === SHIPPED, "the shipped default is not the file the unit ships: " + first.shippedPath);
	assert(f.logs.some((l) => l.includes(f.live) && l.includes(SHIPPED)), "no log line names both paths the seed moved between: " + f.logs.join(" | ").slice(0, 300));
});

test("a rule written into the live text reaches the next reading, and the shipped default is untouched", () => {
	const f = homeFixture();
	const before = readFileSync(SHIPPED, "utf8");
	rulesReading(f.deps);
	const extra = "A run reads its rules from the home it owns.";
	f.deps.writeFile(f.live, readFileSync(f.live, "utf8").replace(/\s+$/, "") + "\n\n12. **" + extra + "**\n");
	const after = rulesReading(f.deps);
	assert(after.text.includes(extra), "the second reading did not carry the rule written since the first: " + after.text.slice(-200));
	assert(after.seeded === false, "the second reading re-seeded over the rule written into the live text");
	assert(readFileSync(SHIPPED, "utf8") === before, "the extension rewrote its own shipped default while working its live rules text");
});

test("the reading names each rules file it brought and the characters it brought from it", () => {
	const f = homeFixture();
	const r = rulesReading(f.deps);
	assert(typeof r.liveChars === "number" && r.liveChars > 0, "no figure for the live rules text: " + JSON.stringify(r.liveChars));
	assert(typeof r.shippedChars === "number" && r.shippedChars > 0, "no figure for the shipped default: " + JSON.stringify(r.shippedChars));
	assert(standingMachineRules(f.deps).length === r.liveChars, "the composed text and the figure the reading reports disagree: " + standingMachineRules(f.deps).length + " against " + r.liveChars);
});

test("a rule write aimed at the shipped default is refused, naming the live text it belongs in", async () => {
	const f = homeFixture();
	const tool = buildTools(f.deps, makeWorkState()).filter((t) => t.name === "openspec_write")[0];
	const answer = await tool.execute("call-1", { action: "rule", file: SHIPPED, rule: "A run rewrites its rules in the home it owns." });
	const text = String(answer.content[0].text);
	assert(answer.details.wrote === false, "a rule was written into the extension's own shipped default: " + text.slice(0, 200));
	assert(text.includes(f.live), "the refusal does not name the live rules text the write belongs in: " + text.slice(0, 300));
});

test("the home the extension writes into is not its source tree", () => {
	const f = homeFixture();
	const r = rulesReading(f.deps);
	assert(!r.livePath.startsWith(SOURCE_ROOT + "/"), "the live rules text stands inside the source tree: " + r.livePath);
});
