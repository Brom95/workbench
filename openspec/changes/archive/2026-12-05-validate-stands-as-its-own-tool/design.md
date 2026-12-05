# Design

## Context

See proposal.md - Why. The validate question already has one answer path: openspec_read's execute runs
core.buildArgv("validate", args), and the glue around it carries the strict stamp (which check ran and how
to ask the other), the whole-tree per-item verdicts (core.wholeTreeVerdicts), the archived-change refusal
and the store routing. The new tool must answer the same question with the same answer, under a name an
agent looking for "validate" finds.

## Goals / Non-Goals

**Goals:**

- One tool named for the validate question, declared where openspec_read is declared (direct in a normal
  session, deferred in codemode-only mode - buildTools applies that map to the whole list already).
- One answer path: the new tool and openspec_read's validate action run the same glue, so the strict stamp,
  the per-item verdicts and the bounds cannot drift between two doors.

**Non-Goals:**

- No removal of the validate action from openspec_read: batch calls and the linked set reach validation
  through it, and the archived-change and either-name behaviour is held by it.
- No change to the CLI's own validate verb, to the shell classification, or to the standing rules text.

## Decisions

1. **A dedicated tool sharing the read tool's validate glue, not a second implementation.** The new tool's
   execute delegates to the same query answer function openspec_read uses, with action "validate". Rejected:
   a standalone implementation of the validate answer - two copies of the strict stamp and the per-item
   verdict reading drift apart, and the repo's own lesson (call-shape-stands-once) is one shape for one
   question.
2. **Exposure follows openspec_read's, applied by the existing mode map.** The point of the change is
   visibility, so the tool is declared wherever openspec_read is; in codemode-only mode the existing map
   defers every tool including this one. Rejected: declaring it while openspec_read is deferred - the
   opposite of the question it exists for.
3. **Parameters carry the same words the read action takes: item (change accepted as its synonym), strict,
   store.** The either-name requirement of openspec-workflow-access holds the synonym rule, and the strict
   scenarios hold the three shapes of the knob. Rejected: new parameter names for the same values - one
   thing, one word across the machine.
4. **LEAK_COVERED.validate points at openspec_validate**, so the pointer an agent meets after
   `openspec validate` in a shell line names the tool it should have called. The pointer's wording keeps
   the shape shellPointer builds from cover.tool/cover.action/cover.args.
5. **The description is drafted under the review-agent-tool-description skill**: it names `openspec validate
   <item> --type change --strict` as the shell call it stands in for, says what it answers (one item or the
   whole tree, strict or the CLI's default), what each argument changes, and what it does not answer (a
   change's rows, status, artifacts - openspec_read).

## Risks / Trade-offs

- [Two doors for one question can confuse an agent about which to call] -> the read tool's action description
  names openspec_validate for the standalone question, and the new tool's description says batch and linked
  stay on openspec_read; the pointer after a shell leak names the new door.
- [One more tool's text on every request] -> the per-description bound (1800/2400 characters) guards the
  text; the deferral bound left the file, and the pibot budget test already carries the name in its owned
  list. Measured 2026-12-05 before the change: that test answers 3 pass 2 fail, both failures pre-existing
  over the standing text and unrelated to this change.
- [The strict default differs between item and whole-tree, which reads as inconsistency] -> the answer
  already stamps which check ran and how to ask the other; the new tool keeps that stamp verbatim.
