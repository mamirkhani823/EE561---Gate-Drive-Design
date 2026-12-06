/* figs.js — schematic figures of the deck, drawn with Sch (sch.js). Containers: <div class="fig" id="...">. */
(function () {
  'use strict';
  const S = window.Sch, $ = id => document.getElementById(id);
  const put = (id, html) => { const e = $(id); if (e) e.innerHTML = html; };
  const W = S.wire, L = S.lbl;
  const term = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`;

  /* ---- 1. MOSFET with its three capacitances ---- */
  (function () {
    const m = S.nmos(360, 200, { k: 1.7 });
    const gx = 235, top = 95, bot = 305, cx = 480;
    let h = W([[110, 200], [150, 200]]) + S.res(150, 200, 210, 200, 'R_G,I') + W([[210, 200], [m.g[0], m.g[1]]]);
    h += W([[gx, 200], [gx, top]]) + S.cap(gx, top, 360, top, 'C_GD', '', 1, { c: 'var(--c1)' }) + W([[360, top], [m.d[0], m.d[1]]]);
    h += W([[gx, 200], [gx, bot]]) + S.cap(gx, bot, 360, bot, 'C_GS', '', -1, { c: 'var(--c1)' }) + W([[360, bot], [m.s[0], m.s[1]]]);
    h += W([[360, top], [cx, top], [cx, 170]]) + S.cap(cx, 170, cx, 230, 'C_DS', '', 1, { c: 'var(--c1)' }) + W([[cx, 230], [cx, bot], [360, bot]]);
    h += W([[360, top], [360, 50]]) + W([[360, bot], [360, 350]]) + m.svg;
    h += S.dot(gx, 200) + S.dot(360, top) + S.dot(360, bot) + term(110, 200) + term(360, 50) + term(360, 350);
    h += L(96, 206, 'G', { a: 'end', b: 1, fs: 18 }) + L(376, 56, 'D', { a: 'start', b: 1, fs: 18 }) + L(376, 356, 'S', { a: 'start', b: 1, fs: 18 });
    h += L(450, 372, 'channel in saturation (v_DS ≥ v_GS − V_TH):', { fs: 14, c: 'var(--muted)', m: false }) + L(450, 392, 'i_D = K(v_GS − V_TH)²', { fs: 15, c: 'var(--muted)', m: false });
    put('figCaps', S.svg(600, 395, h, { mh: '330px' }));
  })();

  /* ---- 2. Double-pulse / clamped-inductive switching cell (turn-on slide) ---- */
  (function () {
    const X = 340, m = S.nmos(X, 190, { k: 1.35, label: 'Q (DUT)' });
    let h = S.vsrc(60, 40, 280, '', 1) + L(60, 24, 'V_bus', { fs: 15, b: 1 });
    h += W([[60, 40], [X, 40]]) + W([[60, 280], [X, 280]]);
    h += S.ind(X, 40, X, 136, 'L_load', '', 1);
    h += S.diode(260, 136, 260, 40, 'D', '', -1);
    h += W([[260, 136], [X, 136], [X, m.d[1]]]) + W([[m.s[0], m.s[1]], [X, 280]]);
    h += S.box(96, 168, 84, 44, 'driver', { fs: 15 }) + W([[180, 190], [200, 190]]) + S.res(200, 190, 262, 190, 'R_G') + W([[262, 190], [m.g[0], m.g[1]]]);
    h += W([[138, 212], [138, 280]]);
    h += S.dot(X, 136) + S.dot(260, 40) + S.dot(138, 280) + m.svg;
    h += L(X + 10, 152, 'SW', { a: 'start', fs: 13, c: 'var(--muted)' }) + S.arrow(420, 62, 420, 112, 'var(--c3)') + L(428, 92, 'I_L', { a: 'start', fs: 15, c: 'var(--c3)', b: 1 });
    h += S.flow([[X, 136], [260, 136], [260, 40], [X, 40], [X, 136]], 'var(--c2)', 'pathDiode');
    h += S.flow([[60, 40], [X, 40], [X, 280], [60, 280]], 'var(--c2)', 'pathSwitch');
    h += S.flow([[180, 190], [m.g[0], 190]], 'var(--c1)', 'pathGate');
    put('figTon', S.svg(470, 300, h, { mh: '225px' }));
  })();

  /* ---- 4. Bootstrap half-bridge ---- */
  (function () {
    const HB = 105, HO = 156, HS = 195, LO = 290, X = 520, BOT = 385, TOP = 40, CB = 450;
    const qh = S.nmos(X, HO, { k: 1.08, label: 'Q_H', fs: 18 }), ql = S.nmos(X, LO, { k: 1.08, label: 'Q_L', fs: 18 });
    let h = '';
    h += S.box(250, 80, 140, 260, '', {}) + L(320, 236, 'HVIC', { b: 1, fs: 18 });
    [['VDD', 250, HB, 'start'], ['HB', 390, HB, 'end'], ['HO', 390, HO, 'end'], ['HS', 390, HS, 'end'], ['LO', 390, LO, 'end'], ['COM', 320, 332, 'middle']].forEach(([n, x, y, a]) => h += L(x + (a === 'start' ? 8 : a === 'end' ? -8 : 0), y + (n === 'COM' ? 0 : 5), n, { a, fs: 13, c: 'var(--muted)' }));
    // rails and supply
    h += S.vsrc(90, 120, BOT, 'V_DD 12 V', -1) + W([[90, 120], [90, HB], [250, HB]]) + W([[90, BOT], [X, BOT]]) + W([[320, 340], [320, BOT]]);
    h += W([[150, HB], [150, 52]]) + S.res(150, 52, 214, 52, 'R_boot') + S.diode(214, 52, 290, 52, 'D_boot') + W([[290, 52], [CB, 52], [CB, HB]]);
    h += W([[X, TOP], [X, qh.d[1]]]) + W([[X - 60, TOP], [X + 80, TOP]]) + L(X + 84, TOP + 5, 'V_bus', { a: 'start', fs: 15 });
    // HO and LO
    h += W([[390, HO], [qh.g[0], HO]]) + W([[390, LO], [ql.g[0], LO]]);
    // C_boot between HB and HS (HS vertical crosses HO with a hop)
    h += W([[390, HB], [CB, HB]]) + S.cap(CB, HB, CB, 140, 'C_boot', '', 1, { c: 'var(--c2)' });
    h += S.hop(CB, HO) + W([[CB, 140], [CB, HS]]);
    h += W([[390, HS], [X, HS]]) + W([[qh.s[0], qh.s[1]], [X, HS], [ql.d[0], ql.d[1]]]) + W([[ql.s[0], ql.s[1]], [X, BOT]]);
    h += W([[X, HS], [X + 80, HS]]) + L(X + 84, HS + 5, 'SW', { a: 'start', b: 1 });
    h += [[150, HB], [CB, HB], [CB, HS], [X, HS], [320, BOT], [X, BOT]].map(p => S.dot(p[0], p[1])).join('') + qh.svg + ql.svg;
    // current paths
    h += S.flow([[90, HB], [150, HB], [150, 52], [CB, 52], [CB, HB], [CB, HS], [X, HS], [X, BOT], [90, BOT]], 'var(--c2)', 'bootChg');
    h += S.flow([[CB, HB], [395, HB]], 'var(--c1)', 'bootDis1') + S.flow([[395, HO], [qh.g[0], HO]], 'var(--c1)', 'bootDis') + S.flow([[X, HS], [CB, HS], [CB, 140]], 'var(--c1)', 'bootDis2');
    put('figBoot', S.svg(640, 420, h, { mh: '400px' }));
  })();

  /* ---- 5. Common-source inductance and Kelvin source ---- */
  (function () {
    const m = S.nmos(400, 112, { k: 1.5 });
    let h = S.box(40, 98, 90, 44, 'driver', { fs: 14 }) + W([[130, 120], [150, 120], [150, 112], [170, 112]]) + S.res(170, 112, 240, 112, 'R_G') + W([[240, 112], [m.g[0], 112]]);
    h += W([[400, m.d[1]], [400, 14]]) + S.arrow(430, 24, 430, 64, 'var(--c2)') + L(440, 50, 'i_D', { a: 'start', c: 'var(--c2)', b: 1 });
    h += W([[400, m.s[1]], [400, 176]]) + S.ind(400, 176, 400, 236, 'L_S', '', 1) + W([[400, 236], [400, 280], [470, 280]]) + L(476, 285, 'power return', { a: 'start', fs: 14, c: 'var(--muted)' });
    h += `<g id="lsCommon">${W([[85, 142], [85, 262], [400, 262]], { c: 'var(--c1)' })}${S.dot(400, 262)}${L(240, 254, 'gate return through L_S (common source)', { fs: 13, c: 'var(--c1)' })}</g>`;
    h += `<g id="lsKelvin" class="step" data-s="2">${W([[85, 142], [85, 172], [400, 172]], { c: 'var(--c3)', w: 2.6, dash: '7 5' })}${S.dot(400, 172)}${L(240, 164, 'Kelvin source: return above L_S', { fs: 13, c: 'var(--c3)', b: 1 })}</g>`;
    h += m.svg + L(480, 210, 'v_LS = L_S·di_D/dt', { a: 'start', fs: 15 });
    put('figLs', S.svg(640, 300, h, { mh: '270px' }));
  })();

  /* ---- 6. PCB layouts (bad vs good) ---- */
  function pcb(good) {
    const fp = (x, y, w, hh, t, pins) => { let s = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="5" fill="#d8d8d8" stroke="#333" stroke-width="1.5"/>`; s += `<text x="${x + w / 2}" y="${y + hh / 2 + 5}" text-anchor="middle" style="font-size:14px;font-weight:700;fill:#222">${window.Kit.sub(t)}</text>`; return s; };
    const cu = (d, w = 9) => `<path d="${d}" stroke="#c67b31" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    let h = `<rect x="4" y="4" width="632" height="432" rx="14" fill="#2f6b3a" opacity=".16" stroke="#2f6b3a"/>`;
    if (!good) {
      h += `<g class="pcbStep" data-k="3"><rect x="240" y="170" width="250" height="95" rx="6" fill="#e08a00" opacity=".45"/><rect x="30" y="170" width="210" height="95" fill="#e08a00" opacity=".3"/><text x="365" y="222" text-anchor="middle" style="font-size:14px;font-weight:700;fill:#8a4b00">large SW-node pour, also under the driver</text></g>`;
      h += cu('M140 395 H250 V320 H330', 7) + cu('M375 360 V410 H95 V395', 5).replace('#c67b31', '#9c6a3a');
      h += cu('M375 75 V30 H600 V330', 12) + cu('M600 390 V420 H375 V360', 12);
      h += `<g class="pcbStep" data-k="1"><path d="M140 395 H250 V320 H330 L375 360 V410 H95 V395 Z" fill="var(--c1)" opacity=".28"/></g>`;
      h += `<g class="pcbStep" data-k="2"><path d="M375 75 V30 H600 V420 H375 V360 Z" fill="var(--c2)" opacity=".14"/></g>`;
      h += fp(40, 365, 100, 60, 'Driver IC') + fp(330, 75, 90, 80, 'Q_H') + fp(330, 280, 90, 80, 'Q_L') + fp(560, 330, 80, 60, 'C_dc');
      h += `<g class="pcbStep" data-k="4"><circle cx="375" cy="385" r="18" fill="none" stroke="var(--bad)" stroke-width="3"/></g>`;
    } else {
      h += `<line x1="125" y1="20" x2="125" y2="420" stroke="var(--muted)" stroke-dasharray="7 6" stroke-width="2"/><text x="132" y="36" style="font-size:12px;fill:var(--muted)">isolation slot</text>`;
      h += `<g class="pcbStep" data-k="3"><rect x="300" y="196" width="70" height="44" rx="5" fill="#e08a00" opacity=".55"/><text x="335" y="223" text-anchor="middle" style="font-size:12px;font-weight:700;fill:#8a4b00">SW</text></g>`;
      h += cu('M190 110 H285', 6) + cu('M190 330 H285', 6);
      h += cu('M375 95 H470 V190', 12) + cu('M470 260 V350 H375', 12) + cu('M335 155 V196 M335 240 V290', 10);
      h += `<g class="pcbStep" data-k="1"><rect x="190" y="100" width="95" height="22" fill="var(--c1)" opacity=".35"/><rect x="190" y="320" width="95" height="22" fill="var(--c1)" opacity=".35"/></g>`;
      h += `<g class="pcbStep" data-k="2"><path d="M375 95 H470 V350 H375 Z" fill="var(--c2)" opacity=".16"/></g>`;
      h += fp(60, 80, 130, 60, 'Driver H') + fp(60, 300, 130, 60, 'Driver L') + fp(285, 75, 90, 80, 'Q_H') + fp(285, 290, 90, 80, 'Q_L') + fp(440, 190, 60, 70, 'C_dc');
      h += `<g class="pcbStep" data-k="4">${cu('M300 145 V160 H200 V128', 3).replace('#c67b31', 'var(--c3)')}${cu('M300 360 V380 H200 V348', 3).replace('#c67b31', 'var(--c3)')}</g>`;
    }
    const leg = good
      ? [['var(--c1)', '① gate loop: driver at the device, gate/return stacked on L1/L2 (≈ 5 nH)'], ['var(--c2)', '② power loop: C_dc across the leg, return on L2 (≈ 5–8 nH)'], ['#e08a00', '③ switch node: small, away from the driver input side'], ['var(--c3)', '④ dedicated Kelvin-source return to each driver']]
      : [['var(--c1)', '① gate loop: 6 cm trace, return through the ground plane (≈ 60 nH)'], ['var(--c2)', '② power loop: C_dc far from the leg (≈ 80 nH)'], ['#e08a00', '③ switch-node copper reaches under the driver input side'], ['var(--bad)', '④ gate return shares the power source path → L_S']];
    h += leg.map((l, i) => `<g class="pcbStep" data-k="${i + 1}"><rect x="10" y="${452 + i * 24}" width="16" height="14" rx="3" fill="${l[0]}" opacity=".7"/><text x="34" y="${464 + i * 24}" style="font-size:15px;fill:var(--ink)">${window.Kit.sub(l[1])}</text></g>`).join('');
    return S.svg(640, 552, h, { mh: '560px' });
  }
  put('pcbBad', pcb(false)); put('pcbGood', pcb(true));
})();
