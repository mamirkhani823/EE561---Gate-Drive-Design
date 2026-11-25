/* sims.js — slide hooks: every interactive figure of the deck. Uses GDSim (physics) and Kit (plots). */
(function () {
  'use strict';
  const G = window.GDSim, K = window.Kit, E = G.eng;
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
    const vmax = Math.max(p.Von + 2, Math.max(...s.vgs) + 1), vmin = Math.min(p.Voff - 1, Math.min(...s.vgs) - 1, -1);
    K.plot(a, { x: { min: ns(t0), max: ns(t1) }, y: { min: vmin, max: vmax, label: 'v_GS (V)' },
      series: [{ x, y: s.vdrv, color: '--muted', dash: '5 4', width: 1.6, label: 'driver' }, { x, y: s.vgs, color: '--c1', label: 'v_GS (die)' }].concat(extra.gate || []),
      hlines: extra.hl || [], spans: extra.spans || [], margin: { b: 26 } });
    const imax = Math.max(p.IL * 1.6, Math.max(...s.id) * 1.1);
    K.plot(b, { x: { min: ns(t0), max: ns(t1), label: 'time (ns)' }, y: { min: -0.05 * p.Vbus, max: Math.max(p.Vbus * 1.25, Math.max(...s.vds) * 1.05), label: 'v_DS (V)', color: '--c2' },
      y2: { min: -imax * 0.05, max: imax, label: 'i_D (A)', color: '--c3' },
      series: [{ x, y: s.vds, color: '--c2', label: 'v_DS' }, { x, y: s.id, color: '--c3', axis: 'y2', label: 'i_D' }].concat(extra.power || []),
      spans: extra.spans || [], hlines: extra.hl2 || [] });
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
      points: whyCache.map(d => ({ x: d.R, y: d.E, color: '--c2', r: 5 })).concat(whyCache.map(d => ({ x: d.R, y: d.dv, axis: 'y2', color: '--c1', r: 5 }))) });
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
  let tonR = null;
  function tonTimes(r) {
    const p = r.p_; const f = (pred) => { const i = r.t.findIndex((t, k) => t > p.tOn && pred(k)); return i < 0 ? NaN : r.t[i]; };
    const t1 = f(k => r.vgs[k] >= p.Vth), t2 = f(k => r.id[k] >= p.IL), t3 = f(k => r.vds[k] <= 0.02 * p.Vbus), t4 = f(k => r.vgs[k] >= 0.95 * p.Von);
    return [p.tOn, t1, t2, t3, t4];
  }
  Deck.hook('s-ton', {
    enter() { tonR = tonR || G.switchSim({ tEnd: 240e-9, tOff: 1 }); this.draw(0); },
    step(n) { this.draw(n); },
    draw(n) {
      const r = tonR, T = tonTimes(r);
      const cols = ['--c5', '--c4', '--c2', '--c3'];
      const spans = [];
      for (let k = 1; k <= Math.min(n, 4); k++) spans.push({ x0: ns(T[k - 1]), x1: ns(T[k]), color: cols[k - 1], opacity: k === n ? 0.22 : 0.08, label: String(k) });
      if (n >= 5) { spans.length = 0; spans.push({ x0: ns(T[1]), x1: ns(T[3]), color: '--c2', opacity: 0.15, label: 'v·i overlap' }); }
      twoPanel($('tonPlot'), r, 10e-9, 200e-9, { spans, hl: [{ y: r.p_.Vth, label: 'V_TH', color: '--c4' }, { y: r.Vpl_theory, label: 'V_pl = V_TH+√(I_L/K)', color: '--c2' }],
        power: n >= 5 ? [{ x: r.t.map(ns), y: r.p.map(v => v / 1000 * 2), color: '--c4', dash: '3 3', width: 1.8, label: 'p = v·i (scaled)' }] : [] });
      const op = (id, on) => { const e = $(id); if (e) e.style.opacity = on ? 1 : 0; };
      op('pathGate', n >= 1 && n <= 4); op('pathDiode', n <= 2); op('pathSwitch', n >= 2);
    }
  });

  /* ---------- plateau / gate charge ---------- */
  Deck.hook('s-plateau', { enter() {
    const r = tonR || G.switchSim({ tEnd: 240e-9, tOff: 1 }); tonR = r;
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
  Deck.hook('s-toff', { enter(s) {
    const btns = s.querySelectorAll('#toffBtns .btn');
    const run = (vo) => {
      btns.forEach(b => b.classList.toggle('on', +b.dataset.v === vo));
      const r = G.switchSim({ Voff: vo, tOn: 5e-9, tOff: 200e-9, tEnd: 420e-9 });
      twoPanel($('toffPlot'), r, 190e-9, 400e-9, { hl: [{ y: r.p_.Vth, label: 'V_TH', color: '--c4' }], hl2: [{ y: r.p_.Vbus, label: 'V_bus', color: '--muted' }] });
      readout($('toffRead'), [['E_off', (r.Eoff * 1e6).toFixed(1) + ' µJ'], ['v_DS peak', r.vdsPeak.toFixed(0) + ' V'], ['dv/dt off', (r.dvdtOff / 1e9).toFixed(1) + ' V/ns'], ['plateau I_G', ((r.Vpl_theory - vo) / (r.p_.RdrvOff + r.p_.RgOff + r.p_.Rgi)).toFixed(2) + ' A']]);
    };
    btns.forEach(b => b.onclick = () => run(+b.dataset.v));
    run(0);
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
    const t = [], vce = [], ic = [], vge = [];
    for (let x = 0; x <= 3; x += 0.005) {
      t.push(x); const ton = x < 0.5; const v = ton ? 1.8 : (x < 0.8 ? 1.8 + (600 - 1.8) * Math.min(1, (x - 0.5) / 0.25) : 600 + (x < 0.95 ? 120 * Math.sin(Math.PI * (x - 0.8) / 0.15) : 0));
      vce.push(v);
      ic.push(ton || x < 0.8 ? 100 : (x < 0.9 ? 100 - 75 * (x - 0.8) / 0.1 : 25 * Math.exp(-(x - 0.9) / 0.35)));
      vge.push(x < 0.2 ? 15 : (x < 0.5 ? 15 - (15 - 10) * (x - 0.2) / 0.3 : (x < 0.8 ? 10 : Math.max(-8, 10 - 18 * (x - 0.8) / 0.25))));
    }
    const [a, b] = stack($('igbtPlot'), 2);
    K.plot(a, { x: { min: 0, max: 3 }, y: { min: -10, max: 17, label: 'v_GE (V)' }, series: [{ x: t, y: vge, color: '--c1', label: 'v_GE (+15/−8 V drive)' }], margin: { b: 26 } });
    K.plot(b, { x: { min: 0, max: 3, label: 'time (µs, sketch)' }, y: { min: 0, max: 800, label: 'v_CE (V)', color: '--c2' }, y2: { min: 0, max: 130, label: 'i_C (A)', color: '--c3' },
      series: [{ x: t, y: vce, color: '--c2', label: 'v_CE' }, { x: t, y: ic, color: '--c3', axis: 'y2', label: 'i_C with tail' }],
      spans: [{ x0: 0.9, x1: 2.2, color: '--c3', opacity: 0.1, label: 'tail current' }] });
  } });

  /* ---------- bootstrap ---------- */
  Deck.hook('s-boot', {
    enter() {
      const spec = [{ id: 'Qg', label: 'Q_G', min: 5, max: 200, step: 5, val: 40, unit: 'nC' }, { id: 'f', label: 'f_sw', min: 1, max: 500, step: 1, val: 100, unit: 'kHz' },
        { id: 'D', label: 'D_max', min: 0.5, max: 0.99, step: 0.01, val: 0.9 }, { id: 'I', label: 'I_QBS + I_lk', min: 10, max: 500, step: 10, val: 150, unit: 'µA' }];
      const run = v => { const b = G.bootstrap({ Qg: v.Qg * 1e-9, fsw: v.f * 1e3, Dmax: v.D, Iqbs: v.I * 1e-6, Ileak: 0 });
        readout($('bootRead'), [['Q total', E(b.Qtot, 'C')], ['ΔV allowed', b.dV.toFixed(1) + ' V'], ['C_boot min', E(b.Cmin, 'F')], ['choose', E(b.Crec, 'F') + ' X7R']]); };
      const c = K.controls($('bootCtl'), spec, run); run(c.vals);
    },
    step(n) { const a = $('bootChg'), b = $('bootDis'); if (a) a.style.opacity = n === 1 ? 1 : 0; if (b) b.style.opacity = n === 2 ? 1 : 0; }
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
  const FLOW = [
    ['Converter spec', 'Topology, V_bus, I_peak, f_sw, ambient, standard', 'Sets voltage class, isolation need, dv/dt range, number of channels and duty-cycle limits.'],
    ['Device data', 'Q_G, Q_GD, C_iss, R_G,I, V_TH(T), V_GS window', 'Read Q_G at YOUR gate swing; V_TH at max T_j; recommended on/off levels; Kelvin pin?'],
    ['Gate voltages', 'V_on / V_off, UVLO', 'Si 10–12/0 V, IGBT +15/−8 V, SiC +15…20/−3…−5 V, GaN +6/0…−3 V.'],
    ['Driver type', 'low-side · bootstrap · isolated', 'Isolation if V_bus > ~600 V, dv/dt > 20 V/ns, WBG, or safety; CMTI ≥ 2× dv/dt.'],
    ['R_G on / off', 'dv/dt target · damping · stress', 'R_tot = (V_on − V_pl)·t_pl/Q_GD; ζ ≥ 0.5–1; check V_DS overshoot and crosstalk.'],
    ['Driver IC', 'I_pk, V_DD−V_EE, delay, features, €', 'Peak source/sink ≥ ΔV/R_tot; delay mismatch < dead-time margin; clamp/DESAT if needed.'],
    ['Bias supply', 'P = Q_G ΔV f + I_Q ΔV, C_iso', '2× margin; bootstrap C_boot or isolated DC/DC with C_iso < 10 pF.'],
    ['Protection', 'UVLO, DESAT/OCP, clamp, soft-off', 'Detection time < short-circuit withstand (IGBT 10 µs, SiC 2–3 µs); fault reporting.'],
    ['Layout + DPT', 'loops, Kelvin, creepage; measure', 'Double-pulse test at full V and I; compare with model; iterate R_G (loop back).']];
  Deck.hook('s-flow', {
    enter() {
      const svg = $('flowSvg'); svg.querySelectorAll('g.fn,path.fa').forEach(e => e.remove());
      const pos = FLOW.map((_, i) => ({ x: i < 5 ? 30 : 490, y: 20 + (i < 5 ? i : 9 - i) * 132 }));
      // arrows
      const ar = (d, cls = 'arrow') => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('class', cls + ' fa'); p.setAttribute('stroke', 'var(--muted)'); p.setAttribute('stroke-width', '2'); p.setAttribute('fill', 'none'); p.setAttribute('marker-end', 'url(#arr)'); svg.appendChild(p); return p; };
      for (let i = 0; i < 8; i++) { const a = pos[i], b = pos[i + 1]; if (i < 4) ar(`M${a.x + 190} ${a.y + 92} L${b.x + 190} ${b.y}`); else if (i === 4) ar(`M${a.x + 380} ${a.y + 46} L${b.x} ${b.y + 46}`); else ar(`M${a.x + 190} ${a.y} L${b.x + 190} ${b.y + 92}`); }
      const back = ar(`M${pos[8].x} ${pos[8].y + 70} C 440 ${pos[8].y + 120}, 440 ${pos[4].y - 40}, ${pos[4].x + 380} ${pos[4].y + 20}`); back.setAttribute('stroke-dasharray', '6 5'); back.classList.add('step'); back.dataset.s = 9;
      FLOW.forEach((f, i) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'fn step'); g.dataset.s = i + 1;
        g.innerHTML = `<rect class="node" x="${pos[i].x}" y="${pos[i].y}" width="380" height="92" rx="14"/><text x="${pos[i].x + 18}" y="${pos[i].y + 36}" style="font-weight:700;font-size:21px">${i + 1}. ${K.sub(f[0])}</text><text x="${pos[i].x + 18}" y="${pos[i].y + 66}" style="font-size:15px;fill:var(--muted)">${K.sub(f[1])}</text>`;
        svg.appendChild(g);
      });
    },
    step(n, s) {
      s.querySelectorAll('#flowSvg g.fn').forEach(g => { const k = +g.dataset.s; g.classList.toggle('shown', k <= n); const r = g.querySelector('rect'); r.style.strokeWidth = k === n ? 5 : 2; r.style.stroke = k === n ? 'var(--accent)' : ''; });
      s.querySelectorAll('#flowSvg .step:not(g)').forEach(e => e.classList.toggle('shown', +e.dataset.s <= n));
      const f = FLOW[n - 1];
      $('flowInfo').innerHTML = f ? `<div class="kicker">Step ${n} of 9</div><h3 style="font-size:32px;margin-top:6px">${K.hsub(f[0])}</h3><p class="lead">${K.hsub(f[1])}</p><p>${K.hsub(f[2])}</p>` : '<p class="lead">Click through: each block lights up with what to compute and what to read from the datasheet.</p>';
    }
  });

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
        vlines: [{ x: us(d.tDetect), label: 'fault detected', color: d.ok ? '--ok' : '--bad' }] });
      K.plot(b, { x: { min: 0, max: 12, label: 'time (µs)' }, y: { min: 0, max: 12, label: 'DESAT pin (V)' }, series: [{ x, y: d.vdes, color: '--c5', label: 'V_DESAT pin' }],
        hlines: [{ y: v.Vd, label: 'threshold', color: '--bad' }], vlines: [{ x: us(d.tsc0), label: 'short circuit' }] });
      readout($('dsRead'), [['detection after SC', (us(d.tDetect - d.tsc0)).toFixed(2) + ' µs'], ['withstand t_sc', us(tsc).toFixed(1) + ' µs'], ['energy until detect', E(d.Esc, 'J')], ['verdict', d.ok ? '<span class="ok">SAFE</span>' : '<span class="hl">DEVICE FAILS</span>']]);
    };
    c = K.controls($('dsCtl'), spec, run);
    s.querySelectorAll('#dsDev .btn').forEach(b => b.onclick = () => { dev = b.dataset.d; s.querySelectorAll('#dsDev .btn').forEach(q => q.classList.toggle('on', q === b)); run(); });
    run();
  } });

  /* ---------- active gate driver ---------- */
  let agdCache = null;
  Deck.hook('s-smart', { enter() {
    if (!agdCache) {
      const base = { Ld: 40e-9, tOn: 5e-9, tOff: 150e-9, tEnd: 330e-9, dt: 10e-12 };
      const r2 = G.switchSim(Object.assign({}, base, { RgOff: 2 }));
      const r30 = G.switchSim(Object.assign({}, base, { RgOff: 30 }));
      const ragd = G.switchSim(Object.assign({}, base, { rgFn: (t, x, p, on) => on ? null : (x[1] > 0.85 * p.Vbus ? 30 : 2) }));
      agdCache = [[r2, '--c2', 'fixed 2 Ω'], [r30, '--c1', 'fixed 30 Ω'], [ragd, '--c3', '2-stage AGD']];
    }
    const [a, b] = stack($('agdPlot'), 2);
    K.plot(a, { x: { min: 140, max: 320 }, y: { min: -1, max: 13, label: 'v_GS (V)' }, margin: { b: 26 }, series: agdCache.map(([r, c, l]) => ({ x: r.t.map(ns), y: r.vgs, color: c, label: l })) });
    K.plot(b, { x: { min: 140, max: 320, label: 'time (ns) — turn-off' }, y: { min: 0, max: 620, label: 'v_DS (V)' }, series: agdCache.map(([r, c, l]) => ({ x: r.t.map(ns), y: r.vds, color: c, label: l })), hlines: [{ y: 400, label: 'V_bus' }] });
    readout($('agdRead'), agdCache.flatMap(([r, c, l]) => [[l + ': overshoot', (r.vdsPeak - 400).toFixed(0) + ' V']]).concat(agdCache.map(([r, c, l]) => [l + ': E_off', (r.Eoff * 1e6).toFixed(1) + ' µJ'])));
  } });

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
      cause: '<b>Cause:</b> bootstrap droop: (I_QBS + I_lk)/C_boot discharges C_boot during long on-times until the high-side UVLO turns the gate off.', fixt: '<b>Fix:</b> size C_boot for the longest on-time (here 1 µF), force a refresh pulse at low speed, or use an isolated bias supply.' }];
  Deck.hook('s-clinic', { enter() {
    const list = $('clinicList'); let cur = 0, fixed = false;
    list.innerHTML = CASES.map((c, i) => `<div class="card tight case" data-i="${i}"><span class="badge">${i + 1}</span><span class="small">${c.t}</span></div>`).join('');
    const scopeCol = { vgs: '#ffd24a', vds: '#4ad7ff', id: '#ff6b9b' };
    const draw = () => {
      const c = CASES[cur]; const P = $('clinicPlot');
      list.querySelectorAll('.case').forEach(e => e.classList.toggle('sel', +e.dataset.i === cur));
      $('clinicTitle').textContent = `Case ${cur + 1}: ${c.t}`; $('clinicSymptom').innerHTML = K.hsub(c.sym);
      $('clinicCause').innerHTML = K.hsub(c.cause); $('clinicFixText').innerHTML = K.hsub(c.fixt);
      $('clinicFix').classList.toggle('on', fixed);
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
        addCaption(P, `C_boot = ${E(prm.C, 'F')}, I_QBS + I_lk = 150 µA, high-side on 4 ms`);
      }
    };
    function addCaption(P, txt) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;right:14px;top:8px;color:#9fdc9f;font-family:var(--mono);font-size:15px;background:rgba(0,0,0,.5);padding:2px 8px;border-radius:6px'; d.textContent = txt; P.appendChild(d); }
    list.querySelectorAll('.case').forEach(e => e.onclick = () => { cur = +e.dataset.i; fixed = false; $('clinicAnswer').classList.remove('on'); draw(); });
    $('clinicReveal').onclick = () => $('clinicAnswer').classList.toggle('on');
    $('clinicFix').onclick = () => { fixed = !fixed; draw(); };
    $('clinicAnswer').classList.remove('on'); draw();
  } });

  /* ---------- PCB layout drawings ---------- */
  function pcb(svgId, good, n) {
    const s = $(svgId); if (!s) return;
    const C = (x, y, w, h, t, col = 'var(--soft)') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${col}" stroke="var(--ink)" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle" style="font-size:15px;font-weight:700">${t}</text>`;
    let h = `<rect x="5" y="5" width="630" height="510" rx="14" fill="#2f6b3a" opacity=".18"/>`;
    if (!good) {
      h += C(40, 60, 110, 80, 'Driver IC') + C(300, 70, 90, 70, 'Q_H') + C(300, 300, 90, 70, 'Q_L') + C(520, 400, 90, 70, 'C_dc');
      h += `<path d="M150 100 C 230 100, 220 330, 300 330" stroke="#b87333" stroke-width="5" fill="none"/><path d="M150 120 C 200 460, 380 470, 345 370" stroke="#b87333" stroke-width="5" fill="none" stroke-dasharray="4 4"/>`;
      h += `<rect x="250" y="160" width="190" height="120" fill="#e08a00" opacity="${n >= 3 ? .55 : .25}"/><text x="345" y="226" text-anchor="middle" style="font-size:15px">SW node pour</text><rect x="20" y="160" width="230" height="120" fill="#e08a00" opacity="${n >= 3 ? .45 : 0}"/>`;
      if (n >= 1) h += `<path d="M150 100 C 230 100, 220 330, 300 330 L345 370 C 380 470, 200 460, 150 120 Z" fill="var(--c1)" opacity=".28"/><text x="120" y="440" style="font-size:16px;font-weight:700" fill="var(--c1)">gate loop ≈ 40 cm² · 60 nH</text>`;
      if (n >= 2) h += `<path d="M345 70 L345 30 L600 30 L600 400 M565 470 L565 500 L345 500 L345 370" stroke="var(--c2)" stroke-width="4" fill="none"/><path d="M345 70 L345 30 L600 30 L600 470 L345 500 Z" fill="var(--c2)" opacity=".12"/><text x="400" y="60" style="font-size:16px;font-weight:700" fill="var(--c2)">power loop ≈ 80 nH</text>`;
      if (n >= 3) h += `<text x="30" y="300" style="font-size:15px;font-weight:700" fill="#a65c00">SW copper under the driver input side!</text>`;
      if (n >= 4) h += `<text x="330" y="395" style="font-size:15px;font-weight:700" fill="var(--bad)">gate return shares power source → L_S</text>`;
    } else {
      h += C(250, 60, 90, 70, 'Q_H') + C(250, 330, 90, 70, 'Q_L') + C(370, 190, 70, 90, 'C_dc') + C(80, 70, 100, 60, 'Drv H') + C(80, 340, 100, 60, 'Drv L');
      h += `<rect x="190" y="200" width="60" height="70" fill="#e08a00" opacity="${n >= 3 ? .55 : .25}"/><text x="220" y="240" text-anchor="middle" style="font-size:13px">SW</text>`;
      h += `<line x1="0" y1="165" x2="640" y2="165" stroke="var(--muted)" stroke-dasharray="6 6"/><text x="470" y="160" style="font-size:13px" fill="var(--muted)">isolation slot / no copper</text>`;
      if (n >= 1) h += `<rect x="180" y="88" width="70" height="20" fill="var(--c1)" opacity=".35"/><rect x="180" y="358" width="70" height="20" fill="var(--c1)" opacity=".35"/><text x="60" y="470" style="font-size:16px;font-weight:700" fill="var(--c1)">gate/return stacked on L1/L2 · ≈ 5 nH</text>`;
      if (n >= 2) h += `<path d="M340 95 H405 V190 M405 280 V365 H340 M295 130 V330" stroke="var(--c2)" stroke-width="4" fill="none"/><path d="M340 95 H405 V365 H340 Z" fill="var(--c2)" opacity=".15"/><text x="450" y="120" style="font-size:16px;font-weight:700" fill="var(--c2)">power loop ≈ 5–8 nH</text><text x="450" y="142" style="font-size:14px" fill="var(--c2)">(return on L2 under it)</text>`;
      if (n >= 3) h += `<text x="130" y="300" style="font-size:15px;font-weight:700" fill="#a65c00">small SW node</text>`;
      if (n >= 4) h += `<text x="60" y="500" style="font-size:15px;font-weight:700" fill="var(--ok)">dedicated Kelvin-source pin to each driver</text>`;
    }
    s.innerHTML = h;
  }
  Deck.hook('s-pcb', { enter() { pcb('pcbBad', false, 0); pcb('pcbGood', true, 0); }, step(n) { pcb('pcbBad', false, n); pcb('pcbGood', true, n); } });

  /* ---------- creepage table ---------- */
  window.CREEPAGE = [[50, 1.2], [100, 1.4], [160, 1.6], [200, 2.0], [250, 2.5], [320, 3.2], [400, 4.0], [500, 5.0], [630, 6.3], [800, 8.0], [1000, 10.0]];
  Deck.hook('s-iso', { enter() {
    $('creepTbl').innerHTML = '<tr><th>Working voltage (V<sub>rms</sub>/DC)</th><th>Basic (mm)</th><th>Reinforced (mm)</th></tr>' + window.CREEPAGE.filter(r => r[0] >= 100).map(r => `<tr><td>${r[0]}</td><td>${r[1].toFixed(1)}</td><td>${(2 * r[1]).toFixed(1)}</td></tr>`).join('');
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
  function heat(canvas, res, Ta) {
    const ctx = canvas.getContext('2d'); canvas.width = res.NX; canvas.height = res.NY; const img = ctx.createImageData(res.NX, res.NY);
    for (let i = 0; i < res.T.length; i++) { const f = Math.min(1, res.T[i] / Math.max(1e-9, res.max)); const r = Math.round(255 * Math.min(1, 2 * f)), g = Math.round(255 * (f < 0.5 ? f * 1.6 : 1.6 * (1 - f))), b = Math.round(255 * Math.max(0, 1 - 2 * f)); img.data.set([r, g, b, 255], i * 4); }
    ctx.putImageData(img, 0, 0);
  }
  Deck.hook('s-thermal', { enter() {
    const spec = [{ id: 'Qg', label: 'Q_G', min: 10, max: 1500, step: 10, val: 100, unit: 'nC' }, { id: 'f', label: 'f_sw', min: 10, max: 1000, step: 10, val: 200, unit: 'kHz' },
      { id: 'dV', label: 'ΔV', min: 10, max: 30, step: 1, val: 22, unit: 'V' }, { id: 'Rext', label: 'R_G,ext / R_tot', min: 0, max: 0.9, step: 0.05, val: 0.4 }, { id: 'fill', label: 'copper fill', min: 0.1, max: 1, step: 0.05, val: 0.5 }];
    let pend;
    const run = v => {
      const Pg = v.Qg * 1e-9 * v.dV * v.f * 1e3; const Pr = Pg * v.Rext; const Pdrv = Pg * (1 - v.Rext) * 0.7 + 0.06;
      const r = window.boardThermal({ Pdrv, Pr, layers: 2, fill: v.fill, h: 12, iters: 900 });
      heat($('thCanvas'), r, 25);
      const thetaJB = 45; const Tj = 25 + r.drv + Pdrv * thetaJB;
      readout($('thRead'), [['gate power', E(Pg, 'W')], ['driver IC power', E(Pdrv, 'W')], ['R_G board ΔT', '+' + r.rr.toFixed(1) + ' K'], ['driver T_j (T_a = 25 °C)', Tj.toFixed(0) + ' °C']]);
      $('thLegend').textContent = `80 × 50 mm board, 2 × 35 µm Cu, h = 12 W/m²K both sides · colour scale 0 … +${r.max.toFixed(1)} K above ambient · driver IC (left source) and R_G (right).`;
    };
    const c = K.controls($('thCtl'), spec, v => { clearTimeout(pend); pend = setTimeout(() => run(v), 80); }); run(c.vals);
  } });

  /* ---------- lab image slot ---------- */
  Deck.hook('s-simexp', { enter() {
    const slot = $('labSlot'); const img = new Image();
    img.onload = () => { slot.innerHTML = ''; img.style.width = '100%'; img.style.borderRadius = '8px'; slot.appendChild(img); };
    img.src = '../lab-demo/dpt_capture.png';
  } });
})();
