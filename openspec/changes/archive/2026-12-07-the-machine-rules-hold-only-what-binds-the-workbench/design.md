# Design

## Context

The installer `install-extension.sh` writes the machine rules text append-only: `ensure_rule_lines` adds a catalog line only when it is not already present (exact match, `grep -Fxq`) and never rewrites or removes a line that stands. A line the checkout retires is taken out by `retire_rule_lines`, which reads `rules/retired-rule-lines.md` and removes each `> `-prefixed line from the live text by exact match. The live `~/.pi/agent/MACHINE_RULES.md` therefore grows by appending and shrinks only by named retirement. See proposal.md - Why.

## Goals / Non-Goals

**Goals:**
- Bring the live machine rules text down to the six catalog lines that bind the workbench's own skills, in the catalog shape.
- Remove the bridge-English line, which does not bind the workbench.

**Non-Goals:**
- Changing the installer's ensure / retire / reject mechanism, or any skill body.
- Deciding where the bridge-English fact lives now that it leaves the machine rules; that is the bridge's own concern.

## Decisions

- **Replace by retire + append, not by shortening the list in place.** Shortening a line in the list and re-running the installer would leave the old long line standing and append the new short one - duplication, not reduction, because the installer never rewrites. The replacement names the seven old lines in `rules/retired-rule-lines.md` (so the installer retires them) and puts the six short lines in the list (so the installer appends them). This is the mechanism the checkout already uses; eleven lines stand retired this way.
- **Retire the bridge-English line rather than give it a home in the list.** The workbench does not bind the bridge, so the line does not belong in the workbench's rules text (the reader's word of 2026-12-07). The code-English part of the fact is carried by the `working-with-code` skill; the bridge-English part is the bridge's own concern. Alternative considered - shorten the line into the list - rejected: it would keep a non-workbench rule in the workbench's text.
- **`skip_specs: true`.** No spec-level behavior changes: the installer's mechanism is unchanged and the lines keep routing to the same skills. The wording and placement move; the behavior does not.

## Risks / Trade-offs

- [Retiring and re-appending changes the order of lines in the live text] → [Order carries no meaning in a bullet catalogue; the reader's RULES.md is never touched by the installer.]
- [The bridge-English fact leaves the machine rules text] → [It is the bridge's own rule, not the workbench's; the workbench-relevant part (code in English) stays in the working-with-code skill.]
- [The six short lines must match the installer's exact-match retirement and append] → [The retired lines are copied byte-for-byte from the current list and live text; the short lines are written into the list and appended by the installer, so both sides carry the same bytes.]
