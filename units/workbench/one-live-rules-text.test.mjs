// Row 1.2 of rules-carry-routes-and-machine-rules-stand-alone: the machine reads two rules texts - the reader's
// own and its own machine text - and a third file at the top level of the agent home that presents itself as a
// rules text is named rather than silently ignored. The guard was written for one text on 2026-11-27 after a run
// wrote a rule into ~/.pi/agent/machine-rules.md, a snapshot nobody read; row 4.2 of this change moves that machine
// text to ~/.pi/agent/MACHINE_RULES.md, where the machine does read it.
//
// Run: bun test --timeout 30000 units/workbench/one-live-rules-text.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate, rulesTextsOf } from "./index.ts";

const LIVE_TEXT = "- **A rule that stands.** The rule, as it stands in the live text.\n";

function homeWith(files) {
	const home = mkdtempSync(join(tmpdir(), "two-rules-texts-"));
	writeFileSync(join(home, "RULES.md"), LIVE_TEXT);
	writeFileSync(join(home, "MACHINE_RULES.md"), LIVE_TEXT);
	for (const name of files) {
		if (name.indexOf("/") !== -1) mkdirSync(join(home, name.split("/")[0]), { recursive: true });
		writeFileSync(join(home, name), LIVE_TEXT);
	}
	const logs = [];
	const deps = makeDeps({ cwd: () => home, dataHome: () => home, agentHome: () => home, log: (line) => { logs.push(String(line)); } });
	activate({ registerTool: () => undefined, on: () => undefined, getSettings: () => ({}), getAllTools: () => [], getActiveTools: () => [], setActiveTools: () => undefined }, deps);
	return { deps, home, logs };
}

test("the two rules texts the machine reads are named, and a third is named beside them", () => {
	const { deps, home } = homeWith(["spare-rules.md"]);
	const answer = rulesTextsOf(deps);
	assert.equal(answer.reader, join(home, "RULES.md"), "the reader's own text is not the one named: " + JSON.stringify(answer));
	assert.equal(answer.machine, join(home, "MACHINE_RULES.md"), "the machine rules text is not named at the top level: " + JSON.stringify(answer));
	assert.deepEqual(answer.others, [join(home, "spare-rules.md")], "a third rules text beside the two the machine reads is not named: " + JSON.stringify(answer.others));
});

test("a retired copy and an ordinary markdown file are not rules texts", () => {
	const { deps } = homeWith(["retired/machine-rules-2026-11-29.md", "notes-on-the-week.md"]);
	const answer = rulesTextsOf(deps);
	assert.deepEqual(answer.others, [], "a copy retired into a subdirectory, or a markdown file nobody names as rules, counts as a third rules text: " + JSON.stringify(answer.others));
});

test("this machine's own agent home holds no third rules text", () => {
	const logs = [];
	const deps = makeDeps({ log: (line) => { logs.push(String(line)); } });
	const answer = rulesTextsOf(deps);
	assert.equal(answer.reader, answer.reader, "the reader's text is not named");
	assert.ok(String(answer.machine).endsWith("MACHINE_RULES.md"), "the machine rules text is not the file the guard names: " + answer.machine);
	assert.deepEqual(answer.others, [], "the agent home holds a third rules text the machine loads nobody - " + answer.others.join(", ") + " - beside " + answer.reader + " and " + answer.machine);
});
