# Design

## Context

The failing call reached the chat as ordinary assistant text in bracket-shaped harness markup. It did not become a toolCall block and did not produce argumentsError. The existing writtenCallCorrection recognizes only <tool_call> markup, so it never answers this case. The earlier argumentsError patch targeted the wrong boundary.

## Goals / Non-Goals

**Goals:** recognize bracket-shaped harness call markup in assistant text and correct it inside the run, independently of argument validity.

**Non-Goals:** rewrite error responses, recover unrelated provider errors, or change toolCall execution.

## Decisions

- Extend markup detection to accept both <tool_call><function=...> and [TOOL_CALLS]name[ARGS]... shapes, and extract the tool name from the markup rather than from JSON.
- Reuse the existing turn_end and agent_before_settle correction path: append a correction message and request one continuation, keeping the existing bound of two asks per run.
- Do not replace messages, change stopReason, or depend on argumentsError. Those alternatives addressed a different failure shape.
- Keep ordinary prose and existing <tool_call> behavior unchanged.

## Risks / Trade-offs

- More markup variants can be recognized → cover the bracket shape with focused tests and leave unrelated prose alone.
- A correction can repeat after a bad call → keep the existing per-run bound and reset it on run start.
- The earlier argumentsError patch must be removed rather than kept beside the text correction → migrate by replacing that block and its tests.

## Migration Plan

Replace the earlier targeted recovery in pi-stategate, update the installed extension copy, run the full test suite and type check, then reload the extension and verify one live bracket-markup run.
