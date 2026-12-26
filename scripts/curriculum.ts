/** Writes docs/CURRICULUM.md from the app's own content, so the list can never drift from the app. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { CONCEPTS, LESSONS, WORLDS } from '../src/content';
import { FORMULAS, INTERVIEW, PAPERS, PROJECTS } from '../src/content/resources';

const byId = new Map(CONCEPTS.map(c => [c.id, c]));
const steps = LESSONS.flatMap(l => l.steps), quiz = steps.filter(s => s.k !== 'learn');
const labs = steps.filter(s => s.k === 'lab').length;
const cell = (s: string) => s.replace(/\|/g, '\\|');
const out: string[] = [
  '# The full curriculum', '',
  `Everything Computey teaches, in order: **${WORLDS.length} worlds, ${WORLDS.reduce((a, w) => a + w.units.length, 0)} units, ${LESSONS.length} lessons, ${CONCEPTS.length} concepts, ${quiz.length} hand-written exercises** (${labs} of them hands-on labs), plus generated ones that change every time.`, '',
  'This file is generated from the app’s content. To update it, run `npm run curriculum`.', '',
  '| # | World | What it covers | Lessons | Concepts |', '|---|---|---|---|---|',
  ...WORLDS.map((w, i) => { const ls = w.units.flatMap(u => u.lessons); return `| ${i + 1} | [${w.name}](#${`${i + 1}-${w.name}`.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-')}) | ${cell(w.tag)} | ${ls.length} | ${ls.reduce((a, l) => a + l.concepts.length, 0)} |`; }), '',
];
WORLDS.forEach((w, i) => {
  out.push(`## ${i + 1} ${w.name}`, '', `*${w.tag}*`, '');
  for (const u of w.units) {
    out.push(`### ${u.name}`, '', u.blurb, '', '| Lesson | Goal | Concepts |', '|---|---|---|');
    for (const l of u.lessons) out.push(`| ${cell(l.name)} | ${cell(l.goal)} | ${l.concepts.map(c => cell(byId.get(c)!.term)).join(', ') || '(practice)'} |`);
    out.push('');
  }
});
out.push('## Beyond the lessons', '', `### ${PROJECTS.length} portfolio projects`, '', ...PROJECTS.map(p => `- **${p.name}** (${p.after.toLowerCase()}): ${p.pitch}`), '', `### ${PAPERS.length} landmark papers`, '', ...PAPERS.map(p => `- [${p.title}](${p.url}), ${p.by}, ${p.year}`), '', `### Also inside`, '', `- ${INTERVIEW.length} interview questions with answers`, `- ${FORMULAS.reduce((a, g) => a + g.items.length, 0)} formulas with plain-English explanations`, '');
mkdirSync('docs', { recursive: true });
writeFileSync('docs/CURRICULUM.md', out.join('\n'));
console.log(out[2]);
