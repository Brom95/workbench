# Design

## Context

See proposal.md - Why. The code route is a built-in machine rule: the checkout's `rules/skill-and-tool-rules.md` names it and the workbench installer writes it into `~/.pi/agent/MACHINE_RULES.md`. The body of `working-with-code` already carries the procedure, its exclusions, and the route to `openspec-entry`; the rule line must name the situations that open it without restating that procedure.

## Goals / Non-Goals

**Goals:**
- Make the code route fire for the work the skill actually carries, including reading code to serve a change, deciding whether work is a code change, and working an OpenSpec change.
- Keep question-only reads, existing-command runs, and machine-record measurements outside that route.
- Move both the checkout list and the live machine rules text through the workbench installer.
- Carry the code-work route and its exclusions in a `session-skill-selection` delta.

**Non-Goals:**
- Rewriting the procedure of `working-with-code`.
- Narrowing the route to behavior-changing edits alone.
- Registering a tool or changing any capability other than `session-skill-selection`.

## Decisions

**D1: Rephrase the machine rule line, not the skill body.** Why: the reader named a machine rule placed by the workbench, and `place-the-instruction` places that kind of rule in the checkout's rule list and the live text the installer writes. Editing only the skill body would leave the standing rule unchanged. Rejected: editing the skill body directly.

**D2: Keep the skill's own applicability boundary in the line.** The new line names code work in a project - reading, changing, generating or deleting code, or deciding whether work is a code change - and includes working an OpenSpec change. It opens the skill before the reading that serves the change or any code is written, and excludes a step that only runs an existing command, reads a file to answer a question, or measures the machine's records. Rejected: narrowing the line to behavior-changing edits alone, which would drop the reading and decision situations the skill covers.

**D3: Retire the old line and move the live text through the installer.** Why: the installer retires lines byte for byte and adds only lines that are missing; a direct edit of `~/.pi/agent/MACHINE_RULES.md` would bypass that ownership. The retired-count guard and the related docs move with the line.

**D4: Carry the route in a `session-skill-selection` delta.** Why: the archive guard requires a delta for the capability the proposal names, and the reader chose to add it. The delta adds the code-work route requirement without changing the skill body. Rejected: archiving with `skip_specs: true`.

## Risks / Trade-offs

- [The longer line can still be misread as applying to every read] -> the line names the OpenSpec change work and carries the skill's exclusions explicitly; the structural tests keep one code route with one full skill path.
- [The old line must be retired byte for byte] -> copy the current line into `rules/retired-rule-lines.md` with the `> ` prefix and run `install-extension.sh --force`, then check that no retired line still stands.
- [The delta can overstate a spec change] -> it adds only the code-work route and its exclusions; no existing requirement is rewritten.

## Migration Plan

1. Replace the code line in `rules/skill-and-tool-rules.md` and name the old line in `rules/retired-rule-lines.md`.
2. Move the retired-count guard and related docs.
3. Run `./install-extension.sh --force` and verify `--check` answers 0 missing and 0 retired lines still standing.
4. Add the `session-skill-selection` delta and remove `skip_specs: true`.
5. Run the OpenSpec validation with specs and the workbench suite.
