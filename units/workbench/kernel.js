// The workbench kernel: the machine rules text, the home it lives in, and the composition of the standing rules a
// run is greeted with. It stands apart from the tools the workbench produced - the verbs over this project's OpenSpec
// - so that a change to what the machine watches and a change to a verb do not land in one file
// (row 1.1 of the-workbench-kernel-stands-apart-from-what-it-produced). It names no verb and imports no verb code.

import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// What the kernel needs from the machine: less than the extension's whole dependency shape, so the kernel can be
// read, tested and rewritten without the verb code in view.
// RulesSource - what the kernel needs from the machine: dataHome, sourceRoot, readFile, writeFile, mkdir, log.
// The extension's own dependency shape satisfies it; nothing here reaches for more.

// The source a call gets when nothing is handed to it: the same home and the same source root the extension uses.
export function defaultRulesSource() {
	const sourceRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
	const dataHome = process.env.XDG_DATA_HOME || join(homedir(), ".local", "share");
	return {
		dataHome: () => dataHome,
		agentHome: () => process.env.PI_CODING_AGENT_DIR || join(homedir(), ".pi", "agent"),
		sourceRoot: () => sourceRoot,
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, content) => writeFileSync(p, content),
		stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
		mkdir: (p) => mkdirSync(p, { recursive: true }),
		log: (line) => console.error(line),
	};
}
// Row 1.1 of the-machine-rules-come-from-the-extension: the standing machine rules are composed here instead of read
// from a file some installer copied into the machine beforehand. The section name becomes the tag pi renders
// (<machine_rules> ... </machine_rules>), so it must match /^[a-z][a-z0-9_-]*$/ and cannot be "preamble"
// (dist/core/system-prompt.js line 7). The empty composition below is the state row 1.1's Verify line asks to measure
// first: a test that prints "standing text: 0 characters" says the composition was not skipped by accident.
export const MACHINE_RULES_SECTION = "machine_rules";
// The section pi itself renders as <rules>: the harness's own tool guidance lives there, and since row 1.6 of
// the-standing-rules-block-is-placed-and-counted the standing rules block is carried inside it.
export const HARNESS_RULES_SECTION = "rules";

// A rules section carrying the standing block: the harness's own text with a marked block rewritten in place,
// or the block appended after it when none stands. With no harness text at all the block is the whole section,
// so a run is never met with no rules.
export function carryBlockInRulesSection(harnessText, block) {
	const body = String(harnessText || "");
	const fresh = String(block || "").replace(/^\s+|\s+$/g, "");
	if (fresh === "") return body;
	const open = body.indexOf(RULES_MARK_OPEN);
	if (open === -1) return body === "" ? fresh : body.replace(/\s+$/, "") + "\n\n" + fresh;
	const closeAt = body.indexOf(RULES_MARK_CLOSE, open);
	const end = closeAt === -1 ? body.length : closeAt + RULES_MARK_CLOSE.length;
	return body.slice(0, open) + fresh + body.slice(end);
}

// The marked standing block wherever it stands in a system text, rewritten in place. This is the half the
// request guard needs once the block lives inside another section: the wrapper around it and the text beside
// it are not touched.
export function replaceMarkedRulesBlock(text, fresh) {
	const body = String(text || "");
	const start = body.indexOf(RULES_MARK_OPEN);
	if (start === -1) return { patched: false, text: body };
	const closeAt = body.indexOf(RULES_MARK_CLOSE, start);
	const end = closeAt === -1 ? body.length : closeAt + RULES_MARK_CLOSE.length;
	const held = String(fresh || "").replace(/^\s+|\s+$/g, "");
	const next = body.slice(0, start) + held + body.slice(end);
	if (next === body) return { patched: false, text: body };
	return { patched: true, text: next };
}

// Whether the composition still carries the section the extension used to add on its own.
// A section of a composed system text, with the standing block carried inside it and the text already there
// left in place: the harness's own guidance keeps its seat and the marked block is rewritten or appended
// beside it. Nothing is patched when the section already carries exactly this block.
export function carryBlockInSectionOfSystemText(text, name, fresh) {
	const body = String(text || "");
	const open = "<" + name + ">";
	const close = "</" + name + ">";
	const start = body.indexOf(open);
	if (start < 0) return { patched: false, text: body };
	const end = body.indexOf(close, start);
	if (end < 0) return { patched: false, text: body };
	const inner = body.slice(start + open.length, end);
	const composed = carryBlockInRulesSection(inner, fresh);
	if (composed === inner) return { patched: false, text: body };
	return { patched: true, text: body.slice(0, start) + open + composed + close + body.slice(end + close.length) };
}

export function hasOwnRulesSection(sections) {
	const own = sections && sections[MACHINE_RULES_SECTION];
	return typeof own === "string" && own.trim() !== "";
}
// Row 1.1 of the-machine-rules-come-from-the-extension: the standing machine rules are composed here rather than
// copied into the machine by an installer. The blocks below are the numbered rules; the two paragraphs rule 1 used
// to carry about this machine's tool surface are gone (row 1.2), because the run-start message above reports the mode,
// the hidden tool names and the counts of this very process, live and current by construction. What stays is policy:
// the way to a tool the session was not shown is named, and asking it comes before a shell. pi renders a custom section as <machine_rules> newline content newline </machine_rules>,
// diffs the sections a model already has against the desired ones, and patches only the part that changed
// (dist/core/system-prompt.js lines 106-136); a section name must match the pattern in that file's line 7 and cannot
// be "preamble". tools/agent-extensions/tool-surface-budget.test.mjs measures what this text costs every request of
// every project on this machine, and prints the number against its bound.
// The machine rules text is data the extension reads, not constants in its source (rows 1.1 to 1.4 of
// the-standing-rules-come-from-a-file-the-extension-re-reads). The repository ships a default under rules/ as
// source, reviewed like source; the live text every run is greeted with stands in the home the installed extension
// owns - under the machine's data home - and is read afresh at every run start with nothing cached between runs.
// A rule a run rewrites goes into the live text, and the shipped default is what a fresh install seeds from.
// Two names, because the default and the live text are different things: the default is reviewed like source and
// lives in the repository, the live text is what the reader edits and lives in the agent home.
const LIVE_RULES_FILE_NAME = "RULES.md";

// Row 1.1 of the-rules-file-is-one-file-in-the-agent-home, on the reader's word of 2026-11-27: the file with the
// rules stands in the agent home - the directory the machine already keeps its settings, packages and skills in
// (PI_CODING_AGENT_DIR, default ~/.pi/agent) - so the reader opens one file where the machine's own things are,
// instead of a file named for the extension under a state home.
function envValueOf(deps, name) {
	const reader = deps && typeof deps.envValue === "function" ? deps.envValue : null;
	if (reader !== null) return String(reader(name) || "");
	if (typeof process === "undefined" || !process.env) return "";
	return String(process.env[name] || "");
}

export function agentHomeOf(deps) {
	if (typeof deps.agentHome === "function") return String(deps.agentHome());
	// A machine that hands no agent home still has one: the same order pi itself resolves it in.
	const named = String(envValueOf(deps, "PI_CONFIG_DIR") || envValueOf(deps, "PI_CODING_AGENT_DIR"));
	if (named !== "") return named;
	const home = String(envValueOf(deps, "HOME"));
	return home === "" ? join(".pi", "agent") : join(home, ".pi", "agent");
}

export function liveRulesPathOf(deps) {
	// Row 3.1 of the-rules-and-tools-are-measured-then-cut: the arms gate has to greet a run with a candidate rules text while every other part of the machine stays as it is, so the live file can be named from the environment. Nothing else names it.
	const named = envValueOf(deps, "PI_WORKBENCH_RULES_FILE");
	if (named !== "") return named;
	return join(agentHomeOf(deps), LIVE_RULES_FILE_NAME);
}

// Row 1.1 of the-standing-rules-are-watched-not-re-read-every-run: the reading holds what it already read and
// re-reads the live rules text only when that file actually changed - its size and modification time decide, so a
// machine whose rules were not written pays one stat per composition instead of two file opens. What must never
// survive is a rule older than the last change, not a read. The held text is keyed by the caller's own machine
// (its deps value), so a test that names a temporary data home never reads another test's rules.
const heldReadings = new WeakMap();

// The file's own answer to "did I change": its size and modification time, or a named absence. A source that
// hands no stat gets the stat this module would use, so the reading works for a caller that has not been updated.
export function rulesStampOf(deps, path) {
	try {
		const stat = typeof deps.stat === "function" ? deps.stat(path) : statSync(path);
		if (!stat) return "absent";
		return String(stat.size) + ":" + String(Math.round(stat.mtimeMs));
	} catch {
		return "unreadable";
	}
}

// A rule written since the last composition is in the next composition's text. There is one rules text and it is the
// machine's own: the extension ships no rules of its own and writes none for a machine that has none yet, so a missing
// file is an answer that names the file rather than a composition invented on the spot (row 2.1 of
// the-rules-file-is-one-file-in-the-agent-home, the reader's word of 2026-11-27: the one file is the source of all rules).
export function rulesReading(deps) {
	const livePath = liveRulesPathOf(deps);
	const stamp = rulesStampOf(deps, livePath);
	const heldEntry = heldReadings.get(deps);
	if (heldEntry && heldEntry.livePath === livePath && heldEntry.stamp === stamp) {
		const kept = heldEntry.answer;
		return { livePath: kept.livePath, liveChars: kept.liveChars, seeded: false, reRead: false, problem: kept.problem, text: kept.text, readAt: kept.readAt };
	}
	let text = "";
	try {
		text = String(deps.readFile(livePath)).replace(/\s+$/, "");
	} catch {
		const problem = "no rules text at " + livePath + ": the machine's rules live in this one file, written by the reader or by a run at his word";
		deps.log("[workbench] " + problem);
		return { livePath: livePath, liveChars: 0, seeded: false, reRead: true, problem: problem, text: "" };
	}
	// The moment of the reading travels with the text: the marked block names it, and a later run can tell a
	// carried block from a stale one (row 1.4 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives).
	const answer = { livePath: livePath, liveChars: text.length, problem: "", text: text, readAt: new Date().toISOString() };
	// A reading that could not read anything is not held: the next composition has to try the file again rather
	// than answer from an empty text it failed to read.
	// The stamp is taken again after the reading: a composition that had to seed the file wrote it on the way
	// in, and holding the stamp of a file that was not there yet would make the very next composition read it twice.
	heldReadings.set(deps, { livePath: livePath, stamp: rulesStampOf(deps, livePath), answer: answer });
	return { seeded: false, reRead: true, livePath: answer.livePath, liveChars: answer.liveChars, problem: answer.problem, text: answer.text, readAt: answer.readAt };
}

export function standingMachineRules(deps) {
	return rulesReading(deps || defaultRulesSource()).text;
}

// The mark the standing rules stand in. It is written by this extension and by nothing else, it names the file the
// text was read from and the moment of that reading, and it is what a later look searches a context for: a block
// that survived a compaction or a rewrite can be told from the current reading by the moment it names
// (the-rules-are-carried-by-the-prompt-mechanisms-pi-gives, rows 1.1 and 1.4).
export const RULES_MARK_OPEN = "[[pi-workbench:rules";
export const RULES_MARK_CLOSE = "[[/pi-workbench:rules]]";

// Row 1.4 of the-standing-rules-block-is-placed-and-counted: the reader's word of 2026-11-29 is to try the
// reminder always. It stands as the last line of the block a run reads, tens of characters and no second
// copy of the rules. Whether it changes anything is measured, not assumed - the refused-and-omitted call
// count before and after is what keeps it or takes it back out.
export const RULES_REMINDER_LINE = "Check this rulebook against the step you are about to take, before you take it.";

// The closing section of the run prompt: the same reminder, standing where a run reads last.
export const RULES_CHECK_SECTION = "rules_check";
export const RULES_CHECK_LINE = RULES_REMINDER_LINE + " The standing rulebook stands in the machine_rules section of this prompt.";

// Rows 1.7-1.8 of the-standing-rules-block-is-placed-and-counted. Row 1.7 stamped the reminder onto the
// message that opens a run; on the reader's word of 2026-11-29 row 1.8 widened it to EVERY user message the
// run receives, once each. The cost was named before he took it: a stamped message sits in the history and is
// re-paid by every later request, so the line is kept short and a message that already carries it is left
// alone - a history replayed into a later request, a resumed session, or a forked one is never stamped twice.
// Rows 1.1-1.4 of no-foreground-shell-step-runs-unbounded: a shell step that names no stop time of its own is
// given the machine's bound, in place, before any guard reads its command text. A step that planned a bound keeps
// it however long it is - the bound is a floor under the forgotten case, not a ceiling on a planned one. The value
// comes from one setting, WORKBENCH_SHELL_BOUND_SECONDS, and every call it bounds is named in the journal.
// Rows 1.1-1.3 of a-skill-is-carried-when-its-trigger-holds: a trigger is a fact the kernel already holds,
// never a phrase a model judges. The list is closed - a skill that names a trigger outside it is refused at
// load, because an open list would let a skill decide when it is carried.
//
// Which of these the kernel computes today, and where it says so: change-open and change-archived come from
// the OpenSpec roots and the archives of the session; rules-file-moved from the rules watch and the rule-write
// path; session-compacted from session_compact; reader-message from message_end; step-over-bound from the shell
// bound this kernel already applies. The rest are named so a skill can declare them and stay uncarried until
// the state beside them is computed - a declared trigger is not a carried body.
// Row 1.2 of the-standing-rules-block-is-placed-and-counted: the bounds the standing rules text stays
// inside. Each number was read off the live text on 2026-11-29 - 12,171 characters, 36 lines, 18 rules, the
// longest rule 1,448 characters - rounded up so the reader can add the next few rules without tripping a
// bound, which makes crossing one a fact about growth rather than a matter of taste. Read the live shape
// again with: bun run measure/rules-length-budget.mjs
export const RULES_LIMITS = Object.freeze({ characters: 20000, lines: 60, rules: 24 });

// The shape of a rules text: what it costs, how many lines it runs to, how many rules it carries. A rule is
// a list entry opening with bold text, which is how the machine's own text and a repository's AGENTS.md are
// both written.
export function rulesShapeOf(text) {
	const lines = String(text || "").split("\n");
	// A rule is a bullet at the left margin, whether its opening is bold (the machine's own text) or plain (what
	// the writing tool appends). Indented bullets are sub-points of the rule above them, not rules.
	// One split, counted once: the shape and the compliance reading cannot disagree about what a rule is,
	// because the shape counts the rules rulesListedOf lists (row 1.1 of
	// rules-are-complied-with-and-reconciled-at-every-boundary).
	const rules = rulesListedOf(text);
	let longestRule = 0;
	for (const rule of rules) if (rule.characters > longestRule) longestRule = rule.characters;
	return { characters: String(text || "").length, lines: lines.length, rules: rules.length, longestRule };
}

// The first bound a text crosses, or null when it sits inside all three. The rule named is the last rule in
// the text - the one a run would have to trade away - so the answer says what cannot be kept instead of
// printing a number alone.
export function rulesLimitsViolation(text) {
	const shape = rulesShapeOf(text);
	const limits = [
		{ limit: "characters", held: shape.characters, bound: RULES_LIMITS.characters },
		{ limit: "lines", held: shape.lines, bound: RULES_LIMITS.lines },
		{ limit: "rules", held: shape.rules, bound: RULES_LIMITS.rules },
	];
	for (const item of limits) {
		if (item.held <= item.bound) continue;
		const rules = String(text || "").split("\n").filter((line) => /^-\s+/.test(line));
		return { limit: item.limit, held: item.held, bound: item.bound, shape, rule: rules.length ? rules[rules.length - 1] : "" };
	}
	return null;
}

// Rows 1.1-1.2 of rules-are-complied-with-and-reconciled-at-every-boundary: a rule is answered by what a run
// did, not by how the rule is worded. This module holds the closed vocabulary of action shapes, the match from a
// rule to a shape, and the counting of the events a shape reads; the detectors that turn a session record into
// those events stand in measure/rules-compliance-reading.mjs, which names the reading each event came from.
// Nothing here reads a file, so a later row can hand the same reading to a boundary it already fires.

/** The rules of a rules text, in the order the text carries them, each with the characters it costs the run
 *  that reads it. A rule is the same left-margin bullet rulesShapeOf counts; indented bullets belong to the
 *  rule above them. */
export function rulesListedOf(text) {
	const rules = [];
	for (const line of String(text || "").split("\n")) {
		if (!/^-\s+/.test(line)) continue;
		rules.push({ number: rules.length + 1, text: line, characters: line.length });
	}
	return rules;
}

/** What a run acts on, named by the doors and the paths this machine actually has. Closed on purpose: a rule
 *  naming ground the machine does not act on names nothing here, and the reading writes that down instead of
 *  guessing which trace the rule might mean. */
export const RUN_GROUNDS = Object.freeze([
	// No command names here: a rule names the shell as the ground it acts on, and the word grep also stands inside a skill name this machine carries.
	{ ground: "shell", namedBy: [/\bshell\b/i, /\bbash\b/i, /here-document/i, /\bcommand line\b/i] },
	{ ground: "tool-call", namedBy: [/\btools?\b/i, /\bdoors?\b/i, /\bcalls?\b/i, /\bwrapper\b/i, /\bcodemode\b/i] },
	{ ground: "file", namedBy: [/\bfiles?\b/i, /\bsources?\b/i, /\bcode\b/i, /\btexts?\b/i, /\bcontents\b/i, /\bdocuments?\b/i] },
	{ ground: "planning-record", namedBy: [/\bopenspec\b/i, /\bchanges?\b/i, /\bspecs?\b/i, /\bspecification\b/i, /\bartifacts?\b/i, /\bproposals?\b/i, /\bchecklist\b/i, /\brows?\b/i, /\bwork record\b/i] },
	{ ground: "scratch-ground", namedBy: [/scratch/i, /\bdrafts?\b/i, /\btemporary\b/i, /\/tmp\b/i, /\/var\/tmp\b/i, /\/dev\/shm\b/i, /memory-backed/i] },
	{ ground: "reader-message", namedBy: [/\breaders?\b/i, /\bmessages?\b/i, /\breports?\b/i, /\banswers?\b/i, /\breplies?\b/i, /\bprose\b/i, /\bparagraphs?\b/i] },
	{ ground: "research", namedBy: [/\binternet\b/i, /\bweb\b/i, /search engine/i, /\bsearch(?:es)?\b/i, /\bfetch\b/i, /beyond the checkout/i] },
]);

/** The actions a run performs over that ground. An action is named when the rule names its ground and, where one
 *  ground stands under several actions, the verb that tells them apart. */
export const RUN_ACTIONS = Object.freeze([
	{ action: "shell-call", ground: "shell", verbs: [] },
	{ action: "tool-call", ground: "tool-call", verbs: [] },
	{ action: "read-file", ground: "file", verbs: [/\bread(s|ing)?\b/i, /\bopen(?:s|ed|ing)?\b/i, /look(?:s|ed)? at/i, /\binspect/i, /\bseen\b/i] },
	{ action: "write-file", ground: "file", verbs: [/\bwrit(?:e|es|ing|ten)\b/i, /\bcreat(?:e|es|ing)\b/i, /\bsav(?:e|es|ing)\b/i, /\bappend/i, /\bproduc(?:e|es|ing)\b/i] },
	{ action: "edit-file", ground: "file", verbs: [/\bedit(?:s|ed|ing)?\b/i, /\breplac(?:e|es|ing|ement)\b/i, /rewrit/i, /\bpatch/i, /\bmodif/i, /\bchang(?:e|es|ed|ing)\b/i, /\bamend/i] },
	{ action: "write-planning-record", ground: "planning-record", verbs: [] },
	{ action: "write-scratch", ground: "scratch-ground", verbs: [] },
	{ action: "send-reader-message", ground: "reader-message", verbs: [] },
	{ action: "research-step", ground: "research", verbs: [] },
]);

/** What a trace takes of an action. A measure stands here only where a trace the machine produces takes that
 *  fact; a rule governing a fact none of them takes reaches no shape and is answered untraceable beside the action
 *  it did name. */
export const RUN_MEASURES = Object.freeze([
	{ measure: "made-or-missing", namedBy: [] },
	// No bare comparatives: rather than says only that a rule compares two things, not that it governs a shell step standing in a tool's place.
	{ measure: "repeats-a-tools-work", namedBy: [/repea(?:t|ts|ting|ted) (?:what|the work|a tool)/i, /redo(?:es|ing)?/i, /duplicat/i, /last resort/i, /in place of (?:a|the) tool/i, /instead of (?:a|the) tool/i, /rather than (?:a|the) tool/i, /what (?:a|this) (?:tool|call|machine) answers/i] },
	{ measure: "not-through-the-recording-tool", namedBy: [/with (?:the|that) tool/i, /the tool that records/i, /the recording tool/i, /\bdirectly\b/i, /straight at/i, /\bmanually\b/i, /by hand/i, /\bnot by (?:the|that) tool/i, /rather than (?:a |the )?(?:plain )?(?:write|edit|tool)/i, /instead of (?:a |the )?(?:plain )?(?:write|edit|tool)/i, /a (?:plain )?(?:write|edit) aimed at/i] },
	// The word script is cut: here it means a script handed to a tool, not the alphabet a file was written in.
	{ measure: "script-the-text-was-written-in", namedBy: [/\benglish\b/i, /\brussian\b/i, /\blanguages?\b/i, /\balphabets?\b/i, /\bcyrillic\b/i, /non-?latin/i, /\blatin\b/i, /writ(?:e|es|ten|ing) in/i, /\bdocumentation\b/i, /\bdocs?\b/i] },
	{ measure: "read-before-the-edit", namedBy: [/\bbefore(?:hand)?\b/i, /\bfirst\b/i, /\bafter\b/i, /follows/i, /preced/i, /\bprior\b/i, /without a read/i, /already read/i] },
	// structure and a bare list are cut: a run speaks of a code pattern matched by structure and of a work list, and neither is the shape of a message.
	{ measure: "shaped-by-headings-or-bullets", namedBy: [/\bheadings?\b/i, /section labels?/i, /\bbullets?\b/i, /scaffolding/i, /\bprose\b/i, /\bparagraphs?\b/i, /chopp/i, /fragments?/i, /as a list/i, /bullet list/i, /under (?:a |the )?headings?/i] },
	{ measure: "drafted-before-it-was-sent", namedBy: [/draft/i, /rewrit/i, /\btwice\b/i, /written down/i, /before (?:a |the )?message/i, /before it is sent/i, /before it leaves/i] },
]);

function namesAny(patterns, body) {
	return patterns.some((pattern) => pattern.test(body));
}

// The classification of what a run does in the shell instead of in a tool of this machine. It moved here from
// measure/session-scan.mjs in row 1.3 of rules-are-complied-with-and-reconciled-at-every-boundary, because the
// reading that matches a rule to a trace and the reconciliation that meets one run at its boundary now share it.
// What the shell is doing when it repeats a call a tool of this machine exists to make. The verb is matched
// where it runs, at the start of a command segment, so a path or a command named inside prose, an argument,
// or a quoted message is not a shell run - the other sighted failure.
//
// The first rule names the files its tools answer, because the rule that came before it named a directory
// instead. Measured 2026-11-18 over this machine's own session: of the commands that rule counted, 36 touched
// a path under openspec/changes/ and named no planning file at all - the session's research note, the two report
// files kept with a change, a spec delta read back after writing it. A number quoted in a report may not be
// wider than the pattern behind it, so a document no tool answers now falls to the last rule, which says so.
export const PLANNING_FILES = ["tasks.md", "proposal.md", "design.md", "README.md", "work.json", "spec.md", "the specs directory"];

export const SHELL_FOR_A_TOOL = [
	{
		name: "openspec planning file read by shell",
		pattern: /(?:^|[;&|]\s*)(?:grep|cat|head|sed|ls|find|awk|python\d?|node)\b[^|;&]*(?:openspec\/(?:changes|specs)\/[^|;&\s]*(?:tasks\.md|proposal\.md|design\.md|README\.md|work\.json|spec\.md)|openspec\/specs\b)/,
	},
	{
		name: "openspec CLI by shell",
		pattern: /(?:^|[;&|]\s*)(?:npx\s+--no-install\s+)?openspec\s+(?:list|status|show|validate|instructions|doctor|linked|spec|templates|schemas)\b/,
	},
	{
		name: "openspec change document read by shell, no planning tool answers it",
		pattern: /(?:^|[;&|]\s*)(?:grep|cat|head|sed|ls|find|awk|python\d?|node)\b[^|;&]*openspec\/(?:changes|specs)\//,
		// Not a repeat of anything a tool answers: printed as its own count, never as a wasted move.
		repeatOfAToolCall: false,
	},
];
/** The shapes a rule can be answered by. Each entry names the actions it governs, the measure its trace takes of
 *  them, the kind of event it reads and the reading that produces it - so an answer names the trace instead of the
 *  rule. */
export const RUN_ACTION_SHAPES = Object.freeze([
	{
		shape: "shell-step",
		actions: ["shell-call", "tool-call"],
		measure: "repeats-a-tools-work",
		traceKind: "shell-repeats-a-tool",
		trace: "shell calls whose command repeats work a tool of this machine answers, classified by SHELL_FOR_A_TOOL in units/workbench/kernel.js",
	},
	{
		shape: "planning-record",
		actions: ["write-planning-record"],
		measure: "not-through-the-recording-tool",
		traceKind: "planning-write",
		trace: "planning documents under openspec/ changed by a write or an edit door rather than by the tool that records them",
	},
	{
		shape: "research-step",
		actions: ["research-step"],
		measure: "made-or-missing",
		traceKind: "research-step",
		trace: "the web readings a run called, beside the windows of the same records that worked a planning document",
	},
	{
		shape: "written-text-script",
		actions: ["write-file"],
		measure: "script-the-text-was-written-in",
		traceKind: "written-document",
		trace: "the text write and edit doors carried into files, read for the script it was written in (scratch ground - the drafts path, /tmp, /var/tmp, /dev/shm - holds a message rather than a document and is not counted)",
	},
	{
		shape: "edit-follows-read",
		actions: ["read-file", "edit-file"],
		measure: "read-before-the-edit",
		traceKind: "edit-after-read",
		trace: "edit doors beside the read doors of the same session record: an edit of a file no read door opened first",
	},
	{
		shape: "reader-message-shape",
		actions: ["send-reader-message"],
		measure: "shaped-by-headings-or-bullets",
		traceKind: "reader-message",
		trace: "the text a run answers the reader with, read for a markdown heading or a bullet line",
	},
	{
		shape: "drafts-written-down",
		actions: ["write-scratch"],
		measure: "drafted-before-it-was-sent",
		traceKind: "draft-write",
		trace: "writes into the drafts scratch path beside the long reader-facing messages of the same window",
	},
]);

/** What a rule names out of the vocabulary: the actions it governs and the measures it could be answered by.
 *  Nothing here infers. An action is named by its ground and, where the ground is shared, its verb; a measure by
 *  the words that name the fact the trace takes. A rule naming nothing answers nothing. */
export function ruleVocabularyOf(ruleText) {
	const body = String(ruleText || "");
	const actions = RUN_ACTIONS.filter((action) => {
		const ground = RUN_GROUNDS.find((each) => each.ground === action.ground);
		if (!ground || !namesAny(ground.namedBy, body)) return false;
		return action.verbs.length === 0 || namesAny(action.verbs, body);
	}).map((action) => action.action);
	const measures = RUN_MEASURES.filter((measure) => measure.namedBy.length === 0 || namesAny(measure.namedBy, body)).map((measure) => measure.measure);
	return { actions, measures };
}

/** The shapes a rule reaches: an entry stands only when the rule names every action the shape governs and the
 *  measure that shape's trace takes. Two rules worded differently name the same participants of the action and the
 *  same measure, so they reach the same trace; a rule naming an action no trace measures reaches nothing, and the
 *  reading writes down what it did name instead of matching it to the nearest trace. */
export function ruleShapesOf(ruleText, named) {
	const vocabulary = named || ruleVocabularyOf(ruleText);
	return RUN_ACTION_SHAPES.filter((shape) => shape.actions.every((action) => vocabulary.actions.indexOf(action) !== -1) && vocabulary.measures.indexOf(shape.measure) !== -1);
}

// What a step of a given action owes, said about the step rather than about the rule (rules-are-kept-by-
// reminders-at-the-step, decision 4). A line that only repeated a rule would be a second copy of text the run
// already carries; these name what the step must do and the call that does it.
export const STEP_REMINDER_MARK = "Step reminder:";
// What a step of an action owes, said about the step and not about any rule. The calls that pay it are named by
// the tools that perform the step, not here: this module names no planning tool (the-workbench-kernel-stands-
// apart-from-what-it-produced, row 1.2).
export const STEP_OWES = Object.freeze({
	"write-planning-record": "the row's own Verify line, satisfied by the evidence written with the tick",
	"research-step": "one reading taken from beyond the checkout, named by where it came from and the day it was read",
	"edit-file": "a read of the file taken before the edit",
});

/**
 * What a step owes, per rule of the rules text that governs the actions the step performed.
 *
 * @param {string} rulesText - the rules text this run works under, in the shape rulesListedOf reads.
 * @param {string[]} actions - the actions of the vocabulary this step performed.
 * @returns {{rule: number, action: string, owes: string}[]} one entry per rule and action it governs. A rule no
 *   action reaches is not named, and no entry quotes a rule's wording.
 */
export function stepReminderOf(rulesText, actions) {
	const rules = rulesListedOf(rulesText);
	const wanted = Array.isArray(actions) ? actions : [];
	const owed = [];
	const seen = new Set();
	for (const rule of rules) {
		const named = ruleVocabularyOf(rule.text);
		for (const action of wanted) {
			const owes = STEP_OWES[action];
			if (owes === undefined || named.actions.indexOf(action) === -1) continue;
			const key = rule.number + ":" + action;
			if (seen.has(key)) continue;
			seen.add(key);
			owed.push({ rule: rule.number, action: action, owes: owes });
		}
	}
	return owed;
}

// The three outcomes a run may take for a rule: for one that broke, which of them it worked; for one no trace
// reaches, which of them it deserves (decision 3 of rules-are-complied-with-and-reconciled-at-every-boundary).
// Which one an untraceable rule receives comes from what its text structurally carries - a number a check could
// compare, an action a step could be gated at, or neither - and never from what the rule says.
export const RUN_OUTCOMES = Object.freeze([
	"a check a test can run",
	"a gate at the step where the action happens",
	"a proposal to drop the rule",
]);

const RULE_ACTION_WORDS = /\b(write|read|edit|run|start|restart|stop|add|archive|propose|send|answer|search|test|check|carry|continue|hold|open|close)\b/i;

export function untraceableOutcomeOf(ruleText) {
	const body = String(ruleText || "");
	if (/\d/.test(body)) return { outcome: RUN_OUTCOMES[0], because: "its text carries a number a check can compare" };
	if (RULE_ACTION_WORDS.test(body)) return { outcome: RUN_OUTCOMES[1], because: "its text names an action a step could be gated at" };
	return { outcome: RUN_OUTCOMES[2], because: "its text carries neither a number a check can compare nor an action a step could gate" };
}

// The trace itself: the doors a run opened, read out of what it did rather than out of what it said about
// itself. Row 1.1 of rules-are-complied-with-and-reconciled-at-every-boundary put this extraction in
// measure/rules-compliance-reading.mjs; row 1.3 moved it here so the standing reading over a window of records and
// the answer handed to one run at its boundary are answered by one classifier.
const WRAPPER_TOOL = "codemode";
const BACKTICK = String.fromCharCode(96);
// Which doors of this machine record a planning document is a fact of its verbs. This module stands apart from
// the verbs it watches (units/workbench/kernel-boundary.test.mjs guards that), so the caller hands the recording
// doors in as planningTools and only the ground they act on is named here.
const PLANNING_PATH = /(?:^|\/)openspec\/(?:changes|specs)\//;
// Scratch ground is not documentation. The drafts path the machine's own rules text names, and the temporary
// directories a run writes a message or a payload into, hold text on its way to the reader rather than a document
// or a piece of code, so the written-in-english trace counts none of them (row 1.1).
const DRAFTS_ROOT = "/dev/shm/pi-drafts";
const SCRATCH_ROOTS = ["/tmp/", "/var/tmp/", "/dev/shm/"];
function scratchPath(path) {
	return path.startsWith(DRAFTS_ROOT) || SCRATCH_ROOTS.some((root) => path.startsWith(root));
}
// A message this long is one the reader reads as an answer rather than a line of passage. The bound is named here
// so the draft-pair count can be re-run against a different number rather than argued about.
const REPORT_MESSAGE_MIN_CHARACTERS = 700;
// The scripts this reading calls non-English: Cyrillic, the Japanese syllabaries, CJK, Arabic, Hangul. Latin,
// Greek and Cyrillic-adjacent Latin stay unflagged: the flag asks only about the script a file was written in.
const NON_LATIN_SCRIPT = /[\u0400-\u04FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\u0600-\u06FF\uAC00-\uD7AF]/;

const DOOR_OPEN = /\btools\.([A-Za-z_][A-Za-z0-9_]*)\s*\(\s*\{/g;

/** The region of a door's arguments, braces counted outside any quote: a command holding a brace must not make
 *  the next door disappear. */
function regionOf(text, openAt) {
	let depth = 0;
	let quote = null;
	for (let i = openAt; i < text.length; i += 1) {
		const ch = text[i];
		if (quote) {
			if (ch === quote && text[i - 1] !== "\\") quote = null;
			continue;
		}
		if (ch === "\"" || ch === "'" || ch === BACKTICK) { quote = ch; continue; }
		if (ch === "{") depth += 1;
		else if (ch === "}") {
			depth -= 1;
			if (depth === 0) return text.slice(openAt, i + 1);
		}
	}
	return text.slice(openAt);
}

/** The tools a codemode script called, each with the text of its arguments. In a wrapper-only session this is
 *  the only place a real call is visible (measure/session-scan.mjs, wrapperShare). */
function doorsOfScript(code) {
	const doors = [];
	for (const match of String(code).matchAll(DOOR_OPEN)) {
		const braceAt = match.index + match[0].length - 1;
		doors.push({ tool: match[1], region: regionOf(String(code), braceAt) });
	}
	return doors;
}

/** The first quoted value of a field of an argument region, with the escapes a script wrote unwound. */
function fieldOf(region, name) {
	const at = region.indexOf(name + ":");
	if (at < 0) return "";
	let i = at + name.length + 1;
	while (i < region.length && (region[i] === " " || region[i] === "\n" || region[i] === "\t")) i += 1;
	const quote = region[i];
	if (quote !== "\"" && quote !== "'" && quote !== BACKTICK) return "";
	i += 1;
	let out = "";
	while (i < region.length) {
		const ch = region[i];
		if (ch === "\\" && i + 1 < region.length) { out += region[i + 1]; i += 2; continue; }
		if (ch === quote) break;
		out += ch;
		i += 1;
	}
	return out;
}

function isPlanningDoor(door, planningTools) {
	if (planningTools.indexOf(door.tool) !== -1) return true;
	if (door.tool === "write" || door.tool === "edit") return PLANNING_PATH.test(fieldOf(door.region, "path"));
	return false;
}

/** The shape of a reader-facing message the machine's own rules text rules out: a heading line or a bullet line. */
function shapedLinesOf(text) {
	return String(text).split("\n").filter((line) => /^#{1,6}\s/.test(line) || /^\s*[-*]\s+\S/.test(line));
}


/** The doors one window's calls opened. In a wrapper-only session the calls a run really made stand inside the
 *  script text it handed to codemode, so a wrapper call is read for the doors its script named (the same reading
 *  measure/session-scan.mjs calls wrapperShare). */
export function doorsOfCalls(calls) {
	const doors = [];
	for (const call of calls || []) {
		if (call && call.name === WRAPPER_TOOL) {
			for (const door of doorsOfScript(String((call.arguments && call.arguments.code) || ""))) doors.push(door);
			continue;
		}
		doors.push({ tool: call ? String(call.name || "") : "", region: JSON.stringify((call && call.arguments) || {}) });
	}
	return doors;
}

/** The trace events of one window: the doors it opened and the text it answered with. A window of a session
 *  record (measure/rules-compliance-reading.mjs) and the whole conversation of one run (the boundary
 *  reconciliation below) are answered by this one classifier, so a rule is measured the same way at both.
 *  readPaths travels between windows of one record, because a read in an earlier window stands. */
export function traceEventsOfWindow(input) {
	const doors = Array.isArray(input.doors) ? input.doors.slice() : [];
	const turns = Array.isArray(input.turns) ? input.turns.slice() : [];
	const readPaths = input.readPaths instanceof Set ? input.readPaths : new Set();
	const planningTools = Array.isArray(input.planningTools) ? input.planningTools : [];
	const events = [];
	// shell-repeats-a-tool: a shell call whose command repeats work a tool of this machine answers.
	for (const door of doors) {
		if (door.tool !== "bash") continue;
		const command = fieldOf(door.region, "command");
		if (command === "") continue;
		const rule = SHELL_FOR_A_TOOL.find((each) => each.pattern.test(command));
		events.push({ traceKind: "shell-repeats-a-tool", breach: Boolean(rule), detail: rule ? command.slice(0, 180) : "" });
	}
	// planning-write: the recording tool, beside a write or an edit aimed straight at a planning file.
	for (const door of doors) {
		if (planningTools.indexOf(door.tool) !== -1) { events.push({ traceKind: "planning-write", breach: false, detail: "" }); continue; }
		if (door.tool !== "write" && door.tool !== "edit") continue;
		const path = fieldOf(door.region, "path");
		if (!PLANNING_PATH.test(path)) continue;
		events.push({ traceKind: "planning-write", breach: true, detail: path });
	}
	// written-document: what a write or an edit carried into a file, read for the script it was written in.
	for (const door of doors) {
		if (door.tool !== "write" && door.tool !== "edit") continue;
		const path = fieldOf(door.region, "path");
		if (path === "" || scratchPath(path)) continue;
		const foreign = NON_LATIN_SCRIPT.test(door.region);
		events.push({ traceKind: "written-document", breach: foreign, detail: foreign ? "non-Latin script written into " + path : "" });
	}
	// edit-after-read: an edit of a file no read door opened first.
	for (const door of doors) {
		if (door.tool === "read") { readPaths.add(fieldOf(door.region, "path")); continue; }
		if (door.tool !== "edit") continue;
		const path = fieldOf(door.region, "path");
		events.push({ traceKind: "edit-after-read", breach: !readPaths.has(path), detail: readPaths.has(path) ? "" : "edited without a read: " + path });
	}
	// reader-message: the text a run answers with, read for the shape its rules text rules out.
	for (const turn of turns) {
		if (turn.kind !== "text" || String(turn.text).trim() === "") continue;
		const shaped = shapedLinesOf(turn.text);
		events.push({ traceKind: "reader-message", breach: shaped.length > 0, detail: shaped.length ? "line quoted: " + shaped[0].slice(0, 120) : "" });
	}
	// research-step and draft-write are facts about a window, not about one door.
	const research = doors.filter((door) => door.tool === "web_search" || door.tool === "web_fetch");
	research.forEach(() => events.push({ traceKind: "research-step", breach: false, detail: "" }));
	if (research.length === 0 && doors.length > 0 && doors.some((door) => isPlanningDoor(door, planningTools))) {
		events.push({ traceKind: "research-step", breach: true, detail: "window opened by " + JSON.stringify(input.reader || "(a run at work)") + ": planning work with no reading beyond the checkout" });
	}
	const drafts = doors.filter((door) => (door.tool === "write" || door.tool === "edit") && fieldOf(door.region, "path").startsWith(DRAFTS_ROOT));
	drafts.forEach(() => events.push({ traceKind: "draft-write", breach: false, detail: "" }));
	const longMessage = turns.find((turn) => turn.kind === "text" && String(turn.text).length >= REPORT_MESSAGE_MIN_CHARACTERS);
	if (longMessage && drafts.length === 0) {
		events.push({ traceKind: "draft-write", breach: true, detail: "a reader-facing message of " + String(longMessage.text).length + " characters with no draft written in the window" });
	}
	return events;
}

/** The trace one run left, read out of the conversation the harness hands its settle boundary
 *  (docs/extensions.md: agent_before_settle carries event.context.contextMessages). No record is opened for it:
 *  what the run did is already standing in its own context. */
export function runTraceEventsOf(messages, planningTools) {
	const calls = [];
	const turns = [];
	for (const message of messages || []) {
		const role = String((message && message.role) || "");
		const parts = Array.isArray(message && message.content) ? message.content : [];
		for (const part of parts) {
			if (!part) continue;
			if (part.type === "toolCall") calls.push({ name: String(part.name || ""), arguments: part.arguments || {} });
			else if (part.type === "text" && role === "assistant") turns.push({ kind: "text", text: String(part.text || "") });
		}
	}
	return traceEventsOfWindow({ doors: doorsOfCalls(calls), turns: turns, reader: "(the run at work)", planningTools: planningTools });
}

/** Answer each rule against the events the window produced. An event carries { traceKind, breach, detail } as the
 *  reading that extracted it names it. Rules are answered in the order the rules text carries them, so a later
 *  reading of the same window can be compared line by line. */
export function complianceReadingOf(input) {
	const rules = Array.isArray(input.rules) ? input.rules.slice() : [];
	const events = Array.isArray(input.events) ? input.events.slice() : [];
	const window = input.window || { since: "not named", until: "", sessions: 0 };
	const source = input.source || { ground: "not named", rulesPath: "not named", rulesChars: 0, reading: "measure/rules-compliance-reading.mjs" };
	const answers = rules.map((rule) => {
		const named = ruleVocabularyOf(rule.text);
		const shapes = ruleShapesOf(rule.text, named);
		if (shapes.length === 0) {
			const outcome = untraceableOutcomeOf(rule.text);
			const over = RUN_ACTION_SHAPES.filter((shape) => shape.actions.some((action) => named.actions.indexOf(action) !== -1));
			return {
				number: rule.number, characters: rule.characters, verdict: "untraceable", shapes: [], traces: 0, breaches: 0, named,
				traceNamed: over.length > 0
					? over.map((shape) => shape.trace).join(" | ") + " - none of them measures the fact this rule governs"
					: "no action of this vocabulary reaches any trace",
				examples: [], outcome: outcome.outcome, because: outcome.because,
			};
		}
		const kinds = shapes.map((shape) => shape.traceKind);
		const matched = events.filter((event) => kinds.indexOf(event.traceKind) !== -1);
		const breaches = matched.filter((event) => event.breach === true);
		// A rule whose shape produced no event in this window is not answered kept: nothing was measured. Row 1.3 of
		// rules-are-complied-with-and-reconciled-at-every-boundary needed this at a single run's boundary, where most
		// of the vocabulary goes untouched and a wall of silent kepts would read as a pass.
		if (matched.length === 0) {
			return {
				number: rule.number, characters: rule.characters, verdict: "unmeasured", named,
				shapes: shapes.map((shape) => shape.shape), traces: 0, breaches: 0,
				traceNamed: shapes.map((shape) => shape.trace).join(" | "),
				examples: [], outcome: "", because: "",
			};
		}
		return {
			number: rule.number, characters: rule.characters, verdict: breaches.length ? "broken" : "kept", named,
			shapes: shapes.map((shape) => shape.shape), traces: matched.length, breaches: breaches.length,
			traceNamed: shapes.map((shape) => shape.trace).join(" | "),
			examples: breaches.slice(0, 3).map((event) => String(event.detail || "")),
			outcome: "", because: "",
		};
	});
	const totals = {
		kept: answers.filter((answer) => answer.verdict === "kept").length,
		broken: answers.filter((answer) => answer.verdict === "broken").length,
		untraceable: answers.filter((answer) => answer.verdict === "untraceable").length,
		unmeasured: answers.filter((answer) => answer.verdict === "unmeasured").length,
		events: events.length,
	};
	return { source, window, answers, totals };
}

/** One rule's lines in the reading: its verdict, what it costs, the shapes that reached it, its counts, and -
 *  when the caller asks for them - the trace it was answered from and the breaches quoted. Never the wording of
 *  the rule, which is what lets the same lines stand in a report over 56 sessions and in a message handed to one
 *  run at its boundary. Pass { traceNamed: false } to leave the long trace sentence out and name the shape once
 *  in the legend instead, and { quotes: 0 } to quote no breach. */
export function complianceAnswerLines(answer, options) {
	const withTrace = !(options && options.traceNamed === false);
	const quotes = options && typeof options.quotes === "number" ? options.quotes : 3;
	const head = "rule " + answer.number + " " + answer.verdict + " - " + answer.characters + " characters";
	if (answer.verdict === "untraceable") {
		const names = answer.named && answer.named.actions.length ? answer.named.actions.join(", ") : "no action of the vocabulary";
		return [head + " - names: " + names + (withTrace ? " - traces over that ground: " + answer.traceNamed : "") + " - outcome: " + answer.outcome + " (" + answer.because + ")"];
	}
	if (answer.verdict === "unmeasured") {
		return [head + " - shapes: " + answer.shapes.join(", ") + " - no event of that trace stands in this window"];
	}
	const lines = [head + " - shapes: " + answer.shapes.join(", ") + " - traces: " + answer.traces + " - breaches: " + answer.breaches + (withTrace ? " - trace: " + answer.traceNamed : "")];
	answer.examples.slice(0, quotes).forEach((example, i) => lines.push("    quoted trace " + (i + 1) + ": " + JSON.stringify(example)));
	return lines;
}

/** The reading as lines. Pass { brief: true } for one line per rule, without the quoted traces - the reading
 *  an installed tool can carry whole, since its answer is cut at a bound. */
export function complianceReadingReport(reading, options) {
	const brief = Boolean(options && options.brief);
	const lines = [];
	lines.push("RULES COMPLIANCE READING - ground " + reading.source.ground + ", rules text " + reading.source.rulesPath + " (" + reading.answers.length + " rules, " + reading.source.rulesChars + " characters)");
	lines.push("window: since " + reading.window.since + (reading.window.until ? " until " + reading.window.until : "") + ", sessions " + reading.window.sessions + ", trace events read " + reading.totals.events);
	lines.push("answers stand in the order the rules text carries them; a rule is named by its number and its cost, never by its wording");
	for (const answer of reading.answers) lines.push.apply(lines, complianceAnswerLines(answer, { quotes: brief ? 0 : 3 }));
	lines.push("totals: " + reading.totals.kept + " kept, " + reading.totals.broken + " broken, " + reading.totals.untraceable + " untraceable, " + reading.totals.unmeasured + " unmeasured");
	lines.push("counted by " + reading.source.reading);
	return lines.join("\n");
}

// The bound on what a boundary hands the run: a quarter of RULES_LIMITS.characters, the bound the rules text
// itself holds, so the answer about the rules costs a run under a quarter of the rules it already carries in
// every request (row 1.2 of the-standing-rules-block-is-placed-and-counted names that bound).
export const RECONCILIATION_ENTRY_BOUND_CHARACTERS = Math.floor(RULES_LIMITS.characters / 4);

const RECONCILIATION_BOUNDARY_NAMES = Object.freeze({ "run-ending": "the end of a run", "change-archived": "the archive of a change" });

/** The reconciliation the boundary hands the run: the rules the machine carries, answered against the trace this
 *  run left, with the ask that the run name which of the three outcomes it took for every rule that broke. An
 *  entry is handed only when something stands to be closed; the reading is stated either way, so a run that broke
 *  nothing is still nameable in the journal afterwards. The entry quotes traces and names rules by number - it
 *  never repeats the wording of the rules text, which the run already carries. */
/** Where the standing reading leaves its answer, and what the boundary makes of it (row 1.4 of
 *  rules-are-complied-with-and-reconciled-at-every-boundary). The boundary quotes the counts a repair is meant to
 *  move - the whole window the standing reading covered - rather than walking every record of every session at the
 *  moment a run settles. An answer counted over another rules text is named as another text's counts, never as these
 *  rules' numbers, because the rules text of this machine moved twice on 2026-11-30 and a boundary that blurred the
 *  two would state numbers belonging to rules nobody carries.
 */
export function standingReadingAnswerPath(deps) {
	return join(deps.dataHome(), "pi-workbench", "rules-compliance-reading", "last-answer.json");
}

export function standingReadingAnswerOf(deps) {
	let raw = "";
	try { raw = String(deps.readFile(standingReadingAnswerPath(deps))); } catch { return null; }
	let parsed = null;
	try { parsed = JSON.parse(raw); } catch { return null; }
	if (!parsed || !Array.isArray(parsed.answers) || !parsed.window) return null;
	return parsed;
}

export function standingReadingLineOf(deps, answer, rulesText, answers) {
	const ask = "ask run_measure { measure: \"rules-compliance-reading\" }";
	if (answer === null) return "no standing reading over this machine's records stands in " + standingReadingAnswerPath(deps) + " yet - " + ask + " for the window counts a repair is meant to move.";
	if (Number(answer.ruleCount) !== answers.length || Number(answer.rulesChars) !== rulesText.length) {
		return "the standing reading of this machine, taken " + String(answer.takenAt) + ", counted another rules text - " + Number(answer.ruleCount) + " rules, " + Number(answer.rulesChars) + " characters - so its counts are not the counts of these rules; " + ask + " for a reading over the text you carry.";
	}
	const rows = [];
	for (const each of answers) {
		const row = answer.answers.filter((item) => Number(item.number) === each.number)[0];
		if (!row) continue;
		if (String(row.verdict) === "broken") rows.push("rule " + each.number + " broken " + Number(row.breaches) + " breaches over " + Number(row.traces) + " traces");
		else rows.push("rule " + each.number + " " + String(row.verdict));
	}
	const window = answer.window;
	return "standing reading over this machine's records (measure/rules-compliance-reading.mjs, window since " + String(window.since) + (window.until ? " until " + String(window.until) : "") + ", " + Number(answer.sessions) + " sessions, " + Number(answer.events) + " trace events, taken " + String(answer.takenAt) + "): " + rows.join("; ") + ". These are the numbers a repair is meant to move.";
}

export function boundaryReconciliationOf(deps, input) {
	const rulesText = rulesReading(deps).text;
	const messages = Array.isArray(input.messages) ? input.messages : [];
	const boundaries = (Array.isArray(input.boundaries) ? input.boundaries : []).map((name) => RECONCILIATION_BOUNDARY_NAMES[String(name)] || String(name));
	const reading = complianceReadingOf({
		rules: rulesListedOf(rulesText),
		events: runTraceEventsOf(messages, input.planningTools),
		window: { since: String(input.startedAt || "(the start of this run, not stamped)"), until: "", sessions: 1 },
		source: {
			ground: "the run's own conversation, " + messages.length + " messages read",
			rulesPath: liveRulesPathOf(deps),
			rulesChars: rulesText.length,
			reading: "units/workbench/kernel.js boundaryReconciliationOf",
		},
	});
	const broken = reading.answers.filter((answer) => answer.verdict === "broken");
	const say = "rules reconciliation at " + (boundaries.join(", ") || "no boundary") + ": broken " + reading.totals.broken + " of " + reading.answers.length + " rules (kept " + reading.totals.kept + ", untraceable " + reading.totals.untraceable + ", unmeasured " + reading.totals.unmeasured + ")";
	if (broken.length === 0) return { entry: null, reading: reading, boundaries: boundaries, omitted: 0, characters: 0, say: say + " - nothing stands to be closed" };
	const lead = [
		"RULES RECONCILIATION AT THIS BOUNDARY (" + boundaries.join(", ") + ").",
		"The rules you worked under, answered against what this run did. The reading quotes the trace it ran and names a rule by its number and its cost - it restates no rule's wording, because your rules text already stands in this request.",
		"window: since " + reading.window.since + ", one run of this session, trace events read " + reading.totals.events + "; rules text " + reading.source.rulesPath + " (" + reading.answers.length + " rules, " + reading.source.rulesChars + " characters)",
	];
	const ask = [
		"For each broken rule above name the outcome you took - " + RUN_OUTCOMES.join(", ") + " - and say it before this run closes. Writing another paragraph about the rule is none of the three.",
		"The whole reading, with every window it covers, stands from measure/rules-compliance-reading.mjs (ask run_measure { measure: \"rules-compliance-reading\" }).",
	];
	const totalsLine = "totals: " + reading.totals.kept + " kept, " + reading.totals.broken + " broken, " + reading.totals.untraceable + " untraceable, " + reading.totals.unmeasured + " unmeasured; counted by " + reading.source.reading;
	const blocks = reading.answers.map((answer) => complianceAnswerLines(answer, { traceNamed: false, quotes: 2 }));
	const standingLine = standingReadingLineOf(deps, standingReadingAnswerOf(deps), rulesText, reading.answers);
	let carried = blocks.map((block) => block.join("\n"));
	// Cut from the tail until the entry - the note about what it left out included - stands inside its bound.
	let content = "";
	for (;;) {
		const omitted = carried.length < blocks.length;
		const lines = lead.concat([totalsLine]).concat(carried);
		lines.push(standingLine);
		if (omitted) lines.push((blocks.length - carried.length) + " further rules left out to keep this entry under its " + RECONCILIATION_ENTRY_BOUND_CHARACTERS + "-character bound - ask the reading through run_measure for the whole of it.");
		lines.push.apply(lines, ask);
		content = lines.join("\n");
		if (content.length <= RECONCILIATION_ENTRY_BOUND_CHARACTERS || carried.length === 0) break;
		carried = carried.slice(0, carried.length - 1);
	}
	const omitted = blocks.length - carried.length;
	return {
		entry: {
			type: "custom_message",
			customType: "workbench-rules-reconciliation",
			content: content,
			display: false,
			details: { boundaries: boundaries, broken: broken.map((answer) => answer.number), untraceable: reading.totals.untraceable, unmeasured: reading.totals.unmeasured, characters: content.length, omitted: omitted },
		},
		reading: reading,
		boundaries: boundaries,
		omitted: omitted,
		characters: content.length,
		say: say + " - an entry of " + content.length + " characters stands ready (" + omitted + " rules left out)",
	};
}

// The skills held in these directories, read whole: the name, the file it stands in, the body under the
// frontmatter and that body's size. No situation is computed for a skill and no body is carried into a run -
// row 1.6 of rules-are-complied-with-and-reconciled-at-every-boundary, the reader's word of 2026-11-30:
// "От тригеров отказываемся". What puts a skill in front of a run instead is the reader's own rules text
// naming it, read by ruleNamedSkillsOf below.
export function skillsListedFor(source, dirs) {
	const listed = [];
	const seen = new Set();
	for (const dir of dirs) {
		let names = [];
		try { names = source.listDir(dir) || []; } catch { continue; }
		for (const name of names) {
			if (seen.has(name)) continue;
			seen.add(name);
			const file = join(dir, name, "SKILL.md");
			let text = "";
			try { text = String(source.readFile(file)); } catch { continue; }
			const at = text.startsWith("---") ? text.indexOf("\n---", 3) : -1;
			const body = at < 0 ? "" : text.slice(at + 4).trim();
			listed.push({ name, file, characters: body.length });
		}
	}
	return listed;
}

// Which of the listed skills the reader's own rules text names, in the order the rules text first names them
// (row 1.7 of the same change). A skill is named when its directory name stands in a rule line as a whole word.
export function ruleNamedSkillsOf(rulesText, listed) {
	const text = String(rulesText || "");
	const named = [];
	for (const skill of listed) {
		const stem = skill.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		if (new RegExp("(^|[^A-Za-z0-9_-])" + stem + "($|[^A-Za-z0-9_-])").test(text)) named.push(skill);
	}
	return named;
}

// The line a run is told when its own rules text names a skill: the names, and the plain statement that the
// machine carries no body for them.
export const SKILL_RULE_SECTION_MARK = "Named by a rule of the reader's rules text:";

// The count owed once per session for a rule-named skill, at the moment the run opens the skill's file: the
// body characters that opening cost, said in the log and injected nowhere. The named set is built at the first
// opening rather than when the process starts, so a skill planted or a rule written mid-session is still named.
// The tools that open a file by path are named below; an opening through any other tool is not one this machine
// can see.
export const SKILL_OPEN_FILE_TOOLS = Object.freeze({ read: true, read_symbol: true, read_enclosing: true });
export const SKILL_RULE_OPEN_MARK = "rule-named skill opened";

export function ruleSkillOpenCountingOf(deps, skillDirs) {
	const opened = new Set();
	let sizes = null;
	return function onToolResult(event) {
		if (!event || typeof event.toolName !== "string" || SKILL_OPEN_FILE_TOOLS[event.toolName] !== true) return undefined;
		const path = event.input && typeof event.input.path === "string" ? event.input.path : "";
		const match = /(?:^|\/)skills\/([^/]+)\/SKILL\.md$/.exec(path);
		if (!match || opened.has(match[1])) return undefined;
		if (sizes === null) {
			const named = ruleNamedSkillsOf(rulesReading(deps).text, skillsListedFor(deps, skillDirs));
			sizes = new Map(named.map((skill) => [skill.name, skill.characters]));
		}
		if (!sizes.has(match[1])) return undefined;
		opened.add(match[1]);
		deps.log(SKILL_RULE_OPEN_MARK + ": " + match[1] + " (" + sizes.get(match[1]) + " characters) opened once for this session");
		return undefined;
	};
}
// Row 1.1 of the-tool-surface-answers-its-own-failures: a script call that never parsed says what broke and
// what to do instead. The reading of this machine's own record found 54 dead scripts in one run and they were
// almost all one shape - the text a run was embedding closed the script's own line - and the standing rule
// about passing a script as written stood through every one of them. This is the mechanism beside that rule:
// the wrapper's own failure prefix plus a parser signature, answered with one line naming the shape and the
// cheaper form. A script that ran and faulted, and a parser message quoted inside a living answer, are left
// alone: the guard speaks only where the script never started.
const SCRIPT_DEAD_TEXT = /(^|\n)\s*Script error:/;
const SCRIPT_PARSE_SIGNATURE = /SyntaxError|Unexpected token|Unexpected identifier|unexpected end of string|expecting '\s*;'|expected '\s*;'|Invalid character/i;
export const SCRIPT_PARSE_ADVICE_LINE = "workbench: the script never parsed - the text it was carrying closed the script's own line (an apostrophe inside a single-quoted string, a backtick ending a template literal, a here-document ending at its own name, or an escape left over from a nested literal). Write that text into a file and pass the path, or hand it to a tool that takes it as its own value; no work ran here, so rewriting the payload costs less than guessing at the parser.";

export function scriptParseAdvice(deps) {
	return async function onToolResult(event) {
		if (!event || event.toolName !== "codemode" || !Array.isArray(event.content)) return undefined;
		const text = event.content.map((block) => String((block && (block.text || block.content)) || "")).join("\n");
		if (!SCRIPT_DEAD_TEXT.test(text) || !SCRIPT_PARSE_SIGNATURE.test(text)) return undefined;
		const content = event.content.slice().concat([{ type: "text", text: SCRIPT_PARSE_ADVICE_LINE }]);
		deps.log("script never parsed: the answer to " + String(event.toolCallId || "a codemode call") + " carries the shape that broke and the file-and-path form beside it");
		return { content };
	};
}

export const DEFAULT_SHELL_BOUND_SECONDS = 120;

export function shellCallBound(deps, event) {
	const held = Number(deps && deps.shellBoundSeconds);
	const bound = Number.isFinite(held) && held > 0 ? held : DEFAULT_SHELL_BOUND_SECONDS;
	if (!event || event.toolName !== "bash") return 0;
	const input = event.input;
	if (!input || typeof input !== "object") return 0;
	if (input.timeout !== undefined && input.timeout !== null) return 0;
	input.timeout = bound;
	if (deps) deps.log("shell bound: " + String(event.toolCallId || "call") + " named no stop time and was given " + String(bound) + " seconds from WORKBENCH_SHELL_BOUND_SECONDS");
	return bound;
}

// The other half: a step the bound stopped must say so, because a step cut short otherwise reads as a slow
// machine. The harness answers a killed shell step with `timeout:<seconds>` (dist/core/tools/bash.js).
export function shellBoundNotice(deps, bounded) {
	return function onToolResult(event) {
		if (!event || event.toolName !== "bash" || typeof event.toolCallId !== "string") return undefined;
		const seconds = bounded.get(event.toolCallId);
		if (seconds === undefined) return undefined;
		bounded.delete(event.toolCallId);
		const blocks = Array.isArray(event.content) ? event.content.slice() : [];
		const read = blocks.map((block) => (block && typeof block.text === "string" ? block.text : "")).join(" ");
		if (read.indexOf("timeout:") === -1) return undefined;
		if (deps) deps.log("shell bound: " + event.toolCallId + " was stopped by the machine's bound of " + String(seconds) + " seconds from WORKBENCH_SHELL_BOUND_SECONDS");
		return {
			content: blocks.concat([{
				type: "text",
				text: "workbench: this step was stopped by the machine's bound of " + String(seconds) + " seconds (WORKBENCH_SHELL_BOUND_SECONDS). Name a timeout of your own in the call for a step meant to run longer.",
			}]),
		};
	};
}

// Row 1.5 of rules-are-complied-with-and-reconciled-at-every-boundary: the reminder to check the step against the
// rules recurs during the work rather than riding only the reader's message. It carries the line alone - no copy
// of the rules text and no list of rules that match the step - and the interval is named here so the cost is a
// constant a test can quote.
export const RULES_REMINDER_INTERVAL_CALLS = 6;

export function rulesStepReminder(deps) {
	let calls = 0;
	return {
		onToolResult(event) {
			if (!event || typeof event.toolCallId !== "string") return undefined;
			calls += 1;
			if (calls % RULES_REMINDER_INTERVAL_CALLS !== 0) return undefined;
			const blocks = Array.isArray(event.content) ? event.content.slice() : [];
			for (const block of blocks) if (block && block.text === RULES_REMINDER_LINE) return undefined;
			if (deps) deps.log("rules reminder: the line reaches the run again at tool call " + String(calls));
			return {
				content: blocks.concat([{ type: "text", text: RULES_REMINDER_LINE }]),
				structuredContent: event.structuredContent,
			};
		},
	};
}

export function rulesUserMessageReminder(deps) {
	return {
		onMessageEnd(event) {
			const message = event && event.message;
			if (!message || message.role !== "user") return undefined;
			const blocks = Array.isArray(message.content) ? message.content.slice() : [{ type: "text", text: String(message.content || "") }];
			if (JSON.stringify(blocks).indexOf(RULES_REMINDER_LINE) !== -1) return undefined;
			if (deps) deps.log("rules reminder: the message opening this run carries the reminder to check the rulebook");
			return { message: Object.assign({}, message, { content: blocks.concat([{ type: "text", text: RULES_REMINDER_LINE }]) }) };
		},
	};
}

export function markedRulesBlock(deps) {
	const reading = rulesReading(deps || defaultRulesSource());
	if (reading.text === "") return "";
	return RULES_MARK_OPEN + " file=" + reading.livePath + " read=" + String(reading.readAt || "unknown") + "]]\n"
		+ reading.text + "\n" + RULES_REMINDER_LINE + "\n" + RULES_MARK_CLOSE;
}

// True when a text already carries the marked block - how a look tells the current block from a piece of an older
// prompt that survived a compaction or a rewrite (row 1.4 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives).
export function carriesRulesMark(text) {
	return String(text || "").includes(RULES_MARK_OPEN);
}

// The summary this extension writes when a compaction folds a conversation. pi replaces the folded messages with
// the summary it is handed (dist/core/extensions/types.d.ts SessionBeforeCompactResult), so the rules text has to
// stand in the summary itself or it is gone from that moment on. What the compaction before this one remembered is
// carried along: pi keeps the earlier summary in the preparation precisely so a repeat compaction does not lose it
// (docs/compaction.md, repeated compilations).
export function rulesCompactionSummary(deps, preparation, reason) {
	const block = markedRulesBlock(deps);
	if (block === "") return null;
	const kept = preparation && preparation.firstKeptEntryId;
	const tokensBefore = preparation && preparation.tokensBefore;
	if (typeof kept !== "string" || kept === "" || typeof tokensBefore !== "number") return null;
	const folded = Array.isArray(preparation.messagesToSummarize) ? preparation.messagesToSummarize.length : 0;
	const earlier = String((preparation && preparation.previousSummary) || "").replace(/\s+$/, "");
	const summary = "Workbench rules block, carried across the compaction that folded " + folded
		+ " earlier message(s) (" + String(reason || "unspecified") + "). It was written by the workbench extension,"
		+ " read from the file named in it, and it is restated for every request the run goes on to send.\n\n" + block
		+ (earlier === "" ? "" : "\n\nWhat the compaction before this one remembered:\n" + earlier);
	return { summary: summary, firstKeptEntryId: kept, tokensBefore: tokensBefore };
}

// A watcher noticed the file. The stamp usually catches a write on its own, but a rule replaced by text of the same
// length in the same millisecond does not move it, so the notice from a watch drops the held text and the next
// composition reads the file again.
export function forgetRulesReading(deps) {
	heldReadings.delete(deps);
}

// The numbered rules of a composed text, as number and body. The standing-voice guard splits the text the same way,
// and this is the split a notice about changed rules is built from.
export function numberedRulesOf(text) {
	const body = String(text);
	const starts = [...body.matchAll(/^\d+\. \*\*/gm)];
	const rules = new Map();
	starts.forEach((start, i) => {
		const end = i + 1 < starts.length ? starts[i + 1].index : body.length;
		rules.set(String(start[0]).replace(/[^0-9]/g, ""), body.slice(start.index, end).replace(/\s+/g, " ").trim());
	});
	return rules;
}

// Which numbered rules moved between two composed texts: new numbers, gone numbers, and numbers whose rule was
// reworded. A wording change inside one rule is reported by its number, which is what a run has to re-read.
// One named section of a composed system text, replaced with fresh text and nothing else touched. A request's
// system text is one string built from named sections (dist/core/messages.js buildSystemPrompt), so this is how a
// rule reaches a run that is already going: the machine_rules block of the payload about to be sent.
export function replaceSectionOfSystemText(text, name, fresh) {
	const body = String(text);
	const open = "<" + name + ">";
	const close = "</" + name + ">";
	const start = body.indexOf(open);
	if (start < 0) return { patched: false, text: body };
	const end = body.indexOf(close, start);
	if (end < 0) return { patched: false, text: body };
	const next = body.slice(0, start) + open + "\n" + String(fresh).replace(/^\n+|\n+$/g, "") + "\n" + close + body.slice(end + close.length);
	return { patched: true, text: next };
}

// The system text of a provider payload, wherever that payload keeps it. An OpenAI-shaped payload carries a system
// message whose content is a string or an array of text blocks; an Anthropic-shaped payload carries `system`.
// The answer also names the object the text stands in and the field of it: that is where the fresh rules
// text has to be put, and it is why the payload handed back is the payload handed in.
export function systemTextOfPayload(payload) {
	if (!payload) return { found: false, text: "", where: "", holder: null, field: "" };
	if (typeof payload.system === "string") return { found: true, text: payload.system, where: "system", holder: payload, field: "system" };
	const messages = Array.isArray(payload.messages) ? payload.messages : [];
	for (const message of messages) {
		if (!message || message.role !== "system") continue;
		if (typeof message.content === "string") return { found: true, text: message.content, where: "message", holder: message, field: "content" };
		if (Array.isArray(message.content)) {
			const block = message.content.find((part) => part && typeof part.text === "string" && part.text.includes("<machine_rules>")) || message.content.find((part) => part && typeof part.text === "string");
			if (block) return { found: true, text: String(block.text), where: "message-block", holder: block, field: "text" };
		}
	}
	return { found: false, text: "", where: "", holder: null, field: "" };
}

// Put the fresh rules text into the payload the run was handed, in the field that carries its system text, and
// hand that same payload back. The rewrite builds no request of its own and hands back no wrapper: pi assigns the
// value a before_provider_request handler returns AS the payload (dist/core/extensions/runner.js,
// emitBeforeProviderRequest), so an answer shaped { payload: ... } replaces the request with a one-field object
// carrying neither messages nor model. Measured on this machine 2026-11-27 and 2026-11-28: four runs ended with
// the provider answering "messages must be a non-empty list: send at least one message", each one in the same
// second as the journal line naming the rewrite.
export function payloadWithRules(payload, fresh) {
	const found = systemTextOfPayload(payload);
	if (!found.found) return { patched: false, payload: payload, where: "", action: "" };
	const body = String(found.text);
	const open = "<machine_rules>";
	const close = "</machine_rules>";
	const held = String(fresh).replace(/^\s+|\s+$/g, "");
	// Row 1.6 of the-standing-rules-block-is-placed-and-counted: the standing block now rides inside the
	// section the harness renders as rules, so the guard rewrites the marked block where it stands and leaves
	// the section's own wrapper and the harness guidance beside it untouched. The section-named rewrite below
	// still answers a prompt that carries the block as its own machine_rules section.
	const marked = replaceMarkedRulesBlock(body, fresh);
	if (marked.patched) {
		found.holder[found.field] = marked.text;
		return { patched: true, payload: payload, where: found.where, action: "replaced" };
	}
	// A prompt that carries the harness's rules section but no block in it yet: the block goes inside that
	// section, beside whatever the harness wrote there.
	const insideRules = carryBlockInSectionOfSystemText(body, HARNESS_RULES_SECTION, fresh);
	if (insideRules.patched) {
		found.holder[found.field] = insideRules.text;
		return { patched: true, payload: payload, where: found.where, action: "replaced" };
	}
	if (body.indexOf("<" + HARNESS_RULES_SECTION + ">") !== -1) return { patched: false, payload: payload, where: found.where, action: "unchanged" };
	const replaced = replaceSectionOfSystemText(body, "machine_rules", fresh);
	if (replaced.patched) {
		if (replaced.text === body) return { patched: false, payload: payload, where: found.where, action: "unchanged" };
		found.holder[found.field] = replaced.text;
		return { patched: true, payload: payload, where: found.where, action: "replaced" };
	}
	// Row 1.1 of the-standing-rules-stand-in-every-request-the-run-sends: a request that carries a system text with
	// no rules section is not left carrying no rules. The section is added at the end of the same text, in the same
	// holder pi handed - the reader's word of 2026-11-29 is that the rules are always in the context a run works in.
	found.holder[found.field] = body.replace(/\s+$/, "") + "\n\n" + open + "\n" + held + "\n" + close;
	return { patched: true, payload: payload, where: found.where, action: "added" };
}

// The compile of the machine's global rules texts into one file (row 1.2 of the-rules-file-is-one-file-in-the-agent-home):
// every numbered rule of the rules text is kept, a line of the appended text that a numbered rule already states is
// folded away and named with the rule that carries it, and a line nothing carries becomes a new numbered rule. Carrying
// is measured by distinctive words: a line is carried when at least 60% of the words it says (stopwords dropped) stand
// in that rule's body - a stated rule, not a guess, and the compile prints what it folded and what it kept.
const COMPILE_STOP_WORDS = new Set(["a", "an", "and", "are", "as", "at", "be", "because", "but", "by", "do", "for", "from", "in", "into", "is", "it", "its", "not", "of", "on", "or", "should", "that", "the", "their", "them", "this", "to", "unnecessary", "up", "we", "with", "you", "your"]);

function distinctiveWordsOf(text) {
	return new Set(String(text).toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((word) => word !== "" && word.length > 2 && !COMPILE_STOP_WORDS.has(word)));
}

export function ruleCarriesLine(body, line) {
	const wanted = distinctiveWordsOf(line);
	if (wanted.size === 0) return true;
	const held = distinctiveWordsOf(body);
	let shared = 0;
	for (const word of wanted) if (held.has(word)) shared += 1;
	return shared / wanted.size >= 0.6;
}

export function compileRulesText(baseText, extraText) {
	const rules = numberedRulesOf(baseText);
	// A heading says what a block is called, not what a run must do; only the lines under it are rules.
	const lines = String(extraText).split("\n").filter((line) => !/^\s*#/.test(line)).map((line) => String(line).replace(/^\s*[-*]\s+/, "").trim()).filter((line) => line !== "");
	const folded = [];
	const carried = [];
	for (const line of lines) {
		let holder = null;
		for (const [number, body] of rules) {
			if (ruleCarriesLine(body, line)) { holder = number; break; }
		}
		if (holder !== null) { folded.push({ line: line, rule: holder }); continue; }
		// A numbered rule arriving from another text is kept as a rule, with its body intact, rather than flattened
		// into a heading: what nothing carries still has to say what it says.
		carried.push(line);
	}
	let text = String(baseText).replace(/\s+$/, "");
	let next = 0;
	for (const number of rules.keys()) next = Math.max(next, Number(number));
	for (const line of carried) {
		next += 1;
		// A numbered rule arriving from another text keeps its body; a bare line becomes a rule heading.
		const body = /^\d+\.\s/.test(line) ? String(line).replace(/^\d+\.\s*/, "") : String(line).replace(/\s*\.\s*$/, "");
		text = text + "\n\n" + String(next) + ". **" + body.replace(/\*\*/g, "").trim() + "**";
		rules.set(String(next), line);
	}
	return { text: text, folded: folded, carried: carried };
}

// The global rules texts the one file replaces. They are named so a guard can refuse a machine that keeps one of them
// standing beside RULES.md and pays for the same rule twice.
export function otherGlobalRulesTextsOf(deps) {
	const home = agentHomeOf(deps);
	return [
		{ path: join(home, "APPEND_SYSTEM.md"), kind: "text the harness appends to every run" },
		{ path: join(home, "AGENTS.md"), kind: "rules text the harness reads as a machine-wide context file" },
		{ path: join(deps.dataHome(), "pi-workbench", "rules", "machine-rules.md"), kind: "rules text under the state home the one file replaced" },
	];
}

export function changedRuleNumbers(before, after) {
	const was = numberedRulesOf(before);
	const now = numberedRulesOf(after);
	const moved = [];
	for (const [number, body] of now) {
		if (!was.has(number)) moved.push(`${number} (new)`);
		else if (was.get(number) !== body) moved.push(number);
	}
	for (const number of was.keys()) if (!now.has(number)) moved.push(`${number} (gone)`);
	return moved;
}

// The rules that moved, in the words they now stand in. Row 1.2 of
// a-moved-rule-is-handed-to-the-run-in-its-own-words: a run already going is handed the rule itself, not a number
// it has to go and read out of a file. The number is kept as a label; the body is carried whole, with its heading,
// because a rule cut in half is a different instruction. A rule gone from the text is named as gone - its body
// belonged to a text that no longer stands.
export function movedRulesOf(before, after) {
	const was = numberedRulesOf(before);
	const now = numberedRulesOf(after);
	const moved = [];
	const strip = (body) => String(body).replace(/^\s*\d+\.\s*/, "");
	for (const [number, body] of now) {
		if (!was.has(number)) moved.push({ number, state: "new", body: strip(body) });
		else if (was.get(number) !== body) moved.push({ number, state: "changed", body: strip(body) });
	}
	for (const number of was.keys()) if (!now.has(number)) moved.push({ number, state: "gone", body: "" });
	return moved;
}

// The text that moved outside any numbered entry: a rules file that carries no numbered rules at all, or a line
// added beside one. Carried as lines, in the order they stand, up to a bound - a whole file rewritten mid-run is
// not news a run can hold.
export function movedRuleLines(before, after) {
	const split = (t) => String(t).split("\n").map((l) => String(l).trim()).filter((l) => l !== "" && !/^#/.test(l));
	const was = split(before);
	const now = split(after);
	const wasSet = new Set(was);
	const nowSet = new Set(now);
	const bound = 40;
	const added = now.filter((l) => !wasSet.has(l));
	const gone = was.filter((l) => !nowSet.has(l));
	return { added: added.slice(0, bound), gone: gone.slice(0, bound), truncated: added.length > bound || gone.length > bound };
}

// A piece of the moved text to look for in an instruction text: the tail of a moved rule's body, or of a line that
// moved outside any numbered entry. The tail rather than the head because a heading repeats the shape of other rules,
// and a tail is the part a rewritten instruction text has to hold if the rule really arrived.
export function movedTextProbe(moved, movedText) {
	const list = Array.isArray(moved) ? moved : [];
	const bodies = list.map((rule) => String((rule && rule.body) || "")).filter((body) => body.trim() !== "");
	const lines = movedText && Array.isArray(movedText.added) ? movedText.added : [];
	for (const piece of bodies.concat(lines)) {
		const tail = piece.length > 48 ? piece.slice(piece.length - 48) : piece;
		if (tail.trim() !== "") return tail;
	}
	return "";
}

// The text a run is given when the standing rules moved: each moved rule once, in the order its number stands.
// It names no file and asks for no reading - the reader's word of 2026-11-29 is that a rule arrives immediately,
// and a sentence that sends the run to the rules file reads as a wait.
export function rulesMovedNotice(moved, movedText) {
	const list = Array.isArray(moved) ? moved : [];
	const text = movedText && typeof movedText === "object" ? movedText : { added: [], gone: [], truncated: false };
	if (list.length === 0 && text.added.length === 0 && text.gone.length === 0) return "";
	if (list.length === 0) {
		// Row 1.1 and 1.2 of the-rules-move-notice-says-what-left-and-what-stands: the two halves of a text-level
		// move are named as themselves. A line that left used to be printed beside a line that arrived and then
		// the whole notice closed by calling all of it the standing text - measured 2026-11-29, that told a run to
		// hold a rule the run itself had just moved out onto a trigger.
		const parts = [];
		if (text.added.length > 0) {
			parts.push("Text that stands now, quoted whole:");
			parts.push(...text.added.map((l) => `+ ${l}`));
		}
		if (text.gone.length > 0) {
			if (parts.length > 0) parts.push("");
			parts.push("Text that left the standing rules - it is quoted here so the move can be recognised, not because it stands:");
			parts.push(...text.gone.map((l) => `- ${l} (gone)`));
		}
		const closing = text.added.length > 0
			? "What stands from here on is the text named as standing above; text named as gone stands in the standing rules no longer."
			: "Nothing quoted above stands: from here on the standing rules carry less text than they did.";
		return `The standing machine rules changed during this run.
${parts.join("\n")}${text.truncated ? "\n(the move is longer than this; the standing rules carry all of it from here on)" : ""}
${closing}`;
	}
	const rows = list.map((rule) => rule && rule.state === "gone"
		? `Rule ${rule.number || "?"} no longer stands in the standing rules.`
		: `Rule ${rule && rule.number} (${rule && rule.state}): ${String((rule && rule.body) || "")}`);
	// Text that moved beside the numbered entries - a line added under a rule, or a rule written without a number.
	// A line already inside a body carried above is not repeated. Text that left the text is not quoted when a numbered
	// entry moved, because what a run has to hold is the text that stands now, not the text that was.
	const bodies = list.map((rule) => String((rule && rule.body) || ""));
	const outside = text.added.filter((l) => !bodies.some((body) => body.includes(l)));
	if (outside.length > 0) {
		rows.push("");
		rows.push("Text that moved outside a numbered entry:");
		rows.push(...outside.map((l) => `+ ${l}`));
	}
	return `The standing machine rules changed during this run. Each rule that moved is here as it now stands:
${rows.join("\n")}${outside.length > 0 && text.truncated ? "\n(the move is longer than this; the standing rules carry all of it from here on)" : ""}
This is what the standing rules say from here on.`;
}

// One phrase that only the standing rules carry, used to notice that a run was already handed them as a context file.
const RULE_HEADS_FOR_DUPLICATE_CHECK = "Documentation and code are written in English";

// Written on every run, not once per process: pi answers a changed section with a patch for that section alone, so
// re-stating it is what lets a corrected rule reach a session already running instead of only the next one.
export function machineRulesSection(deps) {
	return async function onRunStart(event, _ctx) {
		const options = event && event.systemPromptOptions;
		const sections = options && options.sections;
		if (!sections) {
			deps.log("machine-rules-section: the run hands no mutable systemPromptOptions.sections, so the standing rules are not sent to this run");
			return "skipped";
		}
		// The transition, until the row that withdraws the installed copy lands: a machine that still reads these rules
		// as a context file (the installer wrote it at the agent directory) is sent the same text once, not twice -
		// measured 2026-11-18, the standing composition is 8968 characters and the installed file carries 13742, so
		// paying both is 8968 characters on every request of every project. The guard reads the content of the context
		// files the run was handed (dist/core/system-prompt.js renderProjectContext, entries of { path, content }),
		// so it also stands when a reader keeps rules of his own at that path.
		const carried = (options.contextFiles || []).find((f) => String((f && f.content) || "").includes(RULE_HEADS_FOR_DUPLICATE_CHECK));
		if (carried) {
			deps.log("machine-rules-section: this run already reads the standing rules as a context file at " + String(carried.path || "(unnamed)") + ", so no section is added on top of it");
			return "skipped";
		}
		// Row 1.1 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives: the section is met with the marked block of
		// the held reading, and a section that already holds that same block is left standing - restating identical text
		// is what made every request of every run look like a rewrite.
		const section = markedRulesBlock(deps);
		if (section === "") {
			deps.log("machine-rules-section: no rules text was read, so this run is met with no rules section");
			return "skipped";
		}
		// Row 1.6 of the-standing-rules-block-is-placed-and-counted: the block rides inside the section the
		// harness renders as rules, beside the guidance the harness writes there, instead of standing as its own
		// section at the end of the prompt. Where a marked block already stands in that text it is rewritten in
		// place, so a run is not met with the rules twice.
		const harnessRules = typeof sections[HARNESS_RULES_SECTION] === "string" ? sections[HARNESS_RULES_SECTION] : "";
		const composed = carryBlockInRulesSection(harnessRules, section);
		const closing = sections[RULES_CHECK_SECTION];
		if (composed === harnessRules && closing === RULES_CHECK_LINE && !hasOwnRulesSection(sections)) return "already right";
		sections[HARNESS_RULES_SECTION] = composed;
		if (hasOwnRulesSection(sections)) delete sections[MACHINE_RULES_SECTION];
		// Row 1.5 of the-standing-rules-block-is-placed-and-counted: the reminder closes the prompt as well as the
		// rules block, so the last text a run reads before its work is the instruction to check the rulebook. It is
		// one line, not a second copy of the rules.
		sections[RULES_CHECK_SECTION] = RULES_CHECK_LINE;
		// Row 2.2 of the-machine-rules-come-from-the-extension: this is the only trace, per process, that the standing text
		// was sent. pibot pipes pi's stderr into the journal (internal/agent/pi/stderr_journal_test.go), so a later
		// review asks the journal for this line and the character count instead of trying to read a prompt.
		deps.log("machine-rules-section: " + (harnessRules ? "rewrote inside" : "created") + " the \"" + HARNESS_RULES_SECTION + "\" part of this run's prompt with " + section.length + " characters of standing rules" + (harnessRules ? ", the harness's own guidance standing beside it" : "") + (hasOwnRulesSection(sections) ? "" : " (no separate " + MACHINE_RULES_SECTION + " section is added)"));
		return standing ? "replaced" : "added";
	};
}

