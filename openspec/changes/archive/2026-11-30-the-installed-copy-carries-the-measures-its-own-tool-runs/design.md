# Design

## Context

See proposal.md - Why. The two facts that shape the approach: the measure directory the tool uses is derived from the module the harness actually loaded (`WORKBENCH_SOURCE_ROOT`, units/workbench/index.ts), so on this machine it is the installed package; and the installer builds one shipped-file list (`collect_shipped()`) that its install, its `--check` answer, its retire pass and its install record all read.

## Goals / Non-Goals

**Goals:**
- A pi process that loaded the installed package can take every reading the project's measures produce, with no checkout beside it.
- The installed copy stays byte-for-byte the checkout's copy, mapped file by file through the install record.
- Which copy a reading came from is stated by the tool rather than inferred by the run that took it.

**Non-Goals:**
- No measure is renamed, merged or rewritten, and no measure's reading changes.
- No new measure is written here, and the reach of measures that read the checkout's own files is not redesigned.
- No new mode is added to the tool: it keeps one ground per built instance, chosen when the extension registers it.

## Decisions

1. **Ship the measures into the installed package, rather than resolve the measure directory against the checkout named in `.installed-record`.** The rejected alternative leaves a machine with no checkout broken - the installer's own promise is that an installed copy is loaded on its own, and row 1.3 of the-workbench-extension-installs-on-any-machine stands on that - and it makes the tool run bytes different from the ones the harness loaded, so which code answered a reading cannot be answered. Shipping reuses the list the installer already keeps, so its check, its retire pass and its record cover the new files without new machinery.
2. **Ship whole rather than curate: every `measure/*.mjs` that is not a test, plus the non-`.mjs` files under `measure/`.** The rejected alternative (only the measures that read the machine's own records) needs a second inventory kept in step with the directory, and the tool cannot know which measure a run will ask for. Test files are excluded by name, so the installed package carries no test that a run could read as the checkout's own.
3. **The tool refuses by its own hand and names its ground in every answer.** The rejected alternative was a fallback chain (package first, then the recorded checkout): it hides which copy ran, which is the fact the reading depends on. A refusal that names the directory it looked in is what a run needs to fix a machine, and it is the standard this capability already keeps about a tool stating what it read.

## Risks / Trade-offs

- [A measure that reads the checkout's own files (checkout-sweep.mjs, temp-roots-sweep.mjs, rules-length-budget.mjs, openspec-work-check.mjs) answers about the installed copy when a checkout was meant] -> every answer names the directory it ran from, so the ground is visible; the checkout keeps running its own copies through `bun run`, and those measures' own guards name the paths they read.
- [The installed package grows by 22 files, 209352 bytes] -> the growth is the price of a tool that works where the machine actually loads its code; the shipped bytes equal the checkout's, so a defect in an installed measure still names the checkout the fix belongs to.
- [`--check` now reports 22 more files, so an older installed copy answers `differs`/`missing` for measures it never received] -> that answer is correct rather than noise: the copy really is behind what the repository ships, and `--force` closes it.
