#!/usr/bin/env bun
// Rows 1.2 and 1.3 of the-standing-rules-block-is-placed-and-counted: what the standing rules text costs,
// whether it is inside its bounds, and which rules a check in this repository actually answers.
//
//   bun run measure/rules-length-budget.mjs [--rules=PATH] [--repo=DIR]
//
// The bounds are the kernel's (RULES_LIMITS in units/workbench/kernel.js) and this measure is the place the
// kernel comment names for re-reading the live shape. A rule counts as guarded when a test in this repository
// says its sentence back: the tests are written from the same words the rules use, so a rule no test names is
// a rule carrying characters with nothing beside it. Reads only.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { RULES_LIMITS, rulesShapeOf } from "../units/workbench/kernel.js";

const HOME = process.env.HOME || "";

// The rules a rules text carries: bullets at the left margin, bold-headed or plain.
export function rulesOf(text) {
	const out = [];
	for (const line of String(text || "").split("\n")) {
		if (!/^-\s+/.test(line)) continue;
		const body = line.replace(/^-\s+/, "").trim();
		const heading = body.match(/\*\*([^*]+)\*\*/);
		out.push({ line, text: body, heading: heading ? heading[1].trim() : body.slice(0, 60), chars: line.length });
	}
	return out;
}

function testFilesOf(repo) {
	const out = [];
	const walk = (dir) => {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
			const at = join(dir, entry.name);
			if (entry.isDirectory()) { walk(at); continue; }
			if (entry.name.endsWith(".test.mjs") || entry.name.endsWith(".test.ts")) out.push(at);
		}
	};
	if (existsSync(repo) && statSync(repo).isDirectory()) walk(repo);
	return out;
}

// A distinctive fragment of the rule: its first six words, lowercased. Long rules are quoted in tests by the
// phrase that opens them, and a fragment that short still names the rule it belongs to.
function fragmentOf(rule) {
	const words = String(rule.heading || "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w !== "");
	return words.slice(0, 6).join(" ");
}

export function rulesBudgetReading(options) {
	const rulesPath = (options && options.rulesPath) || join(HOME, ".pi", "agent", "RULES.md");
	const repo = (options && options.repo) || join(process.cwd());
	const text = existsSync(rulesPath) ? readFileSync(rulesPath, "utf8") : "";
	const shape = rulesShapeOf(text);
	const rules = rulesOf(text);
	const tests = testFilesOf(repo);
	const testText = tests.map((at) => ({ at, body: readFileSync(at, "utf8").toLowerCase().replace(/\s+/g, " ") }));
	const rows = rules.map((rule) => {
		const fragment = fragmentOf(rule);
		const guards = [];
		if (fragment !== "") {
			for (const one of testText) {
				if (one.body.indexOf(fragment) !== -1) guards.push(one.at.split("/").slice(-1)[0]);
			}
		}
		return { heading: rule.heading, chars: rule.chars, fragment, guards };
	});
	return { rulesPath, repo, shape, rules, rows, tests: tests.length, limits: RULES_LIMITS };
}

export function rulesBudgetReport(reading) {
	const lines = [];
	lines.push("RULES LENGTH AND GUARDS - " + reading.rulesPath);
	lines.push("rules " + reading.shape.rules + " of " + reading.limits.rules + " allowed, characters " + reading.shape.characters + " of " + reading.limits.characters + ", lines " + reading.shape.lines + " of " + reading.limits.lines + ", longest rule " + reading.shape.longestRule + " characters (read from " + reading.tests + " test files in " + reading.repo + ")");
	const guarded = reading.rows.filter((row) => row.guards.length > 0);
	const bare = reading.rows.filter((row) => row.guards.length === 0);
	const bareChars = bare.reduce((sum, row) => sum + row.chars, 0);
	lines.push("guarded by a test naming the rule: " + guarded.length + "; carrying characters with no check beside them: " + bare.length + " (" + bareChars + " characters)");
	for (const row of reading.rows) {
		lines.push("  " + (row.guards.length ? "guarded" : "NO CHECK") + ": " + row.heading.slice(0, 70) + " [" + row.chars + " chars]" + (row.guards.length ? " -> " + [...new Set(row.guards)].slice(0, 3).join(", ") : ""));
	}
	return lines.join("\n");
}

if (process.argv[1] && process.argv[1].endsWith("rules-length-budget.mjs")) {
	const args = process.argv.slice(2);
	const rulesFlag = args.find((one) => one.startsWith("--rules="));
	const repoFlag = args.find((one) => one.startsWith("--repo="));
	const reading = rulesBudgetReading({
		rulesPath: rulesFlag ? rulesFlag.slice("--rules=".length) : undefined,
		repo: repoFlag ? repoFlag.slice("--repo=".length) : process.cwd(),
	});
	console.log(rulesBudgetReport(reading));
}
