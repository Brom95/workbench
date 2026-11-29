// Row 1 of the-rules-a-run-writes-land-in-the-one-live-file: the machine's rules stand in one file, and a
// second file at the top level of the agent home that presents itself as a rules text is named rather than
// silently ignored. On 2026-11-29 a run wrote its rule into ~/.pi/agent/machine-rules.md - an older snapshot
// no code reads - and told the reader the machine's rules carried it. They did not: the live text every run is
// greeted with is ~/.pi/agent/RULES.md.
//
// Run: bun test units/workbench/one-live-rules-text.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate, secondRulesTexts } from "./index.ts";

const LIVE_TEXT = "- **A rule that stands.** The rule, as it stands in the live text.\n";

function homeWith(files) {
	const home = mkdtempSync(join(tmpdir(), "one-live-rules-text-"));
	writeFileSync(join(home, "RULES.md"), LIVE_TEXT);
	for (const name of files) {
		if (name.indexOf("/") !== -1) mkdirSync(join(home, name.split("/")[0]), { recursive: true });
		writeFileSync(join(home, name), LIVE_TEXT);
	}
	const logs = [];
	const deps = makeDeps({ cwd: () => home, dataHome: () => home, agentHome: () => home, log: (line) => { logs.push(String(line)); } });
	activate({ registerTool: () => undefined, on: () => undefined, getSettings: () => ({}), getAllTools: () => [], getActiveTools: () => [], setActiveTools: () => undefined }, deps);
	return { deps, home, logs };
}

test("a second rules text beside the live one is named, live path and all", () => {
	const { deps, home } = homeWith(["machine-rules.md"]);
	const answer = secondRulesTexts(deps);
	assert.equal(answer.live, join(home, "RULES.md"), "the reading does not name the live rules text it greets a session with: " + JSON.stringify(answer));
	assert.deepEqual(answer.others, [join(home, "machine-rules.md")], "a file named as a rules text beside the live one is not named: " + JSON.stringify(answer));
});

test("a retired copy and an ordinary markdown file are not rules texts", () => {
	const { deps, home } = homeWith(["retired/machine-rules-2026-11-29.md", "notes-on-the-week.md"]);
	const answer = secondRulesTexts(deps);
	assert.deepEqual(answer.others, [], "a copy retired into a subdirectory, or a markdown file nobody names as rules, counts as a rules text: " + JSON.stringify(answer));
	assert.equal(answer.live, join(home, "RULES.md"), "the live text is " + answer.live + " where it is " + join(home, "RULES.md"));
});

test("this machine's own agent home holds one rules text", () => {
	const logs = [];
	const deps = makeDeps({ log: (line) => { logs.push(String(line)); } });
	const answer = secondRulesTexts(deps);
	assert.deepEqual(answer.others, [], "the agent home holds a second rules text the machine loads nobody - " + answer.others.join(", ") + " - while the live text every run is greeted with stands at " + answer.live);
});
