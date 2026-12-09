// review-core.js - the standing reading of this machine's session records. It groups the failures a script run made
// by family, says which families a change of this project already covers, and states the proposal a family that
// repeats deserves. It reads no project directory, needs no running bridge and writes nothing: opening the change,
// working it and archiving it stay the reader's named word (row 1.3 of
// a-standing-review-opens-a-change-for-each-repeated-mistake).

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// The families, in the shape measure/wrapper-call-scan.py already prints. Each carries the words a covering change
// would use, so a mistake already written down is named as covered instead of opened a second time.
export const FAMILIES = [
	{ family: "the script's own quoting", patterns: [/SyntaxError/, /Unexpected token/, /codemode\.js:\d+:\d+/], guardWords: ["never parsed", "shape that broke the script"], measure: "units/self-review/review.mjs over the machine's session records" },
	{ family: "a half-applied edit", patterns: [/PARTIAL APPLY/, /appears \d+ times/, /must match a unique/], guardWords: ["half-applied", "partial apply"], measure: "units/self-review/review.mjs over the machine's session records" },
	{ family: "an edit without a read", patterns: [/Edit without read/], guardWords: ["an edit follows a read", "edit follows a read"], measure: "units/self-review/review.mjs over the machine's session records" },
	{ family: "a refused argument", patterns: [/Validation failed for tool/, /expected string, got/, /needs a value/], guardWords: ["argument refusal", "refused argument"], measure: "units/self-review/review.mjs over the machine's session records" },
	{ family: "a name written as a tool call", patterns: [/tools\.(searchTools|describeTool|ALL_TOOLS)/, /not a function/, /does not exist/], guardWords: ["script's own functions", "a written call", "the written call"], measure: "units/self-review/review.mjs over the machine's session records" },
	// The shape the name claims: a measurement or a check that was meant to execute and did not - an instrument whose
	// module could not be loaded, a run stopped by a path that is not there while it was executing, a test command that
	// found nothing to run. A script that failed for another reason belongs to the family that names that reason.
	{ family: "a measure that could not run", patterns: [/Cannot find module/, /error: script "[^"]+" exited with code/, /no tests found/, /Script error:.*(?:ENOENT|no such file or directory|cannot access)/i], guardWords: ["measure that could not run", "the stale path"], measure: "units/self-review/review.mjs over the machine's session records" },
];

// Row 1.1 of the-session-review-says-what-each-family-actually-counts: an answer that only says a path is not there is
// an ordinary reading, not a measurement that failed to run. It is counted apart and never offered as a family a
// proposal is owed for - measured 2026-11-28, 593 answers matched the old loose class and 58 of them carried the shape
// of a measurement that did not execute.
export const PLAIN_READINGS = [
	{ name: "a path that is not there", patterns: [/ENOENT/i, /No such file or directory/i, /cannot access/] },
];

// The answer a family matched, kept short so the claim about what a family counts can be read where it was counted.
const clip = (text) => (text.length <= 200 ? text : text.slice(0, 200) + "...");

function sessionFiles(dir) {
	const out = [];
	for (const entry of readdirSync(dir)) {
		const at = join(dir, entry);
		if (statSync(at).isDirectory()) { out.push(...sessionFiles(at)); continue; }
		if (entry.endsWith(".jsonl")) out.push(at);
	}
	return out;
}

// What a record line reports: the text a tool handed back, and the text the record carries as a failure - the errors
// of the calls a script ran, a call's own error, or the whole answer when the call ran outside a script and failed.
// A record that is not a tool answer yields null.
function readingOf(line) {
	let entry;
	try {
		entry = JSON.parse(line);
	} catch {
		return null;
	}
	if (!entry || entry.type !== "message" || !entry.message || entry.message.role !== "toolResult") return null;
	const parts = Array.isArray(entry.message.content) ? entry.message.content : [];
	const answer = parts.map((p) => (typeof p === "string" ? p : String(p && p.text || ""))).join("\n");
	const det = entry.message.details && typeof entry.message.details === "object" ? entry.message.details : {};
	const nested = Array.isArray(det.calls) ? det.calls : [];
	const fromCalls = nested.map((c) => String((c && c.error) || "")).filter((t) => t !== "");
	let failure = "";
	if (fromCalls.length > 0) failure = fromCalls.join("\n");
	else if (String(det.error || "") !== "") failure = String(det.error || "");
	else if (entry.message.isError === true) failure = answer;
	return { answer: answer, failure: failure };
}

// Row 3.1 of a-half-applied-edit-keeps-repeating, measured 2026-12-09 over the machine's own records: 33 of the 40
// answers carrying the words of a half-applied edit in the window 2026-12-02..2026-12-09 were not failures at all -
// a tool declaration quoting the edit tool's own description, or this review's own source read back by a script. A
// family is therefore counted from the error a call reported, and not from the words an answer happens to carry.

function recordDay(file) {
	return statSync(file).mtime.toISOString().slice(0, 10);
}

export function scanSessions(dir, opts) {
	const bounds = opts || {};
	const since = String(bounds.since || "");
	const until = String(bounds.until || "");
	const files = sessionFiles(dir).filter((file) => {
		const day = recordDay(file);
		if (since !== "" && day < since) return false;
		if (until !== "" && day > until) return false;
		return true;
	});
	const days = files.map(recordDay).sort();
	const groups = new Map();
	for (const f of FAMILIES) groups.set(f.family, { family: f.family, count: 0, samples: [], files: [], measure: f.measure, guardWords: f.guardWords });
	const readings = new Map();
	for (const r of PLAIN_READINGS) readings.set(r.name, { name: r.name, count: 0, samples: [] });
	let calls = 0;
	for (const file of files) {
		for (const line of readFileSync(file, "utf8").split("\n")) {
			if (line.trim() === "") continue;
			// Only what a tool answered is measured. An assistant message that quotes a failure is a run talking
			// about a mistake, not the mistake happening, and counting prose would inflate every family.
			const reading = readingOf(line);
			if (reading === null) continue;
			calls++;
			const answer = reading.failure;
			if (answer === "") continue;
			// One failure is one fact about a run: it is counted in the first family whose shape it carries, so a failure
			// about quoting is not also counted as a measure that could not run.
			const hit = FAMILIES.find((f) => f.patterns.some((p) => p.test(answer)));
			if (hit) {
				const group = groups.get(hit.family);
				group.count++;
				if (group.samples.length < 3) group.samples.push(clip(answer));
				if (group.files.length < 3 && !group.files.includes(file)) group.files.push(file);
				continue;
			}
			const read = PLAIN_READINGS.find((r) => r.patterns.some((p) => p.test(answer)));
			if (!read) continue;
			const group = readings.get(read.name);
			group.count++;
			if (group.samples.length < 3) group.samples.push(clip(answer));
		}
	}
	return {
		records: files.length,
		calls: calls,
		window: { from: days.length ? days[0] : "", to: days.length ? days[days.length - 1] : "", since: since, until: until },
		groups: [...groups.values()].filter((g) => g.count > 0).sort((a, b) => b.count - a.count),
		readings: [...readings.values()].filter((g) => g.count > 0).sort((a, b) => b.count - a.count),
	};
}

// Row 3.1 of self-analysis-starts-at-a-boundary-and-ends-in-a-named-outcome: two windows of different size are
// not comparable by count, so a comparison is a pair of rates per thousand script calls over each window.
export function compareWindows(before, after, split) {
	const rateOf = (count, calls) => (calls > 0 ? Math.round((count * 1000 / calls) * 10) / 10 : 0);
	const names = [];
	for (const group of before.groups) if (names.indexOf(group.family) === -1) names.push(group.family);
	for (const group of after.groups) if (names.indexOf(group.family) === -1) names.push(group.family);
	const rows = names.map((family) => {
		const b = before.groups.find((g) => g.family === family);
		const a = after.groups.find((g) => g.family === family);
		const beforeCount = b ? b.count : 0;
		const afterCount = a ? a.count : 0;
		const beforeRate = rateOf(beforeCount, before.calls);
		const afterRate = rateOf(afterCount, after.calls);
		const higher = afterRate > beforeRate ? "after" : (beforeRate > afterRate ? "before" : "level");
		return { family: family, beforeCount: beforeCount, afterCount: afterCount, beforeRate: beforeRate, afterRate: afterRate, higher: higher };
	}).sort((x, y) => (y.beforeCount + y.afterCount) - (x.beforeCount + x.afterCount) || x.family.localeCompare(y.family));
	return { split: split, rows: rows };
}

// A change guards something once its checklist is closed. A proposal with an open row, or with no rows at all,
// is queued work however well it describes the mistake - and this review itself names every family it reads.
function rowsAllClosed(dir) {
	const tasks = join(dir, "tasks.md");
	if (!existsSync(tasks)) return false;
	const text = readFileSync(tasks, "utf8");
	const open = "- [" + " ]";
	return text.split("\n").every((line) => !line.trim().startsWith(open));
}
// The text that says what a change was meant to stop is the requirement it wrote, not the prose around it: a
// proposal can name a mistake without guarding it, and this review names every family it reads, so only the spec
// delta of a change counts as coverage.
function changeDirs(storeDir) {
	const root = join(storeDir, "openspec", "changes");
	const out = [];
	if (!existsSync(root)) return out;
	for (const entry of readdirSync(root)) {
		const at = join(root, entry);
		if (!statSync(at).isDirectory()) continue;
		if (entry === "archive") {
			for (const done of readdirSync(at)) {
				const doneAt = join(at, done);
				if (statSync(doneAt).isDirectory()) out.push({ change: done, dir: doneAt, worked: true });
			}
			continue;
		}
		out.push({ change: entry, dir: at, worked: rowsAllClosed(at) });
	}
	return out;
}

function guardText(dir) {
	const files = [];
	const specs = join(dir, "specs");
	if (existsSync(specs)) {
		const walk = (at) => {
			for (const entry of readdirSync(at)) {
				const child = join(at, entry);
				if (statSync(child).isDirectory()) { walk(child); continue; }
				if (entry.endsWith(".md")) files.push(child);
			}
		};
		walk(specs);
	}
	const out = [];
	for (const file of files) {
		if (!existsSync(file)) continue;
		out.push({ file: file, text: readFileSync(file, "utf8").toLowerCase() });
	}
	return out;
}

// The change that already carries this family, named by the change directory and the file that says it, so the
// claim can be checked by hand instead of trusted.
export function coveredBy(group, storeDirs) {
	for (const store of storeDirs) {
		for (const entry of changeDirs(store)) {
			// Only finished work counts as coverage: an archived change, or an active one whose every row is closed.
			if (!entry.worked) continue;
			for (const text of guardText(entry.dir)) {
				const hit = group.guardWords.find((w) => text.text.includes(w.toLowerCase()));
				if (!hit) continue;
				return { change: entry.change, store: store, file: text.file, phrase: hit };
			}
		}
	}
	return null;
}

// The proposal a repeating family deserves: the mistake, the reading that counted it, and the paths a fix would
// touch. No checklist: a row is the reader's named word.
export function proposalFor(group, reading) {
	// The name a worked proposal would carry, said here so the next run does not invent one.
	const slug = group.family.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
	return [
		"# Proposal: " + group.family + " keeps repeating",
		"",
		"## Why",
		"",
		"The standing reading of this machine's session records found " + group.family + " " + group.count + " times over " +
			reading.records + " records and " + reading.calls + " script calls. It is named here because the reading found it, " +
			"not because a run hit it once and complained.",
		"",
		`The reading that counted it: ${group.measure}. Records it appeared in: ${group.files.join(", ")}.`,
		"",
		"## What Changes",
		"",
		"- The mistake is written down as behaviour to remove, with the measure above quoted as the reason it is worth " +
			"removing.",
		"- A fix is proposed for the store whose code the mistake lives in; this proposal carries no task rows, because a " +
			"row is the reader's named word.",
		"",
		"Suggested change name: " + slug + ".",
		"",
		"## Impact",
		"",
		"- Named when the proposal is worked: the paths the failures point at, and the guard that would keep the mistake " +
			"from coming back.",
].join("\n");
}
