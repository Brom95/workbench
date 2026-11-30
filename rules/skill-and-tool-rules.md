# Skill and tool rules the installer writes

The rule lines `install-extension.sh` ensures in the machine's one rules file at `~/.pi/agent/RULES.md`.
These are the rules that bind the workbench's own skills and the tools it registers, so they belong to the step
that installs the workbench (the reader's word of 2026-11-30). Each line below is written whole into that one file,
once; nothing else in it is rewritten or removed. The extension never reads this file - the live rules text stays
the single file at the agent home, and a rule a run writes at the reader's word goes into that file through
`openspec_write`.

The reader's own rules - how he wants to be addressed, what a draft costs him, that the machine's own tools come
before the shell - are his to write and are named nowhere here.

- a report to the reader while work is in progress is given through the skill answer-the-reader-before-going-on
- a step that needs more time than one turn answers goes through the skill long-steps-go-to-the-background
- a finished run of this machine is analysed through the skill session-harness-analysis, and only on the reader's word: the kernel offers no analysis to a run that was not asked for, and what leaves the kernel automatically is a question to the reader and nothing else
- the order of an OpenSpec change's steps and the shape of what each one writes are read from the skills openspec-pipeline and openspec-artifact-writing before the change's files are written
- a review of a tool this repository adds to an agent's own session is worked through the skill review-agent-tools
- a question a workbench tool answers is asked through that tool rather than through the shell
