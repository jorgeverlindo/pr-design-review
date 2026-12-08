// Builds the published QA page: header with legend and version picker, findings list on the left,
// annotated keyframes on the right (click to zoom), and Not tested / Works / Notes under the list.
// Every round in review.json is a version in the picker; the latest opens by default (?v=<id> picks one).
//
// node build-page.mjs review.json --img <img dir on disk> --img-base <url path of that dir> --out <index.html>
//   e.g. --img public/qa/ctg-12/img --img-base /qa/ctg-12/img --out public/qa/ctg-12/index.html
//   For an Artifact, publish the page with its images as files and use a relative base: --img-base img
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { args, loadReview, imageSize, COLORS as C, KIND } from './lib.mjs';

const a = args();
if (!a._[0] || !a.img || !a['img-base'] || !a.out) { console.error('usage: node build-page.mjs review.json --img <dir> --img-base <url> --out <index.html>'); process.exit(1); }
const review = loadReview(a._[0]);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const head = fs.readFileSync(path.join(HERE, '../assets/page-head.html'), 'utf8').replace('__TITLE__', `${review.ticket} Design Review`);
const latest = review.rounds[review.rounds.length - 1];
const li = (arr) => (arr?.length ? '<ul>' + arr.map((x) => `<li>${x}</li>`).join('') + '</ul>' : '<ul><li>None.</li></ul>');
const ZOOM = '<span class="zbtn" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/></svg>Zoom</span>';

let rows = '', figs = '', ends = '', legends = '', opts = '';
for (const rd of review.rounds) {
  const F = rd.findings;
  F.forEach((f, i) => {
    const n = i + 1, key = `${rd.id}-${n}`;
    rows += `<li><a class="row" href="#f${key}" data-n="${key}" data-in="${rd.id}">
      <span class="num" style="background:${C[f.kind]}">${n}</span>
      <span class="body"><span><span class="kind" style="color:${C[f.kind]}">${KIND[f.kind]}</span><span class="area"> · ${f.area}</span></span>
      <strong>${f.title}</strong>
      <span class="pt"><b>What happens:</b> ${f.what}</span>
      <span class="pt"><b>In the prototype:</b> ${f.proto}</span>
      <span class="pt"><b>The ticket:</b> ${f.ticket}</span>
      <span class="pt"><b>What to do:</b> ${f.todo}</span></span></a></li>`;
    const file = path.join(a.img, `qa${rd.qa}`, `${n}.jpg`);
    if (!fs.existsSync(file)) throw new Error('missing keyframe ' + file + ' (run compose.mjs first)');
    const { w, h } = imageSize(file);
    figs += `<figure class="screen" id="f${key}">
      <figcaption><span class="num" style="background:${C[f.kind]}">${n}</span><span>${f.title}</span></figcaption>
      <button type="button" class="zoom" aria-label="Enlarge finding ${n}"><img src="${a['img-base']}/qa${rd.qa}/${n}.jpg" width="1100" height="${Math.round(h * 1100 / w)}"${n > 1 ? ' loading="lazy"' : ''} alt="Finding ${n}: the PR ${rd.pr} preview, then the expected screen, with numbered notes">${ZOOM}</button>
    </figure>`;
  });
  ends += `<div class="endv" data-only="${rd.id}"><h3>Not tested</h3>${li(rd.notTested)}<h3>Works</h3>${li(rd.works)}<h3>Notes</h3>${li(rd.notes)}</div>`;
  const counts = [['works', 'Works', rd.works?.length || 0], ...Object.keys(KIND).map((k) => [k, KIND[k], F.filter((f) => f.kind === k).length])].filter(([k, , n]) => n || k !== 'opt');
  legends += `<div class="legend" data-only="${rd.id}">${counts.map(([k, l, n]) => `<span class="lg"><span class="sw" style="background:${C[k]}"></span><b>${n}</b> ${l}</span>`).join('')}</div>`;
  opts = `<li class="grp" role="presentation">QA ${rd.qa} · ${rd.date}</li>
      <li role="option" data-v="${rd.id}" data-label="PR ${rd.pr}" data-sub="QA ${rd.qa} · ${review.ticket}" data-count="${F.length}">PR ${rd.pr}<small>${review.ticket}${rd.sub ? ' · ' + rd.sub : ''}</small></li>` + opts; // newest first
}

const body = `<div class="page">
<header>
  <div class="eyebrow"><span>${review.ticket}${review.ticketTitle ? ' · ' + review.ticketTitle : ''}</span></div>
  <h1><span id="h1t">PR ${latest.pr} Design Review</span></h1>
  <div class="bar">
  ${legends}
  <div class="pick" id="pick">
    <button type="button" class="pick-btn" id="pickBtn" aria-haspopup="listbox" aria-expanded="false" aria-controls="pickMenu"><span class="lab">Version</span><span class="val" id="pickVal"></span><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg></button>
    <ul class="pick-menu" id="pickMenu" role="listbox" aria-label="Version" hidden>
      ${opts}
    </ul>
  </div>
  </div>
</header>
<div class="panes">
  <nav class="pane" aria-label="Findings">
    <h2 id="fcount">Findings · ${latest.findings.length}</h2>
    <ol class="list">${rows}</ol>
    <div class="end">${ends}</div>
  </nav>
  <section class="pane" id="right" aria-label="Annotated screens">
    <h2>Annotated screens · red = preview, green = expected</h2>
    <div class="screens">${figs}</div>
  </section>
</div>
</div>
`;

const js = `<dialog class="big" id="big" aria-labelledby="bigt"><div class="bighead"><span class="num" id="bign"></span><span class="t" id="bigt"></span><button type="button" class="close" id="bigx" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bigbody"><img id="bigi" alt=""></div></dialog>
<script>
(function () {
  var dlg = document.getElementById('big'), opener = null;
  var close = function () { dlg.classList.remove('in'); setTimeout(function () { dlg.close(); if (opener) opener.focus(); }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220); };
  document.querySelectorAll('.zoom').forEach(function (b) {
    b.addEventListener('click', function () {
      var cap = b.closest('.screen').querySelector('figcaption'), n = cap.querySelector('.num');
      opener = b;
      document.getElementById('bigi').src = b.querySelector('img').src;
      document.getElementById('bigi').alt = b.querySelector('img').alt;
      document.getElementById('bign').textContent = n.textContent; document.getElementById('bign').style.background = n.style.background;
      document.getElementById('bigt').textContent = cap.querySelector('span:last-child').textContent;
      dlg.querySelector('.bigbody').scrollTop = 0;
      dlg.showModal();
      requestAnimationFrame(function () { dlg.classList.add('in'); });
    });
  });
  document.getElementById('bigx').addEventListener('click', close);
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
})();
(function () {
  var right = document.getElementById('right');
  var allRows = [].slice.call(document.querySelectorAll('.row'));
  var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = null;
  var has = function (el, attr, v) { return (el.getAttribute(attr) || '').split(' ').indexOf(v) > -1; };
  var rows = function () { return allRows.filter(function (r) { return has(r, 'data-in', cur); }); };
  var fig = function (r) { return document.getElementById('f' + r.dataset.n); };
  var setOn = function (n) { allRows.forEach(function (r) { r.classList.toggle('on', r.dataset.n === String(n)); }); };
  var queued = false, lockUntil = 0;
  allRows.forEach(function (r) {
    r.addEventListener('click', function (e) {
      e.preventDefault();
      setOn(r.dataset.n); lockUntil = Date.now() + 1200;
      if (right.scrollHeight <= right.clientHeight + 2) fig(r).scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
      else right.scrollTo({ top: fig(r).offsetTop - 48, behavior: smooth ? 'smooth' : 'auto' });
    });
  });
  right.addEventListener('scroll', function () {
    if (queued) return; queued = true;
    requestAnimationFrame(function () {
      queued = false;
      if (Date.now() < lockUntil) return;
      var rs = rows(), top = right.scrollTop + 60, on = rs[0] && rs[0].dataset.n;
      rs.forEach(function (r) { if (fig(r).offsetTop <= top) on = r.dataset.n; });
      setOn(on);
    });
  }, { passive: true });

  var btn = document.getElementById('pickBtn'), menu = document.getElementById('pickMenu'), val = document.getElementById('pickVal');
  var opts = [].slice.call(menu.querySelectorAll('[role="option"]'));
  var VERSIONS = opts.map(function (o) { return o.dataset.v; });
  var setVersion = function (v, push) {
    cur = v;
    document.querySelectorAll('[data-only]').forEach(function (el) { el.hidden = !has(el, 'data-only', v); });
    allRows.forEach(function (r) { var hide = !has(r, 'data-in', v); r.parentNode.hidden = hide; fig(r).hidden = hide; });
    var o = opts.filter(function (x) { return x.dataset.v === v; })[0];
    opts.forEach(function (x) { x.setAttribute('aria-selected', String(x === o)); });
    val.innerHTML = o.dataset.label + '<small>' + o.dataset.sub + '</small>';
    document.getElementById('h1t').textContent = o.dataset.label + ' Design Review';
    document.getElementById('fcount').textContent = 'Findings · ' + o.dataset.count;
    if (push) { var u = new URL(location.href); u.searchParams.set('v', v); history.replaceState(null, '', u); }
    right.scrollTop = 0; document.querySelector('nav.pane').scrollTop = 0;
    if (rows()[0]) setOn(rows()[0].dataset.n);
  };
  var hi = -1;
  var highlight = function (i) { hi = (i + opts.length) % opts.length; opts.forEach(function (x, k) { x.classList.toggle('cur', k === hi); }); opts[hi].scrollIntoView({ block: 'nearest' }); };
  var openMenu = function () { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); highlight(Math.max(0, VERSIONS.indexOf(cur))); };
  var closeMenu = function (focus) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); opts.forEach(function (x) { x.classList.remove('cur'); }); if (focus) btn.focus(); };
  btn.addEventListener('click', function () { if (menu.hidden) openMenu(); else closeMenu(); });
  btn.addEventListener('keydown', function (e) {
    if (menu.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); openMenu(); return; }
    if (menu.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); highlight(hi + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); highlight(hi - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setVersion(opts[hi].dataset.v, true); closeMenu(true); }
    else if (e.key === 'Escape' || e.key === 'Tab') closeMenu(e.key === 'Escape');
  });
  opts.forEach(function (o) { o.addEventListener('click', function () { setVersion(o.dataset.v, true); closeMenu(true); }); });
  document.addEventListener('click', function (e) { if (!menu.hidden && !document.getElementById('pick').contains(e.target)) closeMenu(); });
  var asked = new URLSearchParams(location.search).getAll('v').pop();
  setVersion(VERSIONS.indexOf(asked) > -1 ? asked : VERSIONS[0], false);
})();
</script>
</html>`;

fs.mkdirSync(path.dirname(a.out), { recursive: true });
fs.writeFileSync(a.out, head + body + js);
console.log('wrote', a.out);
