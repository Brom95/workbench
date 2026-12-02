// units/workbench/standing-prompt.js - the standing text a run of this machine is greeted with, whole.
// Row 3.2 of the-system-prompt-holds-rules-not-tool-or-skill-lists, under the reader's words of 2026-11-30:
// "Мы заменяем промпт целиком. Я хочу, чтобы агент знал только те правила, что мы ему сообщим" and "Самое главное,
// у нас должно быть описание использование codemode и описание поиска нужных инструментов". The composed text is
// handed to the harness as its forced prompt (docs/extensions.md, before_agent_start: "Returning systemPrompt, or
// setting forceSystemPrompt, replaces the whole prompt for the run: every provider receives the forced text as its
// leading system prompt (a cache miss when it changes), and the session transcript keeps recording the structured
// sections"), so what the harness would have contributed - its preamble, its tool snippet list, its rules bullets,
// its docs block, the skills block and project_context - is written here or reaches the run nowhere.
//
// The rules part keeps the mark the rules unit writes (kernel.js, RULES_MARK_OPEN and RULES_MARK_CLOSE), because a
// rule that moved mid-session reaches the run through the payload patch of before_provider_request, and that patch
// finds the block by its mark.

import { join } from "node:path";
import { markedRulesBlock, markedMachineRulesBlock, routeDuplicatesOf, rulesReadingsOf, skillRoutesOf, skillsListedFor } from "./kernel.js";

// callingAToolText and findingAToolText stood here: composed sentences about how a script is called and how a tool
// is found, naming read, bash, edit, write, find_tool, searchTools, describeTool, describeNamespace and ALL_TOOLS.
// Nothing composed them since row 1.2 and row 3.1 of the-standing-text-holds-only-rules-and-machine-rules, and row
// 2.2 of the-codemode-description-stands-in-the-rules-alone took the last copy of that content out of this file:
// one line of the machine rules text and the description of the script door (units/workbench/declaration-carrier.js)
// carry it now, and the reader's word of 2026-12-02 keeps the tool names out of every other standing text.

// Row 1.2 and row 3.1 of the-standing-text-holds-only-rules-and-machine-rules took the skills part and the project
// instructions part out of the composed text: a route line stands inside the machine rules text it was read from,
// and the instructions of a project reach a run through the AGENTS.md file the run reads (row 4.1).

// The whole greeting. An empty rules text composes nothing: the machine leaves the prompt to the harness, which is
// the rollback path design.md row 2 keeps.
export function composeStandingPrompt(input) {
	const rulesText = String(((input && input.rulesText) || "")).trim();
	if (rulesText === "") return "";
	// Row 1.2 of the-standing-text-holds-only-rules-and-machine-rules, on the reader's words of 2026-12-01: the
	// standing text is the reader's rules and the machine rules text, plus the directory the run works in. What the
	// removed sections said stands in the machine rules text as rule lines (rows 2.1, 2.2 and 3.1 of that change).
	const parts = ["## Rules", rulesText];
	const cwd = String((input && input.cwd) || "");
	if (cwd !== "") parts.push("Working directory: " + cwd);
	return parts.join("\n\n");
}

// The run-start handler: compose, then force. The composition reads the held rules reading, so it costs no second
// reading of the rules file (the-standing-rules-are-watched-not-re-read-every-run).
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
		// Row 1.1 of rules-carry-routes-and-machine-rules-stand-alone: the machine's own rules text arrives as its own
		// marked block, and row 2.1 reads its route lines out of it for the skills part of this text.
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
		// Row 1.4 of the-machine-rules-stand-as-a-catalogue: both live rules texts stand as catalogues, so the
		// reading that looks for a situation named twice reads the reader's text beside the machine's.
		const listed = skillsListedFor(deps, dirs);
		const routes = skillRoutesOf(machineText, listed).map((route) => ({ ...route, rulesText: machinePath }))
			.concat(skillRoutesOf(readerText, listed).map((route) => ({ ...route, rulesText: readerPath })));
		const duplicates = routeDuplicatesOf(routes);
		// Row 3.1 of the-standing-text-holds-only-rules-and-machine-rules: the route lines stand in the machine rules
		// text they were read from, so a situation named twice is said in the machine's own log rather than patched
		// into the text a run is greeted with.
		if (duplicates.length > 0) {
			deps.log("standing prompt: " + duplicates.length + " situation(s) named by two route lines - " + duplicates.map((dupe) => dupe.situation + ": " + dupe.lines.map((line, index) => line + " (from " + (dupe.rulesTexts && dupe.rulesTexts[index] ? dupe.rulesTexts[index] : "the machine rules text") + ")").join(" | ")).join("; ") + " - one situation carries one entry skill, and the machine names the pair instead of choosing between them");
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
