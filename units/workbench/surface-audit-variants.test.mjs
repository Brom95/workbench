import test from 'node:test';
import assert from 'node:assert/strict';
import * as audit from './index.ts';

const proposalInput = (rule, placement) => ({
	item: 'orphan_tool', source: 'fixture:orphan_tool', rule, placement,
	graph: { action: 'add', current: 'gap', target: placement, route: placement },
});
const pathOptions = { resolvePath: () => true };
const variantsInput = () => ({
	item: 'orphan_tool',
	agent: proposalInput('Use the agent route.', '/fixture/skills/agent/SKILL.md'),
	reader: proposalInput('Use the reader route.', '/fixture/skills/reader/SKILL.md'),
});

test('proposals default to reader rules and machine rules accept only minimal routes', () => {
	assert.equal(typeof audit.surfaceAuditProposalOf, 'function');
	const reader = audit.surfaceAuditProposalOf(proposalInput('Use orphan_tool through its declared route.', '/fixture/skills/entry/SKILL.md'), pathOptions);
	assert.equal(reader.home, '~/.pi/agent/RULES.md');
	assert.equal(reader.wrote, false);
	const body = audit.surfaceAuditProposalOf({ ...proposalInput('Add orphan_tool to the machine rules.', '/fixture/skills/entry/SKILL.md'), home: '~/.pi/agent/MACHINE_RULES.md' }, pathOptions);
	assert.equal(body.valid, false);
	assert.ok(body.problems.some((problem) => /minimal.*route/i.test(problem)));
	assert.equal(body.wrote, false);
	const route = audit.surfaceAuditProposalOf({ ...proposalInput('Open audit-surface at /fixture/skills/audit-surface/SKILL.md.', '/fixture/skills/audit-surface/SKILL.md'), home: '~/.pi/agent/MACHINE_RULES.md' }, pathOptions);
	assert.equal(route.valid, true, JSON.stringify(route.problems));
	const approved = audit.surfaceAuditProposalOf({ ...proposalInput('Add orphan_tool to the machine rules.', '/fixture/skills/entry/SKILL.md'), home: '~/.pi/agent/MACHINE_RULES.md', homeApproved: true }, pathOptions);
	assert.equal(approved.valid, true, JSON.stringify(approved.problems));
	assert.equal(approved.wrote, false);
});

test('different agent and reader variants await explicit selection and approval', () => {
	assert.equal(typeof audit.surfaceAuditVariantsOf, 'function', 'variant renderer is missing');
	const input = variantsInput();
	const before = JSON.stringify(input);
	const pending = audit.surfaceAuditVariantsOf(input, pathOptions);
	assert.equal(pending.selected, null);
	assert.equal(pending.approvalRequired, true);
	assert.equal(pending.wrote, false);
	assert.equal(pending.variants.length, 2);
	const rendered = audit.renderSurfaceAuditVariants(pending);
	assert.match(rendered, /agent/);
	assert.match(rendered, /reader/);
	assert.match(rendered, /approval|approve|explicit/i);
	assert.equal(JSON.stringify(input), before, 'variant presentation changed its input');
});

test('a selected variant is named only after reader approval and remains unwritten', () => {
	assert.equal(typeof audit.surfaceAuditVariantsOf, 'function', 'variant renderer is missing');
	const input = { ...variantsInput(), selected: 'reader', approved: false };
	const pending = audit.surfaceAuditVariantsOf(input, pathOptions);
	assert.equal(pending.selected, null);
	assert.ok(pending.problems.some((problem) => /approval/i.test(problem)));
	assert.equal(pending.wrote, false);
	const approved = audit.surfaceAuditVariantsOf({ ...input, approved: true }, pathOptions);
	assert.equal(approved.selected, 'reader');
	assert.equal(approved.selectedPlacement, '/fixture/skills/reader/SKILL.md');
	assert.equal(approved.wrote, false);
	assert.match(audit.renderSurfaceAuditVariants(approved), /selected reader/);
});

test('one or identical variants do not demand a selection', () => {
	const agent = proposalInput('Use the agent route.', '/fixture/skills/agent/SKILL.md');
	const single = audit.surfaceAuditVariantsOf({ item: 'orphan_tool', agent }, pathOptions);
	assert.equal(single.differs, false);
	assert.doesNotMatch(audit.renderSurfaceAuditVariants(single), /explicit reader selection/);
	const identical = audit.surfaceAuditVariantsOf({ item: 'orphan_tool', agent, reader: { ...agent } }, pathOptions);
	assert.equal(identical.differs, false);
	assert.doesNotMatch(audit.renderSurfaceAuditVariants(identical), /explicit reader selection/);
});

test('a source-only difference is still a differing variant', () => {
	const input = variantsInput();
	input.agent = { ...input.agent, source: 'agent-source' };
	input.reader = { ...input.reader, source: 'reader-source' };
	const pending = audit.surfaceAuditVariantsOf(input, pathOptions);
	assert.equal(pending.differs, true);
	assert.equal(pending.approvalRequired, true);
});
