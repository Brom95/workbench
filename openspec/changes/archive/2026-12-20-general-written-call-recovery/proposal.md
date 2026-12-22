# Proposal

## Why

A model can write harness call markup as ordinary assistant text instead of making a tool call. The current correction covers only a narrow subset: it skips a call whose name is already declared or active, so a written call to the session's own script door such as `codemode` can reach the reader as text again. The failure is independent of whether the written arguments are valid and of whether another tool outcome is an error.

## What Changes

- Extend written-call recovery to recognize bracket-shaped and harness-shaped call markup for any tool name, including the directly declared `codemode` and `container` tools.
- Make recognition independent of argument validity, provider error text, and non-`completed` tool outcomes when no tool call actually ran.
- Answer inside the run with the call name and the script form used to reach it, then request one continuation; do not invent a form for a name the script cannot reach.
- **BREAKING**: replace the existing scenario that refuses correction for the one standing declaration. Ordinary prose and turns that actually ran a tool call remain excluded, and existing mode gating stays unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stategate-script-door`: the requirement “A run that writes its call as text is answered inside the run” changes, including removal of the exemption for the session's standing declaration.

## Impact

Affects `pi-stategate/units/stategate/index.ts`, its written-call recovery tests, and the OpenSpec artifacts for this change. Installed copies are updated only by a later explicit apply and installation request.
