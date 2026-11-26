#!/usr/bin/env bun
// One OpenSpec door call, made by a process that is not the one running a session.
//
//   bun run measure/openspec-door-call.mjs <door> '<json arguments>' [--cwd <directory>]
//
// The doors are built by buildTools from the dependencies index.ts names; this script builds the same doors from
// the same source and calls one of them. That is what makes it worth having: a pi process keeps the tool table it
// loaded when it started, so an edit that lands in this checkout is invisible to a session that was already
// running (measured 2026-11-26, row 1.2 of an-extension-writes-its-own-openspec-change - the door in this session
// answered the refusal the checkout no longer holds). Here the answer comes from the code on disk.
// It reads and writes exactly what the named door reads and writes, and nothing else.
import { readFileSync } from "node:fs";
import { buildTools, makeDeps, makeWorkState } from "../units/workbench/index.ts";

const argv = process.argv.slice(2);
const name = argv.shift();
if (!name) {
	console.error("usage: bun run measure/openspec-door-call.mjs <door> '<json arguments>' [--cwd <directory>]");
	process.exit(2);
}
let raw = "{}";
let cwd = process.cwd();
for (let i = 0; i < argv.length; i++) {
	if (argv[i] === "--cwd") { cwd = String(argv[++i]); continue; }
	if (raw === "{}") { raw = argv[i]; continue; }
	console.error("unexpected argument: " + argv[i]);
	process.exit(2);
}
// A long artifact travels as a file, not as a shell argument: an argument starting with @ is read and parsed.
let params;
try {
	params = JSON.parse(raw.startsWith("@") ? readFileSync(raw.slice(1), "utf8") : raw);
} catch (e) {
	console.error("the arguments must be one JSON object: " + e.message);
	process.exit(2);
}
const deps = makeDeps({ cwd: () => cwd });
const doors = buildTools(deps, makeWorkState(), "only");
const door = doors.find((t) => t.name === name);
if (!door) {
	console.error("this extension registers no door named " + name + "; it registers: " + doors.map((t) => t.name).join(", "));
	process.exit(2);
}
const res = await door.execute("openspec-door-call", params);
for (const part of (res && res.content) || []) {
	if (part && part.type === "text") console.log(part.text);
}
if (res && res.details !== undefined) console.log("details: " + JSON.stringify(res.details));
process.exit(res && res.details && res.details.refused ? 1 : 0);
