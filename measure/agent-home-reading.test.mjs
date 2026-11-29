// Row 1.1 of the-workbench-extension-installs-on-any-machine: a standing reading of a run's records takes the
// agent home from the machine it runs on, so a published extension answers another user's runs instead of
// refusing a path it invented.
//
// Red first (2026-11-29, before the resolver existed): the sweep over the reading files answered
//   AssertionError: the reading hard-codes a home directory: measure/skill-offer-and-use.mjs: const STORE_DEFAULT = "~/.pi/agent/sessions";
//   - six files answered the same way, and the reading run with PI_AGENT_HOME set to a planted home answered
//   about ~/.pi/agent/sessions instead of the home it was given.
//
//   bun test measure/agent-home-reading.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const HERE = new URL(".", import.meta.url).pathname;
const MEASURE = join(HERE);

function scratchAgentHome(withRecords) {
	const home = mkdtempSync(join(tmpdir(), "agent-home-"));
	const sessions = join(home, "sessions", "--somewhere-project--");
	mkdirSync(sessions, { recursive: true });
	if (withRecords) {
		const lines = [
			JSON.stringify({ message: { role: "user", content: [{ type: "text", text: "read the record" }] } }),
			JSON.stringify({ message: { role: "assistant", content: [{ type: "toolCall", name: "codemode", id: "c1", arguments: { code: "return 1" } }] } }),
			JSON.stringify({ message: { role: "toolResult", toolCallId: "c1", toolName: "codemode", durationMs: 1200, isError: false, content: [{ type: "text", text: "1" }] } }),
		];
		writeFileSync(join(sessions, "2026-11-29T09-00-00-000Z_planted.jsonl"), lines.join("\n") + "\n");
	}
	return home;
}

function runMeasure(script, agentHome) {
	return spawnSync("bun", [join(MEASURE, script)], { encoding: "utf8", env: { ...process.env, PI_AGENT_HOME: agentHome, HOME: agentHome }, timeout: 60000 });
}

test("the session readings answer the agent home the machine reports (1.1)", () => {
	const home = scratchAgentHome(true);
	const empty = scratchAgentHome(false);
	const read = runMeasure("skill-offer-and-use.mjs", home);
	const out = String(read.stdout || "") + String(read.stderr || "");
	assert(read.status === 0, "the reading refused a home that holds a record: " + out.slice(0, 300));
	assert(out.indexOf("~") === -1, "the reading still answered the home directory written into its own source: " + out.slice(0, 300));
	const none = runMeasure("skill-offer-and-use.mjs", empty);
	const noneOut = String(none.stdout || "") + String(none.stderr || "");
	assert(none.status !== 0 || /no session records|holds no|looked for/i.test(noneOut), "an empty agent home was answered as though the machine had runs: " + noneOut.slice(0, 300));
	assert(noneOut.indexOf(empty) !== -1, "the refusal does not name the path it looked for: " + noneOut.slice(0, 300));
});

test("no standing reading carries a person's home directory in its source (1.1)", () => {
	const offenders = [];
	for (const entry of readdirSync(MEASURE)) {
		if (!entry.endsWith(".mjs") || entry.endsWith(".test.mjs")) continue;
		const text = readFileSync(join(MEASURE, entry), "utf8");
		const hit = text.match(/["']\/home\/[A-Za-z0-9._-]+/);
		if (hit) offenders.push(entry + ": " + hit[0]);
	}
	assert.deepEqual(offenders, [], "the reading hard-codes a home directory: " + offenders.join(" | "));
});
