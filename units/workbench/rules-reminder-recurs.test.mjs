// Row 1.5 of rules-are-complied-with-and-reconciled-at-every-boundary. The reader's word of 2026-11-30:
// «Нам необходимо регулярно напоминать агенту сверять свои действия с правилами, а правила у него всегда в
// контексте». Today the reminder line rides only on the reader's message and reaches the run once; it must
// recur during the work, at a named interval, and it must carry no copy of the rules text with it.
//
//   bun test units/workbench/rules-reminder-recurs.test.mjs

import test from "node:test";
import assert from "node:assert/strict";

import { RULES_REMINDER_LINE, RULES_REMINDER_INTERVAL_CALLS, rulesStepReminder } from "./kernel.js";

function drive(handler, count) {
  const patches = [];
  for (let i = 1; i <= count; i++) {
    const out = handler.onToolResult({
      toolName: "bash",
      toolCallId: "call-" + i,
      content: [{ type: "text", text: "output of call " + i }],
      structuredContent: { call: i },
      isError: false,
    });
    if (out) patches.push(out);
  }
  return patches;
}

test("the reminder reaches the run again during the work, not only at the reader's message", () => {
  assert.equal(typeof rulesStepReminder, "function", "kernel.js must export rulesStepReminder");
  const handler = rulesStepReminder({ log: () => {} });
  const interval = RULES_REMINDER_INTERVAL_CALLS;
  assert.ok(Number.isInteger(interval) && interval >= 2 && interval <= 20, "the interval must be a named small number");
  const patches = drive(handler, interval * 2 + 1);
  assert.equal(patches.length, 2, "the reminder stands at the interval twice over " + (interval * 2 + 1) + " calls");
});

test("what the reminder adds is the line alone, and the result keeps what it carried", () => {
  const handler = rulesStepReminder({ log: () => {} });
  const interval = RULES_REMINDER_INTERVAL_CALLS;
  const patches = drive(handler, interval);
  assert.equal(patches.length, 1);
  const patch = patches[0];
  const blocks = patch.content;
  assert.ok(Array.isArray(blocks), "a patch must carry the content it replaces");
  assert.equal(blocks[0].text, "output of call " + interval, "the tool's own output stands first");
  assert.equal(blocks[blocks.length - 1].text, RULES_REMINDER_LINE, "the reminder is the last block");
  assert.equal(blocks.length, 2, "the reminder is one block - no rule text, no list of matching rules");
  assert.deepEqual(patch.structuredContent, { call: interval }, "structured content is kept, because dropping it would lose the tool's answer");
  assert.equal(blocks[blocks.length - 1].text.length, RULES_REMINDER_LINE.length);
});
