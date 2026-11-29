# Tasks

## 1. A store named under the other name is taken


- [ ] 1.1 A store named under the other name is taken
  Verify: a test calling a planning tool with the project named in root is red until that store is read and the answer says which store it went to; a name the machine does not register is still refused with the names it knows
- [ ] 1.2 An artifact write with its kind and content is taken without a named action
  Verify: a test writing an artifact with kind and content and no action is red until the write lands; a call that could mean two actions is still refused, naming both
- [ ] 1.3 A refusal names the shape it wanted and what the store holds
  Verify: a test that omits a capability from a specs delta gets the capability names the store holds in the refusal, and a test that asks for a note in a change with no rows is told the change has none