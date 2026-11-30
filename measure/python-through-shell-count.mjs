#!/usr/bin/env bun
// A standing measure of what python costs on this machine when it has no tool of its own: how often a run reaches
// python through a shell - a here-document or a -c inside a bash command string - rather than through a call shaped
// for it (row 1.1 of a-python-tool-shaped-like-bash).
//
//   bun run measure/python-through-shell-count.mjs [--store DIR] [--since YYYY-MM-DD]
//
// The count reads parsed transcript entries, never raw text over a file: in a codemode-only session the shell runs
// inside a script, so a bash call is a name inside a codemode script's text and a raw grep over the transcript
// counts whatever it likes. Reads only.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { requireSessionsHome } from "./agent-home.mjs";

// The ground is resolved when the reading runs, not when this module is imported (row 1.3 of
// the-workbench-extension-installs-on-any-machine): importing a standing reading must not throw on a machine that
// holds no session records, and calling it without naming a ground still says which path it looked for.
function storeDefault() {
	return requireSessionsHome();
}
const PYTHON_THROUGH_SHELL = /python3?(?: -c | <<|<<-)/;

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

export function countPythonThroughShell(files) {
	let codemodeCalls = 0;
	let bashCalls = 0;
	let scriptsWithPython = 0;
	let pythonRuns = 0;
	let sessionsWithPython = 0;
	for (const file of files) {
		let hitsInSession = 0;
		for (const line of readFileSync(file, "utf8").split("\n")) {
			if (!line) continue;
			let entry;
			try {
				entry = JSON.parse(line);
			} catch {
				continue;
			}
			const message = entry && entry.message;
			if (!message || message.role !== "assistant" || !Array.isArray(message.content)) continue;
			for (const block of message.content) {
				if (!block || block.type !== "toolCall") continue;
				const args = block.arguments || block.params || {};
				if (block.name === "codemode") {
					codemodeCalls += 1;
					const hits = String(args.code || args.script || "").match(new RegExp(PYTHON_THROUGH_SHELL.source, "g")) || [];
					if (hits.length) { scriptsWithPython += 1; pythonRuns += hits.length; hitsInSession += hits.length; }
					continue;
				}
				if (block.name === "bash") {
					bashCalls += 1;
					const hits = String(args.command || "").match(new RegExp(PYTHON_THROUGH_SHELL.source, "g")) || [];
					if (hits.length) { pythonRuns += hits.length; hitsInSession += hits.length; }
				}
			}
		}
		if (hitsInSession) sessionsWithPython += 1;
	}
	return { sessions: files.length, codemodeCalls, bashCalls, scriptsWithPython, pythonRuns, sessionsWithPython };
}

function main(argv) {
	const args = { store: storeDefault(), since: Date.parse("2026-11-18") };
	for (let i = 0; i < argv.length; i += 1) {
		if (argv[i] === "--store") { args.store = argv[i + 1]; i += 1; }
		else if (argv[i] === "--since") { args.since = Date.parse(String(argv[i + 1])); i += 1; }
	}
	const all = walk(args.store, []);
	const picked = all.filter((f) => { const at = startedAt(f); return Number.isFinite(args.since) ? at >= args.since : true; });
	const read = countPythonThroughShell(picked);
	console.log("PYTHON THROUGH A SHELL - store " + args.store + ", window since " + new Date(args.since).toISOString().slice(0, 10));
	console.log("sessions " + read.sessions + ", codemode calls " + read.codemodeCalls + ", bash calls " + read.bashCalls);
	console.log("scripts that ran python through a shell: " + read.scriptsWithPython + "; python runs counted: " + read.pythonRuns + "; sessions they fall in: " + read.sessionsWithPython);
}

if (process.argv[1] && process.argv[1].endsWith("python-through-shell-count.mjs")) main(process.argv.slice(2));
