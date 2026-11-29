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
import { buildTools, makeDeps, rulesReading, default as activate } from "./index.ts";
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
// them with the standing rules. The machine-wide text named here is the live rules text the extension reads from
// its own home (row 2.1 of the-standing-rules-come-from-a-file-the-extension-re-reads); the copy this change
// retired at ~/.pi/agent/AGENTS.md stood in that slot before it, and nothing unique moved out of it.
const MACHINE_RULES = rulesReading(makeDeps());
const INSTRUCTION_FILES = [
	"<workspace>/pibot_project/pibot/AGENTS.md",
	"<workspace>/pibot_project/pi-workbench/AGENTS.md",
	MACHINE_RULES.livePath,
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

// The rules the rewrite must still state. A plain rewrite is not a shorter one by deletion.
const NAMED_RULES = [
	[/openspec/i, "work goes through the OpenSpec workflow"],
	[/codemode|searchTools|ALL_TOOLS/, "a deferred tool is reached from the script, and a ready-made tool comes before a shell"],
	[/written in English/, "documentation and code are written in English"],
	// the session-analysis policy left the standing rules on 2026-12-03 at the reader's word: the analysis run is kernel work the reader chooses to start, not a rule every run is greeted with. It stays a requirement of the agent-tool-review spec.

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

// Row 1.1 of the-readers-rules-stand-in-the-one-rules-text-in-their-own-words. The reader's word of 2026-11-28:
// a rule he proposes goes into the one rules text, in the shape he gave it, and the file is re-read after it is
// written and after a summary. A rule folded into another rule's sentence is not that: nothing can show the next
// reader that it stands.
test("the rules the reader proposed stand as entries of their own (1.1)", () => {
	const standing = standingMachineRules();
	const leads = [
		"When tools related to the workbench return errors or do not work, start fixing them immediately.",
		"A rule the reader proposes goes into this one rules text, in the shape he gave it, and is re-read.",
	];
	const missing = leads.filter((lead) => standing.indexOf(lead) < 0);
	assert(missing.length === 0, "a rule the reader proposed does not stand as an entry of its own in the standing rules: " + JSON.stringify(missing) + " - the composed text carries " + standing.length + " characters.");
	assert(standing.indexOf("is chased in that run, and a tool") < 0, "the reader's rule about a broken tool was folded into the sentence of another rule instead of standing as an entry of its own");
});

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
test("the standing rules stay under the character bound they are measured against (1.1)", () => {
	const standing = standingMachineRules();
	// Row 1.1 set this bound after the rewrite, against the figure the case above printed before it: the standing
	// text measured 8546 characters with the incident stories and the invented vocabulary inside it, 4504 after the
	// rewrite. The bound sits just above the figure the composition holds today, so a rule added back in its old
	// shape has to move the bound on purpose rather than by accident. Row 1.2 of a-readers-message-becomes-work-or-a-
	// rule moved it from 4600 to 4950: the routing sentence costs 270 characters and the composition measures 4839
	// (measured 2026-11-26 with bun -e over standingMachineRules()), folded into the workflow rule it belongs to
	// rather than added as a new numbered block. Row 2.2 of a-python-tool-shaped-like-bash folded a second sentence of
	// 77 characters into the same rule - python reaches this machine through python, not a shell here-document -
	// and the composition measures 4916 with it (measured 2026-11-26, same command), so the bound did not move: the
	// alternative, a ninth numbered block, measured 5198 and would have cost 248 more characters on every request of
	// every project for the same sentence. Row 3.4 of the same change took the tool name back out: the tool surface
	// budget of the other repository refuses a hidden tool name inside composed standing text, and a run reaches the
	// python tool through the catalog line the run-start message already carries. The sentence in plain words - python
	// here runs through a script tool this session lists - measures 4925 (measured 2026-11-27, same command), still
	// inside this bound.
	// Row 2.5 of the-session-analysis-names-what-keeps-repeating moved this bound 4950 -> 5150 on 2026-11-27, for the
	// reason the row quotes: two habits measured over five session records (109 grouped failures over 1770 script
	// calls, 25 of them a script dying on its own quoting and 10 an edit refused for want of a read) had to reach
	// every project, and the carrier that reaches every project is this composed text. Folded into rule 6 rather than
	// added as an eighth block, the pair measures 185 characters (measured with bun -e over standingMachineRules()).
	// The bound moved from 5150 to 7400 because the text the agent home carried separately - its own two rules and
	// the report rule, 2653 characters in ~/.pi/agent/AGENTS.md - now stands inside the one text the extension
	// reads from its own home, so a run is greeted with 7166 characters instead of 5110 composed plus 2653 greeted.
	// The reader's word of 2026-11-27 - a run answers him when he asks what it is doing, and only then takes the
	// work back up - is a rule every project has to be handed, so its carrier is this text. Added as its own
	// numbered rule it measures 322 characters (measured with bun -e over standingMachineRules()) and the
	// composition measures 7490 with it, so this bound moves 7400 -> 7500 on purpose rather than by accident.
	// Row 1.2 of the-rules-file-is-one-file-in-the-agent-home moved the machine's appended text into the one rules text the
	// extension reads: the appended block measured 576 characters and the composed rules 7490 - 8066 characters paid
	// across two texts - and the compiled file measures 8032 (measured 2026-11-27 with bun -e over
	// standingMachineRules(), and by units/workbench/compile-agent-rules.mjs on the machine itself: 7491 base characters,
	// 14 lines folded into the rules that already carried them, 8 kept as new numbered rules). The bound moves
	// 7500 -> 8100 naming those figures: the text is one file now, and what was removed is a duplicate rules text under
	// the state home and a second block every request paid for, not a rule.
	// Row 3.2 of a-rules-rewrite-hands-back-a-wrapper-not-a-request moved this bound 8100 -> 8600 on 2026-11-28, for
	// the reason the row quotes: two rules the reader asked for that day joined the one text every project is
	// handed - a check whose verdict changes between runs is a defect in the check (438 characters) and a test that
	// a constant change breaks is a bad test (442) - and the red-first rule was reworded to say where red-first
	// belongs, 1290 -> 1149 characters. Measured with bun -e over standingMachineRules() on the machine's own rules
	// text, the composition stands at 8486 with all of it: 386 over the old bound, so the bound moves naming those
	// figures rather than by accident. What this case guards is a cost the agent-tool-review requirement 'The cost
	// of the rules text is stated where it is paid' is written to keep honest - the number of characters every
	// request of every project pays - not a value inside a function the rules rewrite happens to touch.
	// Row 1.1 and 1.3 of a-finished-change-archives-itself moved this bound 8600 -> 9200 on 2026-11-28, for the
	// reason that change's rows quote: the reader asked that the agent archive its own finished changes and
	// restart its own process. The archive step was folded into the workflow rule that already carries the
	// pipeline - 296 characters, no new block - and the restart rule stands as its own rule at 368 characters.
	// Measured with bun -e over standingMachineRules() on the machine's own rules text, the composition stands
	// at 9149 with both, 549 over the old bound.
	assert(standing.length < 12300, "the standing text costs " + standing.length + " characters on every request of every project on this machine; the bound is 12300 (the text measured 8546 before the rewrite, 4925 before the two habits the session review named, 7166 once the agent home's own rules moved into the text the extension reads from its own home, 8486 with the two rules the reader asked for on 2026-11-28, 9149 with the archive step and the restart rule, 9347 with the explore step the reader named the same day - 198 characters folded into the workflow rule it belongs to rather than a block of its own, measured with bun test over this file on 2026-11-28, 9388 with the standing archive consent folded into the same sentence, and 9573 with the rule that a record under archive is not edited afterwards - 185 characters folded into the workflow rule that already carries the pipeline, measured with bun test over this file on 2026-11-28, which is why the bound moved 9400 -> 9650 naming that figure rather than by accident; and 9875 with the reader's rule of 2026-11-28 that a tool this machine's own extension provides, answering an error, an empty answer or nothing at all, is repaired at once - 255 characters folded into the rule that already chases a sighted failure rather than a block of its own, measured with bun -e over standingMachineRules() on 2026-11-28, which is why the bound moved 9650 -> 9900; and 10399 with the reader's two rules of 2026-11-28 standing as entries of their own - the rule about a broken tool taken back out of the sentence it had been folded into, and the rule about where a proposed rule goes - 524 characters that a fold would have saved, measured with bun -e over standingMachineRules() on 2026-11-28, which is why the bound moved 9900 -> 10500; and 10713 with the reader's rule of 2026-11-28 that a message to him is drafted, proofread and only then sent - 314 characters, measured with bun -e over standingMachineRules() on 2026-11-28, which is why the bound moved 10500 -> 10800; then 10756 after the two rules row 4.3 merged into one, and 11200 today with the reader's rule that a long task goes into a background run while the run keeps working - read over the 38629 model requests this machine holds in its own session records (measured 2026-11-28 with bun measure/session-scan.mjs --behaviour), 415493524 characters across this machine, 432644800 at today's figure's runs)");
});

// Row 2.5 of the-session-analysis-names-what-keeps-repeating, and the reader's word of 2026-11-27 that a plugin
// behaviour has to work in every project. The carrier is the text this extension composes for every run on the
// machine, not one repository's rules file. Measured the same day over five session records of this project
// (python3 measure/wrapper-call-scan.py <session.jsonl> --top 60 --show-failures): 109 grouped failures over 1770
// script calls, of which 25 were a script dying on its own quoting and 10 an edit refused because the file had been
// looked at through the shell rather than read with the read tool.
test("the two habits the session review cost the most calls arrive in the rules every project is handed", () => {
	const standing = standingMachineRules();
	assert(standing.indexOf("write it into a file and pass the path") >= 0, "the composed standing rules carry no recipe for long text: " + standing.length + " characters of rules were composed");
	assert(standing.indexOf("is read with the read tool first") >= 0, "the composed standing rules carry no rule that an edit follows a read: " + standing.length + " characters");
});

test("a habit meant for every project is not kept a second time in this repository's own rules file", () => {
	const agents = readFileSync(new URL("../../AGENTS.md", import.meta.url), "utf8");
	assert(agents.indexOf("write it into a file and pass the path") < 0, "the recipe is copied into this repository's rules file while the composed rules already carry it");
	assert(agents.indexOf("is read with the read tool") < 0, "the edit-follows-a-read rule is copied into this repository's rules file while the composed rules already carry it");
});

// Row 4.1 of the-rules-and-tools-are-measured-then-cut: the standing rules are to carry the ladder a run walks
// before it writes code and the list of what is never cut for brevity. Written before the rule exists, so it
// fails now.
test("the standing rules carry the ladder a run walks before writing code (4.1)", () => {
	const standing = standingMachineRules();
	assert(standing.indexOf("does this need to exist at all") >= 0, "the ladder has no first rung: " + standing.length + " characters of rules were composed");
	assert(standing.indexOf("already in this code") >= 0, "the ladder skips the rung that asks whether the code already does it");
	assert(standing.indexOf("the standard library or the platform") >= 0, "the ladder skips the rung of the language and the platform");
	assert(standing.indexOf("a dependency already installed") >= 0, "the ladder skips the rung of the installed dependency");
	assert(standing.indexOf("one line") >= 0, "the ladder skips the one-line rung");
	assert(standing.indexOf("the minimum that works") >= 0, "the ladder has no last rung");
	assert(standing.indexOf("never cut for brevity") >= 0, "the standing rules carry no list of what is never cut");
	assert(standing.indexOf("validation at a trust boundary") >= 0, "the never-cut list omits validation at a trust boundary");
	assert(standing.indexOf("prevents data loss") >= 0, "the never-cut list omits error handling that prevents data loss");
	assert(standing.indexOf("accessibility") >= 0, "the never-cut list omits accessibility");
	assert(standing.indexOf("what the reader asked for") >= 0, "the never-cut list omits what the reader asked for");
	assert(standing.indexOf("names the rung it passed") >= 0, "the ladder rule says nothing about a run that takes a lower rung");
});


// Row 4.2 of the same change: a report names what was skipped or not checked in the same sentences that name
// what is unfinished. Written before the sentence exists.
test("every report to the reader names what was skipped or not checked (4.2)", () => {
	const standing = standingMachineRules();
	assert(standing.indexOf("names what was skipped or not checked") >= 0, "the report rule carries no sentence about what was skipped or not checked: " + standing.length + " characters");
});
