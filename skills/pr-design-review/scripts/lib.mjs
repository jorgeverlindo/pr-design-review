// Shared helpers for the pr-design-review scripts.
import fs from 'node:fs';

export const COLORS = { works: '#2E8B57', diff: '#E17613', broken: '#D2323F', pm: '#0E8A8A', opt: '#686576' };
export const KIND = { diff: 'Built differently', broken: 'Broken flow', pm: 'Needs PM input', opt: 'Optional' };
// Tag added to the GitHub heading for findings that are not a plain fix.
export const TAG = { diff: '', broken: '', pm: ' (needs PM input)', opt: ' (optional)' };

export function args(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) out[a.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    else out._.push(a);
  }
  return out;
}

export function loadReview(file) {
  const r = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!r.ticket || !Array.isArray(r.rounds) || !r.rounds.length) throw new Error('review.json needs "ticket" and at least one entry in "rounds"');
  r.slug = r.slug || r.ticket.toLowerCase();
  r.rounds.forEach((rd, i) => {
    rd.qa = rd.qa || i + 1;
    rd.id = String(rd.id || rd.pr);
    for (const [k, f] of rd.findings.entries()) {
      if (!KIND[f.kind]) throw new Error(`round ${rd.id}, finding ${k + 1}: kind must be one of ${Object.keys(KIND).join(', ')}`);
      for (const key of ['area', 'title', 'what', 'proto', 'ticket', 'todo']) if (!f[key]) throw new Error(`round ${rd.id}, finding ${k + 1}: missing "${key}"`);
      if (!f.cards?.length) throw new Error(`round ${rd.id}, finding ${k + 1}: needs at least one card`);
    }
  });
  return r;
}

export function pickRound(r, id) {
  if (!id) return r.rounds[r.rounds.length - 1];
  const rd = r.rounds.find((x) => x.id === String(id) || String(x.qa) === String(id));
  if (!rd) throw new Error(`no round "${id}" in review.json`);
  return rd;
}

// "Optional: x" / "Prototype: x" -> "X". Titles should not carry these prefixes; the kind and card label already say it.
export const clean = (s) => { const t = s.replace(/^(Optional|Prototype|Expected|Problem): /i, ''); return t[0].toUpperCase() + t.slice(1); };

// Width and height of a JPEG (SOF marker) or PNG (IHDR).
export function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b[0] === 0x89 && b[1] === 0x50) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error('cannot read image size: ' + file);
}
