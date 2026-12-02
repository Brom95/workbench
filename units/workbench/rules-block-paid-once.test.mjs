// Row 1.3 of rules-carry-routes-and-machine-rules-stand-alone: a standing rules block is placed once and rewritten
// in place, not composed again and appended beside itself. The journal of 2026-12-01 is what this row was written
// for: 102 lines in one hour of a codemode-only run read «rules watch: the request this run is sending was rewritten
// with the live rules text (5019 characters, added in its message part; ... instruction text 9658 -> 14677
// characters, ...)» - the same request paying the rules text a second time, over and over.
//
// Run: bun test --timeout 30000 units/workbench/rules-block-paid-once.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps } from "./index.ts";
import { machineRulesSection, markedRulesBlock, markedMachineRulesBlock, payloadWithRules, RULES_MARK_OPEN } from "./kernel.js";

const READER_RULE = "- **A rule of the reader.** The reader's own rule, as it stands in his text.\n";
const MACHINE_RULE = "- **A rule of the machine.** The minimum a run needs to work.\n";
const HARNESS_GUIDANCE = "Harness guidance: call read before guessing at a file.";

function source() {
	const home = mkdtempSync(join(tmpdir(), "paid-once-"));
	writeFileSync(join(home, "RULES.md"), READER_RULE);
	writeFileSync(join(home, "MACHINE_RULES.md"), MACHINE_RULE);
	const logs = [];
	const deps = makeDeps({ cwd: () => home, dataHome: () => home, agentHome: () => home, log: (line) => { logs.push(String(line)); } });
	return { deps, home, logs };
}

function sectionsEvent(rules) {
	return { systemPromptOptions: { sections: { rules: rules }, contextFiles: [] } };
}

const blockCount = (text) => String(text).split(RULES_MARK_OPEN).length - 1;

test("the standing text carries one marked block per watched rules text", async () => {
	const { deps, home } = source();
	const event = sectionsEvent(HARNESS_GUIDANCE);
	const outcome = await machineRulesSection(deps)(event, {});
	const text = event.systemPromptOptions.sections.rules;
	assert.equal(blockCount(text), 2, "the standing rules text does not carry one block per watched file: " + JSON.stringify({ outcome, text }));
	assert.ok(text.indexOf(join(home, "RULES.md")) !== -1, "the reader's rules text is not named in the standing text: " + text);
	assert.ok(text.indexOf(join(home, "MACHINE_RULES.md")) !== -1, "the machine rules text is not carried in the standing text: " + text);
	assert.ok(text.indexOf(HARNESS_GUIDANCE) !== -1, "the harness's own guidance was pushed out of its section: " + text);
});

test("the same composition met a second time pays no new characters", async () => {
	const { deps } = source();
	const first = sectionsEvent(HARNESS_GUIDANCE);
	await machineRulesSection(deps)(first, {});
	const afterFirst = first.systemPromptOptions.sections.rules;
	const second = sectionsEvent(afterFirst);
	const outcome = await machineRulesSection(deps)(second, {});
	assert.equal(second.systemPromptOptions.sections.rules, afterFirst, "the standing text was composed again beside itself: " + JSON.stringify({ outcome }));
	assert.notEqual(outcome, "added", "a run met with rules text that already stands was counted as paying it again: " + outcome);
});

test("a request whose system text already carries the watched blocks is rewritten in place", () => {
	const { deps } = source();
	const fresh = [markedRulesBlock(deps), markedMachineRulesBlock(deps)].join("\n\n");
	// The block the run was met with comes from an earlier reading: the mark names its own moment, and the guard
	// has to put the current text where that block stands.
	const stale = fresh.replace(/read=[^\] ]+/g, "read=2020-01-01T00:00:00.000Z");
	const standing = "Standing prompt.\n\n" + stale + "\nMore prompt text.";
	const payload = { messages: [{ role: "system", content: [{ type: "text", text: standing }] }, { role: "user", content: "work" }] };
	const before = standing.length;
	const answer = payloadWithRules(payload, fresh);
	const after = String(payload.messages[0].content[0].text).length;
	assert.ok(answer.patched, "the request was left carrying a block the machine no longer reads: " + JSON.stringify(answer));
	assert.equal(answer.action, "replaced", "the fresh text was not put into the block that already stood: " + JSON.stringify(answer));
	assert.equal(blockCount(standing), 2, "the standing text did not carry one block per watched text: " + JSON.stringify({ before }));
	assert.equal(blockCount(payload.messages[0].content[0].text), 2, "the rewritten text carries more blocks than the watched rules texts: " + payload.messages[0].content[0].text);
	assert.ok(Math.abs(after - before) < 64, "the request paid the rules text again instead of rewriting the block that stood: " + before + " -> " + after);
});

test("a watched block that stands nowhere is carried once, not pasted beside the one that stands", () => {
	const { deps } = source();
	const fresh = [markedRulesBlock(deps), markedMachineRulesBlock(deps)].join("\n\n");
	const standing = "Standing prompt.\n\n" + markedRulesBlock(deps);
	const payload = { messages: [{ role: "system", content: standing }] };
	const answer = payloadWithRules(payload, fresh);
	const text = String(payload.messages[0].content);
	assert.equal(answer.action, "added", "the machine's own block was not carried into a text that never held it: " + JSON.stringify(answer));
	assert.equal(blockCount(text), 2, "the text does not carry one block per watched rules text: " + text);
	const readerMark = text.split(RULES_MARK_OPEN).length - 1;
	assert.equal(text.split(markedRulesBlock(deps)).length - 1, 1, "the reader's block was pasted a second time: " + readerMark);
});

test("a request carrying no block answers added", () => {
	const { deps } = source();
	const fresh = markedRulesBlock(deps);
	const payload = { messages: [{ role: "system", content: "A prompt with no rules block in it." }] };
	const answer = payloadWithRules(payload, fresh);
	assert.equal(answer.action, "added", "a request carrying no rules block was not given one: " + JSON.stringify(answer));
});
