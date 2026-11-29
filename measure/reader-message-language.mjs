#!/usr/bin/env node
// A hand tool: read the messages this machine's runs sent the reader, and name the words in them that belong to
// no language the message itself stands in (row 2 of the-rules-a-run-writes-land-in-the-one-live-file).
//
//   bun measure/reader-message-language.mjs                       # this machine's own sessions
//   bun measure/reader-message-language.mjs --session <file.jsonl> [--limit 12]
//   bun measure/reader-message-language.mjs --sessions <dir> [--limit 12]
//
// The standing rule says every message to the reader is drafted twice and the rewrite is proofread for spelling
// and grammar (RULES.md line 35). Until now nothing could say whether that happened; a run could report the rule
// kept and be believed or disbelieved by eye alone. This reading is the check the rule's own wording asks for,
// and it is deliberately narrow, because the two defects sighted on 2026-11-29 were exactly these: a Han word
// inside a Russian sentence, and an English stem carrying Russian endings. A Latin change name or tool name inside
// Cyrillic prose - and Cyrillic prose around a Latin sentence - is not a defect and is not counted, so the reading
// does not re-invent the language-of-the-answer question that drop-the-speaking-guidance retired out of
// measure/session-scan.mjs.
//
// Reads only. Writes nothing.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

const CYRILLIC = /\p{Script=Cyrillic}/u;
const LATIN = /\p{Script=Latin}/u;
// Scripts no message of this machine's prose is written in. Letters that are neither (digits, apostrophes,
// currency marks) carry no script of their own and are never named.
const FOREIGN = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}|\p{Script=Arabic}|\p{Script=Thai}|\p{Script=Devanagari}/u;

/** The words of a message that belong to no language the message stands in, each with its reason. */
export function foreignScriptWords(text) {
	const words = String(text || "").split(/[^\p{L}]+/u).filter((w) => w.length > 0);
	const found = [];
	for (const word of words) {
		const cyrillic = CYRILLIC.test(word);
		const latin = LATIN.test(word);
		if (cyrillic && latin) { found.push({ word: word, reason: "mixed-scripts" }); continue; }
		if (FOREIGN.test(word)) found.push({ word: word, reason: "other-script" });
	}
	return found;
}

/** The prose a session's assistant messages carry, in the order it was written. */
export function assistantMessages(file) {
	const out = [];
	const raw = readFileSync(file, "utf8").split("\n");
	raw.forEach((line, index) => {
		if (!line.trim()) return;
		let entry;
		try { entry = JSON.parse(line); } catch { return; }
		if (entry.type !== "message") return;
		const msg = entry.message || {};
		if (msg.role !== "assistant") return;
		const blocks = Array.isArray(msg.content) ? msg.content.filter((b) => b && b.type === "text" && b.text) : [];
		for (const block of blocks) out.push({ file: file, line: index + 1, text: block.text });
	});
	return out;
}

function sessionFiles(dir) {
	const out = [];
	for (const name of readdirSync(dir)) {
		const path = join(dir, name);
		const st = statSync(path);
		if (st.isDirectory()) out.push(...sessionFiles(path));
		else if (name.endsWith(".jsonl")) out.push(path);
	}
	return out.sort();
}

export function readSessions(files) {
	const messages = [];
	for (const file of files) {
		try { messages.push(...assistantMessages(file)); } catch { /* a session mid-write is not this reading's business */ }
	}
	const hits = [];
	for (const message of messages) {
		const words = foreignScriptWords(message.text);
		if (words.length) hits.push({ file: message.file, line: message.line, words: words });
	}
	return { read: messages.length, hits: hits };
}

function main(argv) {
	const flags = new Map();
	for (let i = 0; i < argv.length; i += 2) flags.set(argv[i], argv[i + 1]);
	const files = [];
	if (flags.has("--session")) files.push(flags.get("--session"));
	else {
		const dir = flags.get("--sessions") || join(homedir(), ".pi", "agent", "sessions");
		if (!existsSync(dir)) { console.log("reader-message-language: no session directory at " + dir); return; }
		files.push(...sessionFiles(dir));
	}
	const limit = Number(flags.get("--limit") || 12);
	const answer = readSessions(files);
	const words = answer.hits.reduce((n, h) => n + h.words.length, 0);
	console.log("reader-message-language: over " + files.length + " session files it read " + answer.read + " messages the reader was sent; " + answer.hits.length + " of them carry " + words + " word(s) belonging to no language the message stands in.");
	for (const hit of answer.hits.slice(0, limit)) {
		console.log("  " + hit.file + ":" + hit.line + " - " + hit.words.map((w) => w.word + " (" + w.reason + ")").join(", "));
	}
	if (answer.hits.length > limit) console.log("  " + (answer.hits.length - limit) + " more named messages not printed; raise --limit");
}

if (process.argv[1] && process.argv[1].endsWith("reader-message-language.mjs")) main(process.argv.slice(2));
