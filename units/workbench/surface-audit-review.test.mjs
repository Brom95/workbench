import test from 'node:test';
import assert from 'node:assert/strict';
import * as audit from './index.ts';

const tool = (name, exposure = 'direct') => ({ name, exposure, source: 'fixture', origin: '/fixture/tools/' + name + '.ts', description: name, parameters: {} });
const skillRow = (name, file) => ({ name, file, description: name, body: '', source: 'fixture', origin: file, enabled: true });
const snapshot = () => ({
	tools: [tool('covered_tool'), tool('orphan_tool')],
	declaredTools: ['covered_tool'],
	commands: [{ name: 'skill:covered_skill', description: 'covered', source: 'skill', path: '/fixture/skills/covered/SKILL.md' }],
	skills: [skillRow('covered_skill', '/fixture/skills/covered/SKILL.md'), skillRow('orphan_skill', '/fixture/skills/orphan/SKILL.md')],
	shapeText: 'tools.covered_tool({})',
	catalogGroups: [{ work: 'covered work', tools: ['covered_tool'] }],
	reviews: [
		{ item: 'covered_tool', kind: 'tool', rule: 'Move covered_tool into the meta skill.', placement: '/fixture/skills/meta/SKILL.md', graph: { action: 'move', current: '/fixture/skills/old/SKILL.md', target: '/fixture/skills/meta/SKILL.md', route: '/fixture/skills/old/SKILL.md' } },
		{ item: 'covered_skill', kind: 'skill', rule: 'Retire covered_skill from the old category.', placement: 'meta-skill', graph: { action: 'retire', current: '/fixture/skills/covered/SKILL.md', target: 'meta-skill', route: '/fixture/skills/covered/SKILL.md' } },
	],
});
const pathOptions = { resolvePath: () => true };

test('ordinary audit ignores reviews for covered items and analyzes only uncovered gaps', () => {
	const input = snapshot();
	const before = JSON.stringify(input);
	const plan = audit.surfaceAuditPlanOf(input, { pathOptions });
	assert.equal(plan.tools.find((row) => row.name === 'covered_tool').analysis, null);
	assert.equal(plan.tools.find((row) => row.name === 'covered_tool').proposal, null);
	assert.equal(plan.skills.find((row) => row.name === 'covered_skill').analysis, null);
	assert.equal(plan.tools.find((row) => row.name === 'orphan_tool').analysis.graph.action, 'add');
	assert.equal(plan.skills.find((row) => row.name === 'orphan_skill').analysis.graph.action, 'add');
	assert.equal(JSON.stringify(input), before, 'the pure planner changed its input');
});

test('force audit carries covered and uncovered reviews including graph move and retire', () => {
	const plan = audit.surfaceAuditPlanOf(snapshot(), { scope: 'all', pathOptions });
	assert.equal(plan.tools.find((row) => row.name === 'covered_tool').analysis.graph.action, 'move');
	assert.equal(plan.skills.find((row) => row.name === 'covered_skill').analysis.graph.action, 'retire');
	assert.equal(plan.tools.find((row) => row.name === 'orphan_tool').analysis.graph.action, 'add');
	assert.equal(plan.skills.find((row) => row.name === 'orphan_skill').analysis.graph.action, 'add');
	const rendered = audit.renderSurfaceAuditPlan(plan);
	assert.match(rendered, /move/);
	assert.match(rendered, /retire/);
	assert.match(rendered, /add/);
});

test('force audit says a fitting current placement stands without restructuring', () => {
	const input = snapshot();
	input.reviews = [];
	const plan = audit.surfaceAuditPlanOf(input, { scope: 'all', pathOptions });
	const covered = plan.tools.find((row) => row.name === 'covered_tool');
	assert.equal(covered.analysis.graph.action, 'stand');
	assert.equal(covered.analysis.valid, true);
	assert.match(audit.renderSurfaceAuditPlan(plan), /stand/);
});
