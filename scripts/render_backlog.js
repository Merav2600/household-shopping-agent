'use strict';
// מייצר את docs/BACKLOG.md מ-docs/tickets.json (מקור האמת). הרצה: npm run backlog
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'tickets.json'), 'utf8'));

const lines = [
  '# BACKLOG',
  '',
  '> נוצר אוטומטית מ-`docs/tickets.json` (`npm run backlog`). אל תערכו ידנית.',
  `> ${data.tickets.length} כרטיסים · ${data.milestones.length} Milestones. כל כרטיס הוא Issue ב-GitHub Project.`,
  '> הכרטיסים מסומנים `קוד ראשוני קיים` כשהמימוש הראשוני כבר בריפו; הכרטיס הוא לבדיקה, הקשחה וחיבור.',
  '',
];

let n = 0;
for (const ms of data.milestones) {
  lines.push(`## ${ms.title}`, '', ms.description, '');
  const items = data.tickets.filter((t) => t.milestone === ms.title);
  if (items.length === 0) lines.push('_אין כרטיסים עדיין._', '');
  for (const t of items) {
    n += 1;
    lines.push(
      `### ${t.title}`,
      '',
      `- **Milestone:** ${t.milestone} · **Labels:** ${t.labels.join(', ')}${t.initial_code ? ' · **קוד ראשוני קיים**' : ''}`,
      `- **Why:** ${t.why}`,
      '- **Done when:**',
      ...t.done_when.map((d) => `  - ${d}`),
      `- **Test:** ${t.test}`,
      `- **Out of scope:** ${t.out_of_scope}`,
      '',
    );
  }
}

fs.writeFileSync(path.join(root, 'docs', 'BACKLOG.md'), lines.join('\n'));
console.log(`docs/BACKLOG.md נוצר (${n} כרטיסים).`);
