# Tasks

## 1. Correct the boundary

- [x] 1.1 Replace the broad direct-edit exemption in `skills/working-with-code/SKILL.md` and `skills/openspec-entry/SKILL.md` with the reader-owned/machine-owned distinction; verify by reading both files that reader-owned text is edited directly and machine-owned behavior requires OpenSpec.
  Measured: read-back of both skill files found the new reader-owned/machine-owned boundary and no remaining broad direct-edit exemption.
- [x] 1.2 Restore the change pipeline for machine-owned skill bodies in `skills/place-the-instruction/SKILL.md`; verify by reading it that direct editing is limited to reader-owned files and ambiguous placement writes nothing.
  Measured: read-back of place-the-instruction found the machine-owned skill-body change pipeline, reader-only direct editing, and the ambiguous-placement no-write rule.

## 2. Verify and synchronize

- [x] 2.1 Validate `correct-openspec-boundary` strictly and run `bun test units/workbench/code-rules-stand-in-one-route.test.mjs units/workbench/entry-skill-body-bound.test.mjs installer.test.mjs`; verify all commands pass and record their output.
  Measured: `openspec validate correct-openspec-boundary --type change --strict` answered valid (exit 0); `bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs units/workbench/entry-skill-body-bound.test.mjs installer.test.mjs 2>&1` answered 26 pass, 0 fail across 3 files.
- [x] 2.2 Synchronize installed skill copies with `bash install-extension.sh --force`; verify `bash install-extension.sh --check` reports no difference and the installed files match the sources.
  Measured: `bash install-extension.sh --force` exited 0 and replaced the three installed skill copies; `bash install-extension.sh --check` exited 0 with 0 missing and 0 retired rules; `cmp -s` answered 0 for working-with-code, openspec-entry, and place-the-instruction.

## Workflow follow-up

- Archive the change after review and all rows are closed.
