# Proposal

## Why

The research route line of the machine rules catalog was reworded on 2026-12-12 by
the-research-route-line-names-when-it-applies, and it still does not fire. Its situation is a list of kinds of
evidence - a fact of the world, a comparison before a decision, a claim to check, or material to analyze - and a run
that meets a comparison of two agent harnesses reads the qualifier "evidence the run does not hold" as world
evidence, decides its material is local and therefore held, and answers from code without opening
research-and-analysis. Measured 2026-12-12: the failure is this session, over the line the earlier change wrote
(`~/.pi/agent/MACHINE_RULES.md` line 5, commit 588d46e).

So the list is not what was missing. A list is something the run recognises, and recognition is where the run
decides for itself. The trigger has to be a test the run makes at the step where the answer is owed: does the
answer rest on context the run does not hold - material it has to read, measure, run or search for? The reader's
word of 2026-12-12: «это правило. строгое правило и таким и должно быть. надо чтобы это правило будучи в контексте
однозначно срабатывало каждый раз, когда нужно дополнить контекст».

## What Changes

- The research route line names its situation as the context an answer owes, not as kinds of evidence: an answer
  that rests on material the run has not read, measured, run or searched for - in a checkout, in a document or in
  the world. The act stays - the entry skill is opened by its full path and followed before answering.
- The enumeration line leaves the catalog and is named in `rules/retired-rule-lines.md`; the installer takes it out
  of the live text. The catalog still carries five lines; the retired count moves to twenty-five.
- The body of `research-and-analysis` stops excluding a question by its size. What stands it out is work the reader
  named - a step that reads a file to carry out the work it was told to do - and not the count of reads or
  searches, so a strict rule and the body do not contradict each other.
- The requirement of `research-procedure` that names the situation is reworded to the same trigger, and its
  scenarios follow it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `research-procedure`: the requirement that states when an answer is worked as an investigation names the context
  the answer owes rather than kinds of evidence the run does not hold, and its scenario fires on local material -
  a comparison read from a checkout - as well as on a fact of the world.

## Impact

- `rules/skill-and-tool-rules.md` (the research route line reworded, the catalog still five lines).
- `rules/retired-rule-lines.md` (the enumeration line named as retired, the count moved to twenty-five).
- The live `~/.pi/agent/MACHINE_RULES.md`, which the installer retires and ensures.
- `skills/research-and-analysis/SKILL.md` (the applicability line: what stands the procedure out is named work, not
  the size of the question).
- `openspec/specs/research-procedure/spec.md` through the delta of this change, synced at archive.
- The guards that hold the counts: `units/workbench/code-rules-stand-in-one-route.test.mjs` and
  `installer.test.mjs`. No tool is registered and no pibot-side code is touched.