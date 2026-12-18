// The workbench kernel: the machine rules text, the home it lives in, and the composition of the standing rules a
// run is greeted with. It stands apart from the tools the workbench produced - the verbs over this project's OpenSpec
// - so that a change to what the machine watches and a change to a verb do not land in one file
// (row 1.1 of the-workbench-kernel-stands-apart-from-what-it-produced). It names no verb and imports no verb code.

import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { journalAppend } from "./journal.js";

// What the kernel needs from the machine: less than the extension's whole dependency shape, so the kernel can be
// read, tested and rewritten without the verb code in view.
// RulesSource - what the kernel needs from the machine: dataHome, sourceRoot, readFile, writeFile, mkdir, log.
// The extension's own dependency shape satisfies it; nothing here reaches for more.

// The source a call gets when nothing is handed to it: the same home and the same source root the extension uses.
export function defaultRulesSource() {
	const sourceRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
	const dataHome = process.env.XDG_DATA_HOME || join(homedir(), ".local", "share");
	const kernelSource = {
		dataHome: () => dataHome,
		agentHome: () => process.env.PI_CODING_AGENT_DIR || join(homedir(), ".pi", "agent"),
		sourceRoot: () => sourceRoot,
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, content) => writeFileSync(p, content),
		stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
		mkdir: (p) => mkdirSync(p, { recursive: true }),
		// The kernel journals to the same file the extension journals to, and to no stream.
		log: (line) => { journalAppend(kernelSource, line); },
	};
	return kernelSource;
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
	if (fresh === "") { return body; }
	const open = body.indexOf(RULES_MARK_OPEN);
	if (open === -1) { return body === "" ? fresh : `${body.replace(/\s+$/, "")}\n\n${fresh}`; }
	const closeAt = body.indexOf(RULES_MARK_CLOSE, open);
	const end = closeAt === -1 ? body.length : closeAt + RULES_MARK_CLOSE.length;
	return body.slice(0, open) + fresh + body.slice(end);
}

// The marked blocks a text carries, in the order they stand: each one named by the file= the mark names.
export function markedBlocksOf(text) {
	const body = String(text || "");
	const blocks = [];
	let at = 0;
	while (true) {
		const start = body.indexOf(RULES_MARK_OPEN, at);
		if (start === -1) { break; }
		const markEnd = body.indexOf("]]", start);
		const closeAt = body.indexOf(RULES_MARK_CLOSE, start);
		const end = closeAt === -1 ? body.length : closeAt + RULES_MARK_CLOSE.length;
		blocks.push({ file: markEnd === -1 ? "" : (body.slice(start, markEnd).match(/file=([^\] ]+)/) || [])[1] || "", text: body.slice(start, end) });
		at = end;
	}
	return blocks;
}

// One block per watched rules text, placed in a text: a block whose mark names the same file is rewritten where it
// stands, and only a block that stands nowhere is carried after the text already there. Row 1.3 of
// rules-carry-routes-and-machine-rules-stand-alone: the rules of a request are paid once, not composed and then
// appended beside themselves.
// The file name a marked block carries in its own mark.
function blockFileOf(block) {
	const head = String(block || "").slice(0, RULES_MARK_OPEN.length + 200);
	const found = head.indexOf("file=");
	if (found === -1) { return ""; }
	const rest = head.slice(found + 5);
	const end = rest.search(/[\]\s]/);
	return end === -1 ? "" : rest.slice(0, end);
}

export function replaceOrCarryBlocks(text, blocks) {
	let body = String(text || "");
	let appended = false;
	let rewritten = 0;
	for (const block of blocks) {
		const fresh = String(block || "").replace(/^\s+|\s+$/g, "");
		if (fresh === "") { continue; }
		const name = blockFileOf(fresh);
		const standing = markedBlocksOf(body).find((entry) => name !== "" && entry.file === name);
		if (standing) {
			body = body.slice(0, body.indexOf(standing.text)) + fresh + body.slice(body.indexOf(standing.text) + standing.text.length);
			rewritten += 1;
			continue;
		}
		body = body.replace(/^\s+|\s+$/g, "") + (body.replace(/^\s+|\s+$/g, "") === "" ? "" : "\n\n") + fresh;
		appended = true;
	}
	return { patched: body !== String(text || ""), text: body, appended: appended, rewritten: rewritten };
}

// The marked standing block wherever it stands in a system text, rewritten in place. This is the half the
// request guard needs once the block lives inside another section: the wrapper around it and the text beside
// it are not touched.
export function replaceMarkedRulesBlock(text, fresh) {
	const body = String(text || "");
	const start = body.indexOf(RULES_MARK_OPEN);
	if (start === -1) { return { patched: false, text: body }; }
	const closeAt = body.indexOf(RULES_MARK_CLOSE, start);
	const end = closeAt === -1 ? body.length : closeAt + RULES_MARK_CLOSE.length;
	const held = String(fresh || "").replace(/^\s+|\s+$/g, "");
	const next = body.slice(0, start) + held + body.slice(end);
	if (next === body) { return { patched: false, text: body }; }
	return { patched: true, text: next };
}

// Whether the composition still carries the section the extension used to add on its own.
// A section of a composed system text, with the standing block carried inside it and the text already there
// left in place: the harness's own guidance keeps its seat and the marked block is rewritten or appended
// beside it. Nothing is patched when the section already carries exactly this block.
export function carryBlockInSectionOfSystemText(text, name, fresh) {
	const body = String(text || "");
	const open = `<${name}>`;
	const close = `</${name}>`;
	const start = body.indexOf(open);
	if (start < 0) { return { patched: false, text: body }; }
	const end = body.indexOf(close, start);
	if (end < 0) { return { patched: false, text: body }; }
	const inner = body.slice(start + open.length, end);
	const composed = carryBlockInRulesSection(inner, fresh);
	if (composed === inner) { return { patched: false, text: body }; }
	return { patched: true, text: body.slice(0, start) + open + composed + close + body.slice(end + close.length) };
}

export function hasOwnRulesSection(sections) {
	const own = sections?.[MACHINE_RULES_SECTION];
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
	if (reader !== null) { return String(reader(name) || ""); }
	if (typeof process === "undefined" || !process.env) { return ""; }
	return String(process.env[name] || "");
}

export function agentHomeOf(deps) {
	if (typeof deps.agentHome === "function") { return String(deps.agentHome()); }
	// A machine that hands no agent home still has one: the same order pi itself resolves it in.
	const named = String(envValueOf(deps, "PI_CONFIG_DIR") || envValueOf(deps, "PI_CODING_AGENT_DIR"));
	if (named !== "") { return named; }
	const home = String(envValueOf(deps, "HOME"));
	return home === "" ? join(".pi", "agent") : join(home, ".pi", "agent");
}

export function liveRulesPathOf(deps) {
	// Row 3.1 of the-rules-and-tools-are-measured-then-cut: the arms gate has to greet a run with a candidate rules text while every other part of the machine stays as it is, so the live file can be named from the environment. Nothing else names it.
	const named = envValueOf(deps, "PI_WORKBENCH_RULES_FILE");
	if (named !== "") { return named; }
	return join(agentHomeOf(deps), LIVE_RULES_FILE_NAME);
}

// The machine rules text: the minimum a run needs to work and the base names a route line assumes, watched on its
// own and carried as <machine_rules>. Row 1.1 of rules-carry-routes-and-machine-rules-stand-alone, on the reader's
// word of 2026-12-01 naming the top level of the agent home. The named override is the same kind of door the
// reader's text has, so the arms gate can greet a run with a candidate machine text too.
const MACHINE_RULES_FILE_NAME = "MACHINE_RULES.md";

export function machineRulesPathOf(deps) {
	const named = envValueOf(deps, "PI_WORKBENCH_MACHINE_RULES_FILE");
	if (named !== "") { return named; }
	return join(agentHomeOf(deps), MACHINE_RULES_FILE_NAME);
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
		if (!stat) { return "absent"; }
		return `${String(stat.size)}:${String(Math.round(stat.mtimeMs))}`;
	} catch {
		return "unreadable";
	}
}

// A rule written since the last composition is in the next composition's text. There is one rules text and it is the
// machine's own: the extension ships no rules of its own and writes none for a machine that has none yet, so a missing
// file is an answer that names the file rather than a composition invented on the spot (row 2.1 of
// the-rules-file-is-one-file-in-the-agent-home, the reader's word of 2026-11-27: the one file is the source of all rules).
export function rulesReadingOf(deps, livePath) {
	const stamp = rulesStampOf(deps, livePath);
	let held = heldReadings.get(deps);
	if (!held) {
		held = new Map();
		heldReadings.set(deps, held);
	}
	const heldEntry = held.get(livePath);
	if (heldEntry && heldEntry.stamp !== RETIRED_RULES_STAMP && heldEntry.stamp === stamp) {
		const kept = heldEntry.answer;
		return { livePath: kept.livePath, liveChars: kept.liveChars, seeded: false, reRead: false, problem: kept.problem, text: kept.text, readAt: kept.readAt };
	}
	let text = "";
	try {
		text = String(deps.readFile(livePath)).replace(/\s+$/, "");
	} catch {
		const problem = `no rules text at ${livePath}: the rules live in the two files the machine names, written by the reader or by a run at his word`;
		deps.log(`[workbench] ${problem}`);
		return { livePath: livePath, liveChars: 0, seeded: false, reRead: true, problem: problem, text: "" };
	}
	// The moment of the reading travels with the text: the marked block names it, and a later run can tell a
	// carried block from a stale one (row 1.4 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives).
	// A re-read that answers the text it already held is no rule that moved, so it keeps the moment of the reading
	// it replaces. The moment stands inside the block text, and a block stamped with a new moment is a block the
	// request guard rewrites: measured on this machine 2026-12-02, 54 requests were rewritten with the same line
	// saying "no rule had moved since the last reading", every one of them paid for a stamp rather than for a rule.
	const keptReading = heldEntry === undefined ? null : heldEntry.answer;
	const answer = { livePath: livePath, liveChars: text.length, problem: "", text: text, readAt: keptReading !== null && keptReading.text === text ? keptReading.readAt : new Date().toISOString() };
	// A reading that could not read anything is not held: the next composition has to try the file again rather
	// than answer from an empty text it failed to read.
	// The stamp is taken again after the reading: a composition that had to seed the file wrote it on the way
	// in, and holding the stamp of a file that was not there yet would make the very next composition read it twice.
	held.set(livePath, { stamp: rulesStampOf(deps, livePath), answer: answer });
	return { seeded: false, reRead: true, livePath: answer.livePath, liveChars: answer.liveChars, problem: answer.problem, text: answer.text, readAt: answer.readAt };
}

// The reader's own rules text - the one his skills and his rules stand in.
export function rulesReading(deps) {
	return rulesReadingOf(deps, liveRulesPathOf(deps));
}

// The two rules texts a session stands over, answered as the paths this machine reads them from. The watch stands
// on these files and on nothing else: the home they stand in is the agent home, which also holds the settings,
// the lock files, the model store and the run records of the machine, and those move between the steps of every
// run (measured 2026-12-02: 307 watch lines over such entries in one day, none of them naming a rule).
export function watchedRulesTextsOf(deps) {
	const source = deps || defaultRulesSource();
	return [liveRulesPathOf(source), machineRulesPathOf(source)];
}

// Row 1.1 of rules-carry-routes-and-machine-rules-stand-alone: the two watched texts answered together, each with
// its own path, its own moment and its own problem when its file is absent.
export function rulesReadingsOf(deps) {
	const source = deps || defaultRulesSource();
	return { reader: rulesReadingOf(source, liveRulesPathOf(source)), machine: rulesReadingOf(source, machineRulesPathOf(source)) };
}

export function standingMachineRules(deps) {
	return rulesReading(deps || defaultRulesSource()).text;
}

// Row 2.2 of the-codemode-description-stands-in-the-rules-alone, on the reader's word of 2026-12-02 that the tool
// catalog leaves the standing text: the one declaration a script-only session keeps is written from the calls the
// standing rules name, so the two lists cannot drift apart. A call is a backtick span naming a tool in the form a
// script writes it in; the placeholder shape (await tools.<name>({ ...args })) names no tool and is not one.
// Row 1.3 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the calls the call-shape part names as
// the machine's own. The reading weighs them against the calls the process reports and answers the names the part
// carries that the process does not report. A reading that answers nothing - no inventory, an empty one - answers
// no mismatch: the question is what this process reported, not what it might not hold.
export const BASE_CALL_NAMES = Object.freeze(["bash", "read", "write", "edit", "python", "grep", "find", "ls"]);

export function baseCallMismatchOf(text, reportedNames) {
	const list = Array.isArray(reportedNames) ? reportedNames.map((name) => String(name)) : [];
	if (list.length === 0) { return []; }
	const named = new Set();
	for (const span of standingCallSpansOf(text)) {
		const match = String(span).match(/tools\.([a-z_]+)\x28/);
		if (match) { named.add(match[1]); }
	}
	const held = new Set(list);
	return BASE_CALL_NAMES.filter((name) => named.has(name) && !held.has(name));
}

export function standingCallSpansOf(text) {
	const spans = [];
	for (const match of String(text || "").matchAll(/`([^`\n]*tools\.[a-z_]+\x28[^`\n]*)`/g)) {
		const span = match[1].trim();
		if (span && !spans.includes(span)) { spans.push(span); }
	}
	return spans;
}

// Row 3.2 of one-finding-door-answers-a-wrong-or-missing-tool-call: the sentences the script door's own rule line
// carries beside the call spans - the ask-first step and the shape a call is written in - are read out of the same
// standing text and lifted whole, so the description of the one declaration a script-only session is given is filled
// from the machine rules text rather than composed beside it. The marks are the words the rule line opens with;
// a text that carries neither sentence hands nothing, and the harness's own description stands.
export const SCRIPT_DOOR_SENTENCE_MARKS = Object.freeze(["Ask it before", "Write every call"]);

export function scriptDoorRulesOf(text) {
	const sentences = String(text || "").split(/(?<=[.!?])\s+/);
	const carried = [];
	for (const mark of SCRIPT_DOOR_SENTENCE_MARKS) {
		const found = sentences.find((sentence) => String(sentence).startsWith(mark));
		if (found && !carried.includes(found.trim())) { carried.push(found.trim()); }
	}
	return carried;
}

// Row 2.2 of the-standing-prompt-carries-the-call-shape-when-codemode-stands: the shape of a call written from a
// script is stated once in the text a run is greeted with. The reading takes the composed standing text, cuts it at
// the mark each watched rules text stands in, and answers the call shapes that stand inside a marked block and
// beside it - each one with the two counts that name both places. The state it is written for is an installed
// machine rules text an installer left behind, still carrying the rule line this checkout retired (row 2.1) while
// the standing prompt composes its own part beside it.
// Row 1.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the base calls the part names are
// marks too, so a rules text that repeats one of them beside the composed part is caught as the generic shape is.
export const CALL_SHAPE_MARKS = Object.freeze([
	"await tools.<name>({ ...args })",
	"await tools.read(",
	"await tools.find_tool(",
	"// @options:",
	"await tools.bash(",
	"await tools.write(",
	"await tools.edit(",
	"await tools.python(",
	"await tools.grep(",
	"await tools.find(",
	"await tools.ls(",
]);

export function standingShapeDuplicationOf(composedText) {
	const text = String(composedText || "");
	const blocks = [];
	for (let at = 0; blocks.length < 8; ) {
		const start = text.indexOf(RULES_MARK_OPEN, at);
		if (start === -1) { break; }
		const closeAt = text.indexOf(RULES_MARK_CLOSE, start);
		const end = closeAt === -1 ? text.length : closeAt + RULES_MARK_CLOSE.length;
		blocks.push({ start: start, end: end });
		at = end;
	}
	let insideText = "";
	let outsideText = "";
	let cursor = 0;
	for (const block of blocks) {
		insideText += text.slice(block.start, block.end);
		outsideText += text.slice(cursor, block.start);
		cursor = block.end;
	}
	insideText += "";
	outsideText += text.slice(cursor);
	const times = (where, shape) => String(where).split(shape).length - 1;
	const duplicates = [];
	for (const shape of CALL_SHAPE_MARKS) {
		const inside = times(insideText, shape);
		const beside = times(outsideText, shape);
		if (inside > 0 && beside > 0) { duplicates.push({ shape: shape, inside: inside, outside: beside }); }
	}
	return duplicates;
}
// The mark the standing rules stand in. It is written by this extension and by nothing else, it names the file the
// text was read from and the moment of that reading, and it is what a later look searches a context for: a block
// that survived a compaction or a rewrite can be told from the current reading by the moment it names
// (the-rules-are-carried-by-the-prompt-mechanisms-pi-gives, rows 1.1 and 1.4).
export const RULES_MARK_OPEN = "[[pi-workbench:rules";
export const RULES_MARK_CLOSE = "[[/pi-workbench:rules]]";

// The duty to check the step in front of the run against its rules is no longer composed into the standing
// text (row 4.1 of the-rule-check-leaves-and-the-tool-notice-is-unified, the reader's word of 2026-12-04).
// It is carried by the reminder inside the answer of the step a standing rule governs - stepReminderOf and
// STEP_REMINDER_MARK below - and a rules block closes at its own last line.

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
// the OpenSpec roots and the archives of the session; rules-file-moved from the rule-write path and from the watch
// that stands on each rules file (both retire the reading the session holds of that file); session-compacted from session_compact; reader-message from message_end; step-over-bound from the shell
// bound this kernel already applies. The rest are named so a skill can declare them and stay uncarried until
// the state beside them is computed - a declared trigger is not a carried body.
// Row 1.2 of the-standing-rules-block-is-placed-and-counted: the bounds the standing rules text stays
// inside. Each number was read off the live text on 2026-11-29 - 12,171 characters, 36 lines, 18 rules, the
// longest rule 1,448 characters - rounded up so the reader can add the next few rules without tripping a
// bound, which makes crossing one a fact about growth rather than a matter of taste.
export const RULES_LIMITS = Object.freeze({ characters: 20000, lines: 60, rules: 24 });

// Row 2.3 of rules-carry-routes-and-machine-rules-stand-alone: the machine rules text is bounded by its own figure,
// not by the reader's. Its shipped source - the rule list the installer writes from, measured 2026-12-01: 2543
// characters, 21 lines, 8 rules, longest rule 478 - is the shape these numbers were rounded up from, so a machine
// text outgrowing them is a fact about what the machine started carrying. Read the live shape of both texts with:
// (the rules-length-budget the reading, since removed with the measure directory) ran over this file
export const MACHINE_RULES_LIMITS = Object.freeze({ characters: 6000, lines: 30, rules: 14 });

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
	for (const rule of rules) { if (rule.characters > longestRule) { longestRule = rule.characters; } }
	return { characters: String(text || "").length, lines: lines.length, rules: rules.length, longestRule };
}

// The first bound a text crosses, or null when it sits inside all three. The rule named is the last rule in
// the text - the one a run would have to trade away - so the answer says what cannot be kept instead of
// printing a number alone.
// The bound that belongs to a rules text: the machine's own text carries its own figures, everything else is
// measured against the reader's. Row 2.3 of rules-carry-routes-and-machine-rules-stand-alone.
// Which bound a rules text is measured against: the file named MACHINE_RULES.md carries its own figures.
export function rulesLimitsFor(path) {
	const name = String(path || "").split("/").filter(Boolean).slice(-1)[0] || "";
	return name.toLowerCase() === MACHINE_RULES_FILE_NAME.toLowerCase() ? MACHINE_RULES_LIMITS : RULES_LIMITS;
}

export function rulesLimitsViolationFor(path, text) {
	const crossing = rulesLimitsAgainst(text, rulesLimitsFor(path));
	if (crossing === null) { return null; }
	return Object.assign({}, crossing, { path: String(path || "") });
}

export function rulesLimitsViolation(text) {
	return rulesLimitsViolationFor(liveRulesPathOf(defaultRulesSource()), text);
}

function rulesLimitsAgainst(text, limits) {
	const shape = rulesShapeOf(text);
	const crossed = [
		{ limit: "characters", held: shape.characters, bound: limits.characters },
		{ limit: "lines", held: shape.lines, bound: limits.lines },
		{ limit: "rules", held: shape.rules, bound: limits.rules },
	];
	for (const item of crossed) {
		if (item.held <= item.bound) { continue; }
		const rules = String(text || "").split("\n").filter((line) => /^-\s+/.test(line));
		return { limit: item.limit, held: item.held, bound: item.bound, shape, rule: rules.length ? rules.at(-1) : "" };
	}
	return null;
}

// Rows 1.1-1.2 of rules-are-complied-with-and-reconciled-at-every-boundary: a rule is answered by what a run
// did, not by how the rule is worded. This module holds the closed vocabulary of action shapes, the match from a
// rule to a shape, and the counting of the events a shape reads; the detectors that turn a session record into
// those events stood in the rules-compliance the reading, since removed with the measure directory; it named the reading each event came from.
// Nothing here reads a file, so a later row can hand the same reading to a boundary it already fires.

/** The rules of a rules text, in the order the text carries them, each with the characters it costs the run
 *  that reads it. A rule is the same left-margin bullet rulesShapeOf counts; indented bullets belong to the
 *  rule above them. */
export function rulesListedOf(text) {
	const rules = [];
	for (const line of String(text || "").split("\n")) {
		if (!/^-\s+/.test(line)) { continue; }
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
// the session-scan the reading, since removed with the measure directory stood in row 1.3 of rules-are-complied-with-and-reconciled-at-every-boundary, because the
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
		if (!ground || !namesAny(ground.namedBy, body)) { return false; }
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
	return RUN_ACTION_SHAPES.filter((shape) => shape.actions.every((action) => vocabulary.actions.includes(action)) && vocabulary.measures.includes(shape.measure));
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
 * @returns {{action: string, owes: string}[]} one entry per action a rule of the text governs, deduped by action. A
 *   rule no action reaches is not named, and no entry quotes a rule's wording or names a rule by its number.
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
			if (owes === undefined || !named.actions.includes(action)) { continue; }
			if (seen.has(action)) { continue; }
			seen.add(action);
			owed.push({ action: action, owes: owes });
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
	if (/\d/.test(body)) { return { outcome: RUN_OUTCOMES[0], because: "its text carries a number a check can compare" }; }
	if (RULE_ACTION_WORDS.test(body)) { return { outcome: RUN_OUTCOMES[1], because: "its text names an action a step could be gated at" }; }
	return { outcome: RUN_OUTCOMES[2], because: "its text carries neither a number a check can compare nor an action a step could gate" };
}

// The trace itself: the doors a run opened, read out of what it did rather than out of what it said about
// itself. Row 1.1 of rules-are-complied-with-and-reconciled-at-every-boundary put this extraction in
// the rules-compliance the reading, since removed with the measure directory; row 1.3 moved it here so the standing reading over a window of records and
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

// Whether a text carries a script this machine's rules do not stand in. The rules texts are written in English, so a
// rule line carrying Cyrillic, the Japanese syllabaries, CJK, Arabic or Hangul is refused at the write. Exported so
// the rules tool reads the same check the trace reading uses, rather than a second copy of the pattern.
export function carriesNonLatinScript(text) {
	return NON_LATIN_SCRIPT.test(String(text || ""));
}

const DOOR_OPEN = /\btools\.([A-Za-z_][A-Za-z0-9_]*)\s*\(\s*\{/g;

/** The region of a door's arguments, braces counted outside any quote: a command holding a brace must not make
 *  the next door disappear. */
function regionOf(text, openAt) {
	let depth = 0;
	let quote = null;
	for (let i = openAt; i < text.length; i += 1) {
		const ch = text[i];
		if (quote) {
			if (ch === quote && text[i - 1] !== "\\") { quote = null; }
			continue;
		}
		if (ch === "\"" || ch === "'" || ch === BACKTICK) { quote = ch; continue; }
		if (ch === "{") { depth += 1; }
		else if (ch === "}") {
			depth -= 1;
			if (depth === 0) { return text.slice(openAt, i + 1); }
		}
	}
	return text.slice(openAt);
}

/** The tools a codemode script called, each with the text of its arguments. In a wrapper-only session this is
 *  the only place a real call is visible (the session-scan the reading, since removed with the measure directory, wrapperShare). */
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
	const at = region.indexOf(`${name}:`);
	if (at < 0) { return ""; }
	let i = at + name.length + 1;
	while (i < region.length && (region[i] === " " || region[i] === "\n" || region[i] === "\t")) { i += 1; }
	const quote = region[i];
	if (quote !== "\"" && quote !== "'" && quote !== BACKTICK) { return ""; }
	i += 1;
	let out = "";
	while (i < region.length) {
		const ch = region[i];
		if (ch === "\\" && i + 1 < region.length) { out += region[i + 1]; i += 2; continue; }
		if (ch === quote) { break; }
		out += ch;
		i += 1;
	}
	return out;
}

function isPlanningDoor(door, planningTools) {
	if (planningTools.includes(door.tool)) { return true; }
	if (door.tool === "write" || door.tool === "edit") { return PLANNING_PATH.test(fieldOf(door.region, "path")); }
	return false;
}

/** The shape of a reader-facing message the machine's own rules text rules out: a heading line or a bullet line. */
function shapedLinesOf(text) {
	return String(text).split("\n").filter((line) => /^#{1,6}\s/.test(line) || /^\s*[-*]\s+\S/.test(line));
}


/** The doors one window's calls opened. In a wrapper-only session the calls a run really made stand inside the
 *  script text it handed to codemode, so a wrapper call is read for the doors its script named (the same reading
 *  the session-scan the reading, since removed with the measure directory called wrapperShare). */
export function doorsOfCalls(calls) {
	const doors = [];
	for (const call of calls || []) {
		if (call && call.name === WRAPPER_TOOL) {
			for (const door of doorsOfScript(String((call.arguments?.code) || ""))) { doors.push(door); }
			continue;
		}
		doors.push({ tool: call ? String(call.name || "") : "", region: JSON.stringify((call?.arguments) || {}) });
	}
	return doors;
}

/** The trace events of one window: the doors it opened and the text it answered with. A window of a session
 *  record (the rules-compliance the reading, since removed with the measure directory) and the whole conversation of one run (the boundary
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
		if (door.tool !== "bash") { continue; }
		const command = fieldOf(door.region, "command");
		if (command === "") { continue; }
		const rule = SHELL_FOR_A_TOOL.find((each) => each.pattern.test(command));
		events.push({ traceKind: "shell-repeats-a-tool", breach: Boolean(rule), detail: rule ? command.slice(0, 180) : "" });
	}
	// planning-write: the recording tool, beside a write or an edit aimed straight at a planning file.
	for (const door of doors) {
		if (planningTools.includes(door.tool)) { events.push({ traceKind: "planning-write", breach: false, detail: "" }); continue; }
		if (door.tool !== "write" && door.tool !== "edit") { continue; }
		const path = fieldOf(door.region, "path");
		if (!PLANNING_PATH.test(path)) { continue; }
		events.push({ traceKind: "planning-write", breach: true, detail: path });
	}
	// written-document: what a write or an edit carried into a file, read for the script it was written in.
	for (const door of doors) {
		if (door.tool !== "write" && door.tool !== "edit") { continue; }
		const path = fieldOf(door.region, "path");
		if (path === "" || scratchPath(path)) { continue; }
		const foreign = NON_LATIN_SCRIPT.test(door.region);
		events.push({ traceKind: "written-document", breach: foreign, detail: foreign ? `non-Latin script written into ${path}` : "" });
	}
	// edit-after-read: an edit of a file no read door opened first.
	for (const door of doors) {
		if (door.tool === "read") { readPaths.add(fieldOf(door.region, "path")); continue; }
		if (door.tool !== "edit") { continue; }
		const path = fieldOf(door.region, "path");
		events.push({ traceKind: "edit-after-read", breach: !readPaths.has(path), detail: readPaths.has(path) ? "" : `edited without a read: ${path}` });
	}
	// reader-message: the text a run answers with, read for the shape its rules text rules out.
	for (const turn of turns) {
		if (turn.kind !== "text" || String(turn.text).trim() === "") { continue; }
		const shaped = shapedLinesOf(turn.text);
		events.push({ traceKind: "reader-message", breach: shaped.length > 0, detail: shaped.length ? `line quoted: ${shaped[0].slice(0, 120)}` : "" });
	}
	// research-step and draft-write are facts about a window, not about one door.
	const research = doors.filter((door) => door.tool === "web_search" || door.tool === "web_fetch");
	for (let step = 0; step < research.length; step += 1) events.push({ traceKind: "research-step", breach: false, detail: "" });
	if (research.length === 0 && doors.length > 0 && doors.some((door) => isPlanningDoor(door, planningTools))) {
		events.push({ traceKind: "research-step", breach: true, detail: `window opened by ${JSON.stringify(input.reader || "(a run at work)")}: planning work with no reading beyond the checkout` });
	}
	const drafts = doors.filter((door) => (door.tool === "write" || door.tool === "edit") && fieldOf(door.region, "path").startsWith(DRAFTS_ROOT));
	for (let step = 0; step < drafts.length; step += 1) events.push({ traceKind: "draft-write", breach: false, detail: "" });
	const longMessage = turns.find((turn) => turn.kind === "text" && String(turn.text).length >= REPORT_MESSAGE_MIN_CHARACTERS);
	if (longMessage && drafts.length === 0) {
		events.push({ traceKind: "draft-write", breach: true, detail: `a reader-facing message of ${String(longMessage.text).length} characters with no draft written in the window` });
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
		const role = String((message?.role) || "");
		const parts = Array.isArray(message?.content) ? message.content : [];
		for (const part of parts) {
			if (!part) { continue; }
			if (part.type === "toolCall") { calls.push({ name: String(part.name || ""), arguments: part.arguments || {} }); }
			else if (part.type === "text" && role === "assistant") { turns.push({ kind: "text", text: String(part.text || "") }); }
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
	const source = input.source || { ground: "not named", rulesPath: "not named", rulesChars: 0, reading: "no standing reading stands" };
	const answers = rules.map((rule) => {
		const named = ruleVocabularyOf(rule.text);
		const shapes = ruleShapesOf(rule.text, named);
		if (shapes.length === 0) {
			const outcome = untraceableOutcomeOf(rule.text);
			const over = RUN_ACTION_SHAPES.filter((shape) => shape.actions.some((action) => named.actions.includes(action)));
			return {
				number: rule.number, characters: rule.characters, verdict: "untraceable", shapes: [], traces: 0, breaches: 0, named,
				traceNamed: over.length > 0
					? `${over.map((shape) => shape.trace).join(" | ")} - none of them measures the fact this rule governs`
					: "no action of this vocabulary reaches any trace",
				examples: [], outcome: outcome.outcome, because: outcome.because,
			};
		}
		const kinds = shapes.map((shape) => shape.traceKind);
		const matched = events.filter((event) => kinds.includes(event.traceKind));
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
	const head = `rule ${answer.number} ${answer.verdict} - ${answer.characters} characters`;
	if (answer.verdict === "untraceable") {
		const names = answer.named?.actions.length ? answer.named.actions.join(", ") : "no action of the vocabulary";
		return [`${head} - names: ${names}${withTrace ? ` - traces over that ground: ${answer.traceNamed}` : ""} - outcome: ${answer.outcome} (${answer.because})`];
	}
	if (answer.verdict === "unmeasured") {
		return [`${head} - shapes: ${answer.shapes.join(", ")} - no event of that trace stands in this window`];
	}
	const lines = [`${head} - shapes: ${answer.shapes.join(", ")} - traces: ${answer.traces} - breaches: ${answer.breaches}${withTrace ? ` - trace: ${answer.traceNamed}` : ""}`];
	for (const [index, example] of answer.examples.slice(0, quotes).entries()) {
		lines.push(`    quoted trace ${index + 1}: ${JSON.stringify(example)}`);
	}
	return lines;
}

/** The reading as lines. Pass { brief: true } for one line per rule, without the quoted traces - the reading
 *  an installed tool can carry whole, since its answer is cut at a bound. */
export function complianceReadingReport(reading, options) {
	const brief = Boolean(options?.brief);
	const lines = [];
	lines.push(`RULES COMPLIANCE READING - ground ${reading.source.ground}, rules text ${reading.source.rulesPath} (${reading.answers.length} rules, ${reading.source.rulesChars} characters)`);
	lines.push(`window: since ${reading.window.since}${reading.window.until ? ` until ${reading.window.until}` : ""}, sessions ${reading.window.sessions}, trace events read ${reading.totals.events}`);
	lines.push("answers stand in the order the rules text carries them; a rule is named by its number and its cost, never by its wording");
	for (const answer of reading.answers) { lines.push.apply(lines, complianceAnswerLines(answer, { quotes: brief ? 0 : 3 })); }
	lines.push(`totals: ${reading.totals.kept} kept, ${reading.totals.broken} broken, ${reading.totals.untraceable} untraceable, ${reading.totals.unmeasured} unmeasured`);
	lines.push(`counted by ${reading.source.reading}`);
	return lines.join("\n");
}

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
	if (!parsed || !Array.isArray(parsed.answers) || !parsed.window) { return null; }
	return parsed;
}

// The skills held in these directories, read whole: the name, the file it stands in, the body under the
// frontmatter and that body's size. No situation is computed for a skill and no body is carried into a run -
// row 1.6 of rules-are-complied-with-and-reconciled-at-every-boundary, the reader's word of 2026-11-30:
// "we give up on triggers". What puts a skill in front of a run instead is the reader's own rules text
// naming it, read by ruleNamedSkillsOf below.
// Row 4.1 of the-rule-the-readers-word-is-written-by-its-own-tool: the bound an entry skill's own body splits
// at. 8 000 characters was taken against the pair measured 2026-12-02 - the entry skills the rules name carry
// 1 294 and 6 305 characters of their own body, while leaf skills run from 1 418 to 14 801 and are read once
// when a run opens them, so they stand outside this bound (design.md decision 7). A body over the bound is
// named for the child split it calls for: the parts answering one situation move into a child skill the entry
// names by path, and the entry keeps the order and the route lines.
export const ENTRY_SKILL_BODY_BOUND = 8000;

export function entrySkillSplitsOf(skills, entryNames, bound) {
	const limit = Number.isFinite(bound) && bound > 0 ? Number(bound) : ENTRY_SKILL_BODY_BOUND;
	const entries = new Set(entryNames || []);
	return (skills || [])
		.filter((skill) => entries.has(skill.name) && skill.characters > limit)
		.map((skill) => ({ name: skill.name, file: skill.file, characters: skill.characters, bound: limit }));
}

export function skillsListedFor(source, dirs) {
	const listed = [];
	const seen = new Set();
	for (const dir of dirs) {
		let names = [];
		try { names = source.listDir(dir) || []; } catch { continue; }
		for (const name of names) {
			if (seen.has(name)) { continue; }
			seen.add(name);
			const file = join(dir, name, "SKILL.md");
			let text = "";
			try { text = String(source.readFile(file)); } catch { continue; }
			const at = text.startsWith("---") ? text.indexOf("\n---", 3) : -1;
			const body = at < 0 ? "" : text.slice(at + 4).trim();
			// Row 3.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the front matter of the skill's
			// own file carries the sentence that says what work that skill does. The reading that ranks a query against
			// the machine's skills reads it here, so a skill is reached by the work it states and not by its name.
			const front = at < 0 ? "" : text.slice(0, at);
			const stated = front.match(/^description:[ \t]*(.*)$/m);
			listed.push({ name, file, characters: body.length, description: stated ? stated[1].trim().replace(/^["']|["']$/g, "") : "" });
		}
	}
	return listed;
}

// The route lines a rules text carries: a bullet naming one situation and the entry skill that carries it, with the
// file the run opens named in the line itself. Row 2.1 of rules-carry-routes-and-machine-rules-stand-alone: a route
// is read as a route - the skill the machine holds beside it is named by the path that skill stands in, and a line
// pointing at a file the machine does not hold is reported rather than carried as fact.
export function skillRoutesOf(rulesText, listed) {
	const routes = [];
	for (const raw of String(rulesText || "").split("\n")) {
		const line = String(raw).trim();
		// A route is a rule line - a bullet or a numbered rule - that names the skill file a run opens for its situation.
		if (!/^(?:[-*]|\d+\.)/.test(line)) { continue; }
		const found = line.match(/[A-Za-z0-9._/-]*SKILL\.md/);
		if (!found) { continue; }
		const named = found[0];
		const under = named.split("/").slice(-2, -1)[0] || "";
		const held = (listed || []).find((entry) => entry.file === named || entry.file.endsWith(`/${named}`) || (under !== "" && entry.name === under));
		routes.push({ line: line, named: named, skill: held ? held.name : "", file: held ? held.file : named, holds: !!held });
	}
	return routes;
}

// The skill names a rules text routes a run to: each route line names the file the run opens under a skills
// directory, so the name is the directory that path stands in. Read in the order the rules text names them, each
// once. The stand-up check answers against this reading, so it reads the skills the rules name and not a list kept
// beside them - a check beside the rules drifts from them, a check that reads them cannot.
export function routeSkillNamesOf(rulesText) {
	const names = [];
	const seen = new Set();
	for (const raw of String(rulesText || "").split("\n")) {
		const line = String(raw).trim();
		if (!/^(?:[-*]|\d+\.)/.test(line)) { continue; }
		const found = line.match(/skills\/([^/]+)\/SKILL\.md/);
		if (!found) { continue; }
		if (!seen.has(found[1])) { seen.add(found[1]); names.push(found[1]); }
	}
	return names;
}

// The situation a route line names: its own words, cut where the skill it points at begins to be named.
export function routeSituationOf(line) {
	return String(line || "")
		.replace(/^[-*]\s*/, "")
		.replace(/^\d+\.\s*/, "")
		.replace(/\*\*/g, "")
		.split(/\bskill\b/i)[0]
		.replace(/[\s.,:;-]+$/g, "")
		.toLowerCase();
}

// Two route lines for one situation: the delta's defect - one situation, one entry skill. Row 2.2 of
// rules-carry-routes-and-machine-rules-stand-alone.
export function routeDuplicatesOf(routes) {
	const bySituation = new Map();
	for (const route of routes || []) {
		const situation = routeSituationOf(route.line);
		if (situation === "") { continue; }
		const held = bySituation.get(situation) || [];
		held.push(route);
		bySituation.set(situation, held);
	}
	const duplicates = [];
	for (const [situation, held] of bySituation) {
		if (held.length > 1) { duplicates.push({ situation: situation, lines: held.map((route) => route.line), rulesTexts: held.map((route) => String(route.rulesText || "")) }); }
	}
	return duplicates;
}

// Which of the listed skills the reader's own rules text names, in the order the rules text first names them
// (row 1.7 of the same change). A skill is named when its directory name stands in a rule line as a whole word.
// Row 3.3 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing skill reading reads the live
// rules texts for the skills they name by name. A name no skill the machine holds carries is dangling: the
// answer names the rule, the text that holds it, and the path a declared package gives for that name - or no
// path at all when no package carries it. The reading writes no byte into a rules text and creates no skill file.
const RULE_SKILL_NAME_RE = /\bskills?\s+(?:named\s+|at\s+|through\s+|called\s+)?[\s`]*([a-z][a-z0-9]*(?:-[a-z0-9]+)+)/g;

export function ruleSkillsDanglingOf(texts, listed, packages) {
	const held = new Set((listed || []).map((entry) => entry.name));
	const shipped = [];
	for (const pkg of packages || []) {
		for (const name of (pkg?.names) || []) { shipped.push({ name: name, path: join((pkg?.skillsDir) || "", name, "SKILL.md") }); }
	}
	const found = [];
	const seen = new Set();
	for (const entry of texts || []) {
		const rulesText = (entry?.path) || "";
		for (const raw of String((entry?.text) || "").split("\n")) {
			const line = raw.trim();
			if (!/^(?:[-*]|\d+\.)/.test(line)) { continue; }
			RULE_SKILL_NAME_RE.lastIndex = 0;
			let match = RULE_SKILL_NAME_RE.exec(line);
			while (match !== null) {
				const name = match[1];
				const key = `${rulesText}|${name}|${line}`;
				if (!held.has(name) && !seen.has(key)) {
					seen.add(key);
					const carrier = shipped.find((entry2) => entry2.name === name);
					found.push({ rulesText: rulesText, line: line, name: name, path: carrier ? carrier.path : "" });
				}
				match = RULE_SKILL_NAME_RE.exec(line);
			}
		}
	}
	return found;
}

export function ruleNamedSkillsOf(rulesText, listed) {
	const text = String(rulesText || "");
	const named = [];
	for (const skill of listed) {
		const stem = skill.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		if (new RegExp(`(^|[^A-Za-z0-9_-])${stem}($|[^A-Za-z0-9_-])`).test(text)) { named.push(skill); }
	}
	return named;
}

// The line a run is told when its own rules text names a skill: the names, and the plain statement that the
// machine carries no body for them.
export const SKILL_RULE_SECTION_MARK = "Named by a rule of the reader's rules text:";

// Row 3.3 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing skill reading states the rules that name a skill this machine does not hold.
export const SKILL_RULE_DANGLING_MARK = "Named by a rule with no skill the machine holds:";

// The count owed once per session for a rule-named skill, at the moment the run opens the skill's file: the
// body characters that opening cost, said in the log and injected nowhere. The named set is built at the first
// opening rather than when the process starts, so a skill planted or a rule written mid-session is still named.
// The tools that open a file by path are named below; an opening through any other tool is not one this machine
// can see.
export const SKILL_OPEN_FILE_TOOLS = Object.freeze({ read: true, read_symbol: true, read_enclosing: true });
export const SKILL_RULE_OPEN_MARK = "rule-named skill opened";

// The path shape of a skill file: a skills/<name>/SKILL.md standing under any directory. Both the open counting
// and the watch registry below read the shape from here, so the bound is stated once.
export const SKILL_FILE_PATH = /(?:^|\/)skills\/([^/]+)\/SKILL\.md$/;

// The marker the pull writes where stale skill text stood. A stable line so the compaction summary carries it as written, and a reader of the journal and of a request can tell a pulled standing from a live one.
export const SKILL_STALE_MARK = "[[workbench:stale-skill]]";

// The pull (row 2.1): every stale standing of a moved skill's text is replaced by the marker line in the messages the next request is built from. Two doors the text stands at: the skill-shaped block body pi's /skill:name expansion writes into the user message, and the result of the file-open call that brought the body in. The messages handed in are never edited in place - a changed list comes back - and that is how the session record stays untouched: the record stands on disk, and the list this was handed is the request's own copy.
//
// Returns null when nothing stale stands in the list, so the caller sends the request unchanged.
// The marker line that replaces a stale standing (row 2.2). It is a pointer, not a general reminder: it names the
// skill, names its file, and states the duty to read it again - the sentence the compaction summary carries as written.
function skillStaleBodyOf(name, path) {
	return `${SKILL_STALE_MARK} the skill "${name}" moved on disk - the reading of it in this context is stale; read ${path} again before you rely on what it said`;
}

// The skill a file path names, read from the path itself - the same reading the watch arms on.
function skillNameOf(path) {
	const found = SKILL_FILE_PATH.exec(String(path));
	return found ? found[1] : String(path);
}

// Replace the body of every stale skill block in the text with the marker line. The block's own name and location stay: they are the pointer to the file to read again, not stale text.
function pullBlockBodies(text, stale, pulled) {
	if (!text.includes("<skill name=")) { return text; }
	return text.replace(/<skill name="([^"]*)" location="([^"]*)">[\s\S]*?<\/skill>/g, (whole, name, location) => {
		if (!stale.has(location)) { return whole; }
		pulled.push(location);
		return `<skill name="${name}" location="${location}">\n${skillStaleBodyOf(name, location)}\n</skill>`;
	});
}

export function ruleSkillOpenCountingOf(deps, skillDirs) {
	const opened = new Set();
	let sizes = null;
	return function onToolResult(event) {
		if (!event || typeof event.toolName !== "string" || SKILL_OPEN_FILE_TOOLS[event.toolName] !== true) { return undefined; }
		const path = event.input && typeof event.input.path === "string" ? event.input.path : "";
		const match = SKILL_FILE_PATH.exec(path);
		if (!match || opened.has(match[1])) { return undefined; }
		if (sizes === null) {
			const named = ruleNamedSkillsOf(rulesReading(deps).text, skillsListedFor(deps, skillDirs));
			sizes = new Map(named.map((skill) => [skill.name, skill.characters]));
		}
		if (!sizes.has(match[1])) { return undefined; }
		opened.add(match[1]);
		deps.log(`${SKILL_RULE_OPEN_MARK}: ${match[1]} (${sizes.get(match[1])} characters) opened once for this session`);
		return undefined;
	};
}

// Row 1.1 of the-changed-skill-is-pulled-from-the-context-and-read-again: the registry of watches over the skill
// files whose text has entered the session's context. An opening of a skill file by a file-open call arms an
// asynchronous watch on it - deps.watchFile, the one the rules texts stand on - and holds the stamp of that
// reading, taken by a stat at the moment of the arm. The callback does the file reading off the request path; a
// model request consults the held state only and reads no skill file for the check. An opening through a tool the
// machine does not name as file-open is not seen: the bound is the one SKILL_OPEN_FILE_TOOLS states.
// The shape of a skill-shaped block as pi's /skill:name expansion writes it into the conversation
// (agent-session.js _expandSkillCommand, read 2026-12-05): <skill name="..." location="..."> around the body.
export const SKILL_BLOCK_LOCATION = /<skill name="[^"]*" location="([^"]*)">/g;

function skillBlockStandsIn(path, text) {
	if (!text.includes("<skill name=")) { return false; }
	for (const match of String(text).matchAll(SKILL_BLOCK_LOCATION)) {
		if (match[1] === path) { return true; }
	}
	return false;
}

// The text of a skill stands in the context while either door holds it: a skill-shaped block naming the path,
// or a tool-call block of a file-open tool naming the path. The scan reads the messages in memory and reads no
// file - the request path pays nothing for the release.
export function skillTextStandsIn(path, messages) {
	for (const message of messages || []) {
		const content = message?.content;
		if (typeof content === "string") {
			if (skillBlockStandsIn(path, content)) { return true; }
			continue;
		}
		if (!Array.isArray(content)) { continue; }
		for (const block of content) {
			if (!block) { continue; }
			if (block.type === "toolCall") {
				if (SKILL_OPEN_FILE_TOOLS[block.name] !== true) { continue; }
				const argPath = block.arguments && typeof block.arguments.path === "string" ? block.arguments.path : "";
				if (argPath === path) { return true; }
			} else if (typeof block.text === "string" && skillBlockStandsIn(path, block.text)) {
				return true;
			}
		}
	}
	return false;
}

export function loadedSkillWatchesOf(deps) {
	const watches = new Map();
	const stale = new Set();
	// The move is read by the callback itself, off the request path: the file's stamp now against the stamp the
	// reading held. A file that is not there counts as moved - the text the context holds has no truth behind it.
	const moved = (path, held) => {
		const now = deps.stat(path);
		return !now || !held || now.size !== held.size || now.mtimeMs !== held.mtimeMs;
	};
	const arm = (path) => {
		if (watches.has(path)) { return; }
		const entry = { handle: null, stamp: deps.stat(path) };
		entry.handle = deps.watchFile(path, (file) => {
			if (!moved(path, entry.stamp)) { return; }
			stale.add(path);
			deps.log(`loaded skill watch: ${file || path} moved - the reading this session held is stale and the skill is to be read again`);
		});
		watches.set(path, entry);
		deps.log(`loaded skill watch: ${path} opened - the watch stands on it and the reading's stamp is held`);
	};
	return {
		onToolResult(event) {
			if (!event || typeof event.toolName !== "string" || SKILL_OPEN_FILE_TOOLS[event.toolName] !== true) { return undefined; }
			const path = event.input && typeof event.input.path === "string" ? event.input.path : "";
			if (!SKILL_FILE_PATH.test(path)) { return undefined; }
			const held = watches.get(path);
			if (held) {
				// An opening of the same file again re-arms: the fresh reading's stamp replaces the held one and the
				// stale mark clears. The watch handle stands and is not doubled.
				held.stamp = deps.stat(path);
				stale.delete(path);
				deps.log(`loaded skill watch: ${path} opened again - the reading's stamp is refreshed and the stale mark cleared`);
				return undefined;
			}
			arm(path);
			return undefined;
		},
		// Row 1.4 of the-changed-skill-is-pulled-from-the-context-and-read-again: a skill-shaped block standing in
		// the context arms the watch on the file it names. pi's /skill:name expansion writes the block into the user
		// message, and message_end sees it as it arrives - off the request path, which reads no skill file.
		onMessageEnd(event) {
			const message = event?.message;
			if (message?.role !== "user") { return undefined; }
			let text = "";
			if (typeof message.content === "string") { text = message.content; }
			else if (Array.isArray(message.content)) { text = message.content.map((block) => String((block?.text) || "")).join("\n"); }
			if (!text.includes("<skill name=")) { return undefined; }
			for (const match of text.matchAll(SKILL_BLOCK_LOCATION)) { arm(match[1]); }
			return undefined;
		},
		// The text of a skill stands in the context while an opening of its file stands among the messages (the
		// scan above). The scan reads the messages in memory and reads no file - the request path pays nothing.
		// The pull (row 2.1) on the messages the next request is built from. The file-open ids are collected first: a result is stale by the call that produced it, and the result itself carries no path.
		pullFrom(messages) {
			if (!Array.isArray(messages) || stale.size === 0) { return null; }
			const openIds = new Map();
			for (const message of messages) {
				const content = message?.content;
				if (!Array.isArray(content)) { continue; }
				for (const block of content) {
					if (block?.type !== "toolCall") { continue; }
					if (SKILL_OPEN_FILE_TOOLS[block.name] !== true) { continue; }
					const argPath = block.arguments && typeof block.arguments.path === "string" ? block.arguments.path : "";
					if (stale.has(argPath)) { openIds.set(String(block.id), argPath); }
				}
			}
			const pulled = [];
			const patched = messages.map((message) => {
				if (message && message.role === "toolResult" && openIds.has(String(message.toolCallId))) {
					const path = openIds.get(String(message.toolCallId));
					pulled.push(path);
					return { ...message, content: [{ type: "text", text: skillStaleBodyOf(skillNameOf(path), path) }] };
				}
				if (!message) { return message; }
				if (typeof message.content === "string") {
					const text = pullBlockBodies(message.content, stale, pulled);
					return text === message.content ? message : { ...message, content: text };
				}
				if (Array.isArray(message.content)) {
					let changed = false;
					const newContent = message.content.map((block) => {
						if (!block || typeof block.text !== "string") { return block; }
						const text = pullBlockBodies(block.text, stale, pulled);
						if (text === block.text) { return block; }
						changed = true;
						return { ...block, text };
					});
					return changed ? { ...message, content: newContent } : message;
				}
				return message;
			});
			if (pulled.length === 0) { return null; }
			// Row 2.2: the journal counts the pull beside the write - one line per moved skill, naming it, its file,
			// and the number of stale standings replaced, the way the rules check counts its rewrite.
			const counts = new Map();
			for (const path of pulled) { counts.set(path, (counts.get(path) || 0) + 1); }
			for (const [path, count] of counts) {
				deps.log(`skill pull: ${skillNameOf(path)} (${path}) moved - ${count} stale standing(s) of its text replaced with the duty to read it again in the request the next call is built from`);
			}
			return { messages: patched, pulled };
		},

		releaseGoneOf(messages) {
			const gone = [];
			for (const path of [...watches.keys()]) {
				if (skillTextStandsIn(path, messages)) { continue; }
				const held = watches.get(path);
				if (!held) { continue; }
				try { held.handle.close(); } catch { /* the watch is already gone */ }
				watches.delete(path);
				stale.delete(path);
				deps.log(`loaded skill watch: ${path} released - the skill's text no longer stands in the context`);
				gone.push(path);
			}
			return gone;
		},
		// Every watch is closed on session shutdown: a session that ended holds no live watchers. The rule
		// watches close the same way on the same event.
		closeAll() {
			for (const [path, held] of watches) {
				try { held.handle.close(); } catch { /* already gone */ }
				watches.delete(path);
			}
			stale.clear();
		},
		watches,
		stale,
	};
}
// Row 1.1 of the-tool-surface-answers-its-own-failures: a script call that never parsed says what broke and
// what to do instead. The reading of this machine's own record found 54 dead scripts in one run and they were
// almost all one shape - the text a run was embedding closed the script's own line - and the standing rule
// about passing a script as written stood through every one of them. This is the mechanism beside that rule:
// the wrapper's own failure prefix plus a parser signature, answered with one line naming the shape and the
// cheaper form. A script that ran and faulted, and a parser message quoted inside a living answer, are left
// alone: the guard speaks only where the script never started.
// The two guards below are shared by both answers on this channel, so the dead-script mark and the
// statement that a call got through are named once, here.
export const SCRIPT_DEAD_TEXT = /(^|\n)\s*Script error:/;
// Row 3.2 of a-repl-door-the-codemode-block-names, decision 4: the REPL door answers under the tool name
// codemode, and its dead cell carries node's own frame for the cell file in place of the built-in wrapper's
// "Script error:" prefix - measured 2026-12-18 in the vendored runtime: a cell that never parsed answers
// isError with the frame opening the text. The marker anchors on the text's own opening, so a parser's
// complaint quoted inside a living answer gains no line as before.
export const REPL_DEAD_CELL_FRAME = /^[^\n]*pi-repl-cell-\d+\.mjs:\d+[^\n]*\n/;
const SCRIPT_PARSE_SIGNATURE = /SyntaxError|Unexpected token|Unexpected identifier|unexpected end of string|expecting '\s*;'|expected '\s*;'|Invalid character/i;
export const SCRIPT_PARSE_ADVICE_LINE = "workbench: the script never parsed - the text it was carrying closed the script's own line (an apostrophe inside a single-quoted string, a backtick ending a template literal, a here-document ending at its own name, or an escape left over from a nested literal). Write that text into a file and pass the path, or hand it to a tool that takes it as its own value; no work ran here, so rewriting the payload costs less than guessing at the parser.";

export function scriptParseAdvice(deps) {
	return async function onToolResult(event) {
		if (event?.toolName !== "codemode" || !Array.isArray(event.content)) { return undefined; }
		const text = event.content.map((block) => String((block && (block.text || block.content)) || "")).join("\n");
		if (!(SCRIPT_DEAD_TEXT.test(text) || REPL_DEAD_CELL_FRAME.test(text)) || !SCRIPT_PARSE_SIGNATURE.test(text)) { return undefined; }
		const content = event.content.slice().concat([{ type: "text", text: SCRIPT_PARSE_ADVICE_LINE }]);
		deps.log(`script never parsed: the answer to ${String(event.toolCallId || "a codemode call")} carries the shape that broke and the file-and-path form beside it`);
		return { content };
	};
}
// Row 2.2 of one-finding-door-answers-a-wrong-or-missing-tool-call: a tool call the machine refused for its
// arguments is answered with the shape the process declares. The refusal names the one argument it stopped on;
// the argument names the tool accepts and the words its `action` parameter may take are read from the declaration
// the process reports - the same reading the catalog and the shell pointer are composed from - so the run does not
// pay a second call to learn them. The line speaks only where no tool work ran: a script that got a call through
// before the refusal, or a living answer that only quotes one, is passed as it arrived.
const SCRIPT_TOOL_REFUSAL = /Validation failed for tool "([^"]+)"/;
export const SCRIPT_TOOL_WORK_RAN = /Tool calls made before the failure[^\n]*\(ok\)/;

// The accepted shape in the words the answer carries: the declaration's argument names, and the action words
// beside the parameter they belong to. A tool that declares no action parameter says that plainly.
export function toolRefusalShapeOf(name, row) {
	const args = Array.isArray(row?.args) ? row.args.map(String) : [];
	const words = Array.isArray(row?.actionValues) ? row.actionValues.map(String) : [];
	return {
		shape: `${String(name)} { ${args.length ? args.join(", ") : "no arguments"} }`,
		actions: words.length ? words.join(" | ") : "",
	};
}

export function scriptToolRefusalAdvice(deps) {
	return async function onToolResult(event) {
		if (event?.toolName !== "codemode" || !Array.isArray(event.content)) { return undefined; }
		const text = event.content.map((block) => String((block && (block.text || block.content)) || "")).join("\n");
		if (!SCRIPT_DEAD_TEXT.test(text)) { return undefined; }
		const match = SCRIPT_TOOL_REFUSAL.exec(text);
		if (!match) { return undefined; }
		// The guard the requirement names: work that ran is not this line's ground, and the refusal quoted inside an
		// answer that carried a call is the same case in the other direction.
		if (SCRIPT_TOOL_WORK_RAN.test(text)) { return undefined; }
		const name = match[1];
		const inventory = typeof deps.sessionToolInventory === "function" ? deps.sessionToolInventory() : null;
		const registered = inventory && Array.isArray(inventory.registered) ? inventory.registered : null;
		if (!registered) { return undefined; }
		const row = registered.find((entry) => String(entry?.name) === name);
		if (!row) { return undefined; }
		const shape = toolRefusalShapeOf(name, row);
		const actions = shape.actions === "" ? " declares no action word" : ` answers action ${shape.actions}`;
		const line = "workbench: that call was refused for its arguments - " + shape.shape + actions
			+ ". The shape is read from the declaration this process reports; nothing in the script ran, so it is written here instead of paid for with a second call.";
		deps.log(`script tool refusal: ${name} came back refused for its arguments; the answer carries ${shape.shape}${actions} read from the declaration`);
		return { content: event.content.slice().concat([{ type: "text", text: line }]) };
	};
}

// Row 4.5 of the-rule-check-leaves-and-the-tool-notice-is-unified: a shell step is one named shape. The five
// places that asked "is this the bash tool?" - shellPointer, the tool notice, the advice carrier, the bound and
// the bound's notice - ask this list instead, so the next shell tool this repository designs lands as one edit
// here instead of five searches for the string.
export const SHELL_STEP_TOOLS = Object.freeze(["bash"]);

export function isShellStep(event) {
return !!event && SHELL_STEP_TOOLS.includes(String(event.toolName));
}

export const DEFAULT_SHELL_BOUND_SECONDS = 120;

export function shellCallBound(deps, event) {
	const held = Number(deps?.shellBoundSeconds);
	const bound = Number.isFinite(held) && held > 0 ? held : DEFAULT_SHELL_BOUND_SECONDS;
	if (!isShellStep(event)) { return 0; }
	const input = event.input;
	if (!input || typeof input !== "object") { return 0; }
	if (input.timeout !== undefined && input.timeout !== null) { return 0; }
	input.timeout = bound;
	if (deps) { deps.log(`shell bound: ${String(event.toolCallId || "call")} named no stop time and was given ${String(bound)} seconds from WORKBENCH_SHELL_BOUND_SECONDS`); }
	return bound;
}

// The other half: a step the bound stopped must say so, because a step cut short otherwise reads as a slow
// machine. The harness answers a killed shell step with `timeout:<seconds>` (dist/core/tools/bash.js).
export function shellBoundNotice(deps, bounded) {
	return function onToolResult(event) {
		if (!isShellStep(event) || typeof event.toolCallId !== "string") { return undefined; }
		const seconds = bounded.get(event.toolCallId);
		if (seconds === undefined) { return undefined; }
		bounded.delete(event.toolCallId);
		const blocks = Array.isArray(event.content) ? event.content.slice() : [];
		const read = blocks.map((block) => (block && typeof block.text === "string" ? block.text : "")).join(" ");
		if (!read.includes("timeout:")) { return undefined; }
		if (deps) { deps.log(`shell bound: ${event.toolCallId} was stopped by the machine's bound of ${String(seconds)} seconds from WORKBENCH_SHELL_BOUND_SECONDS`); }
		return {
			content: blocks.concat([{
				type: "text",
				text: `workbench: this step was stopped by the machine's bound of ${String(seconds)} seconds (WORKBENCH_SHELL_BOUND_SECONDS). Name a timeout of your own in the call for a step meant to run longer.`,
			}]),
		};
	};
}

// The marked block of one watched rules text: the text as the file holds it, closed at its own last line.
// No duty line is added here, beside a tool result or beside a message the reader wrote (rows 1.1-1.2 of
// the-rules-reminder-stops-interrupting-tool-results, row 4.1 of the-rule-check-leaves-and-the-tool-notice-is-unified).
export function markedRulesBlock(deps) {
	return markedRulesBlockOf(deps, liveRulesPathOf(deps || defaultRulesSource()));
}

// The machine rules block - what <machine_rules> is filled from. It carries the same mark, so every guard that
// finds a standing block finds this one too, and the file= name in the mark tells the two blocks apart.
export function markedMachineRulesBlock(deps) {
	return markedRulesBlockOf(deps, machineRulesPathOf(deps || defaultRulesSource()));
}

function markedRulesBlockOf(deps, path) {
	const reading = rulesReadingOf(deps || defaultRulesSource(), path);
	if (reading.text === "") { return ""; }
	return RULES_MARK_OPEN + " file=" + reading.livePath + " read=" + String(reading.readAt || "unknown") + "]]\n"
		+ reading.text + "\n" + RULES_MARK_CLOSE;
}

// True when a text already carries the marked block - how a look tells the current block from a piece of an older
// prompt that survived a compaction or a rewrite (row 1.4 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives).
export function carriesRulesMark(text) {
	return String(text || "").includes(RULES_MARK_OPEN);
}

// A rules write retires the reading of the file it wrote, and so does the watch that stands on a rules text: the
// next composition reads that file again. What a retirement keeps is the text and the moment it was read at - a
// composition that reads the file again and finds the same text carries the moment it already carried, so the
// block it builds is the block already standing in the run's prompt. Dropping a reading whole was the half that
// made a retirement cost a request rewrite when no rule had moved.
const RETIRED_RULES_STAMP = "";

export function forgetRulesReadingOf(deps, livePath) {
	const held = heldReadings.get(deps);
	if (!held) { return; }
	const entry = held.get(livePath);
	if (entry === undefined) { return; }
	entry.stamp = RETIRED_RULES_STAMP;
}

// The numbered rules of a composed text, as number and body. The standing-voice guard splits the text the same way,
// and this is the split the moved-rule comparison is built from.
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
	const open = `<${name}>`;
	const close = `</${name}>`;
	const start = body.indexOf(open);
	if (start < 0) { return { patched: false, text: body }; }
	const end = body.indexOf(close, start);
	if (end < 0) { return { patched: false, text: body }; }
	const next = `${body.slice(0, start) + open}\n${String(fresh).replace(/^\n+|\n+$/g, "")}\n${close}${body.slice(end + close.length)}`;
	return { patched: true, text: next };
}

// The system text of a provider payload, wherever that payload keeps it. An OpenAI-shaped payload carries a system
// message whose content is a string or an array of text blocks; an Anthropic-shaped payload carries `system`.
// The answer also names the object the text stands in and the field of it: that is where the fresh rules
// text has to be put, and it is why the payload handed back is the payload handed in.
export function systemTextOfPayload(payload) {
	if (!payload) { return { found: false, text: "", where: "", holder: null, field: "" }; }
	if (typeof payload.system === "string") { return { found: true, text: payload.system, where: "system", holder: payload, field: "system" }; }
	const messages = Array.isArray(payload.messages) ? payload.messages : [];
	for (const message of messages) {
		if (message?.role !== "system") { continue; }
		if (typeof message.content === "string") { return { found: true, text: message.content, where: "message", holder: message, field: "content" }; }
		if (Array.isArray(message.content)) {
			const block = message.content.find((part) => part && typeof part.text === "string" && part.text.includes("<machine_rules>")) || message.content.find((part) => part && typeof part.text === "string");
			if (block) { return { found: true, text: String(block.text), where: "message-block", holder: block, field: "text" }; }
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
	if (!found.found) { return { patched: false, payload: payload, where: "", action: "" }; }
	const body = String(found.text);
	const open = "<machine_rules>";
	const close = "</machine_rules>";
	const held = String(fresh).replace(/^\s+|\s+$/g, "");
	// Row 1.3 of rules-carry-routes-and-machine-rules-stand-alone: the fresh text may carry a block per watched
	// rules text. Each one is put where the block naming that same file already stands, and only a block standing
	// nowhere is carried on - so a request already met with the rules pays them once, not twice.
	const watched = markedBlocksOf(held).map((entry) => entry.text);
	const watchedFiles = watched.map(blockFileOf).filter((name) => name !== "");
	const standsAlready = markedBlocksOf(body).some((entry) => watchedFiles.includes(entry.file));
	if (watched.length > 0 && standsAlready) {
		const placed = replaceOrCarryBlocks(body, watched);
		if (placed.patched) {
			found.holder[found.field] = placed.text;
			return { patched: true, payload: payload, where: found.where, action: placed.appended ? "added" : "replaced" };
		}
		return { patched: false, payload: payload, where: found.where, action: "unchanged" };
	}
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
	if (body.includes(`<${HARNESS_RULES_SECTION}>`)) { return { patched: false, payload: payload, where: found.where, action: "unchanged" }; }
	const replaced = replaceSectionOfSystemText(body, "machine_rules", fresh);
	if (replaced.patched) {
		if (replaced.text === body) { return { patched: false, payload: payload, where: found.where, action: "unchanged" }; }
		found.holder[found.field] = replaced.text;
		return { patched: true, payload: payload, where: found.where, action: "replaced" };
	}
	// Row 1.1 of the-standing-rules-stand-in-every-request-the-run-sends: a request that carries a system text with
	// no rules section is not left carrying no rules. The section is added at the end of the same text, in the same
	// holder pi handed - the reader's word of 2026-11-29 is that the rules are always in the context a run works in.
	found.holder[found.field] = `${body.replace(/\s+$/, "")}\n\n${open}\n${held}\n${close}`;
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
	if (wanted.size === 0) { return true; }
	const held = distinctiveWordsOf(body);
	let shared = 0;
	for (const word of wanted) { if (held.has(word)) { shared += 1; } }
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
	for (const number of rules.keys()) { next = Math.max(next, Number(number)); }
	for (const line of carried) {
		next += 1;
		// A numbered rule arriving from another text keeps its body; a bare line becomes a rule heading.
		const body = /^\d+\.\s/.test(line) ? String(line).replace(/^\d+\.\s*/, "") : String(line).replace(/\s*\.\s*$/, "");
		text = `${text}\n\n${String(next)}. **${body.replace(/\*\*/g, "").trim()}**`;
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
		if (!was.has(number)) { moved.push(`${number} (new)`); }
		else if (was.get(number) !== body) { moved.push(number); }
	}
	for (const number of was.keys()) { if (!now.has(number)) { moved.push(`${number} (gone)`); } }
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
		if (!was.has(number)) { moved.push({ number, state: "new", body: strip(body) }); }
		else if (was.get(number) !== body) { moved.push({ number, state: "changed", body: strip(body) }); }
	}
	for (const number of was.keys()) { if (!now.has(number)) { moved.push({ number, state: "gone", body: "" }); } }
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
	const bodies = list.map((rule) => String((rule?.body) || "")).filter((body) => body.trim() !== "");
	const lines = movedText && Array.isArray(movedText.added) ? movedText.added : [];
	for (const piece of bodies.concat(lines)) {
		const tail = piece.length > 48 ? piece.slice(piece.length - 48) : piece;
		if (tail.trim() !== "") { return tail; }
	}
	return "";
}


// One phrase that only the standing rules carry, used to notice that a run was already handed them as a context file.
const RULE_HEADS_FOR_DUPLICATE_CHECK = "Documentation and code are written in English";

// Written on every run, not once per process: pi answers a changed section with a patch for that section alone, so
// re-stating it is what lets a corrected rule reach a session already running instead of only the next one.
export function machineRulesSection(deps) {
	return async function onRunStart(event, _ctx) {
		const options = event?.systemPromptOptions;
		const sections = options?.sections;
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
		const carried = (options.contextFiles || []).find((f) => String((f?.content) || "").includes(RULE_HEADS_FOR_DUPLICATE_CHECK));
		if (carried) {
			deps.log(`machine-rules-section: this run already reads the standing rules as a context file at ${String(carried.path || "(unnamed)")}, so no section is added on top of it`);
			return "skipped";
		}
		// Row 1.1 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives: the section is met with the marked block of
		// the held reading, and a section that already holds that same block is left standing - restating identical text
		// is what made every request of every run look like a rewrite.
		// Row 1.3 of rules-carry-routes-and-machine-rules-stand-alone: the section is met with one marked block per
		// watched rules text - the reader's own and the machine's - not with one text composed fresh every run.
		let readerBlock = "";
		let machineBlock = "";
		try { readerBlock = markedRulesBlock(deps); } catch { readerBlock = ""; }
		try { machineBlock = markedMachineRulesBlock(deps); } catch { machineBlock = ""; }
		const watchedBlocks = [readerBlock, machineBlock].filter((block) => block !== "");
		if (watchedBlocks.length === 0) {
			deps.log("machine-rules-section: no rules text was read, so this run is met with no rules section");
			return "skipped";
		}
		// Row 1.6 of the-standing-rules-block-is-placed-and-counted: the block rides inside the section the
		// harness renders as rules, beside the guidance the harness writes there, instead of standing as its own
		// section at the end of the prompt. Where a marked block already stands in that text it is rewritten in
		// place, so a run is not met with the rules twice.
		const harnessRules = typeof sections[HARNESS_RULES_SECTION] === "string" ? sections[HARNESS_RULES_SECTION] : "";
		const placed = replaceOrCarryBlocks(harnessRules, watchedBlocks);
		const composed = placed.text;
		// Standing means the section already carried a block naming each watched text: the block was rewritten where it
		// stands, so nothing was added on top of the text the run was already met with.
		const standing = placed.rewritten > 0 && !placed.appended;
		if (composed === harnessRules && !hasOwnRulesSection(sections)) { return "already right"; }
		sections[HARNESS_RULES_SECTION] = composed;
		if (hasOwnRulesSection(sections)) { delete sections[MACHINE_RULES_SECTION]; }
		// Row 1.5 of the-standing-rules-block-is-placed-and-counted composed a closing reminder section here. Row 4.1 of
		// the-rule-check-leaves-and-the-tool-notice-is-unified took it out: the composition writes the marked rules
		// blocks into the rules part of the prompt and adds nothing after them.
		// Row 2.2 of the-machine-rules-come-from-the-extension: this is the only trace, per process, that the standing text
		// was sent. pibot pipes pi's stderr into the journal (internal/agent/pi/stderr_journal_test.go), so a later
		// review asks the journal for this line instead of trying to read a prompt.
		deps.log(`machine-rules-section: ${harnessRules ? "rewrote inside" : "created"} the "${HARNESS_RULES_SECTION}" part of this run's prompt with the standing rules read from ${watchedBlocks.map((block) => blockFileOf(block) || "(a rules text of no named file)").join(", ")}${harnessRules ? ", the harness's own guidance standing beside it" : ""}${hasOwnRulesSection(sections) ? "" : ` (no separate ${MACHINE_RULES_SECTION} section is added)`}`);
		return standing ? "replaced" : "added";
	};
}

