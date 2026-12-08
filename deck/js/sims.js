/* sims.js — slide hooks: every interactive figure of the deck. Uses GDSim (physics) and Kit (plots). */
(function () {
  'use strict';
  const G = window.GDSim, K = window.Kit, E = G.eng;
  const TEACH = { Ls: 0.5e-9, Rloop: 2.5, Ld: 10e-9 };
  const CLEAN = { Ls: 0, Rloop: 0.05, Ld: 0.3e-9, Cj: 3e-12, Cds0: 5e-12, Irr: 0 };   // idealised: no recovery, no C_oss/C_j currents, no loop L   // cleaner waveforms for the explanatory slides (playground keeps the defaults)
  const $ = id => document.getElementById(id);
  const ns = t => t * 1e9, us = t => t * 1e6;
  function stack(el, n, gap = 6) { el.innerHTML = ''; el.style.display = 'flex'; el.style.flexDirection = 'column'; el.style.gap = gap + 'px'; const out = []; for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.style.flex = '1'; d.style.minHeight = '0'; el.appendChild(d); out.push(d); } return out; }
  function readout(el, items) { el.innerHTML = items.map(([k, v]) => `<div>${K.hsub(k)}<b>${v}</b></div>`).join(''); }
  function window_(r, t0, t1) { const i0 = r.t.findIndex(t => t >= t0), i1 = r.t.findIndex(t => t >= t1); return [Math.max(0, i0), i1 < 0 ? r.t.length : i1]; }
  function slice(r, t0, t1) { const [a, b] = window_(r, t0, t1); const o = {}; ['t', 'vgs', 'vds', 'id', 'ig', 'vdrv', 'p', 'vgsExt'].forEach(k => o[k] = r[k].slice(a, b)); return o; }
  function twoPanel(el, r, t0, t1, extra = {}) {
    const [a, b] = stack(el, 2);
    const s = slice(r, t0, t1); const x = s.t.map(ns);
    const p = r.p_;
    const gh = extra.ghost ? slice(extra.ghost, t0, t1) : null, gx = gh ? gh.t.map(ns) : null;
    const vmax = Math.max(p.Von + 2, Math.max(...s.vgs) + 1), vmin = Math.min(p.Voff - 1, Math.min(...s.vgs) - 1, -1);
    const igMax = extra.ig ? Math.max(...s.ig.map(Math.abs)) * 1.25 : 0;
    K.plot(a, Object.assign({ x: { min: ns(t0), max: ns(t1) }, y: { min: vmin, max: vmax, label: 'v_GS (V)' },
      series: [{ x, y: s.vdrv, color: '--muted', dash: '5 4', width: 1.6, label: 'driver' }].concat(gh ? [{ x: gx, y: gh.vgs, color: '--muted', dash: '2 4', width: 2, label: 'ideal' }] : []).concat([{ x, y: s.vgs, color: '--c1', label: 'v_GS (die)' }])
        .concat(extra.ig ? [{ x, y: s.ig, color: '--c5', axis: 'y2', width: 2.2, label: 'i_G (gate current)' }] : []).concat(extra.gate || []),
      hlines: extra.hl || [], spans: extra.spans || [], points: extra.pts1 || [], margin: { b: 26 } }, extra.ig ? { y2: { min: igMax * vmin / vmax, max: igMax, label: 'i_G (A)', color: '--c5' } } : {}));
    const imax = Math.max(p.IL * 1.6, Math.max(...s.id) * 1.1);
    K.plot(b, { x: { min: ns(t0), max: ns(t1), label: 'time (ns)' }, y: { min: -0.05 * p.Vbus, max: Math.max(p.Vbus * 1.25, Math.max(...s.vds) * 1.05), label: 'v_DS (V)', color: '--c2' },
      y2: { min: -imax * 0.05, max: imax, label: 'i_D (A)', color: '--c3' },
      series: (gh ? [{ x: gx, y: gh.vds, color: '--muted', dash: '2 4', width: 2 }, { x: gx, y: gh.id, color: '--muted', dash: '2 4', width: 2, axis: 'y2' }] : []).concat([{ x, y: s.vds, color: '--c2', label: 'v_DS' }, { x, y: s.id, color: '--c3', axis: 'y2', label: 'i_D' }]).concat(extra.power || []),
      spans: extra.spans || [], hlines: extra.hl2 || [], points: extra.pts2 || [] });
  }

  /* ---------- videos list ---------- */
  const VIDEOS = ['cU115_OuZjY','QrGXjLTDD5Q','Bgfn4jgKMK4','k64HUqze6ww','wY6eGoBea9Y','BJBy1YIQeSg','bH-NQgmU0EE','tB7Q1brQrdE','L93ookZsh6s','Aq1Iw6ByXAw','-LfzGFiNSk0','BsAN09tsi2U','cr59OJMROxI','2LlT0-S9KvI','f1yt0s3gpcE','E8tU8tSK_Xo','ZgBgqtdH3lQ','_r0xtaYMjYQ','PNpehH_OIWw','fsgKpAq2gd0','AaeU4sRrcjw','87b-Srcrqlw','AJCFgRbRbEo','XC7_5QpNAM4','YHgvPq6rnII','o46voSdDWZo','K4DuspmBQfA','t2_XpSC9YBU','em5BuCFSuBw','TtItFQTNMA4','j1sL_PaZpck','of_v2N5f788','tLRPCG8-Bi8','SnIPFf85qy0','up0lIpZP8cI','_4wDyvoK5C0','T9JnEOTCP_A','qJuiuIGfKxU','xcg95m_z4L8'];
  // Optional titles: fill in VIDEO_TITLES[id] = 'title' to replace the generic label.
  const VIDEO_TITLES = window.VIDEO_TITLES || {};
  Deck.hook('s-videos', { enter() {
    $('videoList').innerHTML = VIDEOS.map((v, i) => `<div><a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">▶ ${VIDEO_TITLES[v] || 'Video ' + (i + 1)}</a></div>`).join('') +
      `<div style="margin-top:6px"><a href="https://youtube.com/playlist?list=PLbGlpmZLQWJceSkQv96j-L4YyuxS-E0Wm" target="_blank">▶ Full playlist</a></div>`;
  } });

  /* ---------- why: Rg sweep ---------- */
  let whyCache = null;
  Deck.hook('s-why', { enter() {
    const el = $('whyPlot');
    if (!whyCache) {
      const Rs = [1, 2, 4, 7, 10, 15, 22, 33, 47];
      whyCache = Rs.map(R => { const r = G.switchSim({ RgOn: R, RgOff: R, dt: 20e-12, tEnd: 900e-9, tOff: 450e-9 }); return { R, E: (r.Eon + r.Eoff) * 1e6, dv: Math.max(r.dvdtOn, r.dvdtOff) / 1e9, pk: r.vdsPeak }; });
    }
    const x = whyCache.map(d => d.R);
    K.plot(el, { x: { min: 0, max: 48, label: 'external gate resistance R_G (Ω)' }, y: { min: 0, max: Math.max(...whyCache.map(d => d.E)) * 1.15, label: 'E_on + E_off (µJ)', color: '--c2' },
      y2: { min: 0, max: Math.max(...whyCache.map(d => d.dv)) * 1.2, label: 'max dv/dt (V/ns)', color: '--c1' },
      series: [{ x, y: whyCache.map(d => d.E), color: '--c2', label: 'switching energy', width: 3 }, { x, y: whyCache.map(d => d.dv), color: '--c1', axis: 'y2', label: 'dv/dt', width: 3 }],
      spans: [{ x0: 0, x1: 5, color: '--c1', opacity: 0.08, label: 'fast, noisy' }, { x0: 28, x1: 48, color: '--c2', opacity: 0.07, label: 'quiet, hot' }],
      points: whyCache.map(d => ({ x: d.R, y: d.E, color: '--c2', r: 5 })).concat(whyCache.map(d => ({ x: d.R, y: d.dv, axis: 'y2', color: '--c1', r: 5 }))) });
  } });

  /* ---------- full picture: reveal loops ---------- */
  Deck.hook('s-full', { step(n, el) {
    el.querySelectorAll('.fcStep').forEach(g => { g.style.transition = 'opacity .35s'; g.style.opacity = (+g.dataset.k === n || (n === 4 && +g.dataset.k === 4)) ? 1 : 0; });
    const o = (id, v) => { const e = $(id); if (e) e.style.opacity = v ? 1 : 0; };
    o('fcGate', n === 1 || n === 3); o('fcPow', n === 2 || n === 3);
    el.querySelectorAll('.fcRet').forEach(g => { g.style.transition = 'opacity .35s'; g.style.opacity = n === 4 ? 0.25 : 1; });
  } });

  /* ---------- capacitances ---------- */
  Deck.hook('s-caps', { enter() {
    const p = G.DEF; const v = []; for (let x = 0; x <= 400; x += 2) v.push(x);
    const cgd = v.map(x => G.Cgd(p, x) * 1e12), cds = v.map(x => G.Cds(p, x) * 1e12);
    const ciss = cgd.map(c => c + p.Cgs * 1e12), coss = cgd.map((c, i) => c + cds[i]);
    const lg = a => a.map(Math.log10);
    K.plot($('capPlot'), { x: { min: 0, max: 400, label: 'v_DS (V)' }, y: { min: 0, max: 3.6, label: 'C (pF), log scale', ticks: [0, 1, 2, 3], },
      series: [{ x: v, y: lg(ciss), color: '--c1', label: 'C_iss' }, { x: v, y: lg(coss), color: '--c3', label: 'C_oss' }, { x: v, y: lg(cgd), color: '--c2', label: 'C_rss = C_GD' }] });
    // relabel log ticks
    $('capPlot').querySelectorAll('text').forEach(t => { if (/^[0-3]$/.test(t.textContent) && +t.getAttribute('x') < 70) t.textContent = ['1', '10', '100', '1000'][+t.textContent]; });
  } });

  /* ---------- turn-on steps ---------- */
  let tonC = null, tonR = null;
  function tonTimes(r) {
    const p = r.p_; const f = (pred) => { const i = r.t.findIndex((t, k) => t > p.tOn && pred(k)); return i < 0 ? NaN : r.t[i]; };
    const t1 = f(k => r.vgs[k] >= p.Vth), t2 = f(k => r.id[k] >= p.IL), t4 = f(k => r.vgs[k] >= 0.95 * p.Von);
    // plateau ends when v_GS leaves it (not when v_DS first touches zero)
    const t3 = Math.max(f(k => r.vds[k] <= 0.02 * p.Vbus), f(k => r.t[k] > t2 && r.vgs[k] >= r.Vpl_theory + 0.3));
    return [p.tOn, t1, t2, t3, t4];
  }
  Deck.hook('s-ton', {
    enter() { tonC = tonC || G.switchSim(Object.assign({ tEnd: 300e-9, tOff: 1, RgOn: 22 }, CLEAN)); tonR = tonR || G.switchSim(Object.assign({ tEnd: 300e-9, tOff: 1, Irr: 2, RgOn: 22 }, TEACH)); this.draw(0); },
    step(n) { this.draw(n); },
    real() {
      const r = tonR, p = r.p_, k0 = r.t.findIndex(t => t > p.tOn);
      let kI = k0; r.id.forEach((v, k) => { if (k > k0 && v > r.id[kI]) kI = k; });
      const kv = r.t.findIndex((t, k) => k > k0 && r.vds[k] < 0.9 * p.Vbus);
      let kd = k0; for (let k = k0; k < kv; k++) if (r.vds[k] < r.vds[kd]) kd = k;
      const ke = r.t.findIndex((t, k) => k > kv && r.vds[k] < 0.1 * p.Vbus);
      let kb = kv; for (let k = kv; k < ke; k++) if (r.vgs[k] > r.vgs[kb]) kb = k;
      const pt = (k, y, c, txt, ax, dx, dy) => ({ x: ns(r.t[k]), y, color: c, r: 6, text: txt, axis: ax, dx, dy });
      twoPanel($('tonPlot'), r, 10e-9, 260e-9, { ghost: tonC, ig: true, pts1: [pt(kb, r.vgs[kb], '--c2', 'c · v_GS bump', undefined, 14, 30)],
        pts2: [Object.assign(pt(kd, r.vds[kd], '--c4', 'a · L·di/dt dip', undefined, -16, 26), { anchor: 'end' }), pt(kI, r.id[kI], '--c3', 'b · i_D overshoot', 'y2', 12, -6)],
        hl: [{ y: r.Vpl_theory, label: 'V_pl (ideal)', color: '--muted' }] });
      ['figTon'].forEach(id => { const e = $(id); if (e) e.style.opacity = 1; });
    },
    draw(n) {
      if (n >= 7) return this.real();
      const r = tonC, T = tonTimes(r);
      const cols = ['--c5', '--c4', '--c2', '--c3'];
      const spans = [];
      for (let k = 1; k <= Math.min(n, 4); k++) spans.push({ x0: ns(T[k - 1]), x1: ns(T[k]), color: cols[k - 1], opacity: k === n ? 0.22 : 0.08, label: String(k) });
      if (n === 5) { spans.length = 0; spans.push({ x0: ns(T[1]), x1: ns(T[3]), color: '--c2', opacity: 0.15, label: 'v·i overlap' }); }
      const hl = [{ y: r.p_.Vth, label: 'V_TH', color: '--c4', left: true }, { y: r.Vpl_theory, label: 'V_pl = V_TH + √(I_L/K)', color: '--c2' }];
      let hl2 = [];
      if (n >= 6) {   // datasheet timing: 10 % of v_GS swing -> 90 % v_DS -> 10 % v_DS
        const p = r.p_, at = pred => { const i = r.t.findIndex((t, k) => t > p.tOn && pred(k)); return i < 0 ? NaN : r.t[i]; };
        const vg10 = p.Voff + 0.1 * (p.Von - p.Voff);
        const ta = at(k => r.vgs[k] >= vg10), tb = at(k => r.vds[k] <= 0.9 * p.Vbus), tc = at(k => r.vds[k] <= 0.1 * p.Vbus);
        spans.length = 0;
        spans.push({ x0: ns(ta), x1: ns(tb), color: '--c4', opacity: 0.16, label: 't_{d(on)}' }, { x0: ns(tb), x1: ns(tc), color: '--c2', opacity: 0.2, label: 't_r' });
        hl.length = 0; hl.push({ y: vg10, label: '10 % of v_GS swing', color: '--c4' }, { y: r.Vpl_theory, label: 'V_pl', color: '--c2' });
        hl2 = [{ y: 0.9 * p.Vbus, label: '90 % V_bus', color: '--muted' }, { y: 0.1 * p.Vbus, label: '10 % V_bus', color: '--muted' }];
      }
      twoPanel($('tonPlot'), r, 10e-9, 260e-9, { spans, ig: true, hl, hl2,
        power: n === 5 ? [{ x: r.t.map(ns), y: r.p.map(v => v / 1000 * 2), color: '--c4', dash: '3 3', width: 1.8, label: 'p = v·i (scaled)' }] : [] });
      const op = (id, on) => { const e = $(id); if (e) e.style.opacity = on ? 1 : 0; };
      op('pathGate', n >= 1 && n <= 4); op('pathDiode', n <= 2); op('pathSwitch', n >= 2);
    }
  });

  /* ---------- plateau / gate charge ---------- */
  Deck.hook('s-plateau', { enter() {
    const r = tonC || G.switchSim(Object.assign({ tEnd: 300e-9, tOff: 1, RgOn: 22 }, CLEAN)); tonC = r;
    const p = r.p_; let Q = 0; const q = [], v = [];
    for (let i = 1; i < r.t.length; i++) { if (r.t[i] < p.tOn) continue; Q += r.ig[i] * (r.t[i] - r.t[i - 1]); q.push(Q * 1e9); v.push(r.vgs[i]); }
    const Rtot = p.RdrvOn + p.RgOn + p.Rgi, Ig = (p.Von - r.Vpl_theory) / Rtot;
    const iA = v.findIndex(x => x >= r.Vpl_theory - 0.05); const iB = v.findIndex((x, k) => k > iA && x >= r.Vpl_theory + 0.8);
    const Qgd = (iB > iA && iA >= 0) ? q[iB] - q[iA] : NaN;
    K.plot($('qgPlot'), { x: { min: 0, max: Math.ceil(Math.max(...q) / 5) * 5, label: 'gate charge Q_G (nC)' }, y: { min: 0, max: 13, label: 'v_GS (V)' },
      series: [{ x: q, y: v, color: '--c1', width: 3.5, label: 'v_GS(Q_G) from the transient', animate: 1.6 }],
      hlines: [{ y: p.Vth, label: 'V_TH', color: '--c4' }, { y: r.Vpl_theory, label: 'V_pl (static)', color: '--c2' }],
      spans: (isFinite(Qgd) ? [{ x0: q[iA], x1: q[iB], color: '--c2', opacity: 0.12, label: 'Q_GD' }] : []) });
    readout($('plRead'), [['V_pl theory', r.Vpl_theory.toFixed(2) + ' V'], ['V_pl simulated', r.Vpl.toFixed(2) + ' V'], ['I_G on plateau', (Ig).toFixed(2) + ' A'], ['dv/dt (10–90 %)', (r.dvdtOn / 1e9).toFixed(1) + ' V/ns']]);
  } });

  /* ---------- turn-off ---------- */
  Deck.hook('s-negbias', { enter(s) {
    const btns = s.querySelectorAll('#toffBtns .btn');
    const run = (vo) => {
      btns.forEach(b => b.classList.toggle('on', +b.dataset.v === vo));
      const r = G.switchSim(Object.assign({ Voff: vo, tOn: 5e-9, tOff: 200e-9, tEnd: 420e-9 }, TEACH));
      twoPanel($('toffPlot'), r, 190e-9, 400e-9, { hl: [{ y: r.p_.Vth, label: 'V_TH', color: '--c4' }], hl2: [{ y: r.p_.Vbus, label: 'V_bus', color: '--muted' }] });
      readout($('toffRead'), [['E_off', (r.Eoff * 1e6).toFixed(1) + ' µJ'], ['v_DS peak', r.vdsPeak.toFixed(0) + ' V'], ['dv/dt off', (r.dvdtOff / 1e9).toFixed(1) + ' V/ns'], ['plateau I_G', ((r.Vpl_theory - vo) / (r.p_.RdrvOff + r.p_.RgOff + r.p_.Rgi)).toFixed(2) + ' A']]);
    };
    btns.forEach(b => b.onclick = () => run(+b.dataset.v));
    run(0);
  } });


  /* ---------- turn-off, step by step (0 V off level) ---------- */
  Deck.hook('s-toff', { enter() {
    const r = G.switchSim(Object.assign({ Voff: 0, RgOn: 10, RgOff: 10, tOn: 5e-9, tOff: 200e-9, tEnd: 420e-9 }, TEACH));
    twoPanel($('toff0Plot'), r, 190e-9, 400e-9, { hl: [{ y: r.p_.Vth, label: 'V_TH', color: '--c4' }, { y: r.Vpl_theory, label: 'V_pl', color: '--muted' }], hl2: [{ y: r.p_.Vbus, label: 'V_bus', color: '--muted' }] });
    const Ron = r.p_.RdrvOn + r.p_.RgOn + r.p_.Rgi, Roff = r.p_.RdrvOff + r.p_.RgOff + r.p_.Rgi;
    readout($('toff0Read'), [['E_off', (r.Eoff * 1e6).toFixed(1) + ' µJ'], ['v_DS peak', r.vdsPeak.toFixed(0) + ' V'], ['I_G,pl at turn-on (one 10 Ω)', ((r.p_.Von - r.Vpl_theory) / Ron).toFixed(2) + ' A'], ['I_G,pl at turn-off (one 10 Ω)', ((r.Vpl_theory) / Roff).toFixed(2) + ' A']]);
  } });

  /* ---------- turn-on vs turn-off: neighbour-diode recovery grows with our turn-on di/dt ---------- */
  Deck.hook('s-asym', { enter(s) {
    const QRR = 60e-9, btns = s.querySelectorAll('#asymBtns .btn');
    const didt = r => { let m = 0; const IL = r.p_.IL; for (let k = 1; k < r.t.length; k++) { if (r.t[k] < r.p_.tOn || r.t[k] > r.p_.tOff) continue; if (r.id[k] > 0.1 * IL && r.id[k] < 0.9 * IL) m = Math.max(m, (r.id[k] - r.id[k - 1]) / (r.t[k] - r.t[k - 1])); } return m; };
    const run = (rg) => {
      btns.forEach(b => b.classList.toggle('on', +b.dataset.v === rg));
      const base = Object.assign({ RgOn: rg, tOn: 5e-9, tOff: 400e-9, tEnd: 300e-9 }, TEACH);
      const d0 = didt(G.switchSim(Object.assign({}, base, { Irr: 0 })));
      const Irr = Math.sqrt(QRR * d0);
      const r = G.switchSim(Object.assign({}, base, { Irr }));
      twoPanel($('asymPlot'), r, 0, 260e-9, { hl2: [{ y: r.p_.Vbus, label: 'V_bus', color: '--muted' }] });
      readout($('asymRead'), [['di/dt', (d0 / 1e9).toFixed(2) + ' A/ns'], ['I_rr ≈ √(Q_rr·di/dt)', Irr.toFixed(1) + ' A'], ['i_D peak', r.idPeak.toFixed(1) + ' A'], ['E_on (+Q_rr·V_bus)', ((r.Eon + QRR * r.p_.Vbus) * 1e6).toFixed(0) + ' µJ']]);
    };
    btns.forEach(b => b.onclick = () => run(+b.dataset.v));
    run(10);
  } });

  /* ---------- playground ---------- */
  Deck.hook('s-play', { enter() {
    const spec = [
      { id: 'RgOn', label: 'R_G,on', min: 0, max: 40, step: 0.5, val: 10, unit: 'Ω' },
      { id: 'RgOff', label: 'R_G,off', min: 0, max: 40, step: 0.5, val: 5, unit: 'Ω' },
      { id: 'Voff', label: 'V_off', min: -6, max: 0, step: 1, val: 0, unit: 'V' },
      { id: 'Lg', label: 'L_G', min: 1, max: 60, step: 1, val: 10, unit: 'nH' },
      { id: 'Ls', label: 'L_S (common source)', min: 0, max: 10, step: 0.5, val: 2, unit: 'nH' },
      { id: 'Ld', label: 'L_loop', min: 5, max: 80, step: 1, val: 15, unit: 'nH' },
      { id: 'IL', label: 'I_L', min: 2, max: 30, step: 1, val: 10, unit: 'A' },
      { id: 'Vbus', label: 'V_bus', min: 50, max: 600, step: 10, val: 400, unit: 'V' },
      { id: 'Irr', label: 'diode I_rr', min: 0, max: 15, step: 1, val: 0, unit: 'A' }];
    let pend = null;
    const run = (v) => {
      const r = G.switchSim({ RgOn: v.RgOn, RgOff: v.RgOff, Voff: v.Voff, Lg: v.Lg * 1e-9, Ls: v.Ls * 1e-9, Ld: v.Ld * 1e-9, IL: v.IL, Vbus: v.Vbus, Irr: v.Irr, dt: 15e-12, tOn: 10e-9, tOff: 330e-9, tEnd: 620e-9 });
      twoPanel($('playPlot'), r, 0, 620e-9, { hl: [{ y: r.p_.Vth, label: 'V_TH', color: '--c4' }] });
      readout($('playRead'), [['E_on', (r.Eon * 1e6).toFixed(1) + ' µJ'], ['E_off', (r.Eoff * 1e6).toFixed(1) + ' µJ'], ['v_DS peak', r.vdsPeak.toFixed(0) + ' V'], ['i_D peak', r.idPeak.toFixed(1) + ' A'], ['dv/dt on/off', (r.dvdtOn / 1e9).toFixed(0) + ' / ' + (r.dvdtOff / 1e9).toFixed(0) + ' V/ns'], ['v_GS min/max', r.vgsMin.toFixed(1) + ' / ' + r.vgsMax.toFixed(1) + ' V']]);
    };
    const c = K.controls($('playCtl'), spec, v => { clearTimeout(pend); pend = setTimeout(() => run(v), 60); });
    run(c.vals);
  } });

  /* ---------- IGBT sketch ---------- */
  Deck.hook('s-igbt', { enter() {
    // qualitative turn-off of an IGBT (sketch, not the MOSFET model): delay, Miller plateau, voltage rise, current fall, tail
    const sg = (x, a, w) => 1 / (1 + Math.exp(-(x - a) / w));
    const t = [], vce = [], ic = [], vge = [];
    for (let x = 0; x <= 3; x += 0.004) {
      t.push(x);
      const g1 = 15 - 5.5 * sg(x, 0.25, 0.04);                       // 15 V -> plateau 9.5 V
      const g2 = -17.5 * sg(x, 0.95, 0.05);                           // plateau -> -8 V after voltage rise
      vge.push(Math.max(-8, g1 + g2));
      const v = 1.8 + 598 * sg(x, 0.62, 0.05) + 140 * Math.exp(-Math.pow((x - 0.86) / 0.05, 2));
      vce.push(v);
      const fall = 100 - 75 * sg(x, 0.84, 0.025);
      ic.push(x < 0.95 ? fall : 25 * Math.exp(-(x - 0.95) / 0.45));
    }
    const [a, b] = stack($('igbtPlot'), 2);
    K.plot(a, { x: { min: 0, max: 3 }, y: { min: -10, max: 17, label: 'v_GE (V)' }, series: [{ x: t, y: vge, color: '--c1', label: 'v_GE (+15/−8 V drive)' }], margin: { b: 26 },
      spans: [{ x0: 0.4, x1: 0.85, color: '--c2', opacity: 0.1, label: 'Miller plateau' }] });
    K.plot(b, { x: { min: 0, max: 3, label: 'time (µs, sketch)' }, y: { min: 0, max: 800, label: 'v_CE (V)', color: '--c2' }, y2: { min: 0, max: 130, label: 'i_C (A)', color: '--c3' },
      series: [{ x: t, y: vce, color: '--c2', label: 'v_CE' }, { x: t, y: ic, color: '--c3', axis: 'y2', label: 'i_C' }],
      spans: [{ x0: 0.95, x1: 2.4, color: '--c3', opacity: 0.1, label: 'tail current (gate cannot remove it)' }] });
  } });

  /* ---------- bootstrap ---------- */
  Deck.hook('s-boot', {
    enter() {
      const spec = [{ id: 'Qg', label: 'Q_G', min: 5, max: 200, step: 5, val: 40, unit: 'nC' }, { id: 'f', label: 'f_sw', min: 1, max: 500, step: 1, val: 100, unit: 'kHz' },
        { id: 'D', label: 'D_max', min: 0.5, max: 0.99, step: 0.01, val: 0.9 }, { id: 'I', label: 'I_Q (quiescent)', min: 10, max: 500, step: 10, val: 150, unit: 'µA' }];
      const run = v => { const b = G.bootstrap({ Qg: v.Qg * 1e-9, fsw: v.f * 1e3, Dmax: v.D, Iqbs: v.I * 1e-6, Ileak: 0, Qls: 0 });
        readout($('bootRead'), [['Q total', E(b.Qtot, 'C')], ['ΔV allowed', b.dV.toFixed(1) + ' V'], ['C_boot min', E(b.Cmin, 'F')], ['choose', E(b.Crec, 'F') + ' X7R']]); };
      const c = K.controls($('bootCtl'), spec, run); run(c.vals);
    },
    step(n) { const o = (id, v) => { const e = $(id); if (e) e.style.opacity = v ? 1 : 0; }; o('bootChg', n === 1); ['bootDis', 'bootDis1', 'bootDis2'].forEach(id => o(id, n === 2)); }
  });

  /* ---------- gate loop L_G ---------- */
  Deck.hook('s-lg', { enter() {
    const spec = [{ id: 'Lg', label: 'L_G', min: 1, max: 80, step: 1, val: 50, unit: 'nH' }, { id: 'Rg', label: 'R_G,ext', min: 0, max: 20, step: 0.5, val: 0, unit: 'Ω' }];
    let pend;
    const run = v => {
      const r = G.switchSim({ Lg: v.Lg * 1e-9, RgOn: v.Rg, RgOff: v.Rg, dt: 10e-12, tOn: 10e-9, tOff: 260e-9, tEnd: 480e-9 });
      const p = r.p_; const Ciss = p.Cgs + p.CgdHi; const d = G.gateLoopDamping({ Lg: v.Lg * 1e-9, Ciss, Rtot: v.Rg + p.RdrvOn + p.Rgi });
      twoPanel($('lgPlot'), r, 0, 480e-9, { hl: [{ y: 20, label: 'V_GS,max = 20 V', color: '--bad' }, { y: p.Vth, label: 'V_TH', color: '--c4' }] });
      readout($('lgRead'), [['ζ (gate loop)', d.zeta.toFixed(2)], ['f_ring', E(d.f0, 'Hz')], ['v_GS max', r.vgsMax.toFixed(1) + ' V'], ['v_GS min', r.vgsMin.toFixed(1) + ' V']]);
    };
    const c = K.controls($('lgCtl'), spec, v => { clearTimeout(pend); pend = setTimeout(() => run(v), 50); }); run(c.vals);
  } });

  /* ---------- common-source inductance ---------- */
  let lsCache = null;
  Deck.hook('s-ls', { enter() {
    lsCache = lsCache || [0.2, 3, 8].map(L => ({ L, r: G.switchSim({ Ls: L * 1e-9, tEnd: 200e-9, tOff: 1, dt: 10e-12 }) }));
    const cols = ['--c3', '--c1', '--c2'];
    const [a, b] = stack($('lsPlot'), 2);
    K.plot(a, { x: { min: 10, max: 150 }, y: { min: -1, max: 13, label: 'v_GS (V)' }, margin: { b: 26 }, series: lsCache.map((c, i) => ({ x: c.r.t.map(ns), y: c.r.vgs, color: cols[i], label: 'L_S = ' + c.L + ' nH' })) });
    K.plot(b, { x: { min: 10, max: 150, label: 'time (ns)' }, y: { min: -2, max: 16, label: 'i_D (A)' }, series: lsCache.map((c, i) => ({ x: c.r.t.map(ns), y: c.r.id, color: cols[i], label: 'L_S = ' + c.L + ' nH' })) });
    readout($('lsRead'), lsCache.map(c => ['E_on @ ' + c.L + ' nH', (c.r.Eon * 1e6).toFixed(1) + ' µJ']));
  } });

  /* ---------- crosstalk ---------- */
  Deck.hook('s-xtalk', { enter() {
    const st = { clamp: false, neg: false, cext: false };
    const spec = [{ id: 'dv', label: 'dv/dt', min: 5, max: 150, step: 5, val: 50, unit: 'V/ns' }, { id: 'Vth', label: 'V_TH (hot → low)', min: 1.5, max: 4.5, step: 0.1, val: 3.5, unit: 'V' }, { id: 'Roff', label: 'R_G,off ext', min: 0, max: 30, step: 0.5, val: 5, unit: 'Ω' }];
    let c;
    const run = () => {
      const v = c.vals;
      const r = G.crosstalkSim({ dvdt: v.dv * 1e9, Vth: v.Vth, Roff: v.Roff, clamp: st.clamp, Voff: st.neg ? -4 : 0, Cext: st.cext ? 2e-9 : 0 });
      const [a, b] = stack($('xtPlot'), 2);
      const x = r.t.map(ns);
      K.plot(a, { x: { min: 0, max: ns(r.p_.tEnd) }, y: { min: -6, max: 8, label: 'v_GS of OFF switch (V)' }, margin: { b: 26 },
        series: [{ x, y: r.vgs, color: '--c1', label: 'v_GS (die)', width: 3 }], hlines: [{ y: v.Vth, label: 'V_TH', color: '--bad' }, { y: st.neg ? -4 : 0, label: 'V_off', color: '--muted' }] });
      K.plot(b, { x: { min: 0, max: ns(r.p_.tEnd), label: 'time (ns)' }, y: { min: 0, max: 450, label: 'v_DS (V)', color: '--c2' }, y2: { min: 0, max: Math.max(5, r.ishPeak * 1.2), label: 'shoot-through (A)', color: '--c4' },
        series: [{ x, y: r.vds, color: '--c2', label: 'v_DS' }, { x, y: r.ish, color: '--c4', axis: 'y2', label: 'shoot-through current', width: 3 }] });
      readout($('xtRead'), [['v_GS peak', r.peak.toFixed(2) + ' V'], ['margin to V_TH', (v.Vth - r.peak).toFixed(2) + ' V'], ['shoot-through peak', r.ishPeak.toFixed(1) + ' A'], ['extra loss / edge', E(r.Esh, 'J')]]);
    };
    c = K.controls($('xtCtl'), spec, run);
    const tg = (id, key) => { const b = $(id); b.classList.toggle('on', st[key]); b.onclick = () => { st[key] = !st[key]; b.classList.toggle('on', st[key]); run(); }; };
    tg('xtClamp', 'clamp'); tg('xtNeg', 'neg'); tg('xtCext', 'cext');
    run();
  } });

  /* ---------- design flowchart ---------- */
  const PH = { spec: ['Specify', '--c1'], pick: ['Choose', '--c5'], prot: ['Supply & protect', '--c4'], ver: ['Verify', '--c3'] };
  const FLOW = [
    ['Converter spec', ['topology · V_bus · I_pk', 'f_sw · T_amb · standard'], 'Sets the voltage class, isolation need, dv/dt range, number of channels and duty-cycle limits.', 'spec'],
    ['Device data', ['Q_G · Q_GD · C_iss · R_G,I', 'V_TH (hot) · V_GS window'], 'Read Q_G at YOUR gate swing; V_TH at maximum T_j; recommended on/off levels; is there a Kelvin pin?', 'spec'],
    ['Gate voltages', ['V_on / V_off', 'UVLO level'], 'Si 10–12/0 V, IGBT +15/−8 V, SiC +15…20/−3…−5 V, GaN +6/0…−3 V. UVLO above the level where R_DS(on) is still acceptable.', 'spec'],
    ['Driver type', ['low-side · bootstrap HVIC', 'isolated (± bootstrap)'], 'Isolation if V_bus > ~600 V, dv/dt > 20–50 V/ns, SiC/GaN, negative rail or safety; CMTI ≥ 2× dv/dt. A bootstrap can still feed an isolated driver.', 'pick'],
    ['R_G on / off', ['dv/dt target · damping', 'crosstalk margin'], 'R_tot = (V_on − V_pl)·t_pl/Q_GD; ζ ≥ 0.5–1 with L_G; check V_DS overshoot and the OFF-switch v_GS pulse.', 'pick'],
    ['Driver IC', ['I_pk · ΔV · CMTI · delay', 'clamp / DESAT · price'], 'Peak source/sink ≥ ΔV/R_tot; V_DD−V_EE ≥ ΔV; delay mismatch < dead-time margin; Miller clamp / DESAT if needed.', 'pick'],
    ['Bias supply', ['P = Q_G·ΔV·f + I_Q·ΔV', 'C_boot or isolated DC/DC'], '2× margin; bootstrap C_boot from the charge budget, or isolated DC/DC with C_iso < 10 pF.', 'prot'],
    ['Protection', ['UVLO · clamp · DESAT/OCP', 'soft-off · fault report'], 'Detection time < short-circuit withstand (IGBT 10 µs, SiC 2–3 µs); gate held low when unpowered; fault reported to the controller.', 'prot'],
    ['Layout + verify', ['loops · Kelvin · creepage', 'LTspice with layout L'], 'Gate loop < 15–20 nH, Kelvin source, creepage; re-simulate with the extracted layout inductances; check overshoot, crosstalk and temperature; iterate R_G (dashed loop back).', 'ver']];
  const FPOS = [[20, 30], [345, 30], [670, 30], [670, 268], [345, 268], [20, 268], [20, 506], [345, 506], [670, 506]];
  Deck.hook('s-flow', {
    enter() {
      const svg = $('flowSvg'); const NW = 270, NH = 164;
      let h = `<defs><marker id="fcArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--muted)"/></marker></defs>`;
      const arrow = (d, k, extra = '') => `<path class="fc-arrow step" data-s="${k}" d="${d}" marker-end="url(#fcArr)" ${extra}/>`;
      const c = i => ({ x: FPOS[i][0], y: FPOS[i][1] });
      h += arrow(`M${c(0).x + NW + 4} ${c(0).y + 82} H${c(1).x - 6}`, 2) + arrow(`M${c(1).x + NW + 4} ${c(1).y + 82} H${c(2).x - 6}`, 3);
      h += arrow(`M${c(2).x + 135} ${c(2).y + NH + 4} V${c(3).y - 6}`, 4) + arrow(`M${c(3).x - 4} ${c(3).y + 82} H${c(4).x + NW + 6}`, 5) + arrow(`M${c(4).x - 4} ${c(4).y + 82} H${c(5).x + NW + 6}`, 6);
      h += arrow(`M${c(5).x + 135} ${c(5).y + NH + 4} V${c(6).y - 6}`, 7) + arrow(`M${c(6).x + NW + 4} ${c(6).y + 82} H${c(7).x - 6}`, 8) + arrow(`M${c(7).x + NW + 4} ${c(7).y + 82} H${c(8).x - 6}`, 9);
      h += arrow(`M${c(8).x + 60} ${c(8).y - 4} C ${c(8).x + 40} ${c(8).y - 60}, ${c(4).x + 230} ${c(4).y + NH + 50}, ${c(4).x + 200} ${c(4).y + NH + 6}`, 9, 'stroke-dasharray="7 6" style="stroke:var(--c3)"');
      h += `<text class="step" data-s="9" x="${c(8).x + 2}" y="${c(8).y - 34}" style="font-size:15px;font-weight:700;fill:var(--c3)">iterate ${K.sub('R_G')}</text>`;
      FLOW.forEach((f, i) => {
        const { x, y } = c(i), col = PH[f[3]][1];
        h += `<g class="fc-node step" data-s="${i + 1}"><rect class="box" x="${x}" y="${y}" width="${NW}" height="${NH}" rx="16"/>`;
        h += `<rect x="${x}" y="${y}" width="8" height="${NH}" rx="4" fill="var(${col})"/>`;
        h += `<circle cx="${x + 38}" cy="${y + 38}" r="20" fill="var(${col})"/><text x="${x + 38}" y="${y + 45}" text-anchor="middle" style="font-family:var(--mono);font-size:19px;font-weight:700;fill:#fff">${i + 1}</text>`;
        h += `<text x="${x + 68}" y="${y + 46}" style="font-family:var(--head);font-weight:700;font-size:23px;fill:var(--ink)">${K.sub(f[0])}</text>`;
        h += f[1].map((l, k) => `<text x="${x + 24}" y="${y + 92 + k * 24}" style="font-size:16px;fill:var(--muted)">${K.sub(l)}</text>`).join('');
        h += `<text x="${x + 24}" y="${y + NH - 14}" style="font-family:var(--mono);font-size:12px;letter-spacing:.12em;fill:var(${col});font-weight:700">${PH[f[3]][0].toUpperCase()}</text></g>`;
      });
      svg.innerHTML = h;
    },
    step(n, s) {
      s.querySelectorAll('#flowSvg .fc-node').forEach(g => { const k = +g.dataset.s; g.classList.toggle('cur', k === n); g.classList.toggle('done', k < n); });
      const f = FLOW[n - 1];
      $('flowInfo').innerHTML = f ? `<div class="kicker" style="color:var(${PH[f[3]][1]})">Step ${n} of 9 · ${PH[f[3]][0]}</div><h3 style="font-size:34px;margin-top:6px">${K.hsub(f[0])}</h3><p class="lead">${K.hsub(f[1].join(' · '))}</p><p>${K.hsub(f[2])}</p>` : '<p class="lead">Nine steps in four phases: <b style="color:var(--c1)">specify</b>, <b style="color:var(--c5)">choose</b>, <b style="color:var(--c4)">supply &amp; protect</b>, <b style="color:var(--c3)">verify</b>. Click through: each block lights up with what to compute and what to read from the datasheet.</p>';
    }
  });

  /* ---------- worked example (evolving schematic) ---------- */
  const WX = [
    ['Converter spec', `<p>Half-bridge leg (inverter phase or synchronous buck): <b>V<sub>bus</sub> = 400 V</b>, I<sub>pk</sub> = 15 A, <b>f<sub>sw</sub> = 100 kHz</b>, T<sub>amb</sub> = 50 °C.</p><p>EMI budget → target <b>dv/dt ≈ 50 V/ns</b>. Two channels, one of them floating on the switch node.</p>`],
    ['Device data', `<p>650 V / 60 mΩ SiC MOSFET in <b>TO-247-4</b> (C3M0060065K class [29]):</p><ul class="small"><li>Q<sub>G</sub> ≈ 46 nC, Q<sub>GD</sub> ≈ 12 nC, C<sub>rss</sub> ≈ 9 pF</li><li>R<sub>G,I</sub> ≈ 3–5 Ω → use <b>5 Ω</b> (pessimistic)</li><li>V<sub>TH</sub> 2.5 V, <b>1.8 V at 150 °C</b>; V<sub>pl</sub> ≈ 7 V at 15 A</li><li>V<sub>GS</sub> window −8…+19 V; Kelvin pin ✓</li></ul>`],
    ['Gate voltages', `<p><b>+18 V / −3.9 V</b> (ΔV ≈ 22 V): inside the window with margin.</p><p>One 22 V rail per channel, split by a <b>3.9 V Zener</b> + R<sub>Z</sub>: the Kelvin source sits at the mid-point, the driver’s V<sub>SS</sub> pin at −3.9 V [7].</p><p>UVLO must be <b>≥ 12 V</b>: SiC R<sub>DS(on)</sub> is still high at low V<sub>GS</sub>.</p>`],
    ['Driver type', `<table class="small"><tr><th>Option</th><th></th></tr><tr><td>Bootstrap HVIC (IR2110 class)</td><td><span class="hl">✗</span> CMTI ≈ 50 V/ns = our dv/dt, no −V<sub>off</sub>, junction isolation</td></tr><tr><td><b>Isolated dual driver, high side bootstrap-supplied</b></td><td><span class="ok">✓ chosen</span>: 125 V/ns, one aux supply; D<sub>max</sub> 95 % fine at 100 kHz</td></tr><tr><td>2 single isolated drivers + 2 isolated DC/DC</td><td>✓ most robust: 800 V, 3-phase, 100 % duty</td></tr></table><p class="small" style="margin-top:6px">So yes, there <b>is</b> a bootstrap: <span style="color:var(--c2);font-weight:700">D<sub>boot</sub> + R<sub>boot</sub></span> charge the high-side split capacitors from the low-side 22 V whenever Q<sub>L</sub> is on.</p>`],
    ['R_G on / off', `<div class="small"><p>t<sub>pl</sub> = 400 V / 50 V/ns = 8 ns → I<sub>G</sub> = Q<sub>GD</sub>/t<sub>pl</sub> = <b>1.5 A</b></p><p>R<sub>tot,on</sub> = (18 − 7)/1.5 = 7.3 Ω → R<sub>on</sub> = 7.3 − 5 − 1.5 (R<sub>OH</sub>) ≈ 0.8 → <b>2.2 Ω</b> (≈ 42 V/ns)</p><p>One OUT per channel → <b>R<sub>off</sub> = 1 Ω + Schottky</b>: R<sub>tot,off</sub> = 6.6 Ω, I<sub>off</sub> = (7+3.9)/6.6 = 1.65 A</p><p>Damping: C<sub>eff</sub> = Q<sub>G</sub>/ΔV ≈ 2.1 nF, L<sub>G</sub> 15 nH → 2<span class="sq">√</span><span class="ov">L/C</span> = 5.3 Ω → ζ<sub>on</sub> 1.6, ζ<sub>off</sub> 1.2 ✓</p><p>Crosstalk: 6.6 Ω × 9 pF × 50 V/ns ≈ <b>3.0 V</b> vs margin 1.8 + 3.9 = 5.7 V ✓ (with 0 V off: 1.8 V ✗ → the negative rail is needed)</p><p class="wx-buy"><b>Buy:</b> thick-film <b>anti-surge</b> 0805 (CRCW-HP, ERJ-P). Average power is tiny (≈ 25 mW), but each edge is a 1.5 A × 2.2 Ω ≈ 5 W pulse: the pulse rating decides. Two in parallel spread heat and lower ESL.</p></div>`],
    ['Driver IC', `<div class="small"><p>Need: I<sub>pk</sub> ≥ 22/8.7 = <b>2.5 A</b> source, 22/6.6 = <b>3.3 A</b> sink · ΔV ≥ 22 V · UVLO ≥ 12 V · CMTI ≥ 100 V/ns · dual · reinforced.</p><table><tr><td>UCC21530</td><td><span class="ok">✓</span> 4/6 A, UVLO 12 V, 125 V/ns, € 2.9</td></tr><tr><td>UCC21520</td><td><span class="hl">✗</span> UVLO 8 V (Si version)</td></tr><tr><td>2 × UCC5350MC</td><td>✓ with clamp, but 2 supplies</td></tr></table><p style="margin-top:6px">Dead time: R<sub>DT</sub> = 10 kΩ → ≈ 100 ns (data-sheet formula) &gt; mismatch 6 ns + gate fall ≈ 15 ns.</p></div>`],
    ['Bias supply', `<div class="small"><p>P<sub>G</sub> = 46 nC × 22 V × 100 kHz = <b>0.10 W</b>/switch; + I<sub>Q</sub>ΔV ≈ 2.5 mA × 22 V = 0.055 W → <b>0.31 W</b> for both → aux supply <b>≥ 1 W</b>, C<sub>iso</sub> &lt; 10 pF.</p><p>Bootstrap charge per cycle: Q<sub>G</sub> + I<sub>Q</sub>·D/f = 46 + 23 = 69 nC on C+ ∥ C− in series (0.5 µF) → ripple ≈ <b>0.14 V</b> ✓</p><p class="wx-buy"><b>C<sub>boot</sub>:</b> 2 × 1 µF X7R ≥ 25 V (C+ and C− of the split), + 100 nF at the pins. <b>D<sub>boot</sub>:</b> 650 V SiC Schottky, ≥ 1 A (no Q<sub>rr</sub>, rated ≥ V<sub>bus</sub>). <b>R<sub>boot</sub>:</b> 2.2 Ω 0805: first-charge inrush ≈ 22 V / 2.2 Ω = 10 A → τ = 2.2 Ω × 0.5 µF ≈ 1.1 µs, refilled within the low-side on-time (5 µs). Bypass 100 nF + 1 µF on every V<sub>DD</sub>/V<sub>SS</sub> pin.</p></div>`],
    ['Protection', `<ul class="small"><li><b>UVLO</b> 12 V on both channels (inside U1) ✓</li><li><b>R<sub>GS</sub> 10 kΩ</b> at each gate–Kelvin pair: gate held off when unpowered</li><li><b>Dead time / interlock</b> via DT ✓</li><li><b>Over-current:</b> U1 has no DESAT → shunt + comparator pulls <b>EN</b> low (≈ 1 µs &lt; SiC t<sub>sc</sub> 2–3 µs)</li><li><b>Miller clamp</b> not needed: crosstalk margin ≈ 1.9× with −3.9 V. If it were not, swap to UCC5350MC (clamp) per channel.</li></ul>`],
    ['Layout + verify', `<ul class="small"><li>Driver ≤ 15 mm from the TO-247-4 pins, gate and Kelvin return stacked on adjacent layers → <b>L<sub>G</sub> ≈ 15 nH</b> (the value used in step 5)</li><li>Ceramic capacitors across the leg → power loop ≈ 10–15 nH</li><li>Creepage at 400 V: 4 mm basic → SOIC-14 WB (≥ 8 mm) ✓; no copper under the barrier</li><li>Verify: <code>05_sic_negative_bias.cir</code> with the layout inductances; driver dissipation ≈ 0.1 W → negligible ΔT</li></ul>`]];
  Deck.hook('s-example-v1', {
    enter() { $('wxChips').innerHTML = FLOW.map((f, i) => `<span class="wx-chip" data-i="${i + 1}">${i + 1} ${K.hsub(f[0].replace(/ \/ off$/, ''))}</span>`).join(''); },
    step(n, s) {
      s.querySelectorAll('.wxpart').forEach(g => { const k = +g.dataset.k; g.classList.toggle('on', k <= Math.max(n, 1)); g.classList.toggle('new', k === n); });
      s.querySelectorAll('.wx-chip').forEach(c => { const i = +c.dataset.i; c.classList.toggle('cur', i === n); c.classList.toggle('done', i < n); });
      const w = WX[n - 1];
      $('wxInfo').innerHTML = w ? `<div class="kicker">Flow step ${n} · ${PH[FLOW[n - 1][3]][0]}</div><h3 style="font-size:28px;margin:4px 0 8px">${K.hsub(w[0])}</h3>${w[1]}` : `<div class="kicker">Worked example</div><h3 style="font-size:28px;margin:4px 0 8px">The same nine steps as the flow chart</h3><p>Each click is one step of the flow. The schematic on the left grows as each part is calculated; new parts glow.</p><p class="small">Specification: 400 V SiC half-bridge, 100 kHz, 15 A, 50 V/ns.</p>`;
    }
  });

  /* ---------- UVLO / interlock / dead time ---------- */
  Deck.hook('s-uvlo', { enter() {
    const spec = [{ id: 'dt', label: 'dead time', min: 0, max: 120, step: 2, val: 60, unit: 'ns' }, { id: 'mm', label: 'delay mismatch', min: 0, max: 60, step: 1, val: 10, unit: 'ns' }, { id: 'tf', label: 'gate fall/rise time', min: 5, max: 80, step: 1, val: 25, unit: 'ns' }];
    let c;
    const run = () => {
      const v = c.vals; const [a, b, d] = stack($('uvPlot'), 3, 4);
      // UVLO panel
      const t = [], vdd = [], out = []; let en = false;
      for (let x = 0; x <= 10; x += 0.01) { const V = x < 4 ? 18 * x / 4 : x < 6 ? 18 : Math.max(0, 18 * (10 - x) / 4); if (!en && V > 12) en = true; if (en && V < 11) en = false; t.push(x); vdd.push(V); out.push(en && (Math.floor(x * 4) % 2 === 0) ? V : 0); }
      K.plot(a, { x: { min: 0, max: 10, label: 'time (ms) — V_DD ramps up and down' }, y: { min: -1, max: 20, label: 'V (V)' }, margin: { b: 40 },
        series: [{ x: t, y: out, color: '--c3', width: 2, label: 'driver output (PWM)' }, { x: t, y: vdd, color: '--ink', width: 2.6, label: 'V_DD' }],
        hlines: [{ y: 12, label: 'V_UVLO+ 12 V', color: '--bad' }, { y: 11, label: 'V_UVLO− 11 V', color: '--c4', left: true }] });
      // timing
      const tp = 40, tH = tp + v.mm, tL = tp, T0 = 50, Von = 18, Voff = -4, Vth = 2.5;
      const tt = [], inH = [], inL = [], gH = [], gL = []; let ov = 0, offH = NaN, onL = NaN;
      for (let x = 0; x <= 300; x += 0.5) {
        tt.push(x); inH.push(x < T0 ? 1 : 0); inL.push(x >= T0 + v.dt ? 1 : 0);
        const fh = Math.min(1, Math.max(0, (x - T0 - tH) / v.tf)); const vh = Von - (Von - Voff) * fh;
        const rl = Math.min(1, Math.max(0, (x - T0 - v.dt - tL) / v.tf)); const vl = Voff + (Von - Voff) * rl;
        gH.push(vh); gL.push(vl); if (vh > Vth && vl > Vth) ov += 0.5; if (isNaN(offH) && vh < Vth) offH = x; if (isNaN(onL) && vl > Vth) onL = x;
      }
      K.plot(b, { x: { min: 0, max: 300 }, y: { min: -0.3, max: 2.6, ticks: [0, 1, 1.5, 2.5] }, margin: { b: 22 }, legend: false,
        series: [{ x: tt, y: inH.map(q => q + 1.5), color: '--c1', width: 2.4 }, { x: tt, y: inL, color: '--c2', width: 2.4 }], hlines: [] });
      b.querySelectorAll('text').forEach(e => { if (e.getAttribute('text-anchor') === 'end' && +e.getAttribute('x') < 70) e.textContent = { '0': 'IN_L 0', '1': '1', '1.5': 'IN_H 0', '2.5': '1' }[e.textContent] ?? e.textContent; });
      const spans = ov > 0 ? [{ x0: Math.min(onL, offH), x1: Math.max(onL, offH), color: '--bad', opacity: 0.25, label: 'shoot-through' }] : [{ x0: offH, x1: onL, color: '--c4', opacity: 0.12, label: 'body diode conducts' }];
      K.plot(d, { x: { min: 0, max: 300, label: 'time (ns) — PWM edge at 50 ns' }, y: { min: -6, max: 21, label: 'v_GS (V)' },
        series: [{ x: tt, y: gH, color: '--c1', label: 'v_GS high side' }, { x: tt, y: gL, color: '--c2', label: 'v_GS low side' }], hlines: [{ y: Vth, label: 'V_TH', color: '--muted' }], spans });
      readout($('uvRead'), [['effective dead time', (onL - offH).toFixed(0) + ' ns'], ['overlap above V_TH', ov.toFixed(0) + ' ns'], ['verdict', ov > 0 ? '<span class="hl">SHOOT-THROUGH</span>' : '<span class="ok">safe</span>'], ['needed ≥', (v.mm + v.tf * (Von - Vth) / (Von - Voff) + v.tf * (Vth - Voff) / (Von - Voff)).toFixed(0) + ' ns + margin']]);
    };
    c = K.controls($('uvCtl'), spec, run); run();
  } });

  /* ---------- active Miller clamp ---------- */
  Deck.hook('s-clamp', { enter() {
    const spec = [{ id: 'dv', label: 'dv/dt of the other switch', min: 20, max: 150, step: 5, val: 60, unit: 'V/ns' }, { id: 'Lc', label: 'clamp trace L', min: 1, max: 40, step: 1, val: 5, unit: 'nH' }, { id: 'Rgi', label: 'R_G,I (inside the die)', min: 0.5, max: 12, step: 0.5, val: 1.5, unit: 'Ω' }];
    let c; const Vth = 2.5;
    const run = () => {
      const v = c.vals; const base = { dvdt: v.dv * 1e9, Vth, Rgi: v.Rgi, Cds0: 1e-9 };
      const r0 = G.crosstalkSim(Object.assign({}, base, { Roff: 10, Lg: 10e-9 }));
      const r1 = G.crosstalkSim(Object.assign({}, base, { clamp: true, Lg: v.Lc * 1e-9 }));
      const r2 = G.crosstalkSim(Object.assign({}, base, { clamp: true, Lg: v.Lc * 1e-9, Voff: -4 }));
      const x = r0.t.map(ns);
      K.plot($('mcPlot'), { x: { min: 0, max: ns(r0.p_.tEnd), label: 'time (ns) — the other switch turns on' }, y: { min: -6, max: 8, label: 'v_GS of the OFF switch (V)' },
        series: [{ x, y: r0.vgs, color: '--c2', label: 'R_G,off = 10 Ω, no clamp', width: 2.6 }, { x, y: r1.vgs, color: '--c3', label: 'active Miller clamp', width: 2.6 }, { x, y: r2.vgs, color: '--c1', label: 'clamp + V_off = −4 V', width: 2.6, dash: '6 4' }],
        hlines: [{ y: Vth, label: 'V_TH (hot)', color: '--bad' }] });
      const f = r => r.peak.toFixed(2) + ' V' + (r.peak > Vth ? ' ✗' : ' ✓');
      readout($('mcRead'), [['no clamp', f(r0)], ['clamp', f(r1)], ['clamp + −4 V', f(r2)], ['shoot-through (no clamp)', r0.ishPeak.toFixed(1) + ' A']]);
    };
    c = K.controls($('mcCtl'), spec, run); run();
  } });

  /* ---------- soft turn-off / active clamping ---------- */
  const soCache = {};
  Deck.hook('s-softoff', { enter(s) {
    const btns = s.querySelectorAll('#soBtns .btn');
    const run = IL => {
      btns.forEach(b => b.classList.toggle('on', +b.dataset.i === IL));
      if (!soCache[IL]) {
        const base = { Vbus: 450, Ld: 80e-9, Rloop: 2.5, tOn: 5e-9, tOff: 250e-9, tEnd: 520e-9, dt: 10e-12, IL };
        soCache[IL] = [[G.switchSim(Object.assign({}, base, { RgOff: 1 })), '--c2', 'normal turn-off (1 Ω)'], [G.switchSim(Object.assign({}, base, { RgOff: 22 })), '--c1', 'soft turn-off (22 Ω)'], [G.switchSim(Object.assign({}, base, { RgOff: 1, Vtvs: 560, Rtvs: 2 })), '--c3', 'active clamp, TVS 560 V']];
      }
      const R = soCache[IL]; const [a, b] = stack($('soPlot'), 2);
      K.plot(a, { x: { min: 240, max: 420 }, y: { min: 0, max: 760, label: 'v_DS (V)' }, margin: { b: 26 }, series: R.map(([r, c, l]) => ({ x: r.t.map(ns), y: r.vds, color: c, label: l })), hlines: [{ y: 650, label: 'V_DSS = 650 V', color: '--bad' }, { y: 450, label: 'V_bus', color: '--muted', left: true }] });
      K.plot(b, { x: { min: 240, max: 420, label: 'time (ns) — turn-off of the fault current' }, y: { min: -5, max: IL * 1.3, label: 'i_D (A)' }, series: R.map(([r, c, l]) => ({ x: r.t.map(ns), y: r.id, color: c, label: l })), legend: false });
      readout($('soRead'), R.map(([r, c, l]) => [l.split(' (')[0].replace(', TVS 560 V', ''), r.vdsPeak.toFixed(0) + ' V' + (r.vdsPeak > 650 ? ' ✗' : ' ✓')]).concat(R.map(([r, c, l]) => ['E_off', (r.Eoff * 1e6).toFixed(0) + ' µJ'])));
    };
    btns.forEach(b => b.onclick = () => run(+b.dataset.i)); run(50);
  } });

  /* ---------- DESAT ---------- */
  Deck.hook('s-desat', { enter(s) {
    let dev = 'IGBT';
    const spec = [{ id: 'tb', label: 'internal blanking', min: 0.1, max: 3, step: 0.05, val: 1.0, unit: 'µs' }, { id: 'C', label: 'C_blank', min: 0, max: 330, step: 10, val: 100, unit: 'pF' },
      { id: 'Vd', label: 'DESAT threshold', min: 4, max: 10, step: 0.5, val: 9, unit: 'V' }, { id: 'soft', label: 'soft turn-off time', min: 0.2, max: 3, step: 0.1, val: 1.5, unit: 'µs' }];
    let c;
    const run = () => {
      const v = c.vals; const tsc = dev === 'IGBT' ? 10e-6 : 2.5e-6;
      const d = G.desatTimeline({ tblank: v.tb * 1e-6, Cblk: v.C * 1e-12, Vdesat: v.Vd, tsoftoff: v.soft * 1e-6, tsc, Isat: dev === 'IGBT' ? 400 : 250, Inom: dev === 'IGBT' ? 100 : 50, Vce0: dev === 'IGBT' ? 1.8 : 1.2 });
      const [a, b] = stack($('dsPlot'), 2);
      const x = d.t.map(us);
      K.plot(a, { x: { min: 0, max: 12 }, y: { min: 0, max: 450, label: 'i (A)', color: '--c3' }, y2: { min: 0, max: 800, label: 'v_CE/v_DS (V)', color: '--c2' }, margin: { b: 26 },
        series: [{ x, y: d.i, color: '--c3', label: 'current' }, { x, y: d.v, color: '--c2', axis: 'y2', label: 'voltage' }],
        spans: [{ x0: us(d.tsc0), x1: us(d.tsc0 + tsc), color: '--c3', opacity: 0.08, label: 'withstand time t_sc' }],
        vlines: [{ x: us(d.tDetect), label: 'fault detected', color: d.ok ? '--ok' : '--bad' }], legend: true });
      K.plot(b, { x: { min: 0, max: 12, label: 'time (µs)' }, y: { min: 0, max: 12, label: 'DESAT pin (V)' }, series: [{ x, y: d.vdes, color: '--c5', label: 'V_DESAT pin' }],
        hlines: [{ y: v.Vd, label: 'DESAT threshold', color: '--bad', left: true }], vlines: [{ x: us(d.tsc0), label: 'short circuit', dy: 30 }] });
      readout($('dsRead'), [['detection after SC', (us(d.tDetect - d.tsc0)).toFixed(2) + ' µs'], ['withstand t_sc', us(tsc).toFixed(1) + ' µs'], ['energy until detect', E(d.Esc, 'J')], ['verdict', d.ok ? '<span class="ok">SAFE</span>' : '<span class="hl">DEVICE FAILS</span>']]);
    };
    c = K.controls($('dsCtl'), spec, run);
    s.querySelectorAll('#dsDev .btn').forEach(b => b.onclick = () => { dev = b.dataset.d; s.querySelectorAll('#dsDev .btn').forEach(q => q.classList.toggle('on', q === b)); run(); });
    run();
  } });

  /* ---------- active gate driver (animated, stepped) ---------- */
  let agdCache = null, agdRaf = 0, agdShown = 0;
  function agdData() {
    if (agdCache) return agdCache;
    const base = { Ld: 40e-9, Rloop: 3, tOn: 5e-9, tOff: 150e-9, tEnd: 330e-9, dt: 10e-12 };
    const r2 = G.switchSim(Object.assign({}, base, { RgOff: 2 }));
    const r30 = G.switchSim(Object.assign({}, base, { RgOff: 30 }));
    const ragd = G.switchSim(Object.assign({}, base, { rgFn: (t, x, p, on) => on ? null : (x[1] > 0.85 * p.Vbus ? 30 : 2) }));
    const Vb = ragd.p_.Vbus; let sw = false;
    const rg = r => r.t.map(() => 0);
    const R2 = rg(r2).map(() => 2), R30 = rg(r30).map(() => 30), Ra = ragd.t.map((t, k) => { if (t < 150e-9) return 2; if (!sw && ragd.vds[k] > 0.85 * Vb) sw = true; return sw ? 30 : 2; });
    const tsw = ragd.t[ragd.vds.findIndex((v, k) => ragd.t[k] > 150e-9 && v > 0.85 * Vb)];
    const tend = ragd.t[ragd.id.findIndex((v, k) => ragd.t[k] > tsw && v < 0.02 * ragd.p_.IL)];
    agdCache = { L: [[r2, R2, '--c2', 'fixed 2 Ω (strong)'], [r30, R30, '--c1', 'fixed 30 Ω (weak)'], [ragd, Ra, '--c3', 'AGD: 2 Ω → 30 Ω']], tsw, tend, Vb };
    return agdCache;
  }
  function agdDraw(n, frac) {
    const d = agdData(), [a, b, c] = stack($('agdPlot'), 3), X = { min: 140, max: 320 };
    const cut = (arr, r, i) => i === n - 1 ? arr.filter((_, k) => ns(r.t[k]) <= 140 + 180 * frac) : arr;
    const ser = (pick) => d.L.slice(0, n).map(([r, R, col, lab], i) => { const y = pick(r, R); const x = r.t.map(ns); const m = cut(x, r, i).length; return { x: x.slice(0, m), y: y.slice(0, m), color: col, label: lab, width: i === n - 1 ? 3 : 2 }; });
    const spans = n >= 3 && frac >= 1 ? [{ x0: 150, x1: ns(d.tsw), color: '--c3', opacity: 0.14 }, { x0: ns(d.tsw), x1: ns(d.tend), color: '--c4', opacity: 0.2 }] : [];
    K.plot(a, { x: X, y: { min: 0, max: 48, label: 'gate resistance (Ω)' }, margin: { b: 22 }, spans, series: ser((r, R) => R) });
    K.plot(b, { x: X, y: { min: 0, max: 620, label: 'v_DS (V)' }, margin: { b: 22 }, spans, hlines: [{ y: d.Vb, label: 'V_bus', left: true }], series: ser(r => r.vds) });
    K.plot(c, { x: Object.assign({ label: 'time (ns), turn-off' }, X), y: { min: -6, max: 16, label: 'i_D (A)' }, spans, series: ser(r => r.id) });
    const TX = ['<b>Click to compare three turn-offs</b> of the same switch: 400 V, 10 A, 40 nH loop.', '<b>1 · Fixed 2 Ω (strong).</b> v<sub>DS</sub> rises fast (low E<sub>off</sub>), but the current then falls just as fast: L·di/dt gives a large overshoot.', '<b>2 · Fixed 30 Ω (weak).</b> The overshoot is gone, but the whole edge is slow: the voltage rise drags on at full current, so E<sub>off</sub> is about 8 × larger.', '<b>3 · AGD, two stages.</b> <span style="color:var(--c3);font-weight:700">Green band:</span> pull hard (2 Ω) while v<sub>DS</sub> rises, where speed is cheap. At 85 % of V<sub>bus</sub> the current is about to fall, so <span style="color:var(--c4);font-weight:700">orange band:</span> switch to 30 Ω. di/dt and the overshoot drop, while E<sub>off</sub> stays close to the fast case.'];
    $('agdTxt').innerHTML = TX[Math.min(3, n)];
    $('agdRead').innerHTML = '<tr><th></th><th>overshoot</th><th>E<sub>off</sub></th></tr>' + d.L.slice(0, n).map(([r, R, col, lab]) => `<tr><td style="color:var(${col});font-weight:700">${K.hsub(lab)}</td><td>${(r.vdsPeak - d.Vb).toFixed(0)} V</td><td>${(r.Eoff * 1e6).toFixed(1)} µJ</td></tr>`).join('');
  }
  function agdPlay(n) {
    cancelAnimationFrame(agdRaf); const n_ = Math.min(3, n); if (n_ <= 0) { agdShown = 0; agdDraw(0, 1); return; }
    if (n_ === agdShown || navigator.webdriver) { agdShown = n_; agdDraw(n_, 1); return; }
    agdShown = n_; const t0 = performance.now(), D = 2200;
    const tick = now => { const f = Math.min(1, (now - t0) / D); agdDraw(n_, f); if (f < 1) agdRaf = requestAnimationFrame(tick); };
    agdRaf = requestAnimationFrame(tick);
  }
  Deck.hook('s-smart', {
    enter() { agdShown = 0; },
    step(n) { agdPlay(n); },
    leave() { cancelAnimationFrame(agdRaf); },
    play() { const k = agdShown || 1; agdShown = 0; agdPlay(k); }
  });

  /* ---------- probe artifact ---------- */
  function probeFilter(t, v, Llead, Cp = 10e-12, Rp = 25) {
    const out = [v[0]]; let y = v[0], dy = 0;
    for (let i = 1; i < t.length; i++) {
      const dt = t[i] - t[i - 1], sub = 40, h = dt / sub;
      for (let k = 0; k < sub; k++) { const u = v[i - 1] + (v[i] - v[i - 1]) * (k / sub); const ddy = (u - y - Rp * Cp * dy) / (Llead * Cp); dy += ddy * h; y += dy * h; }
      out.push(y);
    }
    return out;
  }
  let prR = null;
  Deck.hook('s-probe', { enter() {
    prR = prR || G.switchSim({ RgOn: 2, RgOff: 2, tOn: 10e-9, tOff: 150e-9, tEnd: 300e-9, dt: 10e-12, decim: 5 });
    const spec = [{ id: 'len', label: 'ground lead length', min: 2, max: 200, step: 1, val: 150, unit: 'mm' }];
    const run = v => {
      const L = v.len * 1e-9; const meas = probeFilter(prR.t, prR.vds, L);
      const x = prR.t.map(ns); const f = 1 / (2 * Math.PI * Math.sqrt(L * 10e-12));
      K.plot($('prPlot'), { x: { min: 0, max: 300, label: 'time (ns)' }, y: { min: -150, max: 750, label: 'v_DS (V)' }, series: [{ x, y: prR.vds, color: '--ink', label: 'true (die)', width: 2 }, { x, y: meas, color: '--c2', label: 'measured with ' + v.len + ' mm lead', width: 2.4 }] });
      readout($('prRead'), [['lead inductance', E(L, 'H')], ['probe resonance', E(f, 'Hz')], ['true peak', Math.max(...prR.vds).toFixed(0) + ' V'], ['measured peak', Math.max(...meas).toFixed(0) + ' V']]);
    };
    const c = K.controls($('prCtl'), spec, run); run(c.vals);
  } });

  /* ---------- debug clinic ---------- */
  const CASES = [
    { t: 'Gate oscillates', sym: 'New layout: driver 6 cm from the MOSFET, R_G removed “to switch faster”. v_GS rings at every edge and overshoots well above V_on.', kind: 'sw', bad: { Lg: 60e-9, RgOn: 0.5, RgOff: 0.5, Rgi: 0.5 }, fix: { Lg: 8e-9, RgOn: 5, RgOff: 3, Rgi: 0.5 }, sig: ['vgs', 'vds'],
      cause: '<b>Cause:</b> under-damped gate loop: L_G ≈ 60 nH with R_tot ≈ 3 Ω → ζ ≈ 0.3. The gate rings at ~20 MHz; the overshoot can exceed V_GS,max and the undershoot can briefly turn the switch off.', fixt: '<b>Fix:</b> driver at the device, gate/return on adjacent layers (L_G ≈ 8 nH) and R_G back to 5 Ω (ζ > 1).' },
    { t: 'Slow turn-on, hot switch', sym: 'Strong 9 A driver, yet E_on is twice the datasheet value and the gate shows a “dent” during current rise. The gate return is connected to the power-ground plane.', kind: 'sw', bad: { Ls: 12e-9 }, fix: { Ls: 0.3e-9 }, sig: ['vgs', 'id'],
      cause: '<b>Cause:</b> common-source inductance (12 nH source path shared by gate and power currents). L_S·di/dt subtracts from the gate drive.', fixt: '<b>Fix:</b> Kelvin-source connection (TO-247-4 or a separate trace from the source pin) — E_on drops back.' },
    { t: 'Low-side heats up at no load', sym: 'Synchronous buck with a SiC leg: the low-side switch runs hot and the input current shows a spike at every high-side turn-on. Hot V_TH ≈ 2 V, dv/dt ≈ 100 V/ns, V_off = 0 V, R_off = 10 Ω.', kind: 'xt', bad: { dvdt: 100e9, Vth: 2.0, Roff: 10 }, fix: { dvdt: 100e9, Vth: 2.0, Roff: 10, clamp: true, Voff: -4 },
      cause: '<b>Cause:</b> dv/dt-induced (Miller) turn-on of the OFF switch: C_GD·dv/dt through R_off lifts v_GS above V_TH → partial shoot-through every cycle.', fixt: '<b>Fix:</b> −4 V off-rail + active Miller clamp (or lower R_off with split outputs); verify the low-side v_GS during high-side turn-on.' },
    { t: 'MOSFET dies at turn-off', sym: '650 V MOSFETs fail on a 400 V bus after a board revision. The DC-link film capacitor was moved 5 cm away and R_off was reduced to 1 Ω, with V_off = −5 V.', kind: 'sw', bad: { Ld: 80e-9, RgOff: 1, Voff: -5, IL: 20 }, fix: { Ld: 15e-9, RgOff: 5, Voff: -5, IL: 20 }, sig: ['vds', 'id'], line: 650,
      cause: '<b>Cause:</b> turn-off overshoot ΔV = L_loop·di/dt. 80 nH loop at fast di/dt pushes v_DS above the 650 V rating → avalanche.', fixt: '<b>Fix:</b> ceramic decoupling capacitors across the leg (L_loop ≈ 15 nH) and a moderate R_off; a TVS/active clamp only as backup.' },
    { t: '100 MHz ringing everywhere', sym: 'Student reports “severe 100 MHz oscillation” on v_DS with a 500 MHz passive probe using the 15 cm alligator ground lead. The converter efficiency is as expected.', kind: 'probe', bad: { len: 150 }, fix: { len: 5 },
      cause: '<b>Cause:</b> measurement artefact — the ground lead (≈150 nH) resonates with the probe tip capacitance (≈10 pF).', fixt: '<b>Fix:</b> spring-tip ground at the device (≈5 mm), or an optically isolated probe for high-side signals. Debug the measurement before the circuit.' },
    { t: 'High-side drops out at low speed', sym: 'Motor drive with a bootstrap HVIC: at start-up and at low speed (long high-side on-times) the high-side output randomly switches off.', kind: 'boot', bad: { C: 100e-9 }, fix: { C: 1e-6 },
      cause: '<b>Cause:</b> bootstrap droop: the driver quiescent current I_Q discharges C_boot during long on-times until the high-side UVLO turns the gate off.', fixt: '<b>Fix:</b> size C_boot for the longest on-time (here 1 µF), force a refresh pulse at low speed, or use an isolated bias supply.' }];
  Deck.hook('s-clinic', { enter() {
    const list = $('clinicList'); let cur = 0, fixed = false;
    list.innerHTML = CASES.map((c, i) => `<div class="case" data-i="${i}"><span class="badge">${i + 1}</span><span>${c.t}</span></div>`).join('');
    const scopeCol = { vgs: '#ffd24a', vds: '#4ad7ff', id: '#ff6b9b' };
    const draw = () => {
      const c = CASES[cur]; const P = $('clinicPlot');
      list.querySelectorAll('.case').forEach(e => e.classList.toggle('sel', +e.dataset.i === cur));
      $('clinicTitle').textContent = `Case ${cur + 1}: ${c.t}`; $('clinicSymptom').innerHTML = K.hsub(c.sym);
      $('clinicCause').innerHTML = K.hsub(c.cause); $('clinicFixText').innerHTML = K.hsub(c.fixt);
      $('clinicFix').classList.toggle('on', fixed);
      $('clinicFig').innerHTML = window.ClinicFig ? window.ClinicFig(cur) : '';
      const prm = fixed ? c.fix : c.bad;
      const sty = { '--ink': '#cfe8cf' };
      if (c.kind === 'sw') {
        const r = G.switchSim(Object.assign({ tOn: 10e-9, tOff: 300e-9, tEnd: 560e-9, dt: 10e-12 }, prm));
        const x = r.t.map(ns); const [a, b] = stack(P, 2);
        const s1 = c.sig[0], s2 = c.sig[1];
        const rng = { vgs: [Math.min(-8, r.vgsMin - 1), Math.max(16, r.vgsMax + 1)], vds: [-50, Math.max(700, r.vdsPeak * 1.05)], id: [-5, Math.max(25, r.idPeak * 1.1)] };
        const lab = { vgs: 'v_GS (V)', vds: 'v_DS (V)', id: 'i_D (A)' };
        K.plot(a, { x: { min: 0, max: 560 }, y: { min: rng[s1][0], max: rng[s1][1], label: 'CH1 ' + lab[s1] }, margin: { b: 26 }, series: [{ x, y: r[s1], color: scopeCol[s1], width: 2 }], hlines: s1 === 'vds' && c.line ? [{ y: c.line, label: 'V_DSS rating', color: '#ff5050' }] : [] });
        K.plot(b, { x: { min: 0, max: 560, label: 'time (ns)' }, y: { min: rng[s2][0], max: rng[s2][1], label: 'CH2 ' + lab[s2] }, series: [{ x, y: r[s2], color: scopeCol[s2], width: 2 }], hlines: s2 === 'vds' && c.line ? [{ y: c.line, label: 'V_DSS rating', color: '#ff5050' }] : [] });
        const info = `E_on ${(r.Eon * 1e6).toFixed(0)} µJ · E_off ${(r.Eoff * 1e6).toFixed(0)} µJ · v_DS,pk ${r.vdsPeak.toFixed(0)} V · v_GS ${r.vgsMin.toFixed(1)}…${r.vgsMax.toFixed(1)} V`;
        addCaption(P, info);
      } else if (c.kind === 'xt') {
        const r = G.crosstalkSim(prm); const x = r.t.map(ns); const [a, b] = stack(P, 2);
        K.plot(a, { x: { min: 0, max: 60 }, y: { min: -6, max: 8, label: 'CH1 low-side v_GS (V)' }, margin: { b: 26 }, series: [{ x, y: r.vgs, color: scopeCol.vgs }], hlines: [{ y: prm.Vth, label: 'V_TH (hot)', color: '#ff5050' }] });
        K.plot(b, { x: { min: 0, max: 60, label: 'time (ns)' }, y: { min: 0, max: Math.max(10, r.ishPeak * 1.2), label: 'CH2 shoot-through (A)' }, series: [{ x, y: r.ish, color: scopeCol.id }] });
        addCaption(P, `v_GS peak ${r.peak.toFixed(2)} V · shoot-through ${r.ishPeak.toFixed(1)} A · ${E(r.Esh, 'J')} per edge`);
      } else if (c.kind === 'probe') {
        const r = G.switchSim({ RgOn: 2, RgOff: 2, tOn: 10e-9, tOff: 150e-9, tEnd: 300e-9, dt: 10e-12, decim: 5 });
        const m = probeFilter(r.t, r.vds, prm.len * 1e-9); const x = r.t.map(ns);
        K.plot(P, { x: { min: 0, max: 300, label: 'time (ns)' }, y: { min: -150, max: 750, label: 'CH1 v_DS (V), passive probe' }, series: [{ x, y: m, color: scopeCol.vds }] });
        addCaption(P, `ground lead ${prm.len} mm`);
      } else if (c.kind === 'boot') {
        const t = [], vb = [], ho = []; let V = 11.3, on = true;
        for (let x = 0; x <= 10e-3; x += 10e-6) { const hsOn = (x % 5e-3) < 4e-3; if (hsOn) V -= 150e-6 / prm.C * 10e-6; else V = 11.3; on = hsOn && V > 8.5; t.push(x * 1e3); vb.push(V); ho.push(on ? 12 : 0); }
        const [a, b] = stack(P, 2);
        K.plot(a, { x: { min: 0, max: 10 }, y: { min: 0, max: 13, label: 'CH1 V_HB−V_HS (V)' }, margin: { b: 26 }, series: [{ x: t, y: vb, color: scopeCol.vgs }], hlines: [{ y: 8.5, label: 'HS UVLO', color: '#ff5050' }] });
        K.plot(b, { x: { min: 0, max: 10, label: 'time (ms)' }, y: { min: -1, max: 14, label: 'CH2 high-side v_GS (V)' }, series: [{ x: t, y: ho, color: scopeCol.vds }] });
        addCaption(P, `C_boot = ${E(prm.C, 'F')}, I_Q = 150 µA, high-side on 4 ms`);
      }
    };
    function addCaption(P, txt) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;right:14px;top:4px;color:#9fdc9f;font-family:var(--mono);font-size:15px;background:rgba(0,0,0,.5);padding:2px 8px;border-radius:6px'; d.textContent = txt; P.appendChild(d); }
    list.querySelectorAll('.case').forEach(e => e.onclick = () => { cur = +e.dataset.i; fixed = false; $('clinicAnswer').classList.remove('on'); draw(); });
    $('clinicReveal').onclick = () => $('clinicAnswer').classList.toggle('on');
    $('clinicFix').onclick = () => { fixed = !fixed; draw(); };
    $('clinicAnswer').classList.remove('on'); draw();
  } });

  /* ---------- PCB layout drawings (figs.js draws them; steps reveal loops) ---------- */

  /* ---------- creepage table ---------- */
  window.CREEPAGE = [[50, 1.2], [100, 1.4], [160, 1.6], [200, 2.0], [250, 2.5], [320, 3.2], [400, 4.0], [500, 5.0], [630, 6.3], [800, 8.0], [1000, 10.0]];
  Deck.hook('s-iso', { enter() {
    if ($('creepTbl')) $('creepTbl').innerHTML = '<tr><th>Working voltage (V<sub>rms</sub>/DC)</th><th>Basic (mm)</th><th>Reinforced (mm)</th></tr>' + window.CREEPAGE.filter(r => r[0] >= 100).map(r => `<tr><td>${r[0]}</td><td>${r[1].toFixed(1)}</td><td>${(2 * r[1]).toFixed(1)}</td></tr>`).join('');
  } });

  /* ---------- gate-voltage windows ---------- */
  Deck.hook('s-sic', { enter() {
    const el = $('winPlot'); el.innerHTML = '';
    const rows = [['Si MOSFET', [-20, 20], [0, 10], [2, 4]], ['IGBT', [-20, 20], [-8, 15], [5, 6.5]], ['SiC MOSFET (gen 3)', [-8, 19], [-4, 15], [1.8, 3.6]], ['SiC MOSFET (+18 V class)', [-10, 22], [-5, 18], [2.0, 4.5]], ['GaN e-mode HEMT', [-10, 7], [-3, 6], [1.1, 2.6]]];
    const W = el.clientWidth || 900, H = el.clientHeight || 650; const m = { l: 250, r: 30, t: 40, b: 60 };
    const sx = v => m.l + (v + 22) / 46 * (W - m.l - m.r); const rh = (H - m.t - m.b) / rows.length;
    let h = `<svg class="plot" viewBox="0 0 ${W} ${H}">`;
    for (let v = -20; v <= 24; v += 4) h += `<line class="grid" x1="${sx(v)}" x2="${sx(v)}" y1="${m.t}" y2="${H - m.b}"/><text x="${sx(v)}" y="${H - m.b + 22}" text-anchor="middle">${v}</text>`;
    h += `<text x="${(m.l + W) / 2}" y="${H - 12}" text-anchor="middle" class="lbl">gate–source voltage (V)</text>`;
    rows.forEach((r, i) => {
      const y = m.t + i * rh + rh * 0.2, bh = rh * 0.6;
      h += `<text x="${m.l - 14}" y="${y + bh / 2 + 6}" text-anchor="end" class="lbl" style="font-size:18px;fill:var(--ink)">${r[0]}</text>`;
      h += `<rect x="${sx(r[1][0])}" y="${y}" width="${sx(r[1][1]) - sx(r[1][0])}" height="${bh}" fill="var(--c1)" opacity=".15" rx="6"><animate attributeName="width" from="0" to="${sx(r[1][1]) - sx(r[1][0])}" dur="0.6s"/></rect>`;
      h += `<rect x="${sx(r[2][0])}" y="${y + bh * 0.25}" width="${sx(r[2][1]) - sx(r[2][0])}" height="${bh * 0.5}" fill="var(--c1)" opacity=".75" rx="4"><animate attributeName="opacity" from="0" to=".75" dur="1.2s"/></rect>`;
      h += `<rect x="${sx(r[3][0])}" y="${y - 4}" width="${Math.max(4, sx(r[3][1]) - sx(r[3][0]))}" height="${bh + 8}" fill="var(--c2)" opacity=".75"/>`;
      h += `<text x="${sx(r[2][0]) - 4}" y="${y + bh / 2 + 5}" text-anchor="end" style="font-size:13px">${r[2][0]}</text><text x="${sx(r[2][1]) + 4}" y="${y + bh / 2 + 5}" style="font-size:13px">${r[2][1]}</text>`;
    });
    h += `<rect x="${m.l}" y="8" width="18" height="12" fill="var(--c1)" opacity=".15"/><text x="${m.l + 24}" y="19">abs. max</text><rect x="${m.l + 110}" y="8" width="18" height="12" fill="var(--c1)" opacity=".75"/><text x="${m.l + 134}" y="19">recommended off … on</text><rect x="${m.l + 330}" y="8" width="18" height="12" fill="var(--c2)" opacity=".75"/><text x="${m.l + 354}" y="19">V_TH range</text></svg>`;
    el.innerHTML = h;
  } });

  /* ---------- isolated supply ---------- */
  Deck.hook('s-supply', { enter() {
    const spec = [{ id: 'Qg', label: 'Q_G', min: 5, max: 2000, step: 5, val: 45, unit: 'nC' }, { id: 'dV', label: 'ΔV (V_on − V_off)', min: 5, max: 30, step: 1, val: 22, unit: 'V' },
      { id: 'f', label: 'f_sw', min: 1, max: 1000, step: 1, val: 100, unit: 'kHz' }, { id: 'Iq', label: 'driver I_Q', min: 0, max: 10, step: 0.5, val: 3, unit: 'mA' },
      { id: 'Ci', label: 'C_iso of the supply', min: 1, max: 50, step: 1, val: 10, unit: 'pF' }, { id: 'dv', label: 'dv/dt', min: 5, max: 200, step: 5, val: 100, unit: 'V/ns' }];
    const run = v => { const Pg = v.Qg * 1e-9 * v.dV * v.f * 1e3, Pq = v.Iq * 1e-3 * v.dV, P = Pg + Pq;
      readout($('supRead'), [['gate power', E(Pg, 'W')], ['quiescent', E(Pq, 'W')], ['per channel ×2 margin', E(2 * P, 'W')], ['i_CM = C_iso·dv/dt', E(v.Ci * 1e-12 * v.dv * 1e9, 'A')]]); };
    const c = K.controls($('supCtl'), spec, run); run(c.vals);
  } });

  /* ---------- thermal FD ---------- */
  window.boardThermal = function (o) {
    const NX = o.NX || 80, NY = o.NY || 50, dx = 1e-3;
    const Gs = 390 * 35e-6 * o.layers * o.fill + 0.3 * 1.6e-3; // W/K per square
    const Ga = 2 * o.h * dx * dx;
    const P = new Float64Array(NX * NY), T = new Float64Array(NX * NY).fill(0);
    const add = (x0, y0, w, hgt, p) => { const n = w * hgt; for (let y = y0; y < y0 + hgt; y++) for (let x = x0; x < x0 + w; x++) P[y * NX + x] += p / n; };
    add(30, 22, 5, 4, o.Pdrv); add(42, 23, 2, 1, o.Pr); add(42, 26, 2, 1, o.Pr2 || 0);
    for (let it = 0; it < (o.iters || 1500); it++) {
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
        const i = y * NX + x; let s = 0, g = Ga;
        if (x > 0) { s += T[i - 1]; g += Gs; } if (x < NX - 1) { s += T[i + 1]; g += Gs; } if (y > 0) { s += T[i - NX]; g += Gs; } if (y < NY - 1) { s += T[i + NX]; g += Gs; }
        const tn = (Gs * s + P[i]) / g; T[i] += 1.85 * (tn - T[i]);
      }
    }
    let mx = 0, drv = 0, rr = 0; for (let i = 0; i < T.length; i++) mx = Math.max(mx, T[i]);
    drv = T[24 * NX + 32]; rr = T[23 * NX + 42];
    return { T, NX, NY, max: mx, drv, rr };
  };
  const tickStep = x => x <= 4 ? 1 : x <= 10 ? 2 : x <= 25 ? 5 : x <= 60 ? 10 : x <= 150 ? 25 : 50;
  const niceTop = x => { const st = tickStep(x); return Math.max(st, Math.ceil(x / st) * st); };
  function heat(canvas, res, span) {   // colour scale: ambient … ambient + span (fixed, nice-rounded)
    const ctx = canvas.getContext('2d'); canvas.width = res.NX; canvas.height = res.NY; const img = ctx.createImageData(res.NX, res.NY);
    for (let i = 0; i < res.T.length; i++) { const f = Math.max(0, Math.min(1, res.T[i] / span)); const r = Math.round(255 * Math.min(1, 2 * f)), g = Math.round(255 * (f < 0.5 ? f * 1.6 : 1.6 * (1 - f))), b = Math.round(255 * Math.max(0, 1 - 2 * f)); img.data.set([r, g, b, 255], i * 4); }
    ctx.putImageData(img, 0, 0);
  }
  Deck.hook('s-thermal', { enter() {
    const spec = [{ id: 'Qg', label: 'Q_G', min: 10, max: 1500, step: 10, val: 100, unit: 'nC' }, { id: 'f', label: 'f_sw', min: 10, max: 1000, step: 10, val: 200, unit: 'kHz' },
      { id: 'dV', label: 'ΔV', min: 10, max: 30, step: 1, val: 22, unit: 'V' }, { id: 'Rext', label: 'R_G,ext / R_tot', min: 0, max: 0.9, step: 0.05, val: 0.4 }, { id: 'fill', label: 'copper fill', min: 0.1, max: 1, step: 0.05, val: 0.5 }];
    let pend;
    const run = v => {
      const Pg = v.Qg * 1e-9 * v.dV * v.f * 1e3; const Pr = Pg * v.Rext; const Pdrv = Pg * (1 - v.Rext) * 0.7 + 0.06;
      const r = window.boardThermal({ Pdrv, Pr, layers: 2, fill: v.fill, h: 12, iters: 900 });
      const span = niceTop(r.max); heat($('thCanvas'), r, span);
      const st = tickStep(r.max); let tk = ''; for (let d = 0; d <= span + 1e-9; d += st) tk += `<span style="left:${(d / span * 100).toFixed(2)}%">${25 + d}</span>`; $('thTicks').innerHTML = tk;
      const thetaJB = 45; const Tj = 25 + r.drv + Pdrv * thetaJB;
      readout($('thRead'), [['gate power', E(Pg, 'W')], ['driver IC power', E(Pdrv, 'W')], ['R_G board ΔT', '+' + r.rr.toFixed(1) + ' K'], ['driver T_j (T_a = 25 °C)', Tj.toFixed(0) + ' °C']]);
      $('thLegend').innerHTML = `80 × 50 mm board, 2 × 35 µm Cu, h = 12 W/m²K both sides · T<sub>a</sub> = 25 °C · hottest point ${(25 + r.max).toFixed(1)} °C (+${r.max.toFixed(1)} K).`;
    };
    const c = K.controls($('thCtl'), spec, v => { clearTimeout(pend); pend = setTimeout(() => run(v), 80); }); run(c.vals);
  } });

})();
