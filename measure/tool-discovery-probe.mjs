#!/usr/bin/env bun
// Row 4.1 of a-run-reaches-a-tool-by-its-own-words: the number that decides whether the model-side finding
// call stays withdrawn (design decision 4). Two fresh pi processes are started in one scratch project and asked
// the same question, which only a tool the session is NOT shown can answer. One runs as every session of this
// machine runs - the run-start catalog names the tool, and the finding call is withdrawn. The other keeps the
// finding call declared, through WORKBENCH_KEEP_FINDING_CALL (the switch the extension names in its journal).
// For each arm the reading prints the calls the process made, in order, and how many of them it took before the
// hidden tool answered.
//
//   bun run measure/tool-discovery-probe.mjs [--target openspec_install_state] [--arm catalog|finding-call]...
//
// Reads the transcripts the harness writes under --session-dir; writes nothing but its own scratch directory.

import { mkdtempSync, readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { codeOutsideStrings } from "./tool-call-friction.mjs";

const TASK = "Report this project's OpenSpec install state: which OpenSpec CLI version is installed and whether it is behind the upstream release. Use the tools this project registers; do not use the shell to read files.";

// A call a script makes is a call the model made: in the codemode-only mode the harness transcript records the
// script, not the tool inside it (session-scan.mjs calls the same thing a floor). The sequence below counts both,
// in the order they stand, and keeps the harness-visible calls apart from the whole sequence.
function toolCallsInside(code) {
	const text = codeOutsideStrings(code);
	const out = [];
	const re = /tools\.([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g;
	let m;
	while ((m = re.exec(text)) !== null) out.push(m[1]);
	return out;
}

function transcriptCalls(dir) {
	const files = [];
	const walk = (d) => {
		for (const entry of readdirSync(d, { withFileTypes: true })) {
			if (entry.isDirectory()) { walk(join(d, entry.name)); continue; }
			if (entry.name.endsWith(".jsonl")) files.push(join(d, entry.name));
		}
	};
	if (existsSync(dir)) walk(dir);
	const calls = [];
	const harnessCalls = [];
	const answered = new Map();
	for (const path of files.sort()) {
		for (const line of readFileSync(path, "utf8").split("\n")) {
			if (!line.trim()) continue;
			let entry;
			try { entry = JSON.parse(line); } catch { continue; }
			if (entry.type !== "message" || !entry.message) continue;
			const msg = entry.message;
			if (msg.role === "assistant" && Array.isArray(msg.content)) {
				for (const block of msg.content) {
					if (!block || block.type !== "toolCall") continue;
					const name = String(block.name);
					harnessCalls.push(name);
					if (name === "codemode") { for (const inner of toolCallsInside((block.arguments && block.arguments.code) || "")) calls.push(inner); continue; }
					calls.push(name);
				}
			}
			if (msg.role === "toolResult") answered.set(String(msg.toolName), (answered.get(String(msg.toolName)) || 0) + 1);
		}
	}
	return { calls: calls, harnessCalls: harnessCalls, answered: answered };
}

function runArm(arm, target, scratch) {
	const project = mkdtempSync(join(scratch, "project-"));
	const sessions = mkdtempSync(join(scratch, "sessions-"));
	const env = { ...process.env };
	if (arm === "finding-call") env.WORKBENCH_KEEP_FINDING_CALL = "1";
	else delete env.WORKBENCH_KEEP_FINDING_CALL;
	const started = Date.now();
	const run = spawnSync("pi", ["-p", "--thinking", "off", "--session-dir", sessions, "--", TASK], { cwd: project, env, encoding: "utf8", timeout: 240000 });
	const read = transcriptCalls(sessions);
	const until = read.calls.indexOf(target);
	return {
		arm: arm,
		exit: run.status,
		seconds: Math.round((Date.now() - started) / 1000),
		answer: String(run.stdout || "").trim().split("\n").slice(0, 3).join(" | ").slice(0, 260),
		calls: read.calls,
		harnessCalls: read.harnessCalls,
		harnessCallsBeforeTarget: read.harnessCalls.indexOf(target) >= 0 ? read.harnessCalls.indexOf(target) + 1 : (read.harnessCalls.length || null),
		callsBeforeTarget: until >= 0 ? until + 1 : null,
		// The harness records the script, not the call inside it, so the tool being reached is read from the
		// sequence of calls, not from the harness's own result list.
		targetAnswered: read.calls.indexOf(target) >= 0,
		findingCallCalls: read.calls.filter((n) => n === "tool_search").length,
	};
}

function main() {
	const args = process.argv.slice(2);
	let target = "openspec_install_state";
	let arms = ["catalog", "finding-call"];
	for (let i = 0; i < args.length; i++) {
		if (args[i] === "--target") target = args[++i];
		else if (args[i] === "--arm") arms = args[++i].split(",");
	}
	const scratch = mkdtempSync(join("/tmp", "tool-discovery-probe-"));
	console.log("probe: target " + target + ", project " + scratch + ", task quoted in the script header");
	for (const arm of arms) {
		const out = runArm(arm, target, scratch);
		console.log("");
		console.log("arm: " + out.arm + "  exit " + out.exit + "  " + out.seconds + "s  target answered: " + (out.targetAnswered ? "yes" : "no"));
		console.log("  tool calls, a call made from a script counted as a call: " + (out.calls.join(", ") || "(none)") + "  [" + out.calls.length + "]");
		console.log("  calls the harness itself shows: " + (out.harnessCalls.join(", ") || "(none)") + "  [" + out.harnessCalls.length + "]");
		console.log("  calls before the hidden tool answered: " + (out.callsBeforeTarget === null ? "the tool never answered" : out.callsBeforeTarget));
		console.log("  finding-call (tool_search) calls: " + out.findingCallCalls);
		console.log("  answer: " + out.answer);
	}
}

main();
