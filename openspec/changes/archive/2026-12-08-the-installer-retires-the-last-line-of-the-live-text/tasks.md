# Tasks

## 1. The guards count what the record names

## 2. The installer retires the last line of the live text

- [x] 2.1 Re-cut the two retired-line guards from eleven to eighteen: installer.test.mjs and code-rules-stand-in-one-route.test.mjs each assert the checkout names 11 retired lines where rules/retired-rule-lines.md now names 18; verify bun run test answers 0 fail.
  Measured 2026-12-08: bun run test answers 724 pass 0 fail across 111 files. The two retired-line guards re-cut from eleven to eighteen: installer.test.mjs and units/workbench/code-rules-stand-in-one-route.test.mjs each now assert the checkout names 18 retired lines.

- [x] 2.2 Fix retire_rule_lines so a named line standing last in the live text is retired. The grep -Fxv removal exits 1 when its result is empty and the && chain breaks, so the line stays standing; an empty result must count as success and only exit 2 as failure. Write the test first - it fails on the current installer - then the fix that turns it green.
  Measured 2026-12-08: bun run test answers 725 pass 0 fail across 111 files. The test 'the installer retires a retired line that stands as the last line of the live text' failed on the old installer - the line stayed standing - and passes after retire_rule_lines captures grep -Fxv's exit code, treating 0 and 1 (the empty result) as success and only 2 as failure.

## Workflow follow-up

- Archive the change after every row is closed with its evidence.
- Verify the archived result.
