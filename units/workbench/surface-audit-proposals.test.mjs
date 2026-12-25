import test from 'node:test';
import assert from 'node:assert/strict';
import * as audit from './index.ts';

const validInput = () => ({
	item: 'orphan_tool',
	source: 'fixture:orphan_tool',
	rule: 'Use orphan_tool through its declared entry route.',
	placement: '/fixture/skills/entry/SKILL.md',
	graph: { action: 'add', current: 'gap', target: '/fixture/skills/entry/SKILL.md' },
});

test('a valid audit proposal defaults to the reader rules home and renders without writing', () => {
	assert.equal(typeof audit.surfaceAuditProposalOf, 'function', 'proposal renderer is missing');
	const proposal = audit.surfaceAuditProposalOf(validInput(), { resolvePath: () => true });
	assert.equal(proposal.valid, true, JSON.stringify(proposal.problems));
	assert.equal(proposal.home, audit.SURFACE_AUDIT_READER_HOME);
	assert.equal(proposal.wrote, false);
	assert.equal(proposal.graph.action, 'add');
	const rendered = audit.renderSurfaceAuditProposal(proposal);
	assert.match(rendered, /orphan_tool/);
	assert.match(rendered, /RULES.md/);
	assert.match(rendered, /entry\/SKILL.md/);
	assert.match(rendered, /wrote false/);
});

test('a proposal without an item source is rejected without writing', () => {
	assert.equal(typeof audit.surfaceAuditProposalOf, 'function', 'proposal renderer is missing');
	const proposal = audit.surfaceAuditProposalOf({ ...validInput(), source: '' }, { resolvePath: () => true });
	assert.equal(proposal.valid, false);
	assert.equal(proposal.wrote, false);
	assert.ok(proposal.problems.some((problem) => /source/i.test(problem)));
	assert.match(audit.renderSurfaceAuditProposal(proposal), /invalid/);
});

test('a proposal rule must be English', () => {
	assert.equal(typeof audit.surfaceAuditProposalOf, 'function', 'proposal renderer is missing');
	const proposal = audit.surfaceAuditProposalOf({ ...validInput(), rule: 'Используй инструмент через маршрут.' }, { resolvePath: () => true });
	assert.equal(proposal.valid, false);
	assert.equal(proposal.wrote, false);
	assert.ok(proposal.problems.some((problem) => /English|non-Latin/i.test(problem)));
});

test('unresolved proposal and graph paths are rejected without writing', () => {
	assert.equal(typeof audit.surfaceAuditProposalOf, 'function', 'proposal renderer is missing');
	const proposal = audit.surfaceAuditProposalOf({
		...validInput(), placement: '/missing/entry/SKILL.md',
		graph: { action: 'move', current: '/missing/old/SKILL.md', target: '/missing/new/SKILL.md' },
	}, { resolvePath: () => false });
	assert.equal(proposal.valid, false);
	assert.equal(proposal.wrote, false);
	assert.ok(proposal.problems.filter((problem) => /unresolved path/i.test(problem)).length >= 2);
});

test('ambiguous proposal homes are rejected without choosing or writing', () => {
	assert.equal(typeof audit.surfaceAuditProposalOf, 'function', 'proposal renderer is missing');
	const proposal = audit.surfaceAuditProposalOf({ ...validInput(), home: ['reader RULES.md', 'machine rules'] }, { resolvePath: () => true });
	assert.equal(proposal.valid, false);
	assert.equal(proposal.wrote, false);
	assert.ok(proposal.problems.some((problem) => /ambiguous/i.test(problem)));
});
