# Tasks

## 1. Process-group isolation

- [x] 1.1 Start POSIX background commands in a separate process group and verify the regression test. Measured 2026-12-21: TestABackgroundCommandDoesNotShareTheSessionsProcessGroup passed; bun run typecheck exited 0; bun test --path-ignore-patterns 'scratch/**' passed. The full bun test still has unrelated hidden bus/lru/stats failures from missing ../lib/bus.js, ../lib/cache.js and ../lib/stats.js.
- [x] 1.2 Refresh the installed workbench package and verify the installer. Measured 2026-12-21: ./install-extension.sh --force succeeded and ./install-extension.sh --check passed. A running pi session needs a restart to load the updated runner.

## 2. Specification

- [x] 2.1 Add the POSIX process-group requirement to the background-work delta and merge it into the main spec. Verify: openspec validate --specs answered 25 passed, 0 failed.

## Workflow follow-up

- Archive this change after the project's review requirements are satisfied; the implementation and specification are already present.
