# AGENTS.md

The conventions of this repository, read by a run that works code in this checkout.

## The standing principles

- **Minimalism.** The package carries the least that works: one core - the rules catalogue and the skill tree it
  routes - and the working layers on top of it, no feature a named pain does not carry.
- **Self-sufficiency.** The package stands on pi and the reader's machine alone: no external memory service, no
  model routing, no subagent fleet, no persona, no fork of pi.
- **Procedures, not memory.** We store procedures, not memory: a run needs no memory if it knows how to act. The
  facts live in artifacts - the native OpenSpec notes, the journal, the rules texts, the commits - and the skills and
  rules carry the procedure to find them.

## How the instruction files stand

- This file and the `AGENTS.md` of any project under a working root are references: a run that works code opens
  them by the route `working-with-code` names, at the root the work stands in. Nothing injects them into the
  prompt - the replaced prompt carries the rules texts alone - and their reading stands with the model.
