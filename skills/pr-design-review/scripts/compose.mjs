// Composes one keyframe JPG per finding: a red PROBLEM card (the PR preview) and, when there is one,
// a green EXPECTED card (the prototype), each a screenshot with numbered boxes and a numbered notes list.
//
// node compose.mjs review.json --src <screenshots dir> --out <img dir> [--round <id|qa>]
// Writes <img dir>/qa<N>/<finding>.jpg, 1540px wide. Needs Playwright (npm i -D playwright, or a global install).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { args, loadReview, pickRound } from './lib.mjs';

const a = args();
if (!a._[0] || !a.src || !a.out) { console.error('usage: node compose.mjs review.json --src <dir> --out <img dir> [--round <id>]'); process.exit(1); }
const review = loadReview(a._[0]);
const round = pickRound(review, a.round);
const OUT = path.join(a.out, 'qa' + round.qa);
fs.mkdirSync(OUT, { recursive: true });

let chromium;
for (const base of [process.cwd() + '/package.json', import.meta.url]) {
  try { ({ chromium } = createRequire(base)('playwright')); break; } catch {}
}
if (!chromium) { console.error('Playwright not found. Run "npm i -D playwright" in the project, or install it globally.'); process.exit(1); }

const RED = '#D2323F', GREEN = '#2E8B57';
const W = 1540, PAD = 28, IMG_W = W - PAD * 2 - 2; // screenshot width inside a card

const dataUrl = (f) => {
  const p = path.resolve(a.src, f);
  return 'data:image/' + (/\.png$/i.test(f) ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(p).toString('base64');
};
const sizeOf = async (page, src) => page.evaluate((s) => new Promise((r) => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.src = s; }), src);

// A card. Coordinates (marks, crop) are in the screenshot's own pixels, or in "frame" when given
// (use frame when you measured on a resized copy of the screenshot).
async function card(page, c, pr) {
  const problem = c.kind === 'problem';
  const col = problem ? RED : GREEN;
  const label = c.label || (problem ? `PROBLEM · PR ${pr} PREVIEW` : 'EXPECTED · PROTOTYPE');
  const src = dataUrl(c.file);
  const frame = c.frame || (await sizeOf(page, src));
  const [cx0, cy0, cx1, cy1] = c.crop || [0, 0, frame[0], frame[1]];
  const dispW = Math.min(c.dispW || IMG_W, IMG_W);
  const k = dispW / (cx1 - cx0), h = (cy1 - cy0) * k;
  const marks = c.marks || [];
  const boxes = marks.map((m, i) => {
    const [x0, y0, x1, y1] = m.box.map((v, j) => v - (j % 2 ? cy0 : cx0));
    const n = m.n ?? i + 1;
    const mx = Math.min(x1 * k, dispW - 22), my = Math.max(y0 * k, 22);
    return `<div class="box" style="left:${x0 * k}px;top:${y0 * k}px;width:${(x1 - x0) * k}px;height:${(y1 - y0) * k}px;border-color:${col}"></div>
      <div class="mk" style="left:${mx - 18}px;top:${my - 18}px;background:${col}">${n}</div>`;
  }).join('');
  const list = (c.notes || []).map((t, i) => `<li><span class="ln" style="background:${col}">${marks[i]?.n ?? i + 1}</span><span>${t}</span></li>`).join('');
  return `<section class="card">
    <div class="head"><span class="tag" style="background:${col}">${label}</span><span class="tt">${c.title}</span></div>
    <div class="shotwrap"><div class="shot" style="width:${dispW}px;height:${h}px"><img src="${src}" style="position:absolute;left:${-cx0 * k}px;top:${-cy0 * k}px;width:${frame[0] * k}px;height:${frame[1] * k}px">${boxes}</div></div>
    ${list ? `<ol class="notes">${list}</ol>` : ''}</section>`;
}

const CSS = `*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;background:#fff;font-family:Roboto,-apple-system,Helvetica,Arial,sans-serif;color:#1F1D25;padding:${PAD}px ${PAD}px 4px}
.card{border:1px solid #E3E1E8;border-radius:14px;overflow:hidden;margin-bottom:26px;background:#FBFBFC}
.head{display:flex;align-items:center;gap:18px;padding:16px 20px;border-bottom:1px solid #E3E1E8}
.tag{color:#fff;font-weight:700;letter-spacing:.06em;font-size:17px;padding:7px 12px;border-radius:5px;white-space:nowrap}
.tt{font-size:21px}
.shotwrap{background:#EEEDF2;display:flex;justify-content:center}
.shot{position:relative;overflow:hidden;background:#fff}
.shot img{display:block}
.box{position:absolute;border:3px solid;border-radius:6px}
.mk{position:absolute;width:36px;height:36px;border-radius:50%;color:#fff;font-weight:700;font-size:19px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.3)}
.notes{list-style:none;padding:14px 20px 16px;border-top:1px solid #E3E1E8}
.notes li{display:flex;gap:14px;align-items:flex-start;font-size:20px;line-height:1.4;padding:5px 0}
.ln{flex:none;width:30px;height:30px;border-radius:50%;color:#fff;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;margin-top:1px}`;

const launch = async () => { try { return await chromium.launch({ channel: 'chrome' }); } catch { return chromium.launch(); } };
const browser = await launch();
const page = await browser.newPage({ viewport: { width: W, height: 800 }, deviceScaleFactor: 1 });
const only = a.only ? String(a.only).split(',').map(Number) : null;
const done = {};
for (const [i, f] of round.findings.entries()) {
  const n = i + 1;
  if (only && !only.includes(n)) continue;
  await page.setContent('<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap"></head><body></body></html>');
  const cards = [];
  for (const c of f.cards) cards.push(await card(page, { title: f.title, ...c }, round.pr));
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap"><style>${CSS}</style></head><body>${cards.join('')}</body></html>`);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  const file = path.join(OUT, `${n}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 88, fullPage: true });
  done[n] = await page.evaluate(() => document.documentElement.scrollHeight);
}
await browser.close();
console.log('wrote', OUT, JSON.stringify(done));
