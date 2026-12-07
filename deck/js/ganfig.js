/* ganfig.js — animated GaN HEMT explainer (slide s-gan). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" style="font:${o.b ? 700 : 500} ${o.fs || 20}px var(--font);fill:${o.c || 'var(--ink)'}">${t}</text>`;
  const sub = s => s.replace(/_([A-Za-z0-9,]+)/g, '<tspan baseline-shift="sub" font-size="72%">$1</tspan>');
  function hemt() {
    let h = '';
    h += `<rect x="40" y="390" width="760" height="50" fill="#c9c6bd"/>` + T(420, 424, 'Si substrate', { fs: 22, c: '#555' });
    h += `<rect x="40" y="250" width="760" height="140" fill="#cfe3f3"/>` + T(160, 360, 'GaN', { fs: 26, b: 1, c: '#2a5a86' });
    h += `<rect x="40" y="218" width="760" height="32" fill="#bfe6d6"/>` + T(185, 242, 'AlGaN', { fs: 21, b: 1, c: '#1f6b52', a: 'start' });
    // electron gas: left, under-gate and right segments
    const dots = (x1, x2, cls) => `<line class="gn-e ${cls}" x1="${x1}" y1="262" x2="${x2}" y2="262" stroke="#1d5fae" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 16"/>`;
    h += dots(120, 345, 'gn-l') + dots(345, 455, 'gn-g') + dots(455, 720, 'gn-r');
    h += `<g class="gn-s" data-s="1"><path d="M560 300 L560 268" stroke="#1d5fae" stroke-width="2"/>${T(560, 330, 'electron gas (2DEG)', { fs: 22, c: '#1d5fae' })}</g>`;
    // contacts
    h += `<rect x="60" y="170" width="110" height="48" rx="4" fill="#8d8d8d"/>` + T(115, 201, 'Source', { fs: 21, b: 1, c: '#fff' });
    h += `<rect x="670" y="170" width="110" height="48" rx="4" fill="#8d8d8d"/>` + T(725, 201, 'Drain', { fs: 21, b: 1, c: '#fff' });
    h += `<g class="gn-s" data-s="2"><rect x="345" y="182" width="110" height="36" fill="#e9a3a3"/>` + T(400, 207, 'p-GaN', { fs: 20, b: 1, c: '#7a1f1f' }) + `<rect x="355" y="150" width="90" height="32" rx="4" fill="#8d8d8d"/>` + T(400, 173, 'Gate', { fs: 20, b: 1, c: '#fff' }) + `</g>`;
    // gate voltage badge
    h += `<g class="gn-s" data-s="2"><rect id="gnVg" x="462" y="140" width="170" height="40" rx="20" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/><text id="gnVgT" x="547" y="167" text-anchor="middle" style="font:700 22px var(--font);fill:var(--ink)"></text></g>`;
    // state label
    h += `<text id="gnState" x="420" y="60" text-anchor="middle" style="font:700 32px var(--font);fill:var(--c3)">normally ON</text>`;
    // current arrows
    h += `<g class="gn-fwd"><path d="M680 150 C 560 95, 280 95, 160 150" fill="none" stroke="var(--c3)" stroke-width="4" marker-end="url(#gnArr)"/>${T(420, 92, sub('i_D'), { fs: 24, b: 1, c: 'var(--c3)' })}</g>`;
    h += `<g class="gn-rev"><path d="M160 150 C 280 95, 560 95, 680 150" fill="none" stroke="var(--c2)" stroke-width="4" marker-end="url(#gnArr2)"/></g>`;
    return `<svg viewBox="0 0 840 460" style="width:100%;height:auto"><defs><marker id="gnArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--c3)"/></marker><marker id="gnArr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--c2)"/></marker></defs>${h}</svg>`;
  }
  // gate window + ringing
  function windowFig() {
    const W = 640, H = 330, x0 = 70, x1 = 620, y = v => 290 - v * 34, tx = t => x0 + (t / 40) * (x1 - x0);
    let h = '';
    h += `<rect x="${x0}" y="${y(9)}" width="${x1 - x0}" height="${y(7) - y(9)}" fill="var(--c2)" opacity=".13"/>` + T(x1 - 6, y(7.25), 'destroyed above 7 V', { a: 'end', fs: 16, c: 'var(--c2)', b: 1 });
    h += `<rect x="${x0}" y="${y(6)}" width="${x1 - x0}" height="${y(5) - y(6)}" fill="var(--c3)" opacity=".18"/>` + T(x1 - 6, y(5.35), 'drive 5–6 V', { a: 'end', fs: 16, c: 'var(--c3)', b: 1 });
    h += `<line x1="${x0}" x2="${x1}" y1="${y(1.3)}" y2="${y(1.3)}" stroke="var(--c4)" stroke-dasharray="6 5" stroke-width="1.5"/>` + T(x1 - 6, y(1.3) - 6, sub('V_TH ≈ 1.3 V'), { a: 'end', fs: 16, c: 'var(--c4)', b: 1 });
    h += `<line x1="${x0}" x2="${x0}" y1="${y(0)}" y2="${y(9)}" stroke="var(--ink)"/><line x1="${x0}" x2="${x1}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)"/>`;
    [0, 2, 4, 6, 8].forEach(v => { h += T(x0 - 10, y(v) + 6, v, { a: 'end', fs: 15, c: 'var(--muted)' }); });
    h += T(x0 - 50, y(4.5), sub('v_GS (V)'), { fs: 16, c: 'var(--muted)' }).replace('<text', `<text transform="rotate(-90 ${x0 - 50} ${y(4.5)})"`);
    h += T((x0 + x1) / 2, 322, 'time (ns)', { fs: 15, c: 'var(--muted)' });
    const curve = (L, R) => {   // series RLC step response to 6 V, C_iss 0.24 nF
      const C = 0.24e-9, a = R / (2 * L), w0 = 1 / Math.sqrt(L * C), wd = Math.sqrt(Math.max(1e6, w0 * w0 - a * a));
      const pts = []; for (let t = 0; t <= 40e-9; t += 0.2e-9) { const v = 6 * (1 - Math.exp(-a * t) * (Math.cos(wd * t) + (a / wd) * Math.sin(wd * t))); pts.push(`${tx(t * 1e9).toFixed(1)},${y(v).toFixed(1)}`); }
      return pts.join(' ');
    };
    h += `<polyline class="gn-ring gn-bad" fill="none" stroke="var(--c2)" stroke-width="3" points="${curve(10e-9, 4)}"/>`;
    h += `<polyline class="gn-ring gn-good" fill="none" stroke="var(--c3)" stroke-width="3" points="${curve(1.5e-9, 4)}"/>`;
    h += `<g class="gn-ring gn-bad">${T(tx(13), y(8.45), sub('L_G = 10 nH: peaks ≈ 8.2 V ✗'), { a: 'start', fs: 16, c: 'var(--c2)', b: 1 })}</g>`;
    h += `<g class="gn-ring gn-good">${T(tx(14), y(3.4), sub('L_G = 1.5 nH: ≈ 6.1 V ✓'), { a: 'start', fs: 16, c: 'var(--c3)', b: 1 })}</g>`;
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">${h}</svg>`;
  }
  const CAP = [
    'A GaN HEMT is a thin layer stack on silicon. Click to build it up.',
    '<b>1 · The channel exists by itself.</b> At the AlGaN/GaN interface a sheet of electrons forms with no gate voltage: the basic device is <b>normally on</b>.',
    '<b>2 · A p-GaN gate empties it.</b> At 0 V the p-GaN layer removes the electrons under the gate: the switch is <b>off</b> (e-mode, normally off).',
    '<b>3 · +6 V restores the channel.</b> Electrons flow from source to drain. The device is lateral and tiny: Q<sub>G</sub> ≈ 6 nC, edges of 1–5 ns.',
    '<b>4 · Only 1 V of margin.</b> Driven at 6 V, destroyed at 7 V, V<sub>TH</sub> only 1.3 V. A long gate loop rings far past 7 V: keep L<sub>G</sub> &lt; 2 nH.',
    '<b>5 · No body diode, but it conducts backwards</b> when v<sub>GD</sub> &gt; V<sub>TH</sub> in the dead time, with a drop of V<sub>TH</sub> + |V<sub>off</sub>| ≈ 2–4 V: keep the dead time to a few ns.'
  ];
  Deck.hook('s-gan', {
    enter() { $('ganFig').innerHTML = hemt(); $('ganWin').innerHTML = windowFig(); },
    step(n, sl) {
      const f = $('ganFig');
      f.querySelectorAll('.gn-s').forEach(g => g.classList.toggle('on', n >= +g.dataset.s));
      const off = n === 2, on = n === 3 || n === 4, rev = n >= 5;
      f.querySelectorAll('.gn-g').forEach(e => e.classList.toggle('gone', off));
      f.querySelectorAll('.gn-e').forEach(e => e.classList.toggle('flow', on));
      f.querySelectorAll('.gn-e').forEach(e => e.classList.toggle('back', rev));
      f.querySelector('.gn-fwd').classList.toggle('on', on);
      f.querySelector('.gn-rev').classList.toggle('on', rev);
      const st = $('gnState'), vt = $('gnVgT');
      st.textContent = n === 0 ? 'layer stack' : n === 1 ? 'normally ON (d-mode)' : n === 2 ? 'OFF at 0 V (e-mode)' : on ? 'ON at +6 V' : 'reverse conduction (dead time)';
      st.style.fill = n === 2 ? 'var(--c2)' : 'var(--c3)';
      vt.innerHTML = 'v<tspan baseline-shift="sub" font-size="72%">GS</tspan> = ' + (on ? '+6 V' : '0 V');
      $('ganCap').innerHTML = CAP[Math.min(n, 5)];
      $('ganWin').querySelectorAll('.gn-ring').forEach(e => e.classList.toggle('on', n >= 4));
      sl.querySelectorAll('.gn-rule').forEach(e => e.classList.toggle('on', n >= +e.dataset.s));
    }
  });
})();
