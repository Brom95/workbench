# Design

## What the explore step read

- The two damages, read from the tree and the history rather than remembered: the emptied `tasks.md` of
  `rules-are-complied-with-and-reconciled-at-every-boundary` (0 bytes, raised with `git checkout`), and the same
  change's `specs/run-behaviour-measure/spec.md`, whose section heading and first requirement text vanished and
  which was restored from `HEAD~1` before being rebuilt.
- Each damage followed the same move: a text-replacement whose old text was assembled from a read taken at a guessed
  line offset, and no read-back after the write.
- The instrument that already stands: `openspec_change` opens a change and archives one, and it is the tool this
  change grows; `skills/openspec-artifact-writing/SKILL.md` is the text that already teaches a run how to write a
  proposal, a checklist and a delta, and it names no tool.
- What the harness offers, and what is deliberately not taken: `docs/extensions.md` states that the `tool_call` event
  "Can block" a call before it executes. This capability does not use it - see decision 4.
- Beyond the checkout: structure checks for markdown artifacts run through a commit hook (`markdownlint`-style) are
  ordinary practice, and a review tool for agent-written diffs (SergeyTeplyakov/Self-Review) exists because agent
  edits outrun what a human reviews. Two of the four queries through the configured search engine returned results
  unrelated to the question; the engine and that outcome are named rather than hidden.

## Decisions

1. **The owner writes the artifact.** A file under `openspec/changes/` is written by the tool that owns change
   artifacts, which grows to add a row, close one with its evidence, and replace a requirement whole. That is the
   rung that removes the cause rather than checking after it.
2. **The tool is offered, the skill points at it.** Regulation of which tool a run uses runs through skills and
   through the reader's rules (his word of 2026-11-30: "Мы регулируем использование инструментов через навыки и
   правила"). The skill that teaches artifact writing names the owning tool; whether the run follows it is answered
   afterwards by the reading, not enforced at the call.
3. **Read back and check the shape anyway.** Non-empty, required headings present, no row or requirement lost compared
   with the file before the write. The check is cheap and it is what would have caught both damages at the moment
   they happened.
4. **No call is blocked; advice is what the extension has** (the reader's word of 2026-11-30: "Ты не отклоняешь
   инструменты, ты можешь только советовать"). The extension does not stop another tool's write; its part is the
   instrument, the skill that points at it, and the reading that reports what the run actually did.
5. **History is the recovery, and the incident is reported.** A collapse is restored from the version the repository
   holds and reported with the file named, never re-typed from memory.
6. **No gate on a tool call is written, and the watch over the live rules text is cancelled.** An early draft of
   this design carried a seventh decision that sketched a gate: a tool call a rule names as forbidden would be
   stopped at the call. The reader's words of 2026-12-01 - «Мы отменяем надзор и измерения и советы», «И здесь
   тоже», «Широко» - withdraw it, and decision 4 stands: a tool of this machine refuses what it was asked to do
   wrongly, names what went wrong, and carries no advice further. The same word withdraws the oversight on the other
   side of the same seam - `openRulesWatch`, `closeRulesWatch` and the `session_start` / `session_shutdown` handlers
   that stood on them, and the `watchHome` seam, are removed from `units/workbench/index.ts`. What a run is still
   told about while it runs is a rule that session wrote with its own tool call (decision 1 and the settle-boundary
   notice that carries it), and a rules file changed by other hands is met at the next composition.
