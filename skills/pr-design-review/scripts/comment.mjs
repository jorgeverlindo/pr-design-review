// Writes the GitHub review comment (Markdown) for one round, items in order, each with its keyframe.
// The person writes the intro above the first "---"; this file starts at that line.
//
// node comment.mjs review.json --img-url <public base URL of the img dir> --out comment.md [--round <id|qa>]
//   e.g. --img-url https://my-prototype.vercel.app/qa/ctg-12/img
//   Without a public URL, pass --img-url UPLOAD: the img tags get a placeholder to replace with the
//   GitHub attachment URLs after the images are dropped into the comment box.
import fs from 'node:fs';
import { args, loadReview, pickRound, clean, TAG } from './lib.mjs';

const a = args();
if (!a._[0] || !a['img-url'] || !a.out) { console.error('usage: node comment.mjs review.json --img-url <url> --out comment.md [--round <id>]'); process.exit(1); }
const review = loadReview(a._[0]);
const rd = pickRound(review, a.round);
const base = String(a['img-url']).replace(/\/$/, '');

let out = '---\n\n';
rd.findings.forEach((f, i) => {
  const n = i + 1, nn = String(n).padStart(2, '0');
  out += `### ${n}. ${clean(f.title)}${TAG[f.kind]}\n\n`;
  out += `**What happens:** ${f.what}\n\n**In the prototype:** ${f.proto}\n\n**The ticket:** ${f.ticket}\n\n**What to do:** ${f.todo}\n\n`;
  const src = base === 'UPLOAD' ? `UPLOAD-qa${rd.qa}-${n}.jpg` : `${base}/qa${rd.qa}/${n}.jpg`;
  out += `<img width="1050" alt="finding-${nn}" src="${src}" />\n\n`;
  for (const c of f.cards) {
    const lab = c.kind === 'problem' ? 'Problem' : 'Expected';
    if (!c.notes?.length) continue;
    out += `**${lab}: ${clean(c.title || f.title)}**\n` + c.notes.map((t, k) => `${(c.marks?.[k]?.n) ?? k + 1}. ${t}`).join('\n') + '\n\n';
  }
  out += '---\n\n';
});
fs.writeFileSync(a.out, out.trimEnd() + '\n');
console.log('wrote', a.out, out.length, 'characters');
