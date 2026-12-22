# Tasks

## 1. Text-call recovery

- [x] 1.1 Extend writtenCallCorrection markup detection to bracket-shaped harness calls and verify tests for valid and malformed arguments pass
  Measured 2026-12-20: bun test units/stategate/the-written-call-is-corrected-in-the-run.test.mjs: red first 12 pass, 2 fail; after extending BRACKET_HARNESS_CALL detection in units/stategate/index.ts, 14 pass, 0 fail for valid and malformed bracket arguments.
- [x] 1.2 Remove the earlier argumentsError recovery block and its targeted tests and verify existing written-call correction tests still pass
  Measured 2026-12-20: Removed the argumentsError message rewrite, recoverMalformed and units/stategate/malformed-tool-call-recovery.test.mjs; grep found no remaining references, and bun test units/stategate/the-written-call-is-corrected-in-the-run.test.mjs answered 14 pass, 0 fail.

## 2. Verification and delivery

- [x] 2.1 Run the full pi-stategate test suite and type check and verify zero failures
  Measured 2026-12-20: bun test pi-stategate answered 119 pass, 0 fail across 34 files; bunx tsc --noEmit -p /media/brom/storage/Projects/personal/pibot_project/pi-stategate/tsconfig.json answered TSC_EXIT=0.
- [x] 2.2 Update the installed pi-stategate extension copy and verify the installer reports no unintended differences
  Measured 2026-12-20: install-extension.sh --force answered INSTALL_FORCE_EXIT=0; install-extension.sh --check then answered INSTALL_CHECK_EXIT=0 with every shipped file installed, the package declared, and settings 0 written, 3 already standing; no differs or missing rows remained.
- [x] 2.3 Reload the extension and run one live bracket-markup scenario and verify the run is corrected inside the run
  Measured 2026-12-20: After restart_host reloaded the installed extension, a live assistant text [TOOL_CALLS]bash[ARGS]{"command":"pwd"}[/TOOL_CALLS] ran no tool. The harness answered inside the run with: "Your last message was a tool call written as text: bash. Nothing ran... In this mode the call belongs inside a codemode script, as tools.bash({ ... }). Make that call now..." and requested one continuation. The follow-up await tools.bash({ command: "pwd" }) inside codemode answered /media/brom/storage/Projects/personal/pibot_project.
