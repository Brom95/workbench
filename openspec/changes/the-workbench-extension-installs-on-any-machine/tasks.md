# Tasks

## 1. A standing reading finds the agent home the machine reports, not a path written into it


- [ ] 1.1 A standing reading finds the agent home the machine reports, not a path written into it
  Verify: A test runs a session reading over an agent home the case planted and gets that record back; the same reading with PI_AGENT_HOME naming a directory holding no records refuses and names the path it looked for; a sweep over the measure directory reports no reading whose default is one person's home directory.
- [ ] 1.2 The package says the extension may be published, and the license the skills claim is in the repository
  Verify: A test reads package.json holding no private flag, a license named and a repository field, and reads a LICENSE file naming the same license the shipped skill frontmatter claims; the check is red while the package declares itself private.
- [ ] 1.3 A test case builds the agent home it reads instead of reading this machine's
  Verify: Running the extension's suite with HOME pointed at an empty scratch directory leaves no case depending on this rig's agent home: every case either plants its own home or reads it through the resolver the extension ships, and a case that reads the live path fails the run rather than skipping.
- [ ] 1.4 README tells a stranger what the extension needs and what it does not promise
  Verify: The README names the build of pi the extension loads into, the runtime the tests need, what the tools answer where a repository holds no OpenSpec root, and quotes the sweep count that took the hardcoded home defaults from six to zero; a row over a document is a measurement row and names that sweep rather than a test.