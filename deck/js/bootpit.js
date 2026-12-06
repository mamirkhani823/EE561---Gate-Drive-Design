/* bootpit.js — animated bootstrap-capacitor pitfalls (slide s-bootpit). */
(function () {
  'use strict';
  const K = window.Kit, $ = id => document.getElementById(id);
  const VDD = 12, VF = 0.7, CB = 68e-9, QG = 40e-9, IL = 150e-6, UV = 8, VB = 48, PER = 10, D = 0.5;
  const SC = {
    normal: { n: 'Normal', T: 60, cap: '<b>Normal.</b> Q<sub>L</sub> on → SW ≈ 0 → V<sub>DD</sub> refills C<sub>boot</sub> through D<sub>boot</sub> (green pulses). Q<sub>H</sub> on → C<sub>boot</sub> pays Q<sub>G</sub>/C<sub>boot</sub> ≈ 0.6 V plus leakage. Always well above UVLO.' },
    start: { n: 'Start-up', T: 60, v0: 0, cap: '<b>Start-up.</b> C<sub>boot</sub> starts empty: the first Q<sub>H</sub> commands are blocked by the high-side UVLO. It only charges when Q<sub>L</sub> conducts, with an inrush ≈ (V<sub>DD</sub> − V<sub>F</sub>)/R<sub>boot</sub> (try 1 Ω). Fix: pre-charge with a few Q<sub>L</sub> pulses; R<sub>boot</sub> limits the spike.' },
    full: { n: '100 % duty', T: 2000, full: 1, cap: '<b>100 % duty.</b> Q<sub>H</sub> held on → SW stays at V<sub>bus</sub>, D<sub>boot</sub> never conducts. Quiescent + leakage drain C<sub>boot</sub> at ≈ 150 µA / 68 nF ≈ 2.2 V/ms → UVLO turns Q<sub>H</sub> off by itself after ≈ 1.5 ms. Fix: forced refresh pulses (D<sub>max</sub> &lt; 100 %), charge pump or isolated supply.' },
    under: { n: 'SW undershoot', T: 60, us: 1, cap: '<b>Negative SW undershoot.</b> At Q<sub>H</sub> turn-off the low-side loop inductance kicks SW to −15 V for 50 ns. HS goes below COM (latch-up risk in junction-isolated HVICs) and D<sub>boot</sub> sees V<sub>DD</sub> + 15 V, so C<sub>boot</sub> is pumped up edge after edge towards V<sub>GS,max</sub>. Fix: tight low-side layout; larger R<sub>boot</sub>.' },
    slow: { n: 'Slow D_boot', T: 60, qrr: 50e-9, cap: '<b>Slow D<sub>boot</sub>.</b> When SW jumps to V<sub>bus</sub>, a PN diode conducts backwards for its recovery: Q<sub>rr</sub> ≈ 50 nC is pulled out of C<sub>boot</sub> each cycle (plus a spike into V<sub>DD</sub>), so it settles lower, nearer UVLO. Fix: fast / SiC Schottky / integrated diode rated for V<sub>bus</sub>.' }
  };
  function sim(s, R) {
    const dt = s.full ? 0.2 : 0.005; let V = s.v0 ?? (VDD - VF), ho = false, prev = false, usT = -1, uvTrip = -1, maxI = 0, minV = 99, maxV = 0;
    const t = [], v = [], sw = [], ib = [];
    for (let k = 0, x = 0; x <= s.T + 1e-9; k++, x = k * dt) {
      const cmd = s.full ? x >= 5 : (x % PER) < D * PER;
      if (cmd && !prev) { if (V >= UV) { ho = true; V -= (QG + (s.qrr || 0)) / CB; } else ho = false; }
      if (!cmd && prev) { if (ho && s.us) usT = x; ho = false; }
      if (ho && V < UV - 0.5) { ho = false; uvTrip = x; }
      prev = cmd; let SW = ho ? VB : 0; if (usT >= 0 && x - usT < 0.05) SW = -15;
      let i = 0; if (!ho) { i = Math.max(0, (VDD - VF - SW - V) / R); V += i * dt * 1e-6 / CB; }
      V -= IL * dt * 1e-6 / CB; maxI = Math.max(maxI, i); if (x > 2 * PER || s.full) minV = Math.min(minV, V); maxV = Math.max(maxV, V);
      if (k % (s.full ? 5 : 4) === 0) { t.push(x); v.push(V); sw.push(SW); ib.push(i); }
    }
    return { t, v, sw, ib, maxI, minV, maxV, uvTrip };
  }
  let cur = 'normal', raf = 0, r = null, t0 = 0, R = 5;
  const DUR = navigator.webdriver ? 1 : 3500;   // headless capture: draw at once
  function stack(el, n) { el.innerHTML = ''; el.style.display = 'flex'; el.style.flexDirection = 'column'; el.style.gap = '4px'; const o = []; for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.style.flex = i === 0 ? '1.3' : '1'; d.style.minHeight = '0'; el.appendChild(d); o.push(d); } return o; }
  let panes = null;
  function draw(frac) {
    const s = SC[cur], n = Math.max(2, Math.round(r.t.length * frac)), sc = s.full ? 1e-3 : 1, X = s.T * sc, x = r.t.slice(0, n).map(t => t * sc);
    const vmax = s.us ? 26 : Math.max(14, Math.ceil(r.maxV + 1)), xl = s.full ? 'time (ms)' : 'time (µs)';
    K.plot(panes[0], { x: { min: 0, max: X }, y: { min: 0, max: vmax, label: 'V_boot = V_HB − V_HS (V)' },
      series: [{ x, y: r.v.slice(0, n), color: '--c1', width: 2.6, label: 'V_boot' }],
      hlines: [{ y: UV, label: 'UVLO 8 V', color: '--c2' }, { y: VDD - VF, label: 'V_DD − V_F', color: '--muted' }].concat(s.us ? [{ y: 20, label: 'V_GS,max 20 V', color: '--c4' }] : []), margin: { b: 22 } });
    K.plot(panes[1], { x: { min: 0, max: X }, y: { min: 0, max: Math.max(1, Math.ceil(r.maxI * 1.1)), label: 'i through D_boot (A)', color: '--c3' },
      series: [{ x, y: r.ib.slice(0, n), color: '--c3', width: 2 }], margin: { b: 22 } });
    K.plot(panes[2], { x: { min: 0, max: X, label: xl }, y: { min: -20, max: 55, label: 'SW (V)' },
      series: [{ x, y: r.sw.slice(0, n), color: '--muted', width: 2 }], hlines: s.us ? [{ y: -5, label: 'HS rating ≈ −5 V', color: '--c2', left: true }] : [] });
  }
  function readout() {
    const s = SC[cur], st = s.full ? (r.uvTrip > 0 ? 'UVLO, ' + (r.uvTrip / 1000).toFixed(2) + ' ms' : 'ok') : (s.us ? (r.maxV > 20 ? 'gate over-volt.' : 'over-charged') : r.minV < UV ? 'UVLO' : 'ok');
    $('bpRead').innerHTML = [['peak i_boot', r.maxI.toFixed(1) + ' A'], ['lowest V_boot', r.minV.toFixed(2) + ' V'], ['highest V_boot', r.maxV.toFixed(1) + ' V'], ['status', st]].map(([k, v]) => `<div>${K.hsub(k)}<b>${v}</b></div>`).join('');
    $('bpCap').innerHTML = s.cap;
  }
  function play() {
    cancelAnimationFrame(raf); r = sim(SC[cur], R); readout(); t0 = performance.now();
    const tick = now => { const f = Math.min(1, (now - t0) / DUR); draw(f); if (f < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  function select(k) { cur = k; document.querySelectorAll('#bpBtns .btn').forEach(b => b.classList.toggle('on', b.dataset.k === k)); play(); }
  Deck.hook('s-bootpit', {
    enter() {
      panes = stack($('bpPlot'), 3);
      $('bpBtns').innerHTML = Object.entries(SC).map(([k, s]) => `<button class="btn" data-k="${k}">${K.hsub(s.n)}</button>`).join('');
      document.querySelectorAll('#bpBtns .btn').forEach(b => b.onclick = () => select(b.dataset.k));
      const sl = $('bpR'); sl.value = R; $('bpRv').textContent = R + ' Ω';
      sl.oninput = () => { R = +sl.value; $('bpRv').textContent = R + ' Ω'; play(); };
      $('bpPlay').onclick = play;
      select(cur);
    },
    leave() { cancelAnimationFrame(raf); },
    play, reset() { select('normal'); }
  });
})();
