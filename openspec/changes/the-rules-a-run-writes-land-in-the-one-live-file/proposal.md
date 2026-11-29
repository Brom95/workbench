# Proposal

## Why

Two defects were sighted in one run on 2026-11-29, both about rules a run is meant to follow.

The first is measurable and closed a rule the machine had already moved. The live rules text every run is greeted with is `~/.pi/agent/RULES.md` (row 1.1 of the-archive-holds-what-a-run-can-rely-on, pi-workbench AGENTS.md line 22). The agent home also held `~/.pi/agent/machine-rules.md`: an older snapshot of twelve rules, no code reading it, and its wording behind the live text. A run on 2026-11-29 wrote its rule into that dead file - seven edit calls over the day - and reported to the reader that the machine's rules now carried the rule. They did not: the live text never saw it. The live text had also dropped the analysis-offer obligation on 2026-11-27 (the-analysis-run-and-the-readers-words-are-kernel-work moved it into the kernel), so the dead file held a retired rule the live text deliberately stopped carrying.

The second is the reader's doubt of the same day: "Я не уверен, что соблюдается правило о двух черновиках" - the standing rule "Every message to the reader is drafted twice before it is sent" (RULES.md line 35) has no reading that says whether it was obeyed. Its own wording requires a rewrite proofread for spelling and grammar; this session's sent messages carry defects such a pass catches - a Chinese word inside a Russian sentence, a Russian verb built from an English stem, an English sentence dropped into Russian prose - and nothing in the machine can tell a compliant run from a non-compliant one. A rule with no check cannot be reported as kept.

## What Changes

- The agent home holds one rules text. A second file at its top level presenting itself as a rules text is named by a guard, and the suite is red while it stands; retiring it into a subdirectory clears the guard.
- A measure over this machine's own sessions reads the final messages a run sent the reader and names the messages carrying a word written in another language's script than the sentence it stands in, so the two-draft rule has a reading a run can be held to.
- The dead file `~/.pi/agent/machine-rules.md` is moved to `~/.pi/agent/retired/machine-rules-2026-11-29.md`. Its only text absent from the live file is the retired analysis-offer rule, whose obligation stands in the kernel and in the agent-tool-review spec; nothing is folded into the live rules text.

## Capabilities

### Modified Capabilities

- rules-reach-a-running-session: a second rules text in the agent home is named and the suite is red until it is gone.
- run-behaviour-measure: the language a message to the reader stands in is measured, message by message.

## Impact

- units/workbench/index.ts and its test suite - the guard over the agent home's rules text.
- measure/ - the reading over sent messages, with its test.
- ~/.pi/agent/retired/machine-rules-2026-11-29.md - the retired copy.
