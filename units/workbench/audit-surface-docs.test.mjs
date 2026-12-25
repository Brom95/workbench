import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..');
const docs = ['docs/tools.md', 'docs/session.md', 'docs/skills.md'].map((path) => readFileSync(join(root, path), 'utf8')).join(String.fromCharCode(10));

test('the workbench docs name the audit pipeline and its explicit approval handoff', () => {
	for (const name of ['audit-surface', 'place-the-instruction', 'build-the-skill-graph']) {
		assert.ok(docs.includes(name), 'documentation does not name ' + name);
	}
	assert.match(docs, /approval|approve|explicit/i, 'documentation does not name an approval handoff');
});

test('the audit documentation does not instruct direct writes', () => {
	assert.ok(!docs.includes('await tools.write(') && !docs.includes('await tools.edit('), 'documentation contains a direct file-write call');
	assert.ok(!docs.includes('action: "write"') && !docs.includes("action: 'write'"), 'documentation contains a direct rules write');
});
