# Design

## Decision 1: no new tool surface

The reader's ask opened as stateful alternatives of the machine's tools, declared under repl only. The measurement
overturned the shape: the cell itself is the stateful surface - a shell spawned in a cell variable stood across two
door calls with its directory, environment and a background job (scratch/repl-held-process-pattern.mjs, measured
2026-12-19 in the live session). Upstream repl-mode has the model compose and create tools in code; a prepackaged
stateful shell or kernel tool would be the prepackaged surface repl mode moved away from, and it would cost the
description lines the reader asked to keep small. The capacity ships as teaching, not as tools.

## Decision 2: the wiring ships as a sentence, with a tested reference beside it

The three ideas a held process needs to answer cleanly - a marker written after each command to know it ended, a
timeout around the wait, and a buffer read back whole so output does not drift - are named in the text in one
sentence. The tested reference (the wiring of the measurement) stands in scratch/ as the row's evidence. A skill
carrying the wiring, or a shipped module, follows only if a later measurement shows the sentence leaves runs
writing broken plumbing; each would add a routed surface the text does not carry today.

## Decision 3: the teaching stands under repl alone

A built-in codemode script runs one call at a time in the QuickJS sandbox - stateless per call, with no process
surface - so the held-process sentences stand in the repl variant only, and the built-in variant's composed text
stays byte-identical.
