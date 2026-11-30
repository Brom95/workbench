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
import { carriesReminder, reminderChannelsOf, reminderComparison, reminderComparisonReport } from "./reminder-before-after.mjs";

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
// reminder, the reader message carries it as a block of its own (stampedUserLine, below).
function storeWith(reminderLine) {
	const dir = mkdtempSync(join(tmpdir(), "reminder-window-"));
	const sessions = join(dir, "sessions");
	mkdirSync(sessions, { recursive: true });
	const reader = reminderLine
		? JSON.stringify({ type: "message", timestamp: "2026-11-29T10:00:01.000Z", message: { role: "user", content: [{ type: "text", text: "do the work" }, { type: "text", text: RULES_REMINDER_LINE }] } })
		: userLine("2026-11-29T10:00:01.000Z", "do the work");
	const name = reminderLine ? "present.jsonl" : "absent.jsonl";
	const lines = [
		JSON.stringify({ type: "session", timestamp: "2026-11-29T10:00:00.000Z" }),
		reader,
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

// The shape the machine actually writes: rulesUserMessageReminder appends the line to the reader's message as a
// block of its own (units/workbench/kernel.js), and that is how the records hold it - read 2026-11-30 over this
// machine's own sessions, 17 user messages carrying it as their own block in the run of 2026-11-27, one each in
// the two runs of 2026-11-30. The fixture above used to glue the line onto the end of the reader's text, which no
// record of this machine looks like; row 1.1 of rules-are-complied-with-and-reconciled-at-every-boundary sighted it.
function stampedUserLine(timestamp, text) {
	return JSON.stringify({ type: "message", timestamp, message: { role: "user", content: [{ type: "text", text }, { type: "text", text: RULES_REMINDER_LINE }] } });
}

// Row 1.1 of rules-are-complied-with-and-reconciled-at-every-boundary: the reminder line is carried by a channel,
// and a record that only quotes it carries nothing. Four planted records: the line as its own block in the
// reader's message, as its own block in a tool result, in both, and one record where it appears only inside text
// a tool printed. Sorted by a search of the whole file body, that last one counted as carrying the reminder -
// which is how the window since 2026-11-30 ended up with no absent side to compare against.
//
// Red first (2026-11-30, against pi-workbench commit c57af21, before the channels existed):
//   bun test measure/reminder-before-after.test.mjs
// answered "SyntaxError: Export named 'reminderChannelsOf' not found in .../measure/reminder-before-after.mjs" -
// the reading sorted a whole file by a substring search of its body.
test("the reminder is counted by the channel it reaches, not by the file quoting it (1.1)", () => {
	const dir = mkdtempSync(join(tmpdir(), "reminder-channels-"));
	const opened = (stamped) => [
		JSON.stringify({ type: "session", timestamp: "2026-11-29T10:00:00.000Z" }),
		stamped ? stampedUserLine("2026-11-29T10:00:01.000Z", "do the work") : userLine("2026-11-29T10:00:01.000Z", "do the work"),
	];
	// A tool result carrying the line as a block of its own, and one that only quotes it inside text it printed.
	const resultCarried = (id) => JSON.stringify({
		type: "message", timestamp: "2026-11-29T10:00:02.000Z",
		message: { role: "toolResult", toolCallId: id, toolName: "codemode", content: [{ type: "text", text: "the answer" }, { type: "text", text: RULES_REMINDER_LINE }] },
	});
	const resultQuoting = (id) => JSON.stringify({
		type: "message", timestamp: "2026-11-29T10:00:02.000Z",
		message: { role: "toolResult", toolCallId: id, toolName: "codemode", content: [{ type: "text", text: "the run printed: " + RULES_REMINDER_LINE }] },
	});
	const lines = (parts) => parts.join("\n") + "\n";
	writeFileSync(join(dir, "quote-only.jsonl"), lines([...opened(false), resultQuoting("q1")]));
	writeFileSync(join(dir, "result-only.jsonl"), lines([...opened(false), resultCarried("r1")]));
	writeFileSync(join(dir, "reader-only.jsonl"), lines([...opened(true), resultQuoting("q2")]));
	writeFileSync(join(dir, "reader-and-result.jsonl"), lines([...opened(true), resultCarried("r2")]));

	const quotedChannels = reminderChannelsOf(join(dir, "quote-only.jsonl"));
	assert.equal(quotedChannels.readerMessage, false, "a reader message that carries no line was counted as carrying one");
	assert.equal(quotedChannels.toolResult, false, "a tool result that only quotes the line was counted as carried by it: " + JSON.stringify(quotedChannels));
	assert.equal(carriesReminder(join(dir, "quote-only.jsonl")), false, "a record that only quotes the line was counted as carrying the reminder");

	const resultChannels = reminderChannelsOf(join(dir, "result-only.jsonl"));
	assert.equal(resultChannels.toolResult, true, "a tool result carrying the line as its own block was not seen");
	assert.equal(resultChannels.readerMessage, false, "no line stood in the reader message, and the channel said otherwise");

	const comparison = reminderComparison({ store: dir, since: Date.parse("2026-11-01") });
	const channels = comparison.channels;
	assert.equal(channels.readerOnly.sessions, 1, "the reader-message-only window: " + JSON.stringify(channels.readerOnly));
	assert.equal(channels.readerAndResult.sessions, 1, "the reader-and-tool-result window: " + JSON.stringify(channels.readerAndResult));
	assert.equal(channels.resultOnly.sessions, 1, "the tool-result-only window: " + JSON.stringify(channels.resultOnly));
	assert.equal(channels.quoteOnly.sessions, 1, "a record that only quotes the line was put in a carrying window: " + JSON.stringify(channels.quoteOnly));
	assert.equal(channels.noLine.sessions, 0, "a ground with no bare record answered " + channels.noLine.sessions);
	assert(/channels:/.test(reminderComparisonReport(comparison)), "the report names no channel: " + reminderComparisonReport(comparison));
});
