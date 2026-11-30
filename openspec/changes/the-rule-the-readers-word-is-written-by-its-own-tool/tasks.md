# Tasks

## 1. The rules tool answers the rule write

- [ ] 1.1 A tool of its own writes a rule: it appends to the file the call names, creates a missing one, and refuses a duplicate or a call naming no file
  Verify: bun test --timeout 30000 units/workbench/rules-tool-writes-a-rule.test.mjs answers 0 fail, carrying a created-file case that names the path, a duplicate refusal that leaves one copy in the file, a refusal of a call that names no file, and an answer carrying the count of rules the file now holds; the evidence quotes the failures these cases print against the code as it stands today, where no such tool is registered.

- [ ] 1.2 openspec_write refuses a rule-write call and names the tool that answers it
  Verify: bun test --timeout 30000 units/workbench/openspec-write-refuses-rule.test.mjs answers 0 fail, carrying a case that asks openspec_write for a rule and reads back a refusal naming agent_rules with no byte written; the evidence quotes that case's first failure against today's code, which writes the rule.

## 2. The old route closes, and the text that points at it moves

- [ ] 2.1 The registered surface and the text that points at the old route move together
  Verify: PI_TOOL_DUMP=<path> pi -e measure/pi-tool-table-probe.mjs --print --thinking off "ok" is run once before the tool is registered and once after it, and the note quotes both dumps: 15 tools and the new count, with the new tool's description characters; rules/skill-and-tool-rules.md read back names agent_rules and holds no sentence pointing at openspec_write.