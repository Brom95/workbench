# Design

## Context

See proposal.md - Why. The state that shapes the approach:

- The workbench extension loads as `units/workbench/index.ts`; `activate(pi, injected)` registers the tools and its event subscriptions, and each guard stands as its own `pi.on` subscription beside the others.
- pi 1.8.0's extension API (docs/extensions.md) carries everything the guard needs: `message_update` fires per streaming token with the cumulative assistant message (content blocks: text, thinking, toolCall); `ctx.abort()` aborts the current agent operation, and an aborted run skips `agent_before_settle` and goes `agent_end` -> `agent_settled`; `agent_settled` is the final idle signal; `pi.sendMessage(message, { triggerTurn: true, deliverAs: "followUp" })` injects a custom message that participates in the LLM context and starts the run when the agent is idle; the `input` event fires on user input.
- Every workbench act stands as one journal line through `deps.log` (the workbench-journal spec), and the unit's settings read the environment through `envInt` under the `WORKBENCH_` prefix.
- Prior art checked before adopting: `@capdiem/pi-repetition-guard` (npm 0.3.2) and `pi-loop-breaker` (npm) carry the same idea as external packages - trailing periodicity and tool-call repetition, abort + steer, a retry budget. This change carries it in the workbench itself and narrower: text repetition only, per the reader's answer; no tool-call tracking, no auto-compact retry.

## Goals / Non-Goals

**Goals:**

- Detect the exact contiguous re-emission of one unit inside the assistant's generated thought text (text and thinking blocks) while it streams.
- Cut the generation at the moment of detection and restart it with words saying the model looped.
- Bound the guard itself: a per-user-turn restart budget; when spent, no further cut or restart, and the reader is told.
- Pure detection module with its own tests, in this repository's shape.

**Non-Goals:**

- Tool-call repetition detection - the reader named it out of scope.
- Near-repetition of varied wording (paraphrase loops) - exact contiguous repetition only; a varied-wording signal returns if measurement shows the need.
- Auto-compaction retry after the budget (the prior package's behavior) - not carried here.
- A reader-facing toggle command - the guard stands on by default, its bounds are settings of the unit.

## Decisions

**D1. Detection signal: exact tail periodicity over the cumulative thought text.** The guard accumulates the text and thinking content of the assistant message as it streams and inspects the tail: for a unit length `p` within [MIN_UNIT, MAX_UNIT], the tail ends with at least two exact contiguous copies of the unit, and the unit carries non-whitespace content. MIN_UNIT defaults to 100 characters; the inspection window is the last 8000 characters of the message. Inspection runs on `message_update`, bounded per event by the window.

Alternatives: near-duplicate dominance over short segments (the prior package's varied-wording signal) - rejected for this change; the reader's scope is repetition of the thought, and the exact-contiguous signal is the one the prior package measured with zero false positives. Trailing-window shingle novelty - rejected: measured to false-trigger on legitimate long structured thinking.

**D2. Cut at `message_update`, restart at `agent_settled`.** On detection during streaming the handler calls `ctx.abort()` (runtime-checked, the repo's SAFETY shape for a host that offers no such call), marks the run with a cut flag and its attempt count, and journals the line. The restart happens at `agent_settled` - the final idle signal, which an aborted run reaches - where `pi.sendMessage({ customType: "workbench-thought-loop-cut", content, display: true }, { triggerTurn: true, deliverAs: "followUp" })` sends the words and starts the run again.

Alternatives: restarting inside the handler right after the abort - rejected; the abort is not complete there and the message races the end of the run. `deliverAs: "steer"` - rejected; steer lands before the next LLM call of the current turn, and an aborted run has no next call. The followUp + triggerTurn shape is the idle-restart the workbench's background delivery already uses.

**D3. Budget per user turn, reset at `input` and `session_start`.** The cut counter counts the guard's cuts in one user turn; the `input` event (user input) and `session_start` reset it, and the guard's own custom message never fires `input`, so a restart never spends its own budget. MAX_RESTARTS defaults to 2 (`WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS`). On detection with the budget spent: no abort, no restart; one journal line and `ctx.ui.notify` when the host offers it (runtime-checked); the run stands and the reader's word is asked. Rationale: the guard must not become the loop it guards, and two escalating restarts are what the prior package measured as enough before giving up.

**D4. Text source: text and thinking blocks; toolCall blocks ignored.** The reader's scope is the repetition of the thought inside the generation: thinking blocks are the thoughts, and a runaway thinking stage is the classic failure. Tool-call arguments stand outside the watch, per the spec's scenario.

**D5. Module shape and settings.** `units/workbench/thought-loop-guard.js` is pure - no pi import: the inspection of a tail (`loop, unit, copies, chars`) and the guard state (per-message accumulator, cut counter, budget). Tests stand in `units/workbench/thought-loop-guard.test.mjs` beside the suite, and the wiring stands in a test with a fake host that drives the events. Settings read through `envInt`: `WORKBENCH_THOUGHT_LOOP_MIN_UNIT` and `WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS`.

**D6. Wording.** The model-facing restart message stands in English, the extension's own convention, under the customType `workbench-thought-loop-cut`: it says the generation was cut because the model repeated the same thought, that the cut text stands in the transcript, and names what to do instead - carry the work on in a new way, or name the blocker. Journal lines: one per cut, one per restart, one per budget-spent reading, each naming the act (workbench-journal).

## Risks / Trade-offs

- [False positive on legitimately repeated exact text] -> the unit bound (>= 100 characters), the contiguous exact copies and the non-whitespace requirement; the prior package measured zero false positives on this signal; the bound is a setting a machine can raise.
- [The cut and its restart add the looped text to the context] -> the restart words name the cut text and direct a new way; the budget bounds how many looped texts can stand in one turn. The prior package measures this feedback as feeding long-context degradation and counters it with compaction; that counter is out of scope here and returns as its own change if measured.
- [Detection cost on every streaming token] -> the inspection stands on the bounded tail window only and runs per `message_update` event, which pi already emits for its own streaming.
- [A host offering no `ctx.abort` or `ctx.ui.notify`] -> the call sites check at runtime; the guard degrades to journal-only and names what it could not do.
- [The reader's own abort collides with the guard's flag] -> the flag is set only by the guard's detection; an abort the reader made starts no restart.
