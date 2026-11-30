#!/usr/bin/env bun
// A standing measure of what a run waits for: the wall time a session spends inside a tool call, the longest single
// call, and the share of the session's wall time that is waiting (the-row 1.1 of a-job-a-run-keeps-alive-across-turns
// - the reader's item F1 of 2026-11-23 asked for this number before it asked for any feature).
//
// Both ends of a call are already in the machine's own session store: an assistant entry carries the toolCall blocks
// with their call ids, a toolResult entry names the same id in toolCallId, and every entry is stamped with an ISO
// timestamp. Nothing is timed here that the transcript did not already record.
//
//   bun run measure/tool-wall-time.mjs [--store DIR] [--since YYYY-MM-DD|ISO] [--limit N]
//   bun test --timeout 30000 measure/tool-wall-time.test.mjs
//
// Reads only. Writes nothing.

import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

import { requireSessionsHome } from "./agent-home.mjs";

// The ground is resolved when the reading runs, not when this module is imported (row 1.3 of
// the-workbench-extension-installs-on-any-machine): importing a standing reading must not throw on a machine that
// holds no session records, and calling it without naming a ground still names the path it looked for.
function storeDefault() {
	return requireSessionsHome();
}

function entriesOf(file) {
	const out = [];
	for (const line of readFileSync(file, "utf8").split("\n")) {
		if (line.trim() === "") continue;
		let entry;
		try {
			entry = JSON.parse(line);
		} catch {
			continue;
		}
		out.push(entry);
	}
	return out;
}

function stampOf(entry) {
	const raw = entry && entry.timestamp;
	const at = typeof raw === "number" ? raw : Date.parse(String(raw || ""));
	return Number.isFinite(at) ? at : null;
}

function sessionName(file) {
	return String(file).split("/").pop().replace(/\.jsonl$/, "");
}

// One session: the span its message entries cover, and the wait of every call that was answered inside it. A call
// asked and never answered is named rather than measured - its wait is unknown, and inventing it would inflate the
// number this measure exists to be honest about.
export function readOneSession(file) {
	const entries = entriesOf(file);
	let first = null;
	let last = null;
	const asked = new Map();
	const waits = [];
	let unanswered = 0;
	for (const entry of entries) {
		const at = stampOf(entry);
		const message = entry && entry.message;
		if (at === null || !message) continue;
		if (first === null) first = at;
		last = at;
		const content = Array.isArray(message.content) ? message.content : [];
		if (message.role === "assistant") {
			for (const block of content) {
				if (block && block.type === "toolCall" && block.id) asked.set(String(block.id), { at, tool: String(block.name || "unnamed") });
			}
			continue;
		}
		if (message.role === "toolResult" && message.toolCallId) {
			const call = asked.get(String(message.toolCallId));
			if (!call) continue;
			asked.delete(String(message.toolCallId));
			waits.push({ tool: String(message.toolName || call.tool || "unnamed"), ms: Math.max(0, at - call.at) });
		}
	}
	unanswered = asked.size;
	waits.sort((a, b) => b.ms - a.ms);
	const waitMs = waits.reduce((sum, w) => sum + w.ms, 0);
	return {
		session: sessionName(file),
		calls: waits.length,
		unanswered: unanswered,
		waitMs: waitMs,
		wallMs: first === null || last === null ? 0 : Math.max(0, last - first),
		longest: waits.length ? { tool: waits[0].tool, ms: waits[0].ms, session: sessionName(file) } : null,
		waits: waits.map((wait) => ({ tool: wait.tool, ms: wait.ms })),
	};
}

export function readToolWaits(files) {
	const perSession = files.map((file) => readOneSession(file));
	let calls = 0;
	let unanswered = 0;
	let waitMs = 0;
	let wallMs = 0;
	let longest = null;
	for (const one of perSession) {
		calls += one.calls;
		unanswered += one.unanswered;
		waitMs += one.waitMs;
		wallMs += one.wallMs;
		if (one.longest && (!longest || one.longest.ms > longest.ms)) longest = one.longest;
	}
	const share = wallMs > 0 ? (waitMs / wallMs) * 100 : 0;
	const sorted = [];
	const bands = { under1s: 0, from1to10s: 0, from10to60s: 0, over60s: 0 };
	let over60sMs = 0;
	const longByTool = new Map();
	for (const one of perSession) for (const wait of one.waits) {
		sorted.push(wait.ms);
		if (wait.ms < 1000) bands.under1s += 1;
		else if (wait.ms < 10000) bands.from1to10s += 1;
		else if (wait.ms < 60000) bands.from10to60s += 1;
		else {
			bands.over60s += 1;
			over60sMs += wait.ms;
			const held = longByTool.get(wait.tool) || { tool: wait.tool, calls: 0, ms: 0 };
			held.calls += 1;
			held.ms += wait.ms;
			longByTool.set(wait.tool, held);
		}
	}
	sorted.sort((a, b) => a - b);
	const medianMs = sorted.length === 0 ? 0 : sorted.length % 2 === 1 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
	const p95Ms = sorted.length === 0 ? 0 : sorted[Math.max(0, Math.ceil(0.95 * sorted.length) - 1)];
	const over60sByTool = [...longByTool.values()].sort((a, b) => b.ms - a.ms);
	return { sessions: perSession.length, calls, unanswered, waitMs, wallMs, share, longest, perSession, bands, over60sMs, over60sByTool, medianMs, p95Ms };
}

const seconds = (ms) => (ms / 1000).toFixed(2) + "s";

export function summarizeWaits(read) {
	const longest = read.longest ? "longest call: " + read.longest.tool + " " + seconds(read.longest.ms) + " in " + read.longest.session : "longest call: none";
	const unanswered = read.unanswered ? ", calls asked and never answered: " + read.unanswered : "";
	const bands = "waits by band: under 1s " + read.bands.under1s + ", 1-10s " + read.bands.from1to10s + ", 10-60s " + read.bands.from10to60s + ", over 60s " + read.bands.over60s + " (the band over 60s carries " + seconds(read.over60sMs) + " of the " + seconds(read.waitMs) + " waited)";
	const spread = "median " + seconds(read.medianMs) + ", 95th percentile " + seconds(read.p95Ms);
	const longTools = read.over60sByTool.length
		? read.over60sByTool.slice(0, 3).map((held) => "the long band is " + held.tool + " " + held.calls + (held.calls === 1 ? " call" : " calls") + " carrying " + seconds(held.ms)).join("; ")
		: "the long band is empty";
	return "sessions " + read.sessions + " - waited " + seconds(read.waitMs) + " of " + seconds(read.wallMs) + " wall time (" + read.share.toFixed(1) + "%) inside " + read.calls + " tool calls; " + longest + unanswered + "; " + bands + "; " + longTools + "; " + spread;
}

function sessionFiles(store) {
	if (!existsSync(store)) return [];
	const out = [];
	const walk = (dir) => {
		for (const e of readdirSync(dir, { withFileTypes: true })) {
			if (e.isDirectory()) { walk(join(dir, e.name)); continue; }
			if (e.name.endsWith(".jsonl")) out.push(join(dir, e.name));
		}
	};
	walk(store);
	return out.sort();
}

function main(argv) {
	const args = { store: storeDefault(), since: null, limit: 0 };
	for (let i = 0; i < argv.length; i += 1) {
		if (argv[i] === "--store") { args.store = argv[i + 1]; i += 1; }
		else if (argv[i] === "--since") { args.since = Date.parse(String(argv[i + 1])); i += 1; }
		else if (argv[i] === "--limit") { args.limit = Number(argv[i + 1]) || 0; i += 1; }
	}
	const all = sessionFiles(args.store);
	const picked = all.filter((file) => {
		if (!Number.isFinite(args.since)) return true;
		const head = entriesOf(file)[0];
		const at = stampOf(head) ?? statSync(file).mtimeMs;
		return at >= args.since;
	});
	const chosen = args.limit > 0 ? picked.slice(-args.limit) : picked;
	const window = Number.isFinite(args.since) ? new Date(args.since).toISOString().slice(0, 10) : "all";
	if (!chosen.length) { console.log("no session files read from " + args.store + " (window: " + window + ", files there: " + all.length + ")"); process.exit(1); }
	const read = readToolWaits(chosen);
	console.log("TOOL WALL TIME - store " + args.store + ", window since " + window);
	console.log(summarizeWaits(read));
	const byWait = read.perSession.filter((s) => s.calls > 0).sort((a, b) => b.waitMs - a.waitMs).slice(0, 8);
	for (const one of byWait) console.log("  " + one.session.slice(-34) + ": " + seconds(one.waitMs) + " of " + seconds(one.wallMs) + " (" + (one.wallMs > 0 ? ((one.waitMs / one.wallMs) * 100).toFixed(1) : "0.0") + "%) over " + one.calls + " calls");
	console.log("sessions read: " + read.sessions + " of " + all.length + " files in the store");
}

if (process.argv[1] && process.argv[1].endsWith("tool-wall-time.mjs")) main(process.argv.slice(2));
