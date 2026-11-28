# Tasks

## 1. The workbench specification describes the by-products the machine has

Goal: the workbench kernel specification names only what still stands in this project, so a run reading it is not told to reach a translation service that is gone.

- [x] 1.1 Modify What the workbench produced keeps its own home so the by-products it names are the OpenSpec verbs, with the scenario kept under its current name and its body carrying no translator. Verify: openspec validate of this change with --strict --json answers valid with 0 failed, and the delta read back names no translator.
  Measured 2026-11-28: Measured 2026-11-28: openspec_read validate of this change with strict answers valid: 1 passed, 0 failed, issues []. The delta at changes/the-workbench-stops-naming-a-translation-service/specs/workbench-kernel/spec.md reads as one MODIFIED requirement, What the workbench produced keeps its own home, whose text names only the OpenSpec verbs and whose scenario A by-product is worked on keeps its name and carries no translator.
- [x] 1.2 Reword the Purpose paragraph of the workbench-kernel specification when this change is archived, so it names the OpenSpec verbs as the by-products and no longer lists the translator. Verify: the archived specification reads with the Purpose sentence naming the verbs alone, and no other Purpose sentence changes.
  Measured 2026-11-28: Measured 2026-11-28 in openspec/specs/workbench-kernel/spec.md: the Purpose paragraph now reads "The verbs over this project's OpenSpec are its by-products: they keep their own tests, specifications and installed packages, and the kernel reaches them through what they answer." - the verbs named alone, no translator among the by-products, and the three sentences before it unchanged word for word.

## 2. The workbench unit stops describing a split with the translator

Goal: the comments a run reads inside the workbench unit describe the split that exists - kernel module against the OpenSpec verbs - and not one with a repository that left the project.

- [x] 2.1 Reword the header comment of units/workbench/kernel.js so the split it names is the kernel module and the OpenSpec verbs. Verify: a grep for translator over units/workbench/kernel.js answers no match, the header still names the split it guards, and bun test --timeout 30000 units/workbench answers 0 fail.
  Measured 2026-11-28: Measured 2026-11-28: grep -c 'ranslator' units/workbench/kernel.js answers 0. The header now reads "It stands apart from the tools the workbench produced - the verbs over this project's OpenSpec - so that a change to what the machine watches and a change to a verb do not land in one file", still naming the split it guards and still citing row 1.1 of the-workbench-kernel-stands-apart-from-what-it-produced. bun test --timeout 30000 units/workbench answers 407 pass, 0 fail, 407 tests across 42 files.