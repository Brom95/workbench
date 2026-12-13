# Changelog

## [0.1.3] - 2026-12-13

The README stands as the competitive pitch, the manifest description carries the same words, and the tool review
stands as one skill.

- The README carries the badges, the one-line pitch and the positioning ("an overlay, not a replacement"), a
  session example with the openspec calls, the comparison table beside superpowers, gentle-pi, pi-setup, Spec Kit
  and OpenSpec, the settings table and the development gates. The package description carries the same pitch and
  drops the retired "post-run analysis" wording.
- The tool review stands as one skill: review-agent-tool-description and review-agent-tool-measurement are
  retired, the standard that a claim stands on something re-runnable moves into review-agent-tools, and the
  routing table to the removed branches is gone.
- The development-only measurement harnesses are retired: the A/B arms over rule texts (units/gates/) and the
  mutation measurement (mutate.mjs). Neither was named in the package manifest.

## [0.1.2] - 2026-12-12

The machine's skill graph and the entry skills it routes to, and the standing shapes of a run.

- The machine rules catalog stands at five lines, each routing the run to an entry skill that carries the
  procedure: working-with-code, long-steps-go-to-the-background, review-agent-tools, place-the-instruction,
  research-and-analysis.
- The machine gains the entry skills research-and-analysis (the investigation order - hypotheses before the
  search, sources read whole, triangulation, confidence from evidence, named stops), review-a-change (a
  five-axis review across correctness, readability, architecture, security and performance, tests checked by
  experiment not reading), and test-driven (test-first with the lean tests - behavior through the public
  interface, one behavior per test, real code not mocks, no coverage for coverage's sake). The code review and
  test-first disciplines stand under working-with-code.
- The skill graph is built and reviewed through build-the-skill-graph: placements are weighed against the
  situation each route line carries, openspec-entry moves under working-with-code, and paired skills lean into
  meta-skills as the catalog grows.
- The open change holds the run until its archive clears it; the compaction summary is left to its writer and
  the workbench offers no summary of its own; the filler scan reads a configured phrase list.

## [0.1.1] - 2026-12-10

- The /workbench_init command stands the machine up in one run.
- Scoped-name installer handling; the install methods are documented.
- Re-published to npm.

## [0.1.0] - 2026-12-06

First public shape of the package.

- The rules stand as a catalogue of situations routing the run to the entry skill that carries the procedure;
  the installer ensures the catalogue lines in the machine's rules text and retires the lines an older shape wrote.
- The OpenSpec pipeline tools, the guards over a run's written work, the background step, and the post-run
  analysis ship with the package; the manifest declares the extension and the skills directory.
- The installer stands the machine up in one run: package bytes into the agent home, the declaration, the rules
  catalogue, and the three settings the script door stands on; --check answers installed / differs / missing.
