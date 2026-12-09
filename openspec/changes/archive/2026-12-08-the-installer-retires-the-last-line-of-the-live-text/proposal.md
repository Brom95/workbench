# Proposal

## Why

The installer retires a named rule line by running `grep -Fxv` over the live text into a temp file and then catting that file over the live one, chained with `&&`. `grep` exits 1 when it selects no line - which is exactly what happens when the line being retired is the last line of the text - so the chain breaks on that 1, the live file is never rewritten, and the line stays standing. A second installer pass clears it only because by then other lines remain. Separately, the 2026-12-07 rules compression retired seven lines without re-cutting the two guards that count them, so the test gate runs red.

## What Changes

- Fix `retire_rule_lines` so a named line is retired even when it stands last: for `grep -v` an empty result (exit 1) is success, and only exit 2 is a failure.
- Add a test that the install retires a named line standing as the last line of the live text; it fails on the current installer, and the fix turns it green.
- Re-cut the two retired-line guards (`installer.test.mjs` and `units/workbench/code-rules-stand-in-one-route.test.mjs`) from eleven to eighteen.

## Capabilities

### New Capabilities

None. The work belongs to the `rules-reach-a-running-session` capability, which already holds the retire mechanism of the installer.

### Modified Capabilities

None - that capability's requirement already says the install SHALL retire by name the lines the checkout names as retired, and its scenario already says the install takes that line out. The fix brings the code into line with the requirement; no requirement or scenario changes, so the change carries `skip_specs: true`.

## Impact

- `install-extension.sh`: `retire_rule_lines` treats an empty `grep` result as success.
- `installer.test.mjs`: gains a test for retiring the last line; its retired-line count guard re-cut from 11 to 18.
- `units/workbench/code-rules-stand-in-one-route.test.mjs`: its retired-line count guard re-cut from 11 to 18.
- The live rules text and the rule lines themselves are not touched by this change.
