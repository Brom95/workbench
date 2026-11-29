// Row 1.5 of the-standing-rules-block-is-placed-and-counted: a whole standing block goes back into a run only
// when an event retires what the run held, and the reading tells whether a re-send had an event beside it.
//
//   bun test measure/rules-resend-payments.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readResendPayments, readResendSession } from "./rules-resend-payments.mjs";

const MARK = "[[pi-workbench:rules]] whole standing block [[/pi-workbench:rules]]";

function line(entry) { return JSON.stringify(entry); }

test("a block re-sent after a compaction is accounted for, and one re-sent with no event beside it is named", () => {
	const dir = mkdtempSync(join(tmpdir(), "rules-resend-"));
	// A run whose history was compacted: the summary the extension wrote carries the block back.
	const withEvent = join(dir, "with-event.jsonl");
	writeFileSync(withEvent, [
		line({ type: "session", timestamp: "2026-11-29T10:00:00.000Z" }),
		line({ type: "message", timestamp: "2026-11-29T10:00:01.000Z", message: { role: "system", content: MARK } }),
		line({ type: "compaction", timestamp: "2026-11-29T10:00:02.000Z", summary: "kept work" + MARK }),
		line({ type: "message", timestamp: "2026-11-29T10:00:03.000Z", message: { role: "assistant", content: "on" } }),
	].join("\n") + "\n");
	// A run that got the whole block again with nothing in its record retiring the held text.
	const bare = join(dir, "bare.jsonl");
	writeFileSync(bare, [
		line({ type: "session", timestamp: "2026-11-29T11:00:00.000Z" }),
		line({ type: "message", timestamp: "2026-11-29T11:00:01.000Z", message: { role: "system", content: MARK } }),
		line({ type: "custom_message", customType: "workbench-rules", timestamp: "2026-11-29T11:00:02.000Z", message: { role: "system", content: MARK } }),
	].join("\n") + "\n");
	const one = readResendSession(withEvent);
	assert.equal(one.payments, 1, "the re-send carried by the compaction was not counted: " + JSON.stringify(one));
	assert.equal(one.accounted, 1, "the re-send was not accounted for by the compaction: " + JSON.stringify(one));
	const two = readResendSession(bare);
	assert.equal(two.payments, 1, "the second block was not counted: " + JSON.stringify(two));
	assert.equal(two.unaccounted, 1, "a re-send with no event beside it was not reported: " + JSON.stringify(two));
	const read = readResendPayments([withEvent, bare]);
	assert.equal(read.payments, 2, "the window total of re-sends: " + JSON.stringify(read));
	assert.equal(read.unaccounted, 1, "the window names the unexplained re-send: " + JSON.stringify(read));
});

test("a run re-met with the same standing block pays nothing extra", () => {
	const dir = mkdtempSync(join(tmpdir(), "rules-resend-quiet-"));
	const file = join(dir, "quiet.jsonl");
	// Two model requests carrying the standing text, no compaction, no re-send entry.
	writeFileSync(file, [
		line({ type: "session", timestamp: "2026-11-29T12:00:00.000Z" }),
		line({ type: "message", timestamp: "2026-11-29T12:00:01.000Z", message: { role: "system", content: "instructions " + MARK } }),
		line({ type: "message", timestamp: "2026-11-29T12:00:02.000Z", message: { role: "assistant", content: "working" } }),
		line({ type: "message", timestamp: "2026-11-29T12:00:03.000Z", message: { role: "assistant", content: "still working" } }),
	].join("\n") + "\n");
	const one = readResendSession(file);
	assert.equal(one.payments, 0, "an unchanged run was charged a re-send it never made: " + JSON.stringify(one));
	assert.equal(one.events, 0, "the run reported events it did not have: " + JSON.stringify(one));
});
