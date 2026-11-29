# Tasks

- [ ] 1. The offer names the run's tool use and the rules it worked under, and says the change's checklist and work record are not the subject.
  Verify: units/workbench/archive-offers-analysis.test.mjs case "the offer names the run's tool and rule use, not the change's own record, and the kernel starts nothing itself" is red, printing that the offer still hands the analysis the change's own checklist and record, and it turns green only when the offer body stops naming tasks.md and work.json and starts naming the tool and rule use; the existing assertions in the same case (one message per archive, nothing opened while the reader's word waits, the offer handed once, a later archive offering again) stay green.
- [ ] 2. The live requirement says the same, restated whole with the new scenario.
  Verify: the delta in specs/agent-tool-review/spec.md copies the current requirement whole and restates it, openspec validate reports the change valid, and after the archive the live spec of the requirement contains no sentence offering the checklist or the work record to the analysis while it does name the run's tool use and rules.
