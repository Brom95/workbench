# Design

## Context

The script door, persistent runtimes and one-shot python implementation belong to pi-stategate. Workbench owns rules, OpenSpec, tool discovery, background jobs and shell-step guards. This cleanup must not change runtime behavior.

## Goals / Non-Goals

**Goals:**
- Make the workbench package file list truthful and remove its dead python dependency seam.
- Make the python ownership requirement explicit without changing the combined-install behavior.

**Non-Goals:**
- Move createScriptRunner, find_tool or any python implementation between packages.
- Remove the combined-install spec mirrors or change pi-stategate's contract.

## Decisions

- Edit only the workbench manifest, its unused interpreter seam and the workbench spec delta. Moving python back would contradict the archived separation decision and duplicate stategate's implementation.
- Keep the combined-install mirrors. They document an installation that contains both extensions; the modified requirement now states which side registers python.
- Add a manifest existence test to the installer suite. It fails on the two absent entries before the manifest is fixed and then protects the published file list.

## Risks / Trade-offs

[Risk] A test fake still supplies the removed dependency field → TypeScript structural typing permits extra fields, and the repository search found no pythonInterpreter test references; run typecheck and the workbench suite.
[Risk] The spec wording changes without a runtime change → validate the delta, sync the main spec and run the relevant specification checks; leave pi-stategate untouched.
