# Design

What the explore read: pi's own documentation (`docs/extensions.md`, `docs/compaction.md`, `docs/configuration.md`, `docs/cli.md`), this extension's hook at `before_provider_request` in `units/workbench/index.ts` with `payloadWithRules` and `systemTextOfPayload` in `units/workbench/kernel.js`, the live capability `rules-reach-a-running-session` with its four requirements, the character bound measured by `units/workbench/standing-voice.test.mjs`, and the machine's own journal: 17 rewrite lines on 2026-11-29, and zero lines since 2026-11-01 reporting a request with no messages field - the failure mode that made the rewrite line say what the payload held.

## Options the explore left

1. Carry the held rules text in the structured prompt input - `event.systemPromptOptions.sections` at `before_agent_start`, or `ctx.getSystemPromptOptions()` - because pi rebuilds the prompt from those inputs and patches only the section that changed. Kept as the carrier for the start of a run.
2. Check the full transcript before each model call at `context_with_system` and replace the marked block when it is missing or stale. Kept as the catch-all: the check is a comparison against the held text, not a read of the file.
3. Write the compaction summary of our own at `session_before_compact` with the marked block inside it, and re-inject the block at `session_compact` when the summary came from elsewhere. Kept for survival across compaction.
4. Keep the payload rewrite at `before_provider_request`. Kept as the last guard, rejected as the primary carrier: it reaches a request pi already assembled, and today it is the only thing standing between a run and a context with no rules in it.
5. Carry the rules as a message injected into the conversation. Rejected: compaction replaces conversation text with a summary, and a message beside the prompt section means two copies of the same rules can disagree.
6. Rely on pi's own section diffing to keep the block fresh. Rejected: pi patches what it was told about; a rules file that moves mid-session is known only to this extension, and the journal shows today's 17 rewrites were all ours.

## What the reading cannot yet answer

The share of requests that arrive with no marked block is not measurable today: the hook writes a line only when it changes something, so silence means either "the block was already right" or "nobody looked". The design asks for a counted reading - one number per window for requests checked, requests rewritten and requests already right - before any tuning of the trigger list.

## Triggers, as the reader shaped them on 2026-11-29

Rules file moved, compaction finished, session started or replaced, tree navigation, a failed or retried compaction, another handler filtering the conversation, every model call as the catch-all, a rule this run wrote with its own tool call, and the cache warming decision. The reader's word on cost: an invalidated prompt cache is the right price, so no trigger may be skipped to keep a cache warm.
