# Proposal

## Why

The workbench currently owns registered tools, prompt composition, file watches, audit commands, and rules routes. The reader wants the workbench extension removed from the agent and wants AGENTS.md to be formed as a set of rules by a global skill pipeline named agent_rules, not by another always-on extension.

## What Changes

- **BREAKING** Remove the pi-workbench extension package, its tools, commands, skills, installer, and workbench-owned routes from the agent home. Do not remove pi-stategate, codemode, or unrelated reader-owned skills.
- Create a new agent_rules repository as a collection of skills, installed globally under ~/.agents/skills/agent_rules. It is a skill pipeline, not a Pi extension and not a registered agent_rules tool.
- The pipeline reads the applicable global and local AGENTS.md files and existing rules, weighs the owner and effect of each instruction, detects ambiguous homes and duplicate routes, and produces a rule set for AGENTS.md. Reader-owned files are changed only after explicit approval and are read back afterward.
- Migrate the existing routes deliberately: preserve reader customizations, place project skill routes in local AGENTS.md and global reader routes in global AGENTS.md, and remove only routes owned by the retired workbench. Legacy RULES.md is not silently merged or deleted.
- Retire the workbench runtime and its prompt/watch composition. Pi's native AGENTS.md loading and the globally installed skills become the delivery path.

## Capabilities

### New Capabilities

- `agent-rules-pipeline`: formation, validation, placement, and approved writing of AGENTS.md as a set of rules.
- `global-agent-rules-skills`: global installation and discovery of the agent_rules skill collection and removal of workbench-owned installation artifacts.

### Modified Capabilities

- `reader-instruction-routing`: rule formation is owned by the agent_rules skill pipeline rather than by the workbench rules tool.
- `rules-reach-a-running-session`: workbench prompt and watch composition is retired; native AGENTS.md loading is the delivery path.
- `session-skill-selection`: workbench skill selection and catalogue composition are retired; globally installed skills are discovered by the harness and routed from AGENTS.md.
- `agent-instruction-voice`: the pipeline preserves the rule voice and keeps procedure bodies out of duplicated rule lines.
- `surface-audit`: the workbench audit command is retired; any remaining audit is a read-only skill procedure with no registered workbench command.

## Impact

- The implementation repository will be a new sibling named agent_rules at /media/brom/storage/Projects/personal/agent_rules; the global install destination is ~/.agents/skills/agent_rules.
- The existing pi-workbench checkout remains the planning store until apply. Apply retires its extension-facing code, installer, documentation, and specs without deleting reader-owned configuration.
- pi-stategate and its script door remain independent. Existing reader AGENTS.md files, legacy RULES.md, and unrelated skills require backup and explicit migration decisions.
