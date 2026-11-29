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
