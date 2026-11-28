# Proposal

## Why

When the standing rules text moves while a run is in flight, the workbench extension rewrites the machine_rules block of the request that run is about to send (row 1.5 of the-standing-rules-are-watched-not-re-read-every-run). The handler answers with an object that holds the payload under the key payload. pi treats the value a handler returns as the payload itself: its runner assigns the returned value to the payload (dist/core/extensions/runner.js, emitBeforeProviderRequest: currentPayload = handlerResult), and its documentation says that returning any other value replaces the payload for later handlers and for the actual request (docs/extensions.md). The body that reaches the model is a one-field object wrapping the request, carrying no messages field and no model of its own, so the model answers that the request carried no messages at all.

Sighted in the reader's own chat four times, and each time the run ended without an answer: the bridge emitted run_error for chat 62527213 with the text 400 invalid_request_error, messages must be a non-empty list, at 2026-11-27 17:12:07, 17:17:26 and 17:22:06 and again at 2026-11-28 01:38:48. In the last of them the journal shows the rewrite line in the same second - rules watch: the request this run is sending was rewritten with the live rules text (8747 characters, in its message part; the payload carries 230 message(s)) - followed by a run-ending stated with answer=false, runes=0 and stop=error, and the reader received an Agent error line where an answer should have been. The rewrite is the only thing standing between the rules file and that answer.

The guards agree with the code rather than with the harness: both files that cover this rewrite read the key payload out of what the handler returned (units/workbench/rules-watched-not-re-read.test.mjs, units/workbench/reader-rule-write.test.mjs), so a return shape the provider refuses passes its own test. That is the mistake the standing rule about a check that must not depend on how it reads its subject is written to prevent.


## What Changes

- The rules rewrite hands the request back as a request: the value the before_provider_request handler returns is the payload itself, carrying the fresh rules text and the fields the request arrived with, including a non-empty messages list.
- A run whose rules never moved is still sent the payload it was given: the handler keeps answering with nothing in that case.
- The guards read the handler's answer the way pi's runner reads it - what the handler returns is what the provider receives - and assert that the value carries the messages, the model, the new rule, and the sections standing beside the rules.


## Capabilities

### New Capabilities

None. The behaviour belongs to agent-tool-review, which already carries the watch over the rules text and the request it rewrites.


### Modified Capabilities

- agent-tool-review - the requirement 'A change to the rules text is noticed while a session runs' now states what the rewritten request has to be: the request the provider accepts, carrying its own messages.


## Impact

- units/workbench/index.ts - the before_provider_request handler.
- units/workbench/kernel.js - payloadWithRules and the comment beside it, which today blames a copy rather than the wrapper.
- units/workbench/rules-watched-not-re-read.test.mjs and units/workbench/reader-rule-write.test.mjs - the guards, rewritten against pi's contract.
- The installed package at ~/.pi/agent/packages/pi-workbench is reinstalled from this checkout, since it is the copy the running agent loads.