## Context

The pi-workbench openspec layer re-derives the procedure that the native openspec skills already carry, and presents the openspec operations as seven named tools whose descriptions ride in every request. The reader directed: the native openspec skills carry the procedure; what is ours is only the tools that make executing them easier - not a replacement and not a block; work.json is maintained by the tools automatically. He confirmed both halves together: consolidate the tools into one, and reassemble how we work with the skills.

## Decisions

### The procedure lives in the native skills

`openspec update` installs the native family - the openspec router, openspec-explore, openspec-propose, openspec-apply-change, openspec-archive-change, and the rest - and those skills carry the stage order, capability naming, delta sections and store handling. Our openspec entry skill becomes a thin route that names the native stage skills and annotates our tools at those references. The seven procedural skills (pipeline, artifact-writing, row-evidence, work-record, exploration, boundary-hand) retire. The annotations live in our own skill and never inside the native ones, because `openspec update` regenerates the native skills and would overwrite them.

### The tools are convenience, recommended not required

The tools give bounded answers, handle the store, and write the work record. The guard recommends them; a shell line runs as written. They make executing a native skill's steps easier and never replace the skill.

### One tool, roles through actions

The seven tools become one tool whose `action` argument selects the role. The single description names what each action reads and what it answers, and what it does not answer. The guarantee that a read never writes is kept through the action names and the description rather than through separate tool names. The guard routes a covered CLI verb to this one tool with the matching action.

### The work record is tool-maintained

The tools advance work.json from their own calls - opening a change arms the goal, closing a row updates the record - so no skill teaches the model to drive it by hand.

## Open questions

- Does the guard keep its block-first behavior, or does it become recommend-only?
- Do the installation tools (openspec_installed, openspec_update, openspec_setup) fold into the one tool, or stay separate?