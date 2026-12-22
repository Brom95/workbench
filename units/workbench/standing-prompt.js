// units/workbench/standing-prompt.js - the standing text a run of this machine is greeted with, whole.
// The composed text is handed to the harness as its forced prompt, so the rules blocks, the skill routes and the
// working directory are written here or reach the run nowhere. Codemode and repl call-shape text belongs to
// pi-stategate; this file composes neither variant.
//
// The rules part keeps the mark the rules unit writes (kernel.js, RULES_MARK_OPEN and RULES_MARK_CLOSE), because a
// rule that moved mid-session reaches the run through the payload patch of before_provider_request, and that patch
// finds the block by its mark.

import { join } from "node:path";
import { markedRulesBlock, markedMachineRulesBlock, routeDuplicatesOf, rulesReadingsOf, skillRoutesOf, skillsListedFor } from "./kernel.js";

// The whole greeting. An empty rules text composes nothing: the machine leaves the prompt to the harness, which is
// the rollback path design.md row 2 keeps.
export function composeStandingPrompt(input) {
	const rulesText = String(((input && input.rulesText) || "")).trim();
	if (rulesText === "") return "";
	const parts = ["## Rules", rulesText];
	const cwd = String((input && input.cwd) || "");
	if (cwd !== "") parts.push("Working directory: " + cwd);
	return parts.join("\n\n");
}

// The run-start handler: compose, then force. The composition reads the held rules reading, so it costs no second
// reading of the rules file.
export function standingPromptReplacement(deps) {
	return async (event) => {
		const options = event && event.systemPromptOptions;
		if (!options || typeof options !== "object") return "skipped: no prompt options in the event";
		let rulesBlock = "";
		let machineBlock = "";
		let machineText = "";
		try {
			rulesBlock = markedRulesBlock(deps);
		} catch {
			rulesBlock = "";
		}
		let readerText = "";
		let readerPath = "";
		let machinePath = "";
		try {
			const readings = rulesReadingsOf(deps);
			machineText = readings.machine.text;
			machinePath = String(readings.machine.livePath || "");
			readerText = readings.reader.text;
			readerPath = String(readings.reader.livePath || "");
			machineBlock = markedMachineRulesBlock(deps);
		} catch {
			machineBlock = "";
		}
		const dirs = [join(String(deps.agentHome()), "skills")];
		if (typeof deps.sourceRoot === "function") {
			try { dirs.push(join(String(deps.sourceRoot()), "skills")); } catch { /* the agent home alone is enough */ }
		}
		const listed = skillsListedFor(deps, dirs);
		const routes = skillRoutesOf(machineText, listed).map((route) => ({ ...route, rulesText: machinePath }))
			.concat(skillRoutesOf(readerText, listed).map((route) => ({ ...route, rulesText: readerPath })));
		const duplicates = routeDuplicatesOf(routes);
		if (duplicates.length > 0) {
			deps.log("standing prompt: " + duplicates.length + " situation(s) named by two route lines - " + duplicates.map((dupe) => dupe.situation + ": " + dupe.lines.map((line, index) => line + " (from " + (dupe.rulesTexts && dupe.rulesTexts[index] ? dupe.rulesTexts[index] : "the machine rules text") + ")")).join(" | "));
		}
		const text = composeStandingPrompt({
			rulesText: [rulesBlock, machineBlock].filter((block) => block !== "").join("\n\n"),
			cwd: options.cwd,
		});
		if (text === "") {
			deps.log("standing prompt: nothing composed, the harness prompt stands");
			return "skipped: nothing to compose";
		}
		options.forceSystemPrompt = text;
		deps.log("standing prompt: forced " + text.length + " characters as the whole system prompt, " + rulesBlock.length + " of them the rules block");
		return "forced";
	};
}
