#!/usr/bin/env bun
// Row 1.4 of the-standing-rules-block-is-placed-and-counted: a reminder line is introduced only beside a
// before-and-after reading. The reading splits the machine's own session records into the runs that carried
// the standing-rules reminder in the reader's message and the runs that did not, and answers what each paid
// in refused work.
//
//   bun run measure/reminder-before-after.mjs [--store DIR] [--since YYYY-MM-DD]
//
// The failure numbers come from measure/wrapper-call-scan.py --json, the reading this repository already
// keeps for how runs fail; this measure only sorts its windows by whether the reminder stood in them. The
// classes counted as refused-and-omitted are the two the machine refuses a step for: the tool refusing an
// argument, and an edit that changed nothing. Reads only.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { RULES_REMINDER_LINE, STEP_REMINDER_MARK } from "../units/workbench/kernel.js";

import { requireSessionsHome } from "./agent-home.mjs";

// The ground is resolved when the reading runs, not when this module is imported (row 1.3 of
// the-workbench-extension-installs-on-any-machine): importing a standing reading must not throw on a machine that
// holds no session records, and calling it without naming a ground still names the path it looked for.
function storeDefault() {
	return requireSessionsHome();
}
const SCANNER = join(import.meta.dir, "wrapper-call-scan.py");
const REFUSED_CLASSES = ["tool refused the argument", "edit changed nothing"];

function walk(dir, out) {
	if (!existsSync(dir)) return out;
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const at = join(dir, entry.name);
		if (entry.isDirectory()) { walk(at, out); continue; }
		if (entry.name.endsWith(".jsonl")) out.push(at);
	}
	return out;
}

function startedAt(file) {
	try { return Date.parse(String(JSON.parse(readFileSync(file, "utf8").split("\n")[0]).timestamp)); } catch { return NaN; }
}

// Row 1.1 of rules-are-complied-with-and-reconciled-at-every-boundary: the reminder reaches a run through a
// channel, and only a block of its own counts as carrying it. The line standing in a reader message and the line
// standing in a tool result are told apart, because since row 1.5 the reminder rides both, and a record whose
// tool merely quoted the line in what it printed carries nothing - sorted by a search of the whole file body it
// counted as carried, which is how the window since 2026-11-30 lost its absent side.
// The text blocks of a message, as strings - what a reminder can stand in.
function textBlocksOf(message) {
	const content = message && message.content;
	return Array.isArray(content) ? content.filter((block) => block && block.type === "text").map((block) => String(block.text)) : [];
}

export function reminderChannelsOf(file) {
	const body = readFileSync(file, "utf8");
	let readerMessage = false;
	let toolResult = false;
	// Row 3.1 of rules-are-kept-by-reminders-at-the-step: the third channel is a reminder the run is
	// given inside the answer of the call that acted - the line a tool wrote about the step it just did.
	let stepAnswer = false;
	for (const line of body.split("\n")) {
		if (!line.trim()) continue;
		let entry;
		try { entry = JSON.parse(line); } catch { continue; }
		const message = entry && entry.message;
		const texts = textBlocksOf(message);
		if (texts.length === 0) continue;
		const role = String(message.role || "");
		if (texts.some((text) => text.trim() === RULES_REMINDER_LINE)) {
			if (role === "user") readerMessage = true;
			else if (role === "toolResult") toolResult = true;
		}
		if (role === "toolResult" && texts.some((text) => text.indexOf(STEP_REMINDER_MARK) !== -1)) stepAnswer = true;
	}
	return { readerMessage, toolResult, stepAnswer, quotedOnly: !readerMessage && !toolResult && body.indexOf(RULES_REMINDER_LINE) !== -1 };
}

// Carried means carried by a channel: a reader message or a tool result holding the line as a block of its own.
export function carriesReminder(file) {
	return reminderChannelsOf(file).readerMessage || reminderChannelsOf(file).toolResult;
}

function scanWindows(files) {
	if (files.length === 0) return { windows: [], calls: 0, refused: 0, deaths: 0 };
	const started = spawnSync("python3", [SCANNER, ...files, "--json"], { encoding: "utf8" });
	if (started.status !== 0) throw new Error(`the failure reading answered ${String(started.status)}: ${String(started.stderr || started.stdout).slice(0, 300)}`);
	const windows = JSON.parse(started.stdout);
	const calls = windows.reduce((sum, one) => sum + Number(one.calls || 0), 0);
	const deaths = windows.reduce((sum, one) => sum + Object.values(one.classes || {}).reduce((a, b) => a + Number(b), 0), 0);
	const refused = windows.reduce((sum, one) => sum + REFUSED_CLASSES.reduce((a, name) => a + Number((one.classes || {})[name] || 0), 0), 0);
	return { windows, calls, refused, deaths };
}

// The refused-and-omitted total of a set of scanned windows, cut from one scan (row 3.1 of
// rules-are-kept-by-reminders-at-the-step): every axis of the comparison is summed this way, so two
// axes of one record set can never disagree about what a window cost.
function windowSum(sessions, taken) {
	const calls = taken.reduce((sum, one) => sum + Number(one.calls || 0), 0);
	const deaths = taken.reduce((sum, one) => sum + Object.values(one.classes || {}).reduce((a, b) => a + Number(b), 0), 0);
	const refused = taken.reduce((sum, one) => sum + REFUSED_CLASSES.reduce((a, name) => a + Number((one.classes || {})[name] || 0), 0), 0);
	return { sessions: sessions, calls: calls, refused: refused, deaths: deaths, rate: calls ? (100 * refused) / calls : 0 };
}

export function reminderComparison(options) {
	const store = (options && options.store) || storeDefault();
	const since = options && options.since !== undefined ? options.since : Date.parse("2026-11-18");
	const files = walk(store, []).filter((file) => { const at = startedAt(file); return Number.isFinite(since) ? at >= since : true; });
	// One classification per record, then every bucket is cut from the same answer (row 1.1 of
	// rules-are-complied-with-and-reconciled-at-every-boundary).
	const channelsOf = new Map();
	for (const file of files) channelsOf.set(file, reminderChannelsOf(file));
	const carried = (file) => {
		const one = channelsOf.get(file);
		return one.readerMessage || one.toolResult;
	};
	const sessionsOf = (pick) => ({ sessions: files.filter((file) => pick(channelsOf.get(file))).length });
	const present = files.filter(carried);
	const absent = files.filter((file) => !carried(file) && !channelsOf.get(file).quotedOnly);
	const channels = {
		readerOnly: sessionsOf((one) => one.readerMessage && !one.toolResult),
		readerAndResult: sessionsOf((one) => one.readerMessage && one.toolResult),
		resultOnly: sessionsOf((one) => !one.readerMessage && one.toolResult),
		quoteOnly: sessionsOf((one) => one.quotedOnly),
		noLine: sessionsOf((one) => !one.readerMessage && !one.toolResult && !one.quotedOnly),
	};
	// One scan of every record; each bucket is then cut out of the same answer. A comparison that scans
	// a window twice can disagree with itself (row 1.1 of rules-are-complied-with-and-reconciled-at-every-
	// boundary), and the step reminder is a second axis over the same records, not a second pass over them.
	const all = scanWindows(files);
	const windowOf = new Map();
	for (const one of all.windows) windowOf.set(String(one.record || ""), one);
	const sumOf = (list) => windowSum(list.length, list.map((file) => windowOf.get(file.split("/").pop())).filter((one) => one !== undefined));
	const stepPresent = files.filter((file) => channelsOf.get(file).stepAnswer);
	const stepAbsent = files.filter((file) => !channelsOf.get(file).stepAnswer);
	const absentSum = sumOf(absent);
	const presentSum = sumOf(present);
	return {
		store,
		since,
		absent: absentSum,
		present: presentSum,
		// Row 3.1 of rules-are-kept-by-reminders-at-the-step: the reminder the run is given inside the
		// answer of the call that acted, counted on its own axis over the same records.
		step: { present: sumOf(stepPresent), absent: sumOf(stepAbsent) },
		channels: { ...channels, stepAnswer: sessionsOf((one) => one.stepAnswer) },
		rateAbsent: absentSum.rate,
		ratePresent: presentSum.rate,
	};
}

export function reminderComparisonReport(comparison) {
	const line = (name, window) => `${name}: ${window.sessions} runs, ${window.calls} tool calls, refused-and-omitted ${window.refused} (${window.rate.toFixed(2)} per 100 calls), all deaths ${window.deaths}`;
	return [
		`REMINDER BEFORE AND AFTER - store ${comparison.store}, window since ${new Date(comparison.since).toISOString().slice(0, 10)}`,
		`reminder absent from the reader's message - ${line("absent", comparison.absent)}`,
		`reminder present in the reader's message - ${line("present", comparison.present)}`,
		`channels: reader message only ${comparison.channels.readerOnly.sessions}, reader message and tool result ${comparison.channels.readerAndResult.sessions}, tool result only ${comparison.channels.resultOnly.sessions}, step reminder in the answer of the call that acted ${comparison.channels.stepAnswer.sessions}, quoted but not carried ${comparison.channels.quoteOnly.sessions}, no line at all ${comparison.channels.noLine.sessions}`,
		`step reminder carried in the answer of the call that acted - ${line("step present", comparison.step.present)}`,
		`step reminder absent from that answer - ${line("step absent", comparison.step.absent)}`,
		`the difference the reminder has to answer for: ${(comparison.ratePresent - comparison.rateAbsent).toFixed(2)} refused-and-omitted calls per 100 calls (present minus absent)`,
	].join("\n");
}

if (process.argv[1] && process.argv[1].endsWith("reminder-before-after.mjs")) {
	const args = { store: storeDefault(), since: Date.parse("2026-11-18") };
	const argv = process.argv.slice(2);
	for (let i = 0; i < argv.length; i += 1) {
		if (argv[i] === "--store") { args.store = argv[i + 1]; i += 1; }
		else if (argv[i] === "--since") { args.since = Date.parse(String(argv[i + 1])); i += 1; }
	}
	console.log(reminderComparisonReport(reminderComparison(args)));
}
