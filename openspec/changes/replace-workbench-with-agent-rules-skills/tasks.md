# Tasks

## 1. Scaffold the new repository

- [ ] 1.1 Create the agent_rules repository at /media/brom/storage/Projects/personal/agent_rules and verify its git root and OpenSpec root are present
- [ ] 1.2 Register the agent_rules OpenSpec store and add the agent-rules-pipeline and global-agent-rules-skills capability specs, then verify openspec list --specs names both

## 2. Implement the skill pipeline

- [ ] 2.1 Add the agent_rules entry SKILL.md with full paths to its child skills and verify every named child file exists
- [ ] 2.2 Implement read-only rule formation with ambiguous-home and duplicate-route reporting, and verify the formation scenarios pass without writing files
- [ ] 2.3 Implement approved global or local AGENTS.md placement with preservation and read-back, and verify the placement scenarios pass in a temporary agent home
- [ ] 2.4 Implement the read-only surface audit skill and verify it reports gaps without changing rules, skills, commands, or packages
- [ ] 2.5 Document the entry skill, child skills, commands, and test command in the repository README and verify the documented commands run

## 3. Implement global installation

- [ ] 3.1 Add an idempotent global installer and check command with backup handling, and verify fresh, repeated, missing, and differing-file cases
- [ ] 3.2 Add installer tests proving pi-stategate, codemode, unrelated skills, and reader-owned files remain untouched, then run the full test suite

## 4. Inventory and back up the live agent

- [ ] 4.1 Produce a read-only inventory of packages, tools, commands, skills, AGENTS.md, MACHINE_RULES.md, RULES.md, and workbench routes, and verify the report names every source
- [ ] 4.2 Back up reader rules and the installed workbench tree outside active directories, and verify the backup paths and contents

## 5. Install and migrate with approval

- [ ] 5.1 Install agent_rules globally and verify the installer check reports every skill file standing and no Pi extension registration
- [ ] 5.2 Apply only reader-approved global and local AGENTS.md changes, then verify unrelated bytes remain and each changed file reads back correctly
- [ ] 5.3 Remove workbench-owned routes, declaration, installed package, tools, commands, and installer, then verify pi list and the tool/command inventory no longer expose workbench and pi-stategate remains

## 6. Retire the old workbench surface

- [ ] 6.1 Remove or retire workbench-facing code, installer files, documentation, and specs in the pi-workbench repository while preserving the planning store, and verify the repository checks pass
- [ ] 6.2 Update migration documentation to name the global agent_rules skills and native AGENTS.md loading, and verify the documented paths exist

## 7. Integration verification

- [ ] 7.1 Run the agent_rules tests and OpenSpec validation for both repositories and verify all checks pass
- [ ] 7.2 Start a fresh session and verify native AGENTS.md loading, global agent_rules skill discovery, absence of workbench surface, and preservation of reader files

## Workflow follow-up

- Review the completed change with the reader before archiving it.
- Archive only after implementation, migration, and verification tasks are complete.
