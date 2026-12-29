'use strict';
// יוצר Milestones, Labels ו-Issues ב-GitHub מ-docs/tickets.json בעזרת GitHub CLI (gh).
//
//   node scripts/create_issues.js --dry-run              רק מדפיס מה ייווצר
//   node scripts/create_issues.js --repo OWNER/NAME      יוצר בפועל (דורש gh מחובר: gh auth login)
//
// ללא --dry-run הסקריפט כותב ל-GitHub. הריצו אותו פעם אחת בלבד, אחרת ייווצרו כפילויות.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const repoIdx = args.indexOf('--repo');
const repo = repoIdx >= 0 ? args[repoIdx + 1] : null;
if (!dryRun && !repo) {
  console.error('חסר --repo OWNER/NAME (או --dry-run).');
  process.exit(2);
}

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'tickets.json'), 'utf8'));

const gh = (ghArgs) => (dryRun ? console.log(`gh ${ghArgs.join(' ')}`) : execFileSync('gh', ghArgs, { stdio: 'inherit' }));

function body(t) {
  return [
    `**Why:** ${t.why}`,
    '',
    '**Done when:**',
    ...t.done_when.map((d) => `- [ ] ${d}`),
    '',
    `**Test:** ${t.test}`,
    '',
    `**Out of scope:** ${t.out_of_scope}`,
    t.initial_code ? '\n_קוד ראשוני קיים בריפו; הכרטיס לבדיקה, הקשחה וחיבור._' : '',
  ].join('\n');
}

const labels = [...new Set(data.tickets.flatMap((t) => t.labels).concat('bug'))];
for (const l of labels) gh(['label', 'create', l, '--force', ...(repo ? ['--repo', repo] : [])]);

for (const m of data.milestones) {
  gh(['api', `repos/${repo || 'OWNER/NAME'}/milestones`, '-f', `title=${m.title}`, '-f', `description=${m.description}`]);
}

for (const t of data.tickets) {
  gh([
    'issue', 'create',
    ...(repo ? ['--repo', repo] : []),
    '--title', t.title,
    '--body', body(t),
    '--milestone', t.milestone,
    ...t.labels.flatMap((l) => ['--label', l]),
  ]);
}
console.log(dryRun ? `\n(dry-run) ${data.tickets.length} Issues לא נוצרו בפועל.` : `\nנוצרו ${data.tickets.length} Issues.`);
