// Row 1.4 of the-standing-rules-block-is-placed-and-counted: the reminder line is introduced only beside a
// reading that names the difference. Two planted records - one carrying the reminder in the reader's message,
// one not - are sorted into the two windows, and the numbers beside each window are read back.
//
// Red first (2026-11-29, before the measure existed): bun test measure/reminder-before-after.test.mjs answered
//   error: Cannot find module './reminder-before-after.mjs'
// - nothing in the repository compared refused work with the reminder standing and not standing.
//
//   bun test measure/reminder-before-after.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { RULES_REMINDER_LINE } from "../units/workbench/kernel.js";
import { carriesReminder, reminderComparison, reminderComparisonReport } from "./reminder-before-after.mjs";

function userLine(timestamp, text) {
	return JSON.stringify({ type: "message", timestamp, message: { role: "user", content: [{ type: "text", text }] } });
}

function refusedCall(timestamp, id, text) {
	return [
		JSON.stringify({ type: "message", timestamp, message: { role: "assistant", content: [{ type: "toolCall", id, name: "codemode", arguments: { code: "await tools.edit({ edits: [{ oldText: 'x', newText: 'y' }], path: 'a.md' })" } }] } }),
		JSON.stringify({ type: "message", timestamp, message: { role: "toolResult", toolCallId: id, toolName: "codemode", isError: true, content: [{ type: "text", text }] } }),
	];
}

// One scratch session store holding a single run: a reader message, one refused call. When asked for the
// reminder, the reader message carries it as its last line.
function storeWith(reminderLine) {
	const dir = mkdtempSync(join(tmpdir(), "reminder-window-"));
	const sessions = join(dir, "sessions");
	mkdirSync(sessions, { recursive: true });
	const readerText = reminderLine ? `do the work\n${RULES_REMINDER_LINE}` : "do the work";
	const name = reminderLine ? "present.jsonl" : "absent.jsonl";
	const lines = [
		JSON.stringify({ type: "session", timestamp: "2026-11-29T10:00:00.000Z" }),
		userLine("2026-11-29T10:00:01.000Z", readerText),
		...refusedCall("2026-11-29T10:00:02.000Z", "r1", "openspec_write: the call was refused. Nothing was written."),
	];
	writeFileSync(join(sessions, name), lines.join("\n") + "\n");
	return sessions;
}

test("a record carrying the reminder is sorted into the window carrying it", () => {
	const withLine = storeWith(true);
	const without = storeWith(false);
	assert.equal(carriesReminder(join(withLine, "present.jsonl")), true, "the reminder in a reader message was not seen");
	assert.equal(carriesReminder(join(without, "absent.jsonl")), false, "a record with no reminder was counted as carrying one");
});

test("the reading names refused work beside both the window with the reminder and the window without it (1.4)", () => {
	const withLine = storeWith(true);
	const without = storeWith(false);
	const store = mkdtempSync(join(tmpdir(), "reminder-both-"));
	mkdirSync(join(store, "a"), { recursive: true });
	mkdirSync(join(store, "b"), { recursive: true });
	writeFileSync(join(store, "a", "present.jsonl"), readFileSync(join(withLine, "present.jsonl"), "utf8"));
	writeFileSync(join(store, "b", "absent.jsonl"), readFileSync(join(without, "absent.jsonl"), "utf8"));
	const comparison = reminderComparison({ store, since: Date.parse("2026-11-01") });
	assert.equal(comparison.absent.sessions, 1, `the window without the reminder: ${JSON.stringify(comparison.absent).slice(0, 200)}`);
	assert.equal(comparison.present.sessions, 1, `the window with the reminder: ${JSON.stringify(comparison.present).slice(0, 200)}`);
	assert(comparison.absent.calls >= 1 && comparison.present.calls >= 1, "a window answered with no tool calls: " + JSON.stringify({ absent: comparison.absent.calls, present: comparison.present.calls }));
	assert(comparison.absent.refused >= 1, `the refused call in the record without the reminder was not counted: ${JSON.stringify(comparison.absent).slice(0, 300)}`);
	assert(comparison.present.refused >= 1, `the refused call in the record with the reminder was not counted: ${JSON.stringify(comparison.present).slice(0, 300)}`);
	const report = reminderComparisonReport(comparison);
	assert(report.indexOf("absent") !== -1 && report.indexOf("present") !== -1, `the report names neither window: ${report}`);
	assert(/the difference the reminder has to answer for/.test(report), `the report names no difference between the windows: ${report}`);
});
