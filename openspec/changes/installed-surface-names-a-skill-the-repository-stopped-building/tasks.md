# Tasks

## 1. The installed answer separates a skill the repository no longer builds from one it lacks

- [x] 1.1 Read the live installed answer and record what it says today, beside what the proposal measured.
  Verify: `agent_surface { action: "installed" }` answers `installed skills compared with their sources: 0 match, 0
  differ, 0 not installed (record unread at ~/.pi/agent/skills/.installed-record)`, and
  `git log --all --oneline -- tools/agent-skills` in pibot answers b089b8e ("the skills copy-installer is gone, the
  skill travels inside the declared package") - the seven withdrawn names of the proposal are no longer in any record
  on this machine.
  Measured 2026-11-26: Live reading taken with agent_surface { action: "installed" } on 2026-11-26: «installed skills compared with their sources: 0 match, 0 differ, 0 not installed (record unread at ~/.pi/agent/skills/.installed-record)» - the record the proposal measured («6 match, 0 differ, 7 not installed») is no longer on this machine, and ls ~/.pi/agent/skills answers an empty directory. git log --all --oneline -- tools/agent-skills in pibot answers b089b8e «each-extension-stands-in-its-own-repository 2.3: the skills copy-installer is gone, the skill travels inside the declared package» and 08485fc «the workbench unit and the OpenSpec skills leave pibot». The seven names the proposal quotes are therefore quoted from the proposal, not from a record.

- [x] 1.2 Write the test that reads a record line whose source the checkout no longer holds, and read it fail.
  Verify: `bun test --timeout 30000 units/workbench/surface-provenance.test.mjs` answers 1 fail whose line prints
  `installed skills compared with their sources: 1 match, 0 differ, 2 not installed` - the withdrawn skill counted as
  a missing skill; the fixture's seven-name shape is quoted from this change's proposal.md, which names machine-rules,
  answer-shape, how-to-work, plan-before-code, own-the-tool, self-review and plain-russian-prose.
  Measured 2026-11-26: RED FIRST: bun test --timeout 30000 units/workbench/surface-provenance.test.mjs -> 11 pass 1 fail, the failure printing «the withdrawn skill is counted as a missing skill: installed skills compared with their sources: 1 match, 0 differ, 2 not installed» - the record line whose source the checkout no longer holds was lumped with the one an installer can fix. The fixture's three record lines hold one match, one skill whose source stands in the checkout and one whose source is gone (own-the-tool and machine-rules named from this change's proposal.md). A trap found on the way: makeDeps' default installedSurfaceDrift reaches the module's own depsRef(), so the test passes the fixture records to the reading it wants measured.

- [x] 1.3 Split the counts in the drift reading and in the line the installed answer prints.
  Verify: the same test file answers 0 fail with the pass count quoted, and the skills line reads
  `1 not installed (of which no source in this checkout 1)`, naming the withdrawn skill by the path its record line carries.
  Measured 2026-11-26: installedSurfaceDriftOf splits the drift: SURFACE_NO_SOURCE lines land in a new noSource list and "source gone" in its own count, and installedSurfaceDriftLines prints «installed skills compared with their sources: 1 match, 0 differ, 1 not installed (of which no source in this checkout 1)» with a named line «no source in this checkout: <installed> <- <source> (the record keeps a file this checkout no longer builds - installing is not what fixes this line)», the same two words the map answer already uses. bun test --timeout 30000 units/workbench/surface-provenance.test.mjs units/workbench/surface-machine-reading.test.mjs -> 15 pass 0 fail. On this machine the new reading answers {"absent":0,"noSource":[],"sourceGone":0,"matches":0,"problem":"record unread at ~/.pi/agent/skills/.installed-record"}.

## 2. The requirement the two counts are held to

- [x] 2.1 State the rule in the capability requirement that already checks a skill copy against its source.
  Verify: `openspec/changes/installed-surface-names-a-skill-the-repository-stopped-building/specs/agent-tool-review/spec.md`
  carries the MODIFIED copy of "The installed skill copy is the repository's copy" whole - body and its one scenario -
  with the new sentence inside, and `openspec_query { action: "validate", args: { item: "installed-surface-names-a-skill-the-repository-stopped-building", store: "pi-workbench" } }`
  answers valid: true.
  Measured 2026-11-26: openspec/changes/installed-surface-names-a-skill-the-repository-stopped-building/specs/agent-tool-review/spec.md carries the MODIFIED copy of «The installed skill copy is the repository's copy» whole - 461-character body with the new sentence inside, the existing scenario «An installed skill edited in place» unchanged, and a second scenario «A skill the repository stopped building is not a skill the machine lacks». openspec validate installed-surface-names-a-skill-the-repository-stopped-building --type change --strict --json --store pi-workbench answers "valid": true, "issues": []. The requirement the proposal named - «The installed surface names the repository it comes from» - was left alone on purpose: its spec text stops mid-sentence and carries five scenario headings cut out of one sentence, and copying that whole would launder the damage; the damage is named in the report as its own queued work.

## 3. The unit agrees

- [x] 3.1 The whole unit and the type check agree with the requirement.
  Verify: `bun test --timeout 30000` in pi-workbench answers 0 fail with the pass count quoted, `bun run typecheck`
  answers nothing, and `agent_surface { action: "installed" }` still answers on the live machine with its skills line
  naming the record it could not read.
  Measured 2026-11-26: bun test --timeout 30000 in pi-workbench -> 399 pass 1 skip 0 fail over 35 files; bun run typecheck answered only "$ tsc -p tsconfig.json" with exit 0. The live door still answers with the record it could not read: agent_surface { action: "installed" } -> «installed skills compared with their sources: 0 match, 0 differ, 0 not installed (record unread at ~/.pi/agent/skills/.installed-record)». The split line reaches a live session when a process starts after this commit - this session's extension was loaded before it landed.

## Workflow follow-up

- Archive the change on the reader's named word.
