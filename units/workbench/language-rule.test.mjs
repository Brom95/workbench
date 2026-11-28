// Rows 5.3 and 5.4 of enforced-drafts-and-mechanical-tool-choice. The reader's words of 2026-11-19: «let us write in the
// global AGENTS.md that I write to you in Russian and you always answer me in English», then «we can remove from the
// extension the rule that the answer must be in the reader's native language», then «then draft work is not needed
// either, remove that». One line in the user-level context file of this machine states the language rule; the standing
// rules the extension injects state nothing about it, and nothing about carrying a text through drafts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildTools, codemodeModeNotice, makeDeps, makeWorkState, standingMachineRules } from "./index.ts";

// Rows 5.3 and 5.4 of enforced-drafts-and-mechanical-tool-choice, read through row 1.1 of
// the-speech-guard-reads-what-the-extension-itself-says: the reader's words of 2026-11-19 were about what the
// EXTENSION says. The live rules text is his file - his rule of 2026-11-28 about drafting and proofreading stands
// there in his shape - so this guard reads the text the extension composes: its tool descriptions and the message a
// script-only run is handed at its start. What the extension must not say: the language an answer is written in, and
// a workflow of carrying a text through drafts.
test("the text this extension composes says nothing about the language of an answer or about draft work", async () => {
	const deps = makeDeps({ stateFile: "/tmp/language-guard-state.json" });
	const said = buildTools(deps)
		.map((tool) => [tool.description, tool.promptSnippet, ...(tool.promptGuidelines || [])].filter(Boolean).join(" | "))
		.join("\n") + `\n${String(await codemodeModeNotice(deps, makeWorkState()) || "")}`;
	const standing = standingMachineRules();
	const at = standing.indexOf("Documentation and code");
	const opens = () => standing.slice(at, at + 300);
	const languageOfAnAnswer = /(?:answer|reply)[^.]{0,200}\b(?:English|reader's language|his own language|his language)\b/i;
	assert(
		!languageOfAnAnswer.test(said),
		`this extension's own text states the language of an answer, which one line in the user-level file already states. Read back: ${said.match(languageOfAnAnswer)?.[0] ?? "(nothing read back)"}`,
	);
	assert(/Documentation and code are written in English/.test(standing), "the standing text lost the rule about the language of documentation and code, which is about artefacts, not about his messages. Rule 2 opens: " + opens());
	for (const draft of [/\bdraft\b/i, /scratch file/i, /first pass/i, /prose-shape/]) {
		assert(!draft.test(said), `this extension's own text still speaks of draft work (${draft}): ${said.match(/.{0,90}(?:draft|scratch file|first pass|prose-shape).{0,90}/i)?.[0] ?? "(nothing read back)"}`);
	}
	// Row 5.5 of this change (the reader's word of 2026-11-19, later the same day) took the proofread tells and the
	// shape of a question out of the standing text too, so the list of what row 5.4 left in place is no longer kept here.
	// What this test still holds: no language rule for an answer, the artefact rule intact, no draft wording.
	const source = readFileSync(new URL("./index.ts", import.meta.url), "utf8");
	const lines = source.split("\n").map((line, i) => [i + 1, line]).filter(([, line]) => line.includes("in the reader's language")).map(([n]) => "line " + n);
	assert(lines.length === 0, "a reply is still asked to be written in the reader's language in tools/agent-extensions/workbench.ts at " + lines.join(", "));
});
