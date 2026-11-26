#!/usr/bin/env bun
// A standing measure of what a session is told about, against what it opens (row 1.1 of a-run-is-told-the-skills-it-chose).
//
//   bun run measure/skill-offer-and-use.mjs [--store DIR] [--since YYYY-MM-DD]
//
// The offered list is the system entry the harness writes (sections.skills, one <skill> block each). A load is a call
// that opens a skill file: the harness's own read tool, or - in a script-only session, which is how this machine runs -
// the nested tools.read call inside a codemode script. A path named in prose or in a comment is not a load; the first
// version of this measure counted 222 of those and called them skill reads.
//
// Reads only.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const STORE_DEFAULT = "~/.pi/agent/sessions";
const SKILL_PATH = /\/skills\/([^/\s]+)\/SKILL\.md/;
const NESTED_SKILL_READ = /tools\.read\(\s*\{[^)]*?path:\s*"[^"]*?\/skills\/([^/\s]+)\/SKILL\.md"/g;

function walk(dir, out) {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		if (e.isDirectory()) { walk(join(dir, e.name), out); continue; }
		if (e.name.endsWith(".jsonl")) out.push(join(dir, e.name));
	}
	return out;
}

function startedAt(file) {
	try {
		return Date.parse(String(JSON.parse(readFileSync(file, "utf8").split("\n")[0]).timestamp));
	} catch {
		return NaN;
	}
}

function offeredNames(block) {
	return (String(block).match(/<name>([^<]+)<\/name>/g) || []).map((n) => n.slice(6, -7));
}

function addLoad(loads, skill) {
	loads.set(skill, (loads.get(skill) || 0) + 1);
}

export function readOneSession(file) {
	const offered = new Set();
	const loads = new Map();
	let offeredChars = 0;
	for (const line of readFileSync(file, "utf8").split("\n")) {
		if (!line) continue;
		let entry;
		try {
			entry = JSON.parse(line);
		} catch {
			continue;
		}
		const message = entry && entry.message;
		if (!message) continue;
		if (message.role === "system" && message.sections && message.sections.skills) {
			for (const name of offeredNames(message.sections.skills)) offered.add(name);
			offeredChars += String(message.sections.skills).length;
			continue;
		}
		if (message.role !== "assistant" || !Array.isArray(message.content)) continue;
		for (const block of message.content) {
			if (!block || block.type !== "toolCall") continue;
			const args = block.arguments || block.params || {};
			const name = String(block.name || "");
			if (name === "read" || name === "Read") {
				const m = SKILL_PATH.exec(String(args.path || ""));
				if (m) addLoad(loads, m[1]);
				continue;
			}
			if (/skill/i.test(name)) {
				addLoad(loads, String(args.name || args.skill || "(skill tool)"));
				continue;
			}
			// A script-only session reaches a skill through the nested read call; count the call, not the mention.
			const code = String(args.code || args.script || "");
			if (code.indexOf("tools.read") < 0) continue;
			const re = new RegExp(NESTED_SKILL_READ.source, "g");
			let m = re.exec(code);
			while (m) {
				addLoad(loads, m[1]);
				m = re.exec(code);
			}
		}
	}
	return { session: file.split("/").pop().replace(/\.jsonl$/, ""), offered: [...offered], offeredChars, loads };
}

export function readSkillOfferAndUse(files) {
	const perSession = files.map(readOneSession);
	const loads = new Map();
	const offered = new Map();
	let offerTotal = 0;
	let offerCharTotal = 0;
	let sessionsWithOffer = 0;
	for (const one of perSession) {
		offerTotal += one.offered.length;
		offerCharTotal += one.offeredChars;
		if (one.offered.length) sessionsWithOffer += 1;
		for (const n of one.offered) offered.set(n, (offered.get(n) || 0) + 1);
		for (const [skill, count] of one.loads) loads.set(skill, (loads.get(skill) || 0) + count);
	}
	return {
		sessions: perSession.length,
		sessionsWithOffer,
		offerTotal,
		offerCharTotal,
		avgOffered: sessionsWithOffer ? offerTotal / sessionsWithOffer : 0,
		avgOfferedChars: sessionsWithOffer ? offerCharTotal / sessionsWithOffer : 0,
		offeredCounts: [...offered.entries()].sort((a, b) => b[1] - a[1]).map(([skill, n]) => ({ skill, sessions: n })),
		loadedCounts: [...loads.entries()].sort((a, b) => b[1] - a[1]).map(([skill, n]) => ({ skill, loads: n })),
		offeredNeverLoaded: [...offered.keys()].filter((n) => !loads.has(n)).sort(),
		loadTotal: [...loads.values()].reduce((a, b) => a + b, 0),
		perSession,
	};
}

function main(argv) {
	const args = { store: STORE_DEFAULT, since: Date.parse("2026-11-18") };
	for (let i = 0; i < argv.length; i += 1) {
		if (argv[i] === "--store") { args.store = argv[i + 1]; i += 1; }
		else if (argv[i] === "--since") { args.since = Date.parse(String(argv[i + 1])); i += 1; }
	}
	const all = walk(args.store, []);
	const picked = all.filter((f) => { const at = startedAt(f); return Number.isFinite(args.since) ? at >= args.since : true; });
	const read = readSkillOfferAndUse(picked);
	console.log("SKILL OFFER AND USE - store " + args.store + ", window since " + new Date(args.since).toISOString().slice(0, 10));
	console.log("sessions " + read.sessions + " (" + read.sessionsWithOffer + " carrying a skill list), average offered " + read.avgOffered.toFixed(2) + " skills costing " + Math.round(read.avgOfferedChars) + " characters of prompt per run, skill files opened " + read.loadTotal);
	console.log("offered: " + read.offeredCounts.map((o) => o.skill + " in " + o.sessions + " sessions").join(", "));
	console.log("opened: " + read.loadedCounts.map((o) => o.skill + " " + o.loads).join(", "));
	console.log("named to a session and never opened: " + (read.offeredNeverLoaded.length ? read.offeredNeverLoaded.join(", ") : "none"));
}

if (process.argv[1] && process.argv[1].endsWith("skill-offer-and-use.mjs")) main(process.argv.slice(2));
