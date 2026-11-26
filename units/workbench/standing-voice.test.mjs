// Row 1.1 of standing-rules-in-plain-english. The standing machine rules are sent to every run on this
// machine, and a run answers in the voice of the text it is given. Today that text calls a tool a door,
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
import { standingMachineRules } from "./index.ts";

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
// them with the standing rules. They are named absolutely because one of them is not in any repository.
const INSTRUCTION_FILES = [
	"<workspace>/pibot_project/pibot/AGENTS.md",
	"<workspace>/pibot_project/pi-workbench/AGENTS.md",
	"~/.pi/agent/AGENTS.md",
];

test("the instruction files carry the routing rule beside the standing rules (1.2)", () => {
	const missing = INSTRUCTION_FILES.filter((path) => !/reader (?:message|sends)/i.test(readFileSync(path, "utf8")));
	assert(missing.length === 0, "the routing rule is missing from: " + missing.join(", ") + " - a message the reader sends during work is to become a row in an open change, a rule in a rules file, or a new change proposal.");
});

test("the repository instruction files carry no invented vocabulary either (1.2)", () => {
	const hits = [];
	for (const path of INSTRUCTION_FILES) {
		const text = readFileSync(path, "utf8");
		for (const [p, what] of FIGURATIVE) {
			const at = text.search(p);
			if (at >= 0) hits.push(path + ": " + what + " -> " + JSON.stringify(text.slice(at, at + 70)));
		}
	}
	assert(hits.length === 0, "an instruction file still speaks in invented words:\n" + hits.join("\n"));
});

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

test("a tool description and the run-start message name a tool, not a door (1.3)", async () => {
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
	console.log("tool descriptions naming a door today: " + hits.length + "; message characters: " + message.length);
	assert(hits.length === 0, "text a session reads still calls a tool a door:\n" + hits.join("\n"));
});

// The rules the rewrite must still state. A plain rewrite is not a shorter one by deletion.
const NAMED_RULES = [
	[/openspec/i, "work goes through the OpenSpec workflow"],
	[/codemode|searchTools|ALL_TOOLS/, "a deferred tool is reached from the script, and a ready-made tool comes before a shell"],
	[/written in English/, "documentation and code are written in English"],
	[/session analysis/i, "a finished change is followed by an offer of a session analysis"],
	[/search the internet|internet search/i, "a research step searches beyond the checkout"],
	[/red/, "a test fails before the code that turns it green"],
	[/backtick|template literal|here-?document/i, "a script is passed as written, so its quoting belongs to the writer"],
	[/AGENTS\.md/, "how a run behaves is written in AGENTS.md or the standing text"],
	[/queued|backlog/i, "queued work is a change, not a line in a file"],
	[/reader (?:message|sends)/i, "a message the reader sends during work becomes a row in an open change, a rule in a rules file, or a new change proposal"],
];

test("the standing rules carry no invented vocabulary (1.1)", () => {
	const standing = standingMachineRules();
	console.log("standing text length now: " + standing.length);
	const found = FIGURATIVE.filter(([p]) => p.test(standing)).map(([, what]) => what);
	assert(found.length === 0, "the standing rules still speak in invented words: " + found.join("; ") + ".\nRead back: " + standing.slice(0, 400));
});

test("the standing rules still name every policy they name today (1.1)", () => {
	const standing = standingMachineRules();
	const missing = NAMED_RULES.filter(([p]) => !p.test(standing)).map(([, what]) => what);
	assert(missing.length === 0, "the rewrite dropped a rule instead of restating it: " + missing.join("; "));
});

test("the standing rules stay under the character bound they are measured against (1.1)", () => {
	const standing = standingMachineRules();
	// Row 1.1 set this bound after the rewrite, against the figure the case above printed before it: the standing
	// text measured 8546 characters with the incident stories and the invented vocabulary inside it, 4504 after the
	// rewrite. The bound sits just above the figure the composition holds today, so a rule added back in its old
	// shape has to move the bound on purpose rather than by accident. Row 1.2 of a-readers-message-becomes-work-or-a-
	// rule moved it from 4600 to 4950: the routing sentence costs 270 characters and the composition measures 4839
	// (measured 2026-11-26 with bun -e over standingMachineRules()), folded into the workflow rule it belongs to
	// rather than added as a new numbered block. Row 2.2 of a-python-door-shaped-like-bash folded a second sentence of
	// 77 characters into the same rule - python reaches this machine through python_run, not a shell here-document -
	// and the composition measures 4916 with it (measured 2026-11-26, same command), so the bound did not move: the
	// alternative, a ninth numbered block, measured 5198 and would have cost 248 more characters on every request of
	// every project for the same sentence. Row 3.4 of the same change took the tool name back out: the tool surface
	// budget of the other repository refuses a hidden tool name inside composed standing text, and a run reaches the
	// python tool through the catalog line the run-start message already carries. The sentence in plain words - python
	// here runs through a script tool this session lists - measures 4925 (measured 2026-11-27, same command), still
	// inside this bound.
	assert(standing.length < 4950, "the standing text costs " + standing.length + " characters on every request of every project on this machine; the bound is 4950 (the text measured 8546 before the rewrite, 4569 before the routing sentence)");
});
