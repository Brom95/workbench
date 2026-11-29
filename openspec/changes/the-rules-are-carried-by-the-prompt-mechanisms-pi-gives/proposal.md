# Proposal

## Why

The reader's word of 2026-11-29 is that this machine's rules must always be in the context a run works in, and that the run keeps the read text in memory while the extension refreshes it when the file changes. He also named a step this change was asked for after I skipped it: the explore step - read what the specs and the code already hold, search outside the checkout, and write the findings down - before an OpenSpec change is proposed. The findings are written here; the change carries no task rows, because nothing here is worked yet.

## Explore findings

What the checkout already holds. `units/workbench/index.ts` rewrites the `<machine_rules>` section of a request's system text at `before_provider_request`, from the reading `rulesReading` holds per `deps` and re-reads when the file's stamp moves; `units/workbench/kernel.js` finds that section with `systemTextOfPayload`, replaces it, and since row 1.1 of the-standing-rules-stand-in-every-request-the-run-sends adds it when a request carries none. A watch over the rules home marks the session, and a moved rule is handed to the run as its own text at the settle boundary. The extension also composes the standing rules with `standingMachineRules()`, and `units/workbench/standing-voice.test.mjs` bounds its length in characters, because every request of every project pays for it.

What pi offers, from its own documentation (`docs/extensions.md`, `docs/configuration.md`, `docs/cli.md`, `docs/compaction.md` of the installed package).

1. Context files: `AGENTS.md` discovery per working directory, with `AGENTS.override.md` replacing it, and a flag to turn discovery off.
2. Prompt shape from the command line: `--system-prompt` replaces the prompt with text or a file, `--append-system-prompt` adds to it, `SYSTEM.md` and prompt templates feed the same prefix.
3. `before_agent_start`: fires before a run starts, can inject a persistent session message and can replace the system prompt for the turn, chained across extensions. Its `event.systemPromptOptions` is the structured data pi itself builds the prompt from, and its collections are mutable: `sections` (custom XML-wrapped sections keyed by tag name - this is where `machine_rules` stands), `promptGuidelines` (custom rule bullets), `toolGuidelines` and `toolSnippets` keyed by tool, `selectedTools` and `hiddenTools`, `customPrompt`, `forceSystemPrompt`, `appendSystemPrompt`, `contextFiles`, `skills`, `cwd`. The documentation says to change the structured options rather than replace the whole prompt.
4. `ctx.getSystemPromptOptions()` answers the same base inputs with the same mutability, from anywhere in the extension.
5. `context` mutates the conversation without system messages; `context_with_system` fires before every model call with the full transcript including the system text.
6. `before_provider_request` inspects or replaces the payload about to be sent - the route this extension uses today.
7. Compaction replaces old messages with a summary when the context passes the window (reserve tokens default to 16384, configurable), so anything that lives only as a conversation message can be summarised away; the system prompt is rebuilt from the inputs above instead.

What this means for the rules. The durable carrier is the structured prompt input - `sections.machine_rules` reached through `before_agent_start` or `ctx.getSystemPromptOptions()` - because pi rebuilds the prompt from those inputs for every request and diffs only the section that changed. A message injected into the conversation is not durable: compaction summarises it away. A patch made at `before_provider_request` works on the assembled payload and is where this extension stands today: it guarantees the text is present, but it reaches the request after pi built it, and the journal line had to be written twice to say what it touched.

Outside the checkout. The upstream author's own account of this design - "What I learned building an opinionated and minimal coding agent" (mariozechner.at, 2025-11-30) - describes a deliberately minimal system prompt with context carried by messages and tool declarations, which is why the rules of this machine have to be carried by an explicit section rather than assumed to be present.

## What Changes

Nothing worked yet. The candidate shape the findings point at: the extension puts the held rules text into `systemPromptOptions.sections.machine_rules` when a run starts, refreshes that section when the file moves, and keeps the payload-level rewrite as the guard for a request that arrives with no such section.

## Capabilities

### Modified Capabilities

- rules-reach-a-running-session: the route that carries the standing rules is the prompt section pi rebuilds for every request.

## Impact

- `units/workbench/index.ts` - the hook that writes the rules text into the request, and the arrival path of a run.
- `units/workbench/kernel.js` - `payloadWithRules`, kept as the guard.
- `units/workbench/standing-voice.test.mjs` - the character bound the same text is measured against.

## Explore findings, second pass (the reader's word about markers and compaction)

The reader's word of 2026-11-29: pi reads the system prompt at the start of its work, and the proposal is a recognizable marker for our rules carried by a mechanism like the ones context compression uses. What the platform and other harnesses offer:

- pi exposes the compaction itself: `session_before_compact` can cancel it or supply the extension's own summary with `firstKeptEntryId` and `tokensBefore`; `session_compact` and `session_compact_failed` report what happened and whether it came from an extension. The documentation lists customizing compaction among what extensions do.
- Automatic compaction summarizes everything older than `keepRecentTokens` (default 20000), and a repeated compaction starts the summarized span at the previous kept boundary rather than at the last compaction. A marker that has to survive is carried forward by the summary the extension writes itself, not by hoping it falls inside the kept tail.
- pi carries no reminder mechanism of its own - a reading of its `dist/core` for "reminder" answers nothing. The marked block is ours to define: `<machine_rules>` is already a named prompt section, and injected entries already carry a `customType`, which is what makes a marker recognizable rather than merely present.
- Outside the checkout: harnesses that keep instructions alive do it by re-injection rather than by hoping - Open Agents injects selected context every few turns under a named banner, Claude Code carries marked per-turn reminder blocks. The same mechanism has a documented dark side (the compaction-persistence attack discussed in the Claude community): text that survives compaction becomes durable trusted instruction. A surviving marker must therefore be produced only by the extension from the live rules file, name the file and the moment it was read, and never carry text the extension did not read there.

The shape these findings point at: the rules block keeps its marker; the extension writes the compaction summary of its own and puts the current marked rules block into it; `session_compact` re-injects the marked block when the summary came from elsewhere; the payload rewrite stays as the guard for a request that carries no marked section at all.

## The reader's decision on the cost of a rewrite

The reader's word of 2026-11-29, on the risk this proposal names: "если оно обнулит кеш запроса, то это хоршо, так и должно быть". Rewriting the marked rules block invalidates the provider's prompt cache, and that cost is accepted by design: a run that is met with stale rules is wrong in the way that matters, and a cache is not. A choice that keeps a cache by leaving an out-of-date block standing is refused, and the check for it belongs in the same capability's spec, not in a tuning note.

## What counts as a trigger for the check (the reader's question of 2026-11-29)

The reader named two: the rules file changing, and compaction having happened. What pi's own lifecycle adds, from `docs/extensions.md`:

- Session start and replacement: `session_start` fires for a fresh start and for a resumed, forked or replaced session, and each of those rebuilds the prompt from the base inputs - a new process is a separate case from a moved rule inside one session.
- Branch and tree navigation: `session_before_tree` and `session_tree` cover branch summarization, which moves the conversation to another point and builds the context again.
- Compaction that did not succeed, and the retry that follows an overflow: `session_compact_failed` and the compact-and-retry path edit the transcript without producing the summary the extension expected.
- A rewrite of the conversation by another handler: `context` lets any extension return a filtered transcript, so the block can disappear without pi compacting anything.
- Every model call, through `context_with_system`, as the cheap catch-all that catches what the named triggers missed - the check is a comparison against the held text, not a re-read of the file.
- A rule this run wrote with its own tool call, which today marks the session immediately and does not wait for a file watch noticing.
- The cache warming decision, `cache_warming_decision`: the place where the machine says what text the provider is asked to keep warm, so a stale block cannot be preserved there either - the reader's word is that the invalidated cache is the right cost.
