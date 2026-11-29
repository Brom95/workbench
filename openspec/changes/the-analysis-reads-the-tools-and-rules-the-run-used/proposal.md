# Proposal

## Why

The reader's word of 2026-11-29: "Workbench не должен разбирать изменение, он должен анализировать использование инструментов, правил и искать пути улучшить работу workbench" — the workbench must not analyse a change; it analyses how the session used its tools and the rules it worked under, and looks for ways to improve how the workbench works.

The standing machine rule 3 said the analysis "reviews what the session used", yet the offer the kernel puts into the session pointed the other way: it named the archived change's checklist and its work record as "what an analysis would read". A run handed that offer reads a finished change's paperwork and opens changes about the change's own content — which is what happened with the two archived changes of 2026-11-29, whose records were read and whose reading produced a code fix rather than any improvement of the workbench's tools or rules.

## What Changes

- The machine's own rules text (rule 3) says plainly that the analysis is never a reading of the change and names the session's tool and rule use as its subject. Done in this run, before the code.
- The kernel's analysis offer names the run's own tool use and the rules it worked under as what the analysis reads, and says the change's checklist and work record are not the subject.
- The live requirement "The kernel offers the analysis after a change is archived" is restated whole, with a new scenario for what the offer must not point at.

## Capabilities

### Modified Capabilities

- agent-tool-review: "The kernel offers the analysis after a change is archived" names the run's tool and rule use as the analysis's subject and refuses the change's own record as its subject.

## Impact

- units/workbench/index.ts — `sessionAnalysisOffer` composes the offer text.
- units/workbench/archive-offers-analysis.test.mjs — the case that reads the offer body.
- ~/.pi/agent/RULES.md rule 3 — amended in the reader's words.
