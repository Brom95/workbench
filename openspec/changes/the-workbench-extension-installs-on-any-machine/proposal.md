## Why

The reader's word of 2026-11-29: the extension is to be prepared for publication on GitHub, which means how it
works has to apply to any project and any build of pi - this is his working rig, and another user's rig may come
out differently. What the audit found is that the extension itself is portable and its readings are not. Six
standing measures default their session home to `~/.pi/agent/sessions` and one to
`~/.pi/agent`: on another machine they read a directory that is not there and answer as though the
machine had no runs. `package.json` carries `"private": true`, which is a refusal to publish, and the
repository carries no license file while its shipped skills state MIT. Several test cases read the live agent
home of this machine, which is a case resting on the ground it happens to sit in rather than on ground it built.

## What Changes

- Every standing reading of session records takes the agent home from the machine - an environment name the
  operator can set, otherwise `$HOME/.pi/agent` - and refuses naming the path it looked for and what it found
  there, instead of defaulting to one person's home directory.
- `package.json` stops declaring the package private, states its license, and names the repository the
  publication lives in; the repository gains the license file its skills already claim.
- Test cases that read this machine's live agent home build their own scratch home and assert against that; the
  live rig stays guarded by the checks that already read it through the extension's own resolver.
- README names what a stranger needs before the extension is useful - the build of pi, the runtime the tests
  need, what the tools answer when the repository holds no OpenSpec root - and states what a publication does
  not promise: no bridge, no project of its own, no personal paths.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `agent-tool-review` - a requirement is added: a standing reading of a run's records finds the agent home the
  machine reports rather than a path written into the reading, and refuses naming what it looked for.

## Impact

- `measure/*.mjs` - the session-home default, in every reading that carries one.
- `package.json`, a new `LICENSE`, `README.md`.
- Test files that read the live agent home: scratch ground built by the case, with the live-rig guard kept where
  the extension resolves the path itself.
- No change to what the tools do for a run in this project.
