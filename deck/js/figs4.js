/* figs4.js — isolated gate-drive supply topologies (slide s-supplytopo). */
(function () {
  'use strict';
  const S = window.Sch, W = S.wire, L = (x, y, t, o = {}) => S.lbl(x, y, t, o);
  const put = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  const M = { fs: 12, c: 'var(--muted)', m: false };
  const core = (x, y1, y2) => `<path d="M${x} ${y1} V${y2} M${x + 6} ${y1} V${y2}" stroke="var(--ink)" stroke-width="1.6"/>`;
  function cell(xo, yo, title, sub, body) {
    let h = `<rect x="${xo}" y="${yo}" width="380" height="270" rx="8" fill="none" stroke="var(--line)" stroke-width="1.2"/>`;
    h += L(xo + 14, yo + 24, title, { a: 'start', fs: 16, b: 1, m: false }) + L(xo + 14, yo + 256, sub, { a: 'start', fs: 13, c: 'var(--muted)', m: false });
    return h + body(xo, yo);
  }
  let h = '';
  /* (a) isolated DC/DC module */
  h += cell(10, 10, '(a) isolated DC/DC module', 'sealed and certified; bipolar rails; C_iso 3–10 pF', (x, y) => {
    let s = W([[x + 30, y + 130], [x + 110, y + 130]]) + `<circle cx="${x + 27}" cy="${y + 130}" r="3.5" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.4"/>` + L(x + 30, y + 120, '24 V', { fs: 13, m: false, a: 'start' });
    s += S.box(x + 110, y + 70, 150, 120, '', {}) + L(x + 185, y + 122, 'DC/DC module', { b: 1, fs: 14, m: false }) + L(x + 185, y + 142, 'transformer inside', M);
    s += `<path d="M${x + 185} ${y + 74} V${y + 186}" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    [['+15 V', 95], ['0 V (source)', 130], ['−4 V', 165]].forEach(([t, yy]) => { s += W([[x + 260, y + yy], [x + 300, y + yy]]) + L(x + 304, y + yy + 4, t, { fs: 12, m: false, a: 'start' }); });
    return s;
  });
  /* (b) flyback multi-output */
  h += cell(410, 10, '(b) flyback, multi-output', 'one core, one winding per driver; only output 1 regulated', (x, y) => {
    let s = W([[x + 40, y + 55], [x + 110, y + 55]]) + `<circle cx="${x + 37}" cy="${y + 55}" r="3.5" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.4"/>` + L(x + 40, y + 46, '24 V', { fs: 12, m: false, a: 'start' });
    s += S.ind(x + 110, y + 55, x + 110, y + 125, '', '', 1);
    const q = S.nmos(x + 110, y + 162, { k: 0.85, body: false });
    s += q.svg + W([[x + 110, y + 125], q.d]) + W([q.s, [x + 110, y + 205]]) + S.gnd(x + 110, y + 205);
    s += S.box(x + 18, y + 147, 50, 30, '', {}) + L(x + 43, y + 166, 'PWM', { fs: 12, b: 1, m: false }) + W([[x + 68, y + 162], q.g]);
    s += core(x + 128, y + 45, y + 205);
    const sec = (y0, t) => {
      let r = S.ind(x + 152, y0, x + 152, y0 + 44, '', '', -1);
      r += W([[x + 152, y0], [x + 172, y0]]) + S.diode(x + 172, y0, x + 206, y0, '', '', 1) + W([[x + 206, y0], [x + 262, y0]]);
      r += W([[x + 152, y0 + 44], [x + 262, y0 + 44]]) + S.cap(x + 236, y0, x + 236, y0 + 44, '', '', 1) + S.dot(x + 236, y0) + S.dot(x + 236, y0 + 44);
      return r + L(x + 268, y0 + 27, t, { fs: 12, m: false, a: 'start' });
    };
    s += sec(y + 45, 'driver 1') + sec(y + 100, 'driver 2') + sec(y + 161, '… driver 6');
    s += `<path d="M${x + 262} ${y + 45} H${x + 352} V${y + 232} H${x + 43} V${y + 180}" fill="none" stroke="var(--c1)" stroke-width="1.4" stroke-dasharray="5 4"/>` + S.head(x + 43, y + 178, -Math.PI / 2, 'var(--c1)', 8);
    s += L(x + 200, y + 228, 'feedback', { fs: 11, c: 'var(--c1)', m: false });
    return s;
  });
  /* (c) integrated bias */
  h += cell(10, 290, '(c) integrated bias (UCC14240-Q1)', 'closed loop, both rails regulated, ≈ 2 W', (x, y) => {
    let s = S.group(x + 12, y + 40, 356, 160, 'one IC package', 'var(--c2)');
    const bx = [20, 96, 172, 248], nm = ['inverter', 'xfmr', 'rectifier', 'regulator'];
    bx.forEach((b, i) => { s += S.box(x + b, y + 100, 64, 44, '', {}) + L(x + b + 32, y + 127, nm[i], { fs: 12, b: 1, m: false }); if (i) s += S.arrow(x + bx[i - 1] + 64, y + 122, x + b, y + 122, 'var(--ink)', 1.4); });
    s += `<path d="M${x + 128} ${y + 66} V${y + 176}" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="4 4"/>` + L(x + 134, y + 162, '10–16 MHz', { fs: 11, c: 'var(--muted)', m: false, a: 'start' });
    s += S.arrow(x + 52, y + 74, x + 52, y + 100, 'var(--ink)', 1.4) + L(x + 58, y + 78, '24 V in', { fs: 12, m: false, a: 'start' });
    s += `<path d="M${x + 280} ${y + 144} V${y + 184} H${x + 40} V${y + 147}" fill="none" stroke="var(--c1)" stroke-width="1.4" stroke-dasharray="5 4"/>` + S.head(x + 40, y + 145, -Math.PI / 2, 'var(--c1)', 8);
    [['VDD', 110], ['COM', 122], ['VEE', 134]].forEach(([t, yy]) => { s += W([[x + 312, y + yy], [x + 336, y + yy]]) + L(x + 340, y + yy + 4, t, { fs: 11, m: false, a: 'start' }); });
    s += L(x + 200, y + 222, 'COM → Kelvin source', { fs: 12, c: 'var(--muted)', m: false });
    return s;
  });
  /* (d) zener split */
  h += cell(410, 290, '(d) negative rail from one supply', 'the Zener tap is the source; C1, C2 carry the gate pulses', (x, y) => {
    let s = S.vsrc(x + 45, y + 60, y + 200, '22 V', -1);
    s += W([[x + 45, y + 60], [x + 270, y + 60]]) + W([[x + 45, y + 200], [x + 270, y + 200]]) + W([[x + 140, y + 130], [x + 270, y + 130]]);
    s += S.res(x + 140, y + 60, x + 140, y + 130, 'R', '', -1) + S.diode(x + 140, y + 200, x + 140, y + 130, 'D_Z', '4.7 V', -1, { zener: 1 });
    s += S.cap(x + 205, y + 60, x + 205, y + 130, 'C_1', '', 1) + S.cap(x + 205, y + 130, x + 205, y + 200, 'C_2', '', 1);
    [[140, 60], [140, 130], [140, 200], [205, 60], [205, 130], [205, 200]].forEach(([a, b]) => { s += S.dot(x + a, y + b); });
    s += S.box(x + 270, y + 45, 56, 170, '', {}) + L(x + 298, y + 248 - 110, 'driver', { fs: 12, b: 1, m: false });
    s += L(x + 274, y + 64, 'VDD', { fs: 10, m: false, a: 'start' }) + L(x + 274, y + 134 - 14, 'COM', { fs: 10, m: false, a: 'start' }) + L(x + 274, y + 204, 'VEE', { fs: 10, m: false, a: 'start' });
    s += W([[x + 326, y + 95], [x + 362, y + 95]]) + L(x + 364, y + 99, 'G', { fs: 12, m: false, a: 'start' });
    s += W([[x + 326, y + 165], [x + 362, y + 165]]) + L(x + 364, y + 169, 'KS', { fs: 12, m: false, a: 'start' });
    s += L(x + 245, y + 52, '+17.3 V', { fs: 12, c: 'var(--c2)', m: false }) + L(x + 248, y + 122, '0 V', { fs: 12, c: 'var(--c2)', m: false }) + L(x + 245, y + 218, '−4.7 V', { fs: 12, c: 'var(--c2)', m: false });
    return s;
  });
  put('figSupT', S.svg(800, 570, h, { mh: '640px' }));

  /* stacked vs side-by-side gate loop (slide s-iso, PCB rules) */
  (function () {
    const T = (x, y, t, o = {}) => S.lbl(x, y, t, Object.assign({ m: false, fs: 19 }, o));
    const cross = (x, y, t, col) => `<circle cx="${x}" cy="${y}" r="9" fill="var(--paper)" stroke="${col}" stroke-width="1.8"/>` + (t ? `<path d="M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x + 5} ${y - 5} L${x - 5} ${y + 5}" stroke="${col}" stroke-width="1.8"/>` : `<circle cx="${x}" cy="${y}" r="2.6" fill="${col}"/>`);
    let h = '';
    const board = (x) => `<rect x="${x}" y="110" width="330" height="90" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>` + T(x + 318, 192, 'FR-4', { fs: 17, c: 'var(--muted)', a: 'end' });
    /* (a) side by side */
    h += T(20, 30, '(a) side by side, 3 mm apart', { a: 'start', b: 1, fs: 20 });
    h += board(20);
    h += `<rect x="90" y="102" width="44" height="8" fill="var(--c4)"/><rect x="216" y="102" width="44" height="8" fill="var(--c4)"/>`;
    h += `<rect x="134" y="62" width="82" height="48" fill="var(--c2)" opacity="0.13"/>`;
    h += cross(112, 84, 1, 'var(--c1)') + cross(238, 84, 0, 'var(--c1)');
    h += T(112, 60, 'gate', { fs: 17 }) + T(238, 60, 'return', { fs: 17 });
    h += `<path d="M112 222 H238" stroke="var(--ink)" stroke-width="1.2"/>` + S.head(112, 222, Math.PI, 'var(--ink)', 7) + S.head(238, 222, 0, 'var(--ink)', 7) + T(175, 242, 's = 3 mm', { fs: 18 });
    h += T(175, 280, 'area = s × length → L ≈ 20 nH', { fs: 19, b: 1, c: 'var(--c2)' });
    /* (b) stacked */
    h += T(410, 30, '(b) stacked, 0.2 mm apart', { a: 'start', b: 1, fs: 20 });
    h += board(410);
    h += `<rect x="540" y="102" width="70" height="8" fill="var(--c4)"/><rect x="540" y="122" width="70" height="8" fill="var(--c4)"/>`;
    h += `<rect x="540" y="110" width="70" height="12" fill="var(--c3)" opacity="0.35"/>`;
    h += cross(575, 84, 1, 'var(--c1)') + T(620, 90, 'gate, top', { fs: 17, a: 'start' });
    h += `<path d="M612 126 H640" stroke="var(--muted)" stroke-width="1"/>` + T(644, 133, 'return, layer 2', { fs: 17, a: 'start' });
    h += `<path d="M528 102 V130" stroke="var(--ink)" stroke-width="1.2"/>` + T(520, 122, 'h = 0.2 mm', { fs: 18, a: 'end' });
    h += T(565, 280, 'area = h × length → L ≈ 5 nH', { fs: 19, b: 1, c: 'var(--c3)' });
    h += T(390, 318, '20 mm long trace pair, 1 mm wide', { fs: 18, c: 'var(--muted)' });
    put('figLoopX', S.svg(780, 330, h, { mh: '330px' }));
  })();
})();
