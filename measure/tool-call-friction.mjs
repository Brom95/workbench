#!/usr/bin/env bun
// Rows 1.1-1.2 of a-run-reaches-a-tool-by-its-own-words. What a run pays for when the catalog it is handed
// disagrees with the tool it calls: the call the harness refuses on an argument, and the call made only to find
// out what a tool is called.
//
//   bun run measure/tool-call-friction.mjs [--since YYYY-MM-DD] [--sessions <dir>]
//
// Three counts per session and a total: codemode calls, argument refusals, discovery calls (searchTools,
// describeTool, ALL_TOOLS). Reads only; writes nothing.
//
// First version 2026-11-26, naive on purpose: measure/tool-call-friction.test.mjs quotes the transcript shapes it
// must not count - a refusal frame quoted inside output a script printed, and a discovery name that appears only
// inside a string literal or a comment - and the naive substring matching below counts both. The classifiers are
// what the test turns green.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const SESSIONS_DIR = process.env.PI_SESSIONS_DIR || join(process.env.HOME || "", ".pi", "agent", "sessions");

// The harness's own words for "your call did not satisfy the tool's declared arguments".
export const REFUSAL_MARK = "Validation failed for tool";

// Two layouts on this machine: the sessions directory, whose children are per-project directories of
// transcripts, and one such project directory, full of transcripts. Both are read; an entry that answers
// nothing is named on stderr, not skipped in silence.
export function sessionFiles(dir, since) {
	const out = [];
	let entries = [];
	try { entries = readdirSync(dir); } catch { return out; }
	const skipped = [];
	const take = (path, name) => {
		const stamp = name.slice(0, 10);
		if (since && stamp < since) return;
		out.push({ path: path, start: stamp });
	};
	for (const d of entries) {
		const full = join(dir, d);
		if (d.endsWith(".jsonl")) { take(full, d); continue; }
		let files = [];
		try { files = readdirSync(full); } catch { skipped.push(d); continue; }
		for (const f of files) {
			if (!f.endsWith(".jsonl")) continue;
			take(join(full, f), f);
		}
	}
	if (skipped.length) console.error("tool-call-friction: " + skipped.length + " entries under " + dir + " could not be read and were skipped");
	return out.sort((a, b) => (a.start < b.start ? -1 : 1));
}

function blocksOf(container) {
	const msg = container && typeof container === "object" ? (container.message || container) : {};
	const content = msg.content;
	if (Array.isArray(content)) return content;
	return [{ type: "text", text: String(content == null ? "" : content) }];
}

function textOf(container) {
	return blocksOf(container).map((b) => (b && b.text) || "").join("\n");
}

// A refusal is the harness's own frame around a call it refused, not the sentence anywhere in a
// result: this session printed the shape of a refusal out of another transcript while reading it, and that
// is not a call being refused. Two shapes count - the frame the harness puts around a codemode script that died
// on one of its own calls, and a result that is the refusal from start to end (a call made outside a script).
export function isArgumentRefusal(result) {
	if (!result) return false;
	const text = String(result.text || "");
	if (/Script error:[\s\S]{0,60}?Error:\s*Validation failed for tool/.test(text)) return true;
	return text.trimStart().startsWith(REFUSAL_MARK);
}

// Text of a script with its string literals, template-literal parts (except their interpolations), regular
// expressions and comments taken out, so a name that appears only inside one of them is not read as a call. The
// regular-expression case is decided by what stands before the slash - `&& /name/.test(s)` is a pattern, `a / b`
// is not - because the transcript this reading counts is full of the first shape.
export function codeOutsideStrings(text) {
	const src = String(text || "");
	let out = "";
	let i = 0;
	let last = "";
	const n = src.length;
	while (i < n) {
		const ch = src[i];
		const two = src.slice(i, i + 2);
		if (two === "//") { while (i < n && src[i] !== "\n") i++; continue; }
		if (two === "/*") { const end = src.indexOf("*/", i + 2); i = end < 0 ? n : end + 2; out += "\n"; continue; }
		if (ch === "\"" || ch === "'" || ch === "`") {
			i += 1;
			while (i < n) {
				if (src[i] === "\\") { i += 2; continue; }
				if (ch === "`" && src[i] === "$" && src[i + 1] === "{") {
					let depth = 1;
					i += 2;
					while (i < n && depth > 0) {
						if (src[i] === "{") depth += 1;
						else if (src[i] === "}") { depth -= 1; i += 1; continue; }
						else if (src[i] === "\"" || src[i] === "'" || src[i] === "`") {
							const q = src[i];
							out += " ";
							i += 1;
							while (i < n) {
								if (src[i] === "\\") { i += 2; continue; }
								if (src[i] === q) { i += 1; break; }
								i += 1;
							}
							continue;
						}
						out += src[i];
						i += 1;
					}
					continue;
				}
				if (src[i] === ch) { i += 1; break; }
				i += 1;
			}
			out += " ";
			last = ch;
			continue;
		}
		if (ch === "/" && REGEX_OK_BEFORE.test(last || "")) {
			i += 1;
			while (i < n) {
				if (src[i] === "\\") { i += 2; continue; }
				if (src[i] === "[") { i += 1; while (i < n && src[i] !== "]") { if (src[i] === "\\") i += 1; i += 1; } i += 1; continue; }
				if (src[i] === "/") { i += 1; break; }
				i += 1;
			}
			out += " RE ";
			last = ")";
			continue;
		}
		out += ch;
		if (!/\s/.test(ch)) last = ch;
		i += 1;
	}
	return out;
}

const REGEX_OK_BEFORE = /[({[=,:!&|?;<>*%~^+-]|^$|&&|\|\||\breturn\b|\bcase\b|\btypeof\b|\bin\b/;

// A discovery call is a script reaching for a name the session was not shown: searchTools to find a tool,
// describeTool to read its arguments, ALL_TOOLS to list them all. Only the text that runs is counted.
export function discoveryCalls(code) {
	const text = codeOutsideStrings(code);
	return {
		searchTools: (text.match(/\bsearchTools\b/g) || []).length,
		describeTool: (text.match(/\bdescribeTool\b/g) || []).length,
		allTools: (text.match(/\bALL_TOOLS\b/g) || []).length,
	};
}

export function frictionOfSession(lines) {
	const counts = { codemodeCalls: 0, argumentRefusals: 0, searchTools: 0, describeTool: 0, allTools: 0 };
	const calls = new Map();
	for (const line of lines) {
		if (!line.trim()) continue;
		let entry;
		try { entry = JSON.parse(line); } catch { continue; }
		if (entry.type !== "message" || !entry.message) continue;
		const msg = entry.message;
		if (msg.role === "assistant") {
			for (const block of blocksOf(msg)) {
				if (!block || block.type !== "toolCall") continue;
				if (block.name === "codemode") {
					counts.codemodeCalls += 1;
					const d = discoveryCalls((block.arguments && block.arguments.code) || "");
					counts.searchTools += d.searchTools;
					counts.describeTool += d.describeTool;
					counts.allTools += d.allTools;
				}
				calls.set(block.id, block.name);
			}
			continue;
		}
		if (msg.role === "toolResult") {
			if (isArgumentRefusal({ isError: msg.isError, text: textOf(msg) })) counts.argumentRefusals += 1;
		}
	}
	return counts;
}

export function frictionReport(files) {
	const rows = [];
	const total = { sessions: 0, codemodeCalls: 0, argumentRefusals: 0, searchTools: 0, describeTool: 0, allTools: 0 };
	for (const f of files) {
		let lines = [];
		try { lines = readFileSync(f.path, "utf8").split("\n"); } catch { continue; }
		const c = frictionOfSession(lines);
		if (c.codemodeCalls === 0) continue;
		total.sessions += 1;
		total.codemodeCalls += c.codemodeCalls;
		total.argumentRefusals += c.argumentRefusals;
		total.searchTools += c.searchTools;
		total.describeTool += c.describeTool;
		total.allTools += c.allTools;
		rows.push({ start: f.start, session: f.path.split("/").pop(), ...c });
	}
	return { rows: rows, total: total };
}

export function frictionText(report, since) {
	const out = [];
	out.push(`=== tool-call friction${since ? " since " + since : ""} ===`);
	for (const r of report.rows) {
		out.push(`${r.start}  codemode ${r.codemodeCalls}  argument refusals ${r.argumentRefusals}  discovery ${r.searchTools + r.describeTool + r.allTools} (searchTools ${r.searchTools}, describeTool ${r.describeTool}, ALL_TOOLS ${r.allTools})  ${r.session}`);
	}
	const t = report.total;
	out.push(`total: ${t.sessions} sessions, ${t.codemodeCalls} codemode calls, ${t.argumentRefusals} argument refusals (${t.sessions ? (t.argumentRefusals / t.sessions).toFixed(1) : "0"} per session), ${t.searchTools + t.describeTool + t.allTools} discovery calls: ${t.searchTools} searchTools, ${t.describeTool} describeTool, ${t.allTools} ALL_TOOLS`);
	return out.join("\n");
}

if (process.argv[1] && process.argv[1].endsWith("tool-call-friction.mjs")) {
	const args = process.argv.slice(2);
	let since = "2026-11-18";
	let dir = SESSIONS_DIR;
	for (let i = 0; i < args.length; i++) {
		if (args[i] === "--since") since = args[++i];
		else if (args[i] === "--sessions") dir = args[++i];
	}
	console.log(frictionText(frictionReport(sessionFiles(dir, since)), since));
}
