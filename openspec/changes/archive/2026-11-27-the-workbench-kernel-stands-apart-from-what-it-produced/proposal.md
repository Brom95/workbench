# Proposal: the workbench kernel stands apart from what it produced

## Why

The reader's words of 2026-11-27: "Neither the translator nor openspec are part of the workbench kernel, but are
by-products of self-improvement", and, in the same breath, "Add the translator extension, then also inside
workbench". Nothing in the tree draws that line today. `pi-workbench/units/workbench/index.ts` holds the reading of
the machine's own rules text, the OpenSpec verbs, the installed-surface reading, the tool catalog and the prompt
composition in one file of about 4100 lines; `pi-translator/units/translator/index.ts` is a second extension this
machine loads straight from its checkout - measured 2026-11-27 through the installed-surface reading, which names
`packages/pibot-agent` as a package and `pi-workbench` and `pi-translator` as checkout paths.

A kernel and the things a kernel makes for itself have different jobs. The kernel is what watches this machine's
runs, holds the rules text every run is greeted with, and turns a repeated mistake into a change. The OpenSpec
verbs and the translator are things it built while doing that: useful, loadable, and not the part that decides what
the machine improves next. Today a change to a verb and a change to the kernel touch the same file, the same tests
and the same commit, and the tree cannot tell a reader which is which.

## What Changes

- The kernel is named in code and in the specifications: the rules text and the home it lives in, the composition
  of a run's standing rules, the reading of a session for what repeats, and the review that opens a change from
  what repeats.
- The OpenSpec verbs (`openspec_read`, `openspec_write`, `openspec_work`, `openspec_close`, `openspec_change`,
  `openspec_project`, `openspec_installed`, `openspec_update`) and the translator extension are declared as
  by-products: they keep their own tests, their own specifications and their own installed package, and the kernel
  reaches them through what they answer rather than through shared source.
- Each extension of this machine is installed as its own declared package instead of loaded from a checkout, so the
  running copy is material the extension can work on and the checkout stays source. The translator first, then the
  workbench, in the order the reader named; the rows that carry this are held in row 3.1 of
  `the-standing-rules-come-from-a-file-the-extension-re-reads`, blocked until he confirms that reading.
- What an extension writes for itself - its live rules text, its records, its measures - stays under the home it
  owns and never lands in a source tree, which `agent-tool-review` already requires.
- No behaviour is removed here. Each boundary moved is a row naming what a run would notice if the move were wrong.

## Capabilities

### New Capabilities

- `workbench-kernel` - what the workbench is for on this machine: the rules text it reads and may rewrite, the
  standing rules it composes for a run, and the reading of runs that turns a repeated mistake into a change.

### Modified Capabilities

None. That the by-products are installed and measured as their own products was written into `agent-tool-review` by
`the-standing-rules-come-from-a-file-the-extension-re-reads`, which the reader's word carried to a close on 2026-11-27;
this change adds the boundary in code and the capability that names it, and changes no requirement of that capability.

## Impact

- `pi-workbench/units/workbench/index.ts` and `units/workbench/openspec-core.js` - the split between the kernel's
  reading and the verb surface built on top of it.
- `pi-translator` - its extension becomes an installed, declared package; that repository already holds an
  `install.sh` and an `installer.test.mjs`.
- `~/.pi/agent/settings.json` - checkout paths replaced by installed packages.
- The bridge's installer, which declares a package for the bridge unit only.
- The install half of this proposal - the translator installed as its own declared package, then the workbench - was worked under the reader's word of 2026-11-27 in `the-standing-rules-come-from-a-file-the-extension-re-reads`, whose row 3.1 carries the evidence. What is left is the boundary in code and in the specifications, and the rows below carry it.