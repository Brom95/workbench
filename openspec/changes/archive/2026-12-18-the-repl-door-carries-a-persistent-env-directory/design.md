# Design

## The directory's place

One directory on the machine: `<agentHome>/repl-env`, where agentHome is the provider defaultDeps already carries
(`PI_CODING_AGENT_DIR` or `~/.pi/agent`). Every repl session on the machine shares it. The alternatives weighed:

- **Per-project directory** (`<cwd>/.repl-env`): scopes packages per project and dodges cross-project version
  fights, but puts a directory inside the repositories the reader works in, with the gitignore and cleanup burden
  that carries. Rejected for now; a project that ever needs a second major of one package can be the case that
  reopens this.
- **A setting naming the directory** (upstream's `replMode.envDir` plus `allowPackageInstall`): more surface than
  the work carries. The workbench reads one setting for the repl door (`codemode.mode`) and adds none here; the
  install gate upstream defaults off is not carried either - the reader named installs into the directory as the
  work, and the guard ruling already took friction layers out where pi's own stance ships none.

The location follows upstream's shape (`envDir` defaults under the agent dir) under the workbench's own naming.

## The wiring itself

`defaultDeps()` gains one provider beside `agentHome`: `replEnvDir: () => join(agentHome, "repl-env")`. Nothing
else in the door changes: `ensureRuntime` already reads the provider on every call, hands it to
`NodeReplRuntime` as `envDir`, and resets with a named reason when it moves; the runtime's constructor stands
the directory and its `package.json` up; the child hooks bare specifiers against its `node_modules` ahead of the
project's and exports `REPL_ENV`. The reset test already drives the door through `deps.replEnvDir` - what it
drove is now what production supplies.

## The one sentence in the standing text

The repl variant of the door description names the directory the way the held-process paragraph names its pattern:
what the capacity is (packages installed under $REPL_ENV stand across resets and sessions), and what the cell does
with it (imports them bare). One sentence, no more - the reader's standing instruction on the description was to
teach the fact without bloating the text. The built-in variant stays byte-identical: the built-in door runs
stateless per call and carries no env directory.

## The measurement

The live probe installs a small package under the directory with npm, imports it from a cell, closes the runtime,
spawns a fresh one against the same directory and imports it again - the across-reset survival is the claim the
change stands on, so the probe runs it through two runtime instances rather than reading the wiring. The probe
lives in scratch, removes what it installed, and is named by the row that runs it.