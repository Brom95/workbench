#!/usr/bin/env bun
// Row 1.3 of the-workbench-extension-installs-on-any-machine: the assertions whose subject is THIS machine's rig -
// the rules text standing in this machine's agent home, the content that text carries, the extension packages this
// machine declared - are not suite cases: a published suite must not fail on a machine that simply has no such rig.
// They live here, as a reading the operator runs, and they answer in one line per check.
//
//   bun run measure/live-rig-check.mjs [--agent-home=<dir>]
//
// Nothing is written. Where a check cannot be answered because the home is not there, the line says what was looked
// for and the path it was looked for at.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { agentHome } from "./agent-home.mjs";

const args = process.argv.slice(2);
const flag = (name) => {
	const hit = args.find((a) => a.startsWith("--" + name + "="));
	return hit ? hit.slice(("--" + name + "=").length) : "";
};

// What the rules text of this machine is expected to carry. Each entry names the policy and the shape that shows it
// stands; the shapes are the ones the suite used to hold before this reading took them over (row 1.3).
const RULE_TEXT = [
	["the language of artefacts", /Documentation and code are written in English/i],
	["work goes through an open change", /OpenSpec|open change|through the .*workflow/i],
	["research goes beyond the checkout", /search the internet|internet search|beyond the checkout/i],
	["a script is passed as written", /backtick|template literal|here-?document|passed as written/i],
	["a queued item is a change", /queued[^.]*change|backlog[^.]*change/i],
	["a message from the reader becomes work", /reader (?:message|sends)/i],
	["where project knowledge lives", /knowledge about the project[^.]*openspec/i],
	["the two homes of agent behaviour", /AGENTS\.md[^.]*workbench|workbench[^.]*AGENTS\.md/i],
	["where a test sits", /(test|test file)[^.]*code it guards|test belongs/i],
	["a run walks a ladder before writing code", /ladder|rung|lower rung/i],
	["a report names what was skipped or not checked", /skipped|not checked/i],
	["mergeable tests are merged", /merge[^.]*test|test[^.]*merge/i],
	["a rule the reader proposed stands as its own entry", /the shape he gave it|re-read/i],
];

// The voice the standing text is not allowed to fall back into. These are the shapes the reader called bad English
// and the suite has guarded since 2026-11-26.
const VOICE = [
	[/\bdoors?\b/i, "a tool is called a door"],
	[/\bthe act\b/i, "an action is called the act"],
	[/\bhands? (?:a|the) (?:session|run)\b|whose hand/i, "a decision is attributed to a hand"],
	[/[\u00ab\u00bb]/, "a quotation uses guillemets"],
];

const BOUNDS = { characters: 20000, rules: 24 };

function ruleLinesOf(text) {
	return String(text || "").split("\n").filter((line) => /^\s*[-*]\s+\S/.test(line) || /^\s*\d+\.\s+\S/.test(line));
}

export function rigCheckOf(home) {
	const rows = [];
	const say = (name, kept, detail) => rows.push({ name: name, kept: kept, detail: detail });
	const rulesPath = join(home, "RULES.md");
	if (!existsSync(rulesPath)) {
		say("the one rules file stands in the agent home", false, "no RULES.md at " + rulesPath);
		say("the standing text carries its named rules", false, "nothing read: " + rulesPath);
	} else {
		const text = readFileSync(rulesPath, "utf8");
		const lines = ruleLinesOf(text);
		say("the one rules file stands in the agent home", true, rulesPath + " - " + lines.length + " rules, " + text.length + " characters");
		const gone = RULE_TEXT.filter(([, pattern]) => !pattern.test(text)).map(([name]) => name);
		say("the standing text carries its named rules", gone.length === 0, gone.length ? "missing: " + gone.join(", ") : RULE_TEXT.length + " policies named, all present");
		const bad = VOICE.filter(([pattern]) => pattern.test(text)).map(([, what]) => what);
		say("the standing text speaks in plain words", bad.length === 0, bad.length ? bad.join("; ") : "none of the invented shapes present");
		say("the kernel bounds leave room for the standing text", text.length <= BOUNDS.characters && lines.length <= BOUNDS.rules, text.length + " of " + BOUNDS.characters + " characters, " + lines.length + " of " + BOUNDS.rules + " rules");
	}
	const second = [];
	try {
		for (const entry of readdirSync(home)) {
			if (entry === "RULES.md") continue;
			if (/^(AGENTS\.md|RULES.*\.md)$/i.test(entry)) second.push(join(home, entry));
		}
	} catch {
		second.push(home + " (the agent home is not there to read)");
	}
	say("no second global rules text stands beside it", second.length === 0, second.length ? second.join(", ") : "only RULES.md stands in " + home);

	const pkg = join(home, "packages", "pi-workbench");
	if (!existsSync(join(pkg, "package.json"))) {
		say("the workbench is installed as a package", false, "no package.json at " + pkg);
	} else {
		const manifest = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8"));
		const entries = Array.isArray(manifest.pi && manifest.pi.extensions) ? manifest.pi.extensions.map(String) : [];
		say("the installed manifest names the workbench entry point", entries.some((p) => p.indexOf("units/workbench/index.ts") !== -1), JSON.stringify(entries));
		const shipsRules = existsSync(join(pkg, "rules")) ? readdirSync(join(pkg, "rules")) : [];
		say("the installed package ships no rules text", shipsRules.length === 0, shipsRules.join(", ") || "no rules directory");
	}
	const settingsPath = join(home, "settings.json");
	if (!existsSync(settingsPath)) {
		say("the harness declares the installed package", false, "no settings.json at " + settingsPath);
	} else {
		const settings = JSON.parse(readFileSync(settingsPath, "utf8"));
		const declared = (Array.isArray(settings.packages) ? settings.packages : []).map((entry) => String(typeof entry === "string" ? entry : ((entry && entry.root) || "")));
		const ownPackage = join(home, "packages", "pi-workbench");
		const resolvesToOwn = (entry) => entry === "packages/pi-workbench" || entry === "./packages/pi-workbench" || entry === ownPackage;
		say("the harness declares the installed package", declared.some(resolvesToOwn), JSON.stringify(declared));
		const absolute = declared.filter((entry) => entry.startsWith("/") && !resolvesToOwn(entry));
		say("no extension is declared as a checkout path outside the agent home", absolute.length === 0, absolute.length ? absolute.join(", ") : "every named package resolves inside " + join(home, "packages") + " or is an npm package");
	}
	return rows;
}

if (import.meta.url === "file://" + process.argv[1] || process.argv[1].endsWith("live-rig-check.mjs")) {
	const home = flag("agent-home") || agentHome();
	const rows = rigCheckOf(home);
	let missing = 0;
	for (const row of rows) {
		if (!row.kept) missing++;
		console.log("rig: " + row.name + " - " + (row.kept ? "kept" : "missing") + " (" + row.detail + ")");
	}
	console.log("live rig check over " + home + ": " + (rows.length - missing) + " kept, " + missing + " missing");
	process.exit(missing > 0 ? 1 : 0);
}
