// Row 5.5 of enforced-drafts-and-mechanical-tool-choice. The reader's word of 2026-11-19: «any mention in the
// extension of how to talk with the user can be removed». Rows 5.3 and 5.4 removed the language rule and the draft
// workflow; this test holds what is left of that: the extension composes no guidance about writing to the reader. It
// says nothing about the quality of prose - the absence is what it checks, so each phrase is named in the message.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, codemodeModeNotice, makeDeps, makeWorkState, standingMachineRules } from "./index.ts";

// Row 1.1 of the-speech-guard-reads-what-the-extension-itself-says. The reader's word of 2026-11-19 was about the
// extension: any mention in it of how to talk with the user can be removed. The live rules text is a file he writes
// himself - and his word of 2026-11-28 puts his own rules there, in his shape, one of them about drafting a message
// and proofreading it - so the guard reads what this extension composes: the text of the tools it registers and the
// message a script-only run is handed at its start.
const SPEECH_GUIDANCE = [
	/\bpasse\b/i,
	/proofread/i,
	/Spelling:/i,
	/\bRegister:/,
	/A question to the reader/i,
	/term of art/i,
	/translated English/i,
	/\bdraft\b/i,
	/stumbles the ear/i,
	/character count as context/i,
];

async function extensionText() {
	const deps = makeDeps({ stateFile: join(mkdtempSync(join(tmpdir(), "speech-guard-")), "state.json") });
	const tools = buildTools(deps)
		.map((tool) => [tool.description, tool.promptSnippet, ...(tool.promptGuidelines || [])].filter(Boolean).join(" | "))
		.join("\n");
	const notice = await codemodeModeNotice(deps, makeWorkState());
	return { tools: tools, notice: String(notice && notice.text || notice || "") };
}

test("the text this extension composes says nothing about how to write to the reader", async () => {
	const said = await extensionText();
	const hitIn = (text) => SPEECH_GUIDANCE.map((p) => ({ p: p, at: text.search(p) })).filter((hit) => hit.at >= 0);
	const quoteIn = (label, text, hit) => `${label}: ${String(hit.p)} -> ${JSON.stringify(text.slice(Math.max(0, hit.at - 70), hit.at + 110))}`;
	const found = hitIn(said.tools).map((hit) => quoteIn("tool text", said.tools, hit));
	found.push(...hitIn(said.notice).map((hit) => quoteIn("run-start message", said.notice, hit)));
	assert(found.length === 0, `this extension's own text carries guidance about writing to the reader: ${found.join(" | ")}`);
	// Row 2.1: the phrase list names a style term, not any verb. Measured 2026-11-28 the old pattern
	// /\bpasse?s\b/i matched "the tool passes it through" in a tool description, and the descriptions carry
	// "the tool passes it through" today.
	assert(said.tools.indexOf("the tool passes it through") !== -1, `the sample sentence this guard was loosened for is gone from the tool text, so the check below proves nothing: ${said.tools.slice(0, 160)}`);
	assert(!/\bpasse\b/i.test("the tool passes it through"), "the passe pattern fires on an ordinary verb again");
});

test("the standing text still carries the rule about artefacts and keeps the list shape", () => {
	const standing = standingMachineRules();
	assert(/Documentation and code are written in English/.test(standing), "the rule about documentation and code went, and that one is about artefacts, not speech.");
	const at = standing.indexOf("Documentation and code");
	assert(/\n- \*\*/.test(standing.slice(at)), "the English rule no longer ends where the next list item begins; the text after it is: " + standing.slice(at, at + 240));
});
// Row 2.2 of the-backlog-travels-into-openspec-changes (the reader's word of 2026-11-26): the standing text is also
// where a run is told what it may write knowledge into, where a test belongs, and that a queued item of work is a
// change rather than a line in a file. The case below is red until the composition carries all three.

test("the standing rules name where knowledge lives, where a test belongs, and what a queued item is", () => {
	const standing = standingMachineRules();
	const NAMED = [
		[/knowledge about the project[^.]*openspec/i, "the home of project knowledge"],
		[/AGENTS\.md[^.]*workbench|workbench[^.]*AGENTS\.md/i, "the two homes of agent behaviour"],
		[/(test|test file)[^.]*code it guards/i, "where a test belongs"],
		[/merge[^.]*test|test[^.]*merge/i, "mergeable tests are merged"],
		[/queued[^.]*change|backlog[^.]*change/i, "a queued item is an active change"],
	];
	const missing = NAMED.filter(([p]) => !p.test(standing)).map(([, what]) => what);
	assert(missing.length === 0, "the standing text names none of: " + missing.join(", ") + ". Read back: " + standing.slice(0, 300));
});

