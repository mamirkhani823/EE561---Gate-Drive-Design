/* deck.js — minimal offline slide engine (keyboard, build steps, notes + clock, overview, zoom, themes).
 * Slides: <section class="slide" data-title=".." data-min="2" id="s-xyz">. Build steps: any element with
 * class "step" and data-s="1..n" (shown when the step counter reaches n). Interactive slides register
 * hooks: Deck.hook('s-xyz', {enter(el){}, step(n,el){}, leave(el){}}).
 */
(function () {
  'use strict';
  const deck = document.getElementById('deck');
  const slides = Array.from(deck.querySelectorAll('section.slide'));
  const hooks = {};
  let cur = 0, stepN = 0, t0 = Date.now(), slideT0 = Date.now();
  const W = 1600, H = 900;

  // chrome: footer + numbering
  const total = slides.length;
  slides.forEach((s, i) => {
    const f = document.createElement('div'); f.className = 'chrome';
    const sec = s.dataset.section || '';
    f.innerHTML = `<span>EE561 · Gate Drive Design · M. Amirkhani</span><span>${sec}</span><span>${i + 1} / ${total}</span>`;
    s.appendChild(f);
    if (!s.id) s.id = 's' + (i + 1);
  });
  const prog = document.getElementById('progress');

  function fit() {
    const sc = Math.min(window.innerWidth / W, window.innerHeight / H);
    deck.style.transform = `scale(${sc})`;
  }
  window.addEventListener('resize', fit); fit();

  function maxStep(s) { let m = 0; s.querySelectorAll('.step').forEach(e => m = Math.max(m, +e.dataset.s || 1)); return Math.max(m, +(s.dataset.steps || 0)); }
  function applySteps(s, n) {
    s.querySelectorAll('.step').forEach(e => {
      const k = +e.dataset.s || 1;
      e.classList.toggle('shown', k <= n);
      if (e.dataset.until) e.classList.toggle('dim', n > +e.dataset.until);
    });
    const h = hooks[s.id]; if (h && h.step) try { h.step(n, s); } catch (e) { console.error(e); }
  }
  function show(i, n = 0) {
    i = Math.max(0, Math.min(total - 1, i));
    const old = slides[cur];
    if (old && i !== cur) { old.classList.remove('active'); const h = hooks[old.id]; if (h && h.leave) try { h.leave(old); } catch (e) { console.error(e); } }
    const changed = i !== cur || !slides[i].classList.contains('active');
    cur = i; stepN = n;
    const s = slides[cur];
    s.classList.add('active');
    if (changed) { slideT0 = Date.now(); const h = hooks[s.id]; if (h && h.enter) try { h.enter(s); } catch (e) { console.error(e); } if (window.TeX) { TeX.typeset(s); TeX.italicSymbols(s); } }
    applySteps(s, stepN);
    prog.style.width = (100 * (cur + 1) / total) + '%';
    location.hash = '#' + (cur + 1);
    renderNotes();
  }
  function next() { const m = maxStep(slides[cur]); if (stepN < m) { stepN++; applySteps(slides[cur], stepN); } else if (cur < total - 1) show(cur + 1, 0); }
  function prev() { if (stepN > 0) { stepN--; applySteps(slides[cur], stepN); } else if (cur > 0) { const p = cur - 1; show(p, maxStep(slides[p])); } }

  // notes panel
  const notes = document.getElementById('notes');
  function fmt(ms) { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  function planned(i) { let m = 0; for (let k = 0; k < i; k++) m += +(slides[k].dataset.min || 0); return m; }
  function renderNotes() {
    if (!notes.classList.contains('on')) return;
    const s = slides[cur]; const n = s.querySelector('aside.notes');
    notes.innerHTML = `<span class="clock">slide ${fmt(Date.now() - slideT0)} / ${s.dataset.min || '–'} min · total ${fmt(Date.now() - t0)} · plan @ ${planned(cur).toFixed(1)} min</span>
      <b>${cur + 1}. ${s.dataset.title || ''}</b> — step ${stepN}/${maxStep(s)}${n ? n.innerHTML : ''}`;
  }
  setInterval(renderNotes, 1000);

  // overview
  const ov = document.getElementById('overview');
  function buildOverview() {
    ov.innerHTML = slides.map((s, i) => `<div class="ov ${i === cur ? 'cur' : ''}" data-i="${i}"><b>${i + 1}. ${s.dataset.title || ''}</b>${s.dataset.section || ''} · ${s.dataset.min || 0} min</div>`).join('');
    ov.querySelectorAll('.ov').forEach(d => d.onclick = () => { ov.classList.remove('on'); show(+d.dataset.i, 0); });
  }

  let numBuf = '';
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
    const k = e.key;
    if (/^[0-9]$/.test(k)) { numBuf += k; return; }
    if (k === 'Enter' && numBuf) { show(+numBuf - 1, 0); numBuf = ''; return; }
    numBuf = '';
    if (['ArrowRight', ' ', 'PageDown', 'ArrowDown'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') show(0); else if (k === 'End') show(total - 1);
    else if (k === 'n' || k === 'N') { notes.classList.toggle('on'); renderNotes(); }
    else if (k === 'o' || k === 'O') { buildOverview(); ov.classList.toggle('on'); }
    else if (k === 'f' || k === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); }
    else if (k === 'd' || k === 'D') { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; const h = hooks[slides[cur].id]; if (h && h.enter) h.enter(slides[cur]); applySteps(slides[cur], stepN); }
    else if (k === 'b' || k === 'B') document.getElementById('black').classList.toggle('on');
    else if (k === 't' || k === 'T') { t0 = Date.now(); slideT0 = Date.now(); }
    else if (k === 'Escape') { ov.classList.remove('on'); document.getElementById('zoom').classList.remove('on'); }
    else if (k === 'p' || k === 'P') { const h = hooks[slides[cur].id]; if (h && h.play) h.play(); }
    else if (k === 'r' || k === 'R') { const h = hooks[slides[cur].id]; if (h && h.reset) h.reset(); }
  });
  // click on empty slide area advances; controls don't
  deck.addEventListener('click', e => {
    if (e.target.closest('input,button,select,a,label,.ctrl,.plotbox,.noadv,svg,.case,textarea')) return;
    next();
  });
  // zoom figures
  deck.addEventListener('dblclick', e => {
    const fig = e.target.closest('.zoomable'); if (!fig) return;
    const z = document.getElementById('zoom'); z.innerHTML = ''; const c = fig.cloneNode(true); c.style.width = '88vw'; c.style.height = 'auto'; z.appendChild(c); z.classList.add('on');
  });
  document.getElementById('zoom').onclick = () => document.getElementById('zoom').classList.remove('on');
  // touch
  let tx = null;
  document.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  document.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 60) (dx < 0 ? next : prev)(); tx = null; });
  document.getElementById('prevb').onclick = prev; document.getElementById('nextb').onclick = next;

  // ---------- index: contents slide grid + slide-out panel ----------
  function groups() { const g = []; slides.forEach((s, i) => { const sec = s.dataset.section || 'Opening'; let last = g[g.length - 1]; if (!last || last.sec !== sec) g.push(last = { sec, items: [] }); last.items.push({ i, t: (s.dataset.title || ('Slide ' + (i + 1))).replace(/ \(optional\)$/, ''), min: +(s.dataset.min || 0) }); }); return g; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  const toc = document.getElementById('tocGrid');
  if (toc) {
    toc.innerHTML = groups().map(g => { const bk = g.sec === 'Backup'; return `<div class="card tight tocg${bk ? ' tocb' : ''}"><div class="kicker" style="font-size:14px">${esc(g.sec)}</div>${g.items.map(x => `<a class="tocl" data-i="${x.i}"><span>${x.i + 1}</span>${esc(x.t)}${x.min === 0 && !bk ? ' <em>(optional)</em>' : ''}</a>`).join('')}</div>`; }).join('');
    toc.querySelectorAll('.tocl').forEach(a => a.onclick = e => { e.stopPropagation(); show(+a.dataset.i, 0); });
  }
  const idx = document.getElementById('indexPanel');
  function buildIndex() {
    idx.innerHTML = `<div class="ixhead">Index <a href="../lecture-notes/index.html#n${cur + 1}" target="_blank" style="font-size:13px;color:#ff9aa4;font-weight:600;margin-left:auto;margin-right:12px">lecture notes ↗</a><button class="ixclose" title="close (Esc)">×</button></div>` + groups().map(g => `<div class="ixsec">${esc(g.sec)}</div>${g.items.map(x => `<a class="ixl ${x.i === cur ? 'cur' : ''}" data-i="${x.i}"><span>${x.i + 1}</span>${esc(x.t)}</a>`).join('')}`).join('');
    idx.querySelectorAll('.ixl').forEach(a => a.onclick = () => { show(+a.dataset.i, 0); idx.classList.remove('on'); });
    idx.querySelector('.ixclose').onclick = () => idx.classList.remove('on');
  }
  function toggleIndex() { if (!idx.classList.contains('on')) buildIndex(); idx.classList.toggle('on'); }
  document.getElementById('indexBtn').onclick = e => { e.stopPropagation(); toggleIndex(); };
  document.addEventListener('keydown', e => { if ((e.key === 'i' || e.key === 'I') && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) toggleIndex(); if (e.key === 'Escape') idx.classList.remove('on'); });

  window.Deck = { hook: (id, h) => { hooks[id] = h; if (slides[cur] && slides[cur].id === id && h.enter) { h.enter(slides[cur]); applySteps(slides[cur], stepN); } }, show, next, prev, get cur() { return cur; }, get step() { return stepN; } };
  const start = parseInt((location.hash || '#1').slice(1), 10) || 1;
  requestAnimationFrame(() => show(start - 1, 0));
})();
