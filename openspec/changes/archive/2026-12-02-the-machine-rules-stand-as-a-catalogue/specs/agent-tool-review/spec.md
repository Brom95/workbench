## REMOVED Requirements

### Requirement: The rules of a project live in its AGENTS.md and a run reads them there

**Reason:** The reader's word of 2026-12-02: «Пользовательских файлов с правилами быть не должно». The file at the repository root was removed on that word, no live rule tells a run to read a rules file of a repository, and a rule the reader asks for stands in the live rules texts of the agent home.

**Migration:** A rule that bounds the agent's own behaviour is written into `~/.pi/agent/RULES.md` or into `~/.pi/agent/MACHINE_RULES.md` through the rules tool. Work that belongs to one repository stands in that repository's OpenSpec changes, and its `AGENTS.md` is read as an ordinary file when the reader places one there himself.
