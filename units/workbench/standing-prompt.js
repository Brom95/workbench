// units/workbench/standing-prompt.js - the standing text a run of this machine is greeted with, whole.
// The composed text is handed to the harness as its forced prompt, so the rules blocks, the skill routes and the
// working directory are written here or reach the run nowhere. Codemode and repl call-shape text belongs to
// pi-stategate; this file composes neither variant.
//
// Every watched AGENTS.md and MACHINE_RULES.md has its own marked block. Pi's project_context is inventory, not a
// second copy of those blocks: the forced prompt is composed from the live watched files only.

import { markedWatchedRulesBlocks, routeDuplicatesOf, rulesReadingsOf, skillDirectoriesOf, skillRoutesOf, skillsListedFor } from "./kernel.js";

// The whole greeting. An empty rules text composes nothing: the machine leaves the prompt to the harness, which is
// the rollback path design.md row 2 keeps. The marked blocks are the rules section; no heading is added beside them.
export function composeStandingPrompt(input) {
	const rulesText = String((input && input.rulesText) || "").trim();
	if (rulesText === "") return "";
	const parts = [rulesText];
	const cwd = String((input && input.cwd) || "");
	if (cwd !== "") parts.push("Working directory: " + cwd);
	return parts.join("\n\n");
}

// The run-start handler: compose every watched block, then force. The composition reads the held readings, so it
// costs no second reading of a rules file that has not changed.
export function standingPromptReplacement(deps) {
	return async (event, ctx) => {
		const options = event && event.systemPromptOptions;
		if (!options || typeof options !== "object") return "skipped: no prompt options in the event";
		const contextPaths = [];
		const addContextPath = (file) => {
			const path = String(file && file.path !== undefined ? file.path : file || "");
			if (path !== "") contextPaths.push(path);
		};
		for (const file of options.contextFiles || []) addContextPath(file);
		for (const file of (options.projectContext && options.projectContext.contextFiles) || []) addContextPath(file);
		for (const file of (ctx && ctx.contextFiles) || []) addContextPath(file);
		for (const file of (ctx && ctx.projectContext && ctx.projectContext.contextFiles) || []) addContextPath(file);
		let watchedBlocks = [];
		let readings = { readerTexts: [], watched: [], machine: { text: "", livePath: "" } };
		try {
			watchedBlocks = markedWatchedRulesBlocks(deps, contextPaths);
			readings = rulesReadingsOf(deps, contextPaths);
		} catch {
			watchedBlocks = [];
		}
		const listed = skillsListedFor(deps, skillDirectoriesOf(deps));
		const routes = [];
		for (const reading of readings.watched || []) {
			routes.push(...skillRoutesOf(reading.text, listed).map((route) => ({ ...route, rulesText: reading.livePath })));
		}
		const duplicates = routeDuplicatesOf(routes);
		if (duplicates.length > 0) {
			deps.log("standing prompt: " + duplicates.length + " situation(s) named by two route lines - " + duplicates.map((dupe) => dupe.situation + ": " + dupe.lines.map((line, index) => line + " (from " + (dupe.rulesTexts && dupe.rulesTexts[index] ? dupe.rulesTexts[index] : "a watched rules text") + ")")).join(" | "));
		}
		const text = composeStandingPrompt({
			rulesText: watchedBlocks.join("\n\n"),
			cwd: options.cwd || (typeof deps.cwd === "function" ? deps.cwd() : ""),
		});
		if (text === "") {
			deps.log("standing prompt: nothing composed, the harness prompt stands");
			return "skipped: nothing to compose";
		}
		options.forceSystemPrompt = text;
		deps.log("standing prompt: forced " + text.length + " characters as the whole system prompt, " + watchedBlocks.join("\n\n").length + " of them watched rules blocks");
		return "forced";
	};
}
