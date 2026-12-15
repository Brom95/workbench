# Layout and development

```text
units/workbench/index.ts          the extension pi loads (the manifest names it; nothing else loads twice)
units/workbench/*.js              the verb tables and support the entry point imports
units/workbench/*.test.mjs        the suite
skills/                           the pipeline skills the package carries
rules/                            the catalogue the installer writes, and the lines it retires
docs/                             the documentation the README points to
openspec/                         this repository's own OpenSpec root
install-extension.sh              the full stand-up
install-settings.mjs              the three settings the script door stands on
```

Two commands run the tree's own gates:

```bash
bun test --timeout 30000 --path-ignore-patterns 'scratch/**'   # the suite
bun run typecheck                                               # tsc over the tree
```
