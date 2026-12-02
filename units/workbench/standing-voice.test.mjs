// Row 1.1 of standing-rules-in-plain-english. The standing machine rules are sent to every run on this
// machine, and a run answers in the voice of the text it is given. Today that text calls a tool a tool,
// calls an action the act, calls a decision the reader's word, and tells the story of an old bug inside
// the rule that a measurement once settled. The reader's word of 2026-11-26 is that this is bad English
// and is to be removed. The guard below is what keeps it removed.
// Run: bun test units/workbench/standing-voice.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, default as activate } from "./index.ts";

// Words the standing text invents for things the harness already names: a tool, an action, a decision,
// evidence. Each entry is the phrase and the plain word it stands for.
const FIGURATIVE = [
	[/\bdoors?\b/i, "a tool is called a door"],
	[/\bthe act\b/i, "an action is called the act"],
	[/\bhands? (?:a|the) (?:session|run)\b|whose hand/i, "a decision is attributed to a hand"],
	[/the reader'?s word|the reader'?s words/i, "a decision is called the reader's word"],
	[/\bMeasured 20\d\d-/, "a rule carries a dated incident story"],
	[/[\u00ab\u00bb]/, "a quotation uses guillemets instead of ordinary quotation marks"],
];

// Row 1.2: the same voice reaches a run through the repository instruction files too, so the guard reads
// them with the standing rules. The machine-wide text named here is the live rules text the extension reads from
// its own home (row 2.1 of the-standing-rules-come-from-a-file-the-extension-re-reads); the copy this change
// retired at ~/.pi/agent/AGENTS.md stood in that slot before it, and nothing unique moved out of it.
// Row 1.3 of the-workbench-extension-installs-on-any-machine: the machine's own rules text is not part of what
// this repository ships, so these guards read only the instruction files the checkout carries. The live rules text
// is guarded by the live-rig-check reading (since removed with the measure directory), which names the path it looked at and fails when it is missing.
// The pibot unit's rules file was removed on the reader's word of 2026-12-02 («Удали без изменения, он просто
// не нужен»); these guards read the instruction files the checkout still carries.
// Row 1.3: a session also reads the description of every tool it is offered and the message written at its
// start. Text there is copied by the session the same way the rules are, so the same word test reads them.
const TOOL_NAME_WORDS = [/\bdoors?\b/i];

async function composedModeMessage() {
	const handlers = {};
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [],
		getActiveTools: () => [],
		setActiveTools: () => undefined,
	};
	activate(pi, makeDeps({ log: () => {} }));
	for (const handler of handlers.before_agent_start || []) {
		const out = await handler({ messageType: "user", prompt: "run 1" }, { cwd: mkdtempSync(join(tmpdir(), "standing-voice-no-root-")) });
		if (out && out.message && String(out.message.customType || "").indexOf("mode") >= 0) return String(out.message.content);
	}
	return "";
}

test("a tool description and the run-start message name a tool, not a tool (1.3)", async () => {
	const registered = buildTools(makeDeps({ log: () => {} }));
	const hits = [];
	for (const tool of registered) {
		for (const p of TOOL_NAME_WORDS) {
			const description = String((tool && tool.description) || "");
			const at = description.search(p);
			if (at >= 0) hits.push("description of " + tool.name + ": " + JSON.stringify(description.slice(Math.max(0, at - 40), at + 60)));
		}
	}
	const message = await composedModeMessage();
	for (const p of TOOL_NAME_WORDS) {
		const at = message.search(p);
		if (at >= 0) hits.push("run-start message: " + JSON.stringify(message.slice(Math.max(0, at - 60), at + 60)));
	}
	console.log("tool descriptions naming a tool today: " + hits.length + "; message characters: " + message.length);
	assert(hits.length === 0, "text a session reads still calls a tool a tool:\n" + hits.join("\n"));
});




// Row 1.1 of the-readers-rules-stand-in-the-one-rules-text-in-their-own-words. The reader's word of 2026-11-28:
// a rule he proposes goes into the one rules text, in the shape he gave it, and the file is re-read after it is
// written and after a summary. A rule folded into another rule's sentence is not that: nothing can show the next
// reader that it stands.

// The reader's rule of 2026-11-28 was rewritten the same day from one drafting pass to two - a first draft read as an
// editor, a second draft written from that reading and read once more as a proofreader - which added 98 characters: the
// composition measures 10811 with it (measured 2026-11-28 with bun -e over standingMachineRules()), so the bound moved
// 10800 -> 10900. Row 4.3 of the-rules-and-tools-are-measured-then-cut merged two rules that answered one question -
// a check whose verdict changes is a defect, and a test a constant change breaks - and dropped a sentence about where
// the reader's rules go that a later rule already carried: the composition measures 10756 characters today, 55 less,
// and the bound stays 10900 so a rule added back in its old shape still has to move it on purpose.
// Row 4.1 added the reader's rule of 2026-11-28 that a long task goes into a background run while the run keeps
// working: the composition measures 11200 characters (measured 2026-11-28 with bun -e over standingMachineRules()),
// 444 more on every request of every project, so the bound moved 10900 -> 11300.
// The reader's words of 2026-11-29 - a message to him is not a structured report, and every message is drafted twice
// with both drafts written down - stand as their own rules, and the rule about a moved rule was rewritten to name the
// held reading rather than a per-change patch. The composition measures 11714 characters (measured 2026-11-29 with
// bun -e over standingMachineRules()), so this bound moves 11300 -> 11800 on purpose.
// The reader's word of the same day - a test is fast, and a case that takes minutes is a defect in the case -
// is folded into the red-first rule instead of standing as its own block: the composition measures 11934
// characters (measured 2026-11-29 with bun -e over standingMachineRules()), so the bound moves 11800 -> 12000.
// The same day the reader asked that a run be faster, and the foreground-bound sentence was folded into the
// long-task rule: the composition measures 12170 characters (measured 2026-11-29 with bun -e over
// standingMachineRules()), 170 more, so the bound moves 12000 -> 12300.


// Row 4.1 of the-rules-and-tools-are-measured-then-cut: the standing rules are to carry the ladder a run walks
// before it writes code and the list of what is never cut for brevity. Written before the rule exists, so it
// fails now.


// Row 4.2 of the same change: a report names what was skipped or not checked in the same sentences that name
// what is unfinished. Written before the sentence exists.
