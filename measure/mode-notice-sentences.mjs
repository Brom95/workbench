#!/usr/bin/env bun
// Row support for the-notice-says-what-it-did-to-the-declared-set: what the machine's own sessions were actually
// told about their declared tools. Every mode notice in every session transcript is read, and its finding-call
// sentence is paired with the surface counts printed in the same message - the pair is what says whether the
// claim can be told apart from its opposite.
//
//   bun run measure/mode-notice-sentences.mjs
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const root = "~/.pi/agent/sessions";
const files = [];
const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) { walk(join(d, e.name)); continue; } if (e.name.endsWith('.jsonl')) files.push(join(d, e.name)); } };
walk(root);
const rows = [];
for (const path of files) {
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (!line.includes('codemode-only tool mode')) continue;
    let entry;
    try { entry = JSON.parse(line); } catch { continue; }
    const msg = entry.message || entry;
    const text = Array.isArray(msg.content) ? msg.content.map((b) => String(b.text || '')).join('') : String(msg.content || '');
    if (!text.includes('codemode-only tool mode')) continue;
    const counts = text.match(/registered (\d+), declared to the model (\d+), hidden (\d+)/);
    rows.push({
      when: String(entry.timestamp || msg.timestamp || ''),
      session: path.split('/').pop().slice(-40, -6),
      withdrawn: text.includes('was withdrawn from'),
      kept: text.includes('is still declared'),
      notDeclared: text.includes('is not declared to this session'),
      keptForProbe: text.includes('WORKBENCH_KEEP_FINDING_CALL asked for it'),
      namesIt: text.includes('still name tool_search'),
      omitsIt: text.includes('do not name tool_search'),
      reg: counts ? counts[1] : '?',
      declared: counts ? counts[2] : '?',
      hidden: counts ? counts[3] : '?',
    });
  }
}
rows.sort((a, b) => String(a.when) < String(b.when) ? -1 : 1);
// Four states, the shape the notice prints since the-notice-says-what-it-did-to-the-declared-set, plus the two
// older shapes the machine's transcripts still carry from before it.
const key = (r) => r.withdrawn ? 'withdrawn' : r.notDeclared ? 'not-declared' : r.keptForProbe ? 'kept-for-probe' : 'still-declared (refused or the older wording)';
const tally = new Map();
for (const r of rows) { const k = key(r) + ' declared=' + r.declared; tally.set(k, (tally.get(k) || 0) + 1); }
const named = rows.filter((r) => r.namesIt).length;
const omitted = rows.filter((r) => r.omitsIt).length;
console.log('notices: ' + rows.length);
for (const [k, v] of [...tally.entries()].sort()) console.log('  ' + k + ' -> ' + v);
console.log('outcome clause - names the call: ' + named + ', does not name it: ' + omitted + ' (0 of either means no session has run on the new composition yet)');
console.log('last six:');
for (const r of rows.slice(-6)) console.log('  ' + r.when.slice(0, 19) + ' ' + key(r) + ' registered ' + r.reg + ' declared ' + r.declared + ' hidden ' + r.hidden);