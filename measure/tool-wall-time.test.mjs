// Rows 1.2 and 1.3 of a-job-a-run-keeps-alive-across-turns: the number the reader's item F1 asked for before the
// feature - how much of a run's wall time is spent waiting inside a tool call.
//
//   bun test --timeout 30000 measure/tool-wall-time.test.mjs
//
// The fixture is a session transcript in the shape this machine's own store holds (row 1.1): an assistant entry
// carrying a toolCall block with its call id, a toolResult entry naming that id in toolCallId, and each entry
// stamped with an ISO timestamp. Two calls wait 7.00s and 0.50s; the 2.00s between the second answer and nothing
// at all is not waiting, and the share has to say so.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readToolWaits, summarizeWaits } from "./tool-wall-time.mjs";

function entry(type, timestamp, message) {
	return JSON.stringify({ type: "message", id: "e" + Math.random().toString(36).slice(2, 8), parentId: null, timestamp, message });
}

function fixtureSession() {
	const dir = mkdtempSync(join(tmpdir(), "tool-wall-time-"));
	const lines = [
		JSON.stringify({ type: "session", version: 3, id: "fixture-session", timestamp: "2026-11-20T10:00:00.000Z", cwd: "/fixture" }),
		entry("assistant", "2026-11-20T10:00:01.000Z", { role: "assistant", content: [{ type: "toolCall", id: "call_one", name: "bash" }] }),
		entry("toolResult", "2026-11-20T10:00:08.000Z", { role: "toolResult", toolCallId: "call_one", toolName: "bash", content: [{ type: "text", text: "seven seconds of shell" }] }),
		entry("assistant", "2026-11-20T10:00:10.000Z", { role: "assistant", content: [{ type: "toolCall", id: "call_two", name: "codemode" }] }),
		entry("toolResult", "2026-11-20T10:00:10.500Z", { role: "toolResult", toolCallId: "call_two", toolName: "codemode", content: [{ type: "text", text: "half a second" }] }),
	];
	const file = join(dir, "2026-11-20T10-00-00-000Z_fixture.jsonl");
	writeFileSync(file, lines.join("\n") + "\n");
	return { dir, file };
}

test("the wait of each call, the longest one, and the share of the session that is waiting (1.2, 1.3)", () => {
	const f = fixtureSession();
	try {
		const read = readToolWaits([f.file]);
		assert.equal(read.calls, 2, "the reading found " + read.calls + " calls in a transcript that holds two");
		assert.equal(read.waitMs, 7500, "the two waits do not add up to 7500ms: " + read.waitMs);
		assert.equal(read.wallMs, 9500, "the session's wall time is not the span its entries cover: " + read.wallMs);
		assert.equal(read.longest.tool, "bash", "the longest call is not named by its tool: " + JSON.stringify(read.longest));
		assert.equal(read.longest.ms, 7000, "and not measured from the moment it was asked to the answer: " + JSON.stringify(read.longest));
		const line = summarizeWaits(read);
		assert.ok(line.includes("7.50s"), "the answer does not name the wall time spent inside a tool call: " + line);
		assert.ok(line.includes("9.50s"), "nor the wall time it is a share of: " + line);
		assert.ok(/78.9%/.test(line), "nor the share: " + line);
	} finally {
		rmSync(f.dir, { recursive: true, force: true });
	}
});


// Row 2.1 of a-job-a-run-keeps-alive-across-turns: the decision the number makes is about calls that outlive a
// turn, so the answer has to name how many calls land in each band rather than only the share.
test("the waits are counted by band, and a band above a minute is named as the one a job would live in (2.1)", () => {
	const dir = mkdtempSync(join(tmpdir(), "tool-wall-time-bands-"));
	try {
		const lines = [JSON.stringify({ type: "session", version: 3, id: "bands", timestamp: "2026-11-20T12:00:00.000Z", cwd: "/fixture" })];
		const calls = [["a", 0.5], ["b", 7], ["c", 40], ["d", 90]];
		let at = 12 * 3600;
		for (const [id, seconds] of calls) {
			at += 1;
			lines.push(entry("assistant", iso(at), { role: "assistant", content: [{ type: "toolCall", id: "call_" + id, name: "codemode" }] }));
			at += seconds;
			lines.push(entry("toolResult", iso(at), { role: "toolResult", toolCallId: "call_" + id, toolName: "codemode", content: [{ type: "text", text: "waited " + seconds }] }));
		}
		const file = join(dir, "bands.jsonl");
		writeFileSync(file, lines.join("\n") + "\n");
		const read = readToolWaits([file]);
		assert.equal(read.bands.under1s, 1, "the short call is not in its own band: " + JSON.stringify(read.bands));
		assert.equal(read.bands.from1to10s, 1, "the 7s call is not in its own band: " + JSON.stringify(read.bands));
		assert.equal(read.bands.from10to60s, 1, "the 40s call is not in its own band: " + JSON.stringify(read.bands));
		assert.equal(read.bands.over60s, 1, "and neither is the 90s one: " + JSON.stringify(read.bands));
		assert.equal(read.medianMs, 23500, "the median wait is not the middle of the four: " + read.medianMs);
		assert.equal(read.p95Ms, 90000, "the 95th percentile is not the call that outlives a minute: " + read.p95Ms);
		const line = summarizeWaits(read);
		assert.deepEqual(read.over60sByTool, [{ tool: "codemode", calls: 1, ms: 90000 }], "the long band is not named by the tool that asked it: " + JSON.stringify(read.over60sByTool));
		assert.ok(/over 60s 1/.test(line), "the answer does not print the bands: " + line);
		assert.ok(/the long band is codemode 1 call carrying 90\.00s/.test(line), "nor which tool asks the long band: " + line);
		assert.ok(/90.00s/.test(line), "nor the wall time the long band carries: " + line);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

function iso(epochSeconds) {
	return new Date(epochSeconds * 1000).toISOString();
}

test("a call that was asked and never answered is named, not counted as a wait (1.3)", () => {
	const dir = mkdtempSync(join(tmpdir(), "tool-wall-time-open-"));
	try {
		const file = join(dir, "open.jsonl");
		writeFileSync(file, [
			JSON.stringify({ type: "session", version: 3, id: "open", timestamp: "2026-11-20T11:00:00.000Z", cwd: "/fixture" }),
			entry("assistant", "2026-11-20T11:00:01.000Z", { role: "assistant", content: [{ type: "toolCall", id: "call_open", name: "codemode" }] }),
		].join("\n") + "\n");
		const read = readToolWaits([file]);
		assert.equal(read.calls, 0, "an unanswered call was counted as a wait: " + JSON.stringify(read));
		assert.equal(read.unanswered, 1, "and it is not named as a call that never came back: " + JSON.stringify(read));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
