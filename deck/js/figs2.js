/* figs2.js — figures added in v3: full switching cell with parasitics, gate loop, isolation technologies,
 * Miller clamp, DESAT network, active clamping, worked-example circuit, probe illustrations, debug-clinic circuits.
 * All drawn with Sch (sch.js). */
(function () {
  'use strict';
  const S = window.Sch, $ = id => document.getElementById(id);
  const put = (id, html) => { const e = $(id); if (e) e.innerHTML = html; };
  const W = S.wire, L = S.lbl;
  const C1 = 'var(--c1)', C2 = 'var(--c2)', C3 = 'var(--c3)', C4 = 'var(--c4)', MU = 'var(--muted)';
  const term = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`;
  const g = (cls, body, extra = '') => `<g class="${cls}" ${extra}>${body}</g>`;
  const note = (x, y, t, o = {}) => L(x, y, t, Object.assign({ fs: 13, c: MU }, o));
  const poly = (pts, fill, op = 0.12) => `<path d="M${pts.map(p => p.join(' ')).join(' L')} Z" fill="${fill}" opacity="${op}"/>`;

  /* ================================================================ 1. full switching cell with every parasitic */
  // o.compact: playground version (slider names only). Elements with class "fcStep" + data-k are revealed by steps.
  function fullCell(o = {}) {
    const TOP = 50, BOT = 455, X = 680, SW = 240;
    const m = S.nmos(X, 320, { k: 1.4 });
    let h = '';
    // loop shading (steps)
    h += g('fcStep', poly([[302, 280], [548, 280], [548, 384], [692, 384], [692, 448], [228, 448], [228, 394], [302, 394]], C1, 0.13), 'data-k="1"');
    h += g('fcStep', poly([[82, 58], [668, 58], [668, 448], [82, 448]], C2, 0.07), 'data-k="2"');
    // DC link and power loop
    h += W([[70, TOP], [70, 225]]) + S.cap(70, 225, 70, 275, 'C_dc', '', 1) + W([[70, 275], [70, BOT]]);
    h += W([[70, TOP], [220, TOP]]) + S.ind(220, TOP, 320, TOP, 'L_loop', '', 1) + W([[320, TOP], [X, TOP], [800, TOP]]);
    h += W([[X, TOP], [X, 105]]) + S.diode(X, 190, X, 105, 'D', '', -1) + W([[X, 190], [X, SW]]);
    h += L(X + 18, 152, '(I_rr)', { a: 'start', fs: 15, c: MU });
    h += W([[800, TOP], [800, 100]]) + S.ind(800, 100, 800, 180, 'L_load', '', 1) + W([[800, 180], [800, SW], [X, SW]]);
    h += S.arrow(870, 110, 870, 170, C3) + L(880, 146, 'I_L', { a: 'start', b: 1, c: C3 });
    h += L(X + 12, SW - 8, 'SW', { a: 'start', fs: 13, c: MU });
    // package box
    h += `<rect x="470" y="250" width="262" height="195" rx="10" fill="none" stroke="var(--muted)" stroke-dasharray="6 5" stroke-width="1.6"/>`;
    h += L(478, 438, o.compact ? 'device' : 'device package', { a: 'start', fs: 13, c: MU });
    h += W([[X, SW], [X, m.d[1]]]) + m.svg;
    // internal gate resistance and capacitances
    h += S.res(474, 320, 524, 320, 'R_G,I', '', -1) + W([[524, 320], [m.g[0], 320]]) + S.dot(545, 320);
    h += W([[545, 320], [545, 306]]) + S.cap(545, 306, 545, 278, 'C_GD', '', 1, { c: C1 }) + W([[545, 278], [545, 264], [X, 264]]) + S.dot(X, 264);
    h += W([[545, 320], [545, 336]]) + S.cap(545, 336, 545, 364, 'C_GS', '', 1, { c: C1 }) + W([[545, 364], [545, 376], [X, 376]]) + S.dot(X, 376);
    h += W([[X, m.s[1]], [X, 385]]) + S.ind(X, 385, X, 437, 'L_S', '', 1) + W([[X, 437], [X, BOT]]);
    // driver
    h += S.box(150, 262, 150, 132, '', {}) + L(225, 300, 'gate driver', { b: 1, fs: 16 });
    h += L(225, 326, 'V_on / V_off', { fs: 15, c: MU }) + L(225, 350, 'R_OH / R_OL', { fs: 15, c: MU });
    h += S.res(300, 290, 350, 290, 'R_G,on', '', 1) + S.res(300, 352, 350, 352, 'R_G,off', '', -1);
    h += W([[350, 290], [370, 290], [370, 352], [350, 352]]) + S.dot(370, 320);
    h += W([[370, 320], [385, 320]]) + S.ind(385, 320, 460, 320, 'L_G', '', 1) + W([[460, 320], [474, 320]]);
    // gate return (common source)
    h += g('fcRet', W([[225, 394], [225, BOT]]) + L(232, 430, 'gate return', { a: 'start', fs: 13, c: MU }));
    h += W([[70, BOT], [X, BOT]]) + S.dot(225, BOT) + S.dot(X, BOT);
    // step 3: shared L_S
    h += g('fcStep', `<ellipse cx="${X}" cy="411" rx="34" ry="38" fill="none" stroke="var(--accent)" stroke-width="3"/>` + L(X - 10, 478, 'L_S carries i_D AND the gate current', { a: 'middle', fs: 15, b: 1, c: 'var(--accent)' }), 'data-k="3"');
    // step 4: Kelvin source
    h += g('fcStep', W([[240, 394], [240, 414], [610, 414], [610, 376]], { c: C3, w: 2.6, dash: '7 5' }) + S.dot(610, 376) + L(420, 407, 'Kelvin-source return (4-pin package)', { fs: 15, b: 1, c: C3 }), 'data-k="4"');
    // flows
    h += S.flow([[300, 290], [370, 290], [370, 320], [545, 320], [545, 376], [X, 376], [X, BOT], [225, BOT], [225, 394]], C1, 'fcGate');
    h += S.flow([[70, 225], [70, TOP], [X, TOP], [X, BOT], [70, BOT], [70, 275]], C2, 'fcPow');
    return S.svg(920, 490, h, { mh: o.mh || '560px' });
  }
  // compact playground cell: every slider is a labelled element
  function playCell() {
    const T = 30, B = 230, X = 360, SW = 105, H = 'var(--accent2)';
    const m = S.nmos(X, 150, { k: 1.05 });
    const tag = (x, y, t, a = 'middle') => L(x, y, t, { a, fs: 16, b: 1, c: H });
    let h = W([[30, T], [30, 70]]) + S.cap(30, 70, 30, 105, '', '', 1) + W([[30, 105], [30, B]]) + tag(46, 94, 'V_bus', 'start');
    h += W([[30, T], [130, T]]) + S.ind(130, T, 210, T, '', '', 1) + tag(170, 10, 'L_loop') + W([[210, T], [X, T], [470, T]]);
    h += W([[X, T], [X, 45]]) + S.diode(X, 90, X, 45, '', '', -1) + W([[X, 90], [X, SW]]) + tag(X - 18, 74, 'I_rr', 'end');
    h += W([[470, T], [470, 45]]) + S.ind(470, 45, 470, 95, '', '', 1) + W([[470, 95], [470, SW], [X, SW]]) + S.arrow(500, 50, 500, 90, C3) + tag(510, 76, 'I_L', 'start');
    h += W([[X, SW], [X, m.d[1]]]) + m.svg + W([[X, m.s[1]], [X, 178]]) + S.ind(X, 178, X, 222, '', '', 1) + W([[X, 222], [X, B]]) + tag(X + 18, 205, 'L_S', 'start');
    h += S.box(60, 122, 80, 78, '', {}) + L(100, 150, 'driver', { fs: 15, b: 1 }) + tag(100, 180, 'V_off');
    h += S.res(140, 140, 190, 140, '', '', 1) + S.res(140, 182, 190, 182, '', '', 1) + tag(165, 126, 'R_G,on') + tag(165, 210, 'R_G,off');
    h += W([[190, 140], [205, 140], [205, 182], [190, 182]]) + W([[205, 150], [225, 150]]) + S.ind(225, 150, 300, 150, '', '', 1) + tag(262, 136, 'L_G') + W([[300, 150], [m.g[0], 150]]);
    h += W([[100, 200], [100, B]]) + W([[30, B], [X, B]]) + S.dot(100, B) + S.dot(X, B) + S.dot(205, 150);
    return S.svg(540, 250, h, { mh: '210px', y0: -12 });
  }
  put('figFull', fullCell());
  put('figPlay', playCell());

  /* ================================================================ 2. gate loop (L_G slide) */
  (function () {
    const m = S.nmos(500, 120, { k: 1.4 });
    let h = poly([[118, 88], [470, 88], [470, 200], [118, 200]], C1, 0.12);
    h += S.box(20, 70, 100, 150, '', {}) + L(70, 100, 'driver', { b: 1, fs: 15 });
    h += note(70, 124, 'R_OH / R_OL') + note(70, 145, 'step V_on');
    h += W([[120, 105], [140, 105]]) + S.res(140, 105, 200, 105, 'R_G,ext', '', 1) + W([[200, 105], [220, 105]]);
    h += S.ind(220, 105, 330, 105, 'L_gate trace', '', 1) + W([[330, 105], [345, 105], [345, 120], [355, 120]]);
    h += S.res(355, 120, 410, 120, 'R_G,I', '', 1) + W([[410, 120], [m.g[0], 120]]);
    h += W([[500, m.d[1]], [500, 40]]) + note(510, 48, 'drain', { a: 'start' });
    h += W([[500, m.s[1]], [500, 185]]) + W([[500, 185], [330, 185]]) + S.ind(330, 185, 220, 185, 'L_return', '', -1) + W([[220, 185], [120, 185]]) + m.svg;
    h += S.dot(500, 185) + W([[500, 185], [500, 210]]) + note(508, 216, 'to power source', { a: 'start' });
    h += L(250, 160, 'loop area → L_G ≈ µ₀·len·h/w', { fs: 15, b: 1, c: C1 });
    // equivalent series RLC
    const y = 310;
    h += L(20, 246, 'Equivalent circuit seen by the driver step:', { a: 'start', fs: 15, b: 1 });
    h += S.vsrc(50, y - 15, y + 55, '', 1, 'pulse') + W([[50, y - 15], [90, y - 15]]) + S.res(90, y - 15, 170, y - 15, 'R_G,tot', '', 1) + S.ind(170, y - 15, 260, y - 15, 'L_G', '', 1);
    h += W([[260, y - 15], [300, y - 15]]) + S.cap(300, y - 15, 300, y + 55, 'C_iss', '', 1, { c: C1 }) + W([[300, y + 55], [50, y + 55]]);
    h += L(470, y + 12, 'f₀ = 1 / 2π√(L_G·C_iss)', { fs: 15 }) + L(470, y + 40, 'ζ = R_G,tot / 2√(L_G/C_iss)', { fs: 15 });
    put('figGateLoop', S.svg(600, 380, h, { mh: '330px' }));
  })();

  /* ================================================================ 3. isolation technologies */
  (function () {
    const fr = (body, h = 160) => S.svg(300, h, body, { mh: '215px' });
    const barrier = (x, h = 160) => `<rect x="${x - 7}" y="10" width="14" height="${h - 20}" fill="var(--c5)" opacity=".15"/><path d="M${x} 10 V${h - 10}" stroke="var(--c5)" stroke-width="2" stroke-dasharray="6 4"/>`;
    // optocoupler
    let a = barrier(150) + S.box(20, 55, 60, 50, 'IN', { fs: 13 }) + W([[80, 80], [100, 80]]);
    a += S.diode(110, 55, 110, 105, '', '', 1) + W([[100, 80], [100, 55], [110, 55]]) + W([[110, 105], [100, 105], [100, 80]]);
    a += `<path d="M122 70 l18 0 M122 88 l18 0" stroke="var(--c4)" stroke-width="2.4"/>` + S.head(144, 70, 0, 'var(--c4)') + S.head(144, 88, 0, 'var(--c4)');
    a += S.diode(178, 105, 178, 55, '', '', 1) + W([[178, 55], [210, 55], [210, 70]]) + W([[178, 105], [210, 105], [210, 90]]);
    a += S.box(210, 60, 75, 40, 'amp+out', { fs: 12 }) + note(110, 135, 'LED') + note(200, 135, 'photodiode');
    put('isoOpto', fr(a));
    // capacitive
    let c = barrier(150) + S.box(15, 60, 70, 40, 'OOK mod', { fs: 12 }) + W([[85, 70], [135, 70]]) + W([[85, 90], [135, 90]]);
    c += `<path d="M138 58 V82 M138 78 V102" stroke="none"/>` + `<path d="M140 60 V80 M160 60 V80 M140 82 V102 M160 82 V102" stroke="var(--ink)" stroke-width="2.6"/>`;
    c += W([[160, 70], [215, 70]]) + W([[160, 92], [215, 92]]) + S.box(215, 60, 70, 40, 'demod', { fs: 12 });
    c += note(150, 135, 'SiO₂ capacitors (differential)');
    put('isoCap', fr(c));
    // magnetic (coreless transformer)
    let mg = barrier(150) + S.box(15, 60, 70, 40, 'pulse enc', { fs: 12 }) + W([[85, 70], [118, 70]]) + W([[85, 92], [118, 92]]);
    mg += S.ind(125, 62, 125, 100) + W([[118, 70], [118, 62], [125, 62]]) + W([[118, 92], [118, 100], [125, 100]]);
    mg += `<g transform="translate(300 0) scale(-1 1)">${S.ind(125, 62, 125, 100)}</g>` + W([[175, 62], [182, 62], [182, 70], [215, 70]]) + W([[175, 100], [182, 100], [182, 92], [215, 92]]);
    mg += S.box(215, 60, 70, 40, 'dec', { fs: 12 }) + note(150, 135, 'planar coreless transformer (polyimide)');
    put('isoMag', fr(mg));
    // pulse transformer
    let p = S.box(10, 60, 55, 40, 'drv', { fs: 12 }) + W([[65, 70], [80, 70]]) + S.cap(80, 70, 110, 70, '', '', 1) + W([[110, 70], [120, 70]]);
    p += S.ind(128, 62, 128, 104) + W([[120, 70], [120, 62], [128, 62]]) + W([[65, 92], [80, 92], [80, 112], [120, 112], [120, 104], [128, 104]]);
    p += `<path d="M142 58 V108 M148 58 V108" stroke="var(--ink)" stroke-width="2"/>`;
    p += `<g transform="translate(290 0) scale(-1 1)">${S.ind(128, 62, 128, 104)}</g>` + W([[162, 62], [190, 62]]) + S.res(190, 62, 230, 62) + W([[230, 62], [250, 62], [250, 80]]);
    p += W([[162, 104], [250, 104], [250, 90]]) + note(268, 88, 'G', { a: 'start' }) + note(268, 108, 'S', { a: 'start' }) + note(150, 140, 'ferrite core: isolation + energy');
    put('isoPulse', fr(p));
  })();

  /* ================================================================ 4. active Miller clamp */
  const comp = (x, y, dir, c = C4) => {   // comparator: tip at (x,y); dir=+1 points right, -1 left; inputs at x-36*dir, y∓9
    const bx = x - 36 * dir;
    return `<path d="M${bx} ${y - 19} L${bx} ${y + 19} L${x} ${y} Z" fill="var(--paper)" stroke="${c}" stroke-width="1.6" stroke-linejoin="miter"/>` +
      `<text x="${bx + 7 * dir}" y="${y - 5}" text-anchor="middle" style="font-size:13px;fill:var(--ink)">+</text><text x="${bx + 7 * dir}" y="${y + 15}" text-anchor="middle" style="font-size:13px;fill:var(--ink)">−</text>`;
  };
  const isrc = (x, y1, y2, t) => { const m = (y1 + y2) / 2; return W([[x, y1], [x, m - 13]]) + W([[x, m + 13], [x, y2]]) + `<circle cx="${x}" cy="${m}" r="13" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>` + S.arrow(x, m - 8, x, m + 9, 'var(--ink)', 1.5) + (t ? L(x - 20, m + 5, t, { a: 'end', fs: 14 }) : ''); };
  const pin = (x, y, t) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.4"/>` + L(x - 10, y - 8, t, { a: 'end', fs: 12, c: MU, m: false });
  (function () {
    const q = S.nmos(590, 165, { k: 1.5 });
    let h = S.group(24, 28, 322, 302, 'driver IC — output side', C1);
    const pu = S.nmos(150, 112, { k: 0.9, p: true, body: false }), pd = S.nmos(150, 218, { k: 0.9, body: false });
    h += W([[150, pu.d[1]], [150, 62]]) + W([[110, 62], [200, 62]]) + L(206, 67, 'V_DD', { a: 'start', fs: 14 });
    h += W([[150, pu.s[1]], [150, pd.d[1]]]) + S.dot(150, 165) + W([[150, 165], [342, 165]]);
    h += W([[150, pd.s[1]], [150, 300]]) + W([[60, 300], [342, 300]]) + S.dot(150, 300) + L(62, 293, 'V_EE', { a: 'start', fs: 14 });
    h += W([[pu.g[0], 112], [100, 112], [100, 218], [pd.g[0], 218]]) + W([[44, 165], [100, 165]]) + S.dot(100, 165) + L(46, 157, 'IN', { a: 'start', fs: 12, c: MU, m: false });
    h += pu.svg + pd.svg;
    const cl = S.nmos(300, 258, { k: 0.8, body: false });
    h += cl.svg + W([[300, cl.d[1]], [300, 232], [342, 232]]) + W([[300, cl.s[1]], [300, 300]]) + S.dot(300, 300);
    h += comp(cl.g[0], 258, 1) + W([[cl.g[0] - 36, 249], [214, 249], [214, 232], [300, 232]]) + S.dot(300, 232) + S.dot(214, 232);
    h += W([[cl.g[0] - 36, 267], [214, 267], [214, 282]]) + L(214, 296, 'V_ref = 2 V', { fs: 12, c: MU, m: false });
    h += pin(342, 165, 'OUT') + pin(342, 232, 'CLAMP');
    // external part
    h += W([[346, 165], [372, 165]]) + S.res(372, 165, 432, 165, 'R_G,off', '', 1) + W([[432, 165], [q.g[0], 165]]);
    h += W([[346, 232], [480, 232], [480, 165]]) + S.dot(480, 165) + S.dot(520, 165);
    h += W([[590, q.d[1]], [590, 36]]) + L(602, 44, 'drain', { a: 'start', fs: 13, m: false }) + L(602, 62, 'dv/dt when the other', { a: 'start', fs: 12, c: MU, m: false }) + L(602, 77, 'switch turns on', { a: 'start', fs: 12, c: MU, m: false });
    h += W([[590, q.s[1]], [590, 300], [346, 300]]) + S.dot(590, 84);
    h += W([[590, 84], [520, 84], [520, 103]]) + S.cap(520, 103, 520, 135, 'C_GD', '', -1, { c: C2 }) + W([[520, 135], [520, 165]]) + q.svg;
    h += S.flow([[520, 145], [520, 165], [480, 165], [480, 232], [300, 232], [300, 300], [590, 300]], C3, 'mcPathClamp', 1);
    h += S.flow([[520, 165], [432, 165]], C2, 'mcPathNo', 0.55);
    h += L(420, 252, 'short clamp trace', { fs: 13, b: 1, c: C3, m: false });
    put('figClamp', S.svg(720, 345, h, { mh: '330px' }));
  })();

  /* ================================================================ 5. DESAT network */
  (function () {
    const q = S.nmos(470, 150, { k: 1.3 });
    let h = S.group(18, 22, 222, 226, 'driver', C1);
    h += W([[180, 40], [180, 46]]) + L(188, 45, 'V_DD', { a: 'start', fs: 13 }) + isrc(180, 46, 92, 'I_chg') + W([[180, 92], [236, 92]]) + S.dot(180, 92);
    h += comp(96, 136, -1) + W([[132, 127], [150, 127], [150, 92], [180, 92]]) + S.dot(150, 92);
    h += W([[132, 145], [150, 145], [150, 162]]) + L(150, 176, 'V_th ≈ 9 V', { fs: 12, c: MU, m: false });
    h += W([[96, 136], [52, 136]]) + L(40, 198, 'FLT → soft turn-off', { a: 'start', fs: 12, b: 1, c: C2, m: false }) + W([[52, 136], [52, 184]], { c: C2 });
    h += pin(240, 92, 'DESAT') + pin(240, 150, 'OUT') + pin(240, 232, 'COM');
    h += W([[244, 92], [292, 92]]) + S.res(292, 92, 340, 92, 'R_DS', '', 1) + W([[340, 92], [358, 92]]) + S.diode(358, 92, 404, 92, 'D_HV', '', 1) + W([[404, 92], [470, 92]]) + S.dot(470, 92);
    h += W([[268, 92], [268, 180]]) + S.dot(268, 92) + S.cap(268, 180, 268, 212, 'C_blk', '', 1, { c: C1 }) + W([[268, 212], [268, 232]]) + S.dot(268, 232);
    h += W([[244, 150], [300, 150]]) + S.hop(268, 150) + S.res(300, 150, 352, 150, 'R_G', '', -1) + W([[352, 150], [q.g[0], 150]]);
    h += W([[470, q.d[1]], [470, 30]]) + L(482, 38, 'collector / drain', { a: 'start', fs: 13, m: false });
    h += W([[244, 232], [470, 232], [470, q.s[1]]]) + q.svg;
    put('figDesat', S.svg(600, 255, h, { mh: '220px' }));
  })();

  /* ================================================================ 6. soft turn-off and active clamping */
  (function () {
    const q = S.nmos(400, 140, { k: 1.4 });
    let h = S.box(20, 60, 170, 170, '', {}) + L(105, 86, 'driver', { b: 1, fs: 15 });
    h += note(105, 112, 'OUTH / OUTL') + note(105, 134, 'SOFT-OFF: weak sink') + note(105, 156, '2-level: V_GS → ≈ 9 V');
    h += W([[190, 140], [210, 140]]) + S.res(210, 140, 270, 140, 'R_G', '', 1) + W([[270, 140], [q.g[0], 140]]);
    h += W([[400, q.d[1]], [400, 30]]) + L(410, 38, 'C / D', { a: 'start', fs: 13 }) + W([[400, q.s[1]], [400, 225], [190, 225]]) + q.svg;
    // TVS chain C -> G
    h += W([[400, 50], [480, 50], [480, 62]]) + S.dot(400, 50);
    h += S.diode(480, 115, 480, 62, '', '', 1, { zener: true }) + S.diode(480, 165, 480, 118, '', '', 1, { zener: true });
    h += W([[480, 165], [480, 180]]) + S.diode(480, 180, 480, 215, '', '', 1) + W([[480, 215], [480, 250], [300, 250], [300, 140]]) + S.dot(300, 140);
    h += L(495, 120, 'TVS chain', { a: 'start', fs: 14, b: 1, c: C2 }) + note(495, 140, 'V_br ≈ 0.8·V_DSS', { a: 'start' }) + note(495, 200, 'blocking diode', { a: 'start' });
    h += S.flow([[400, 50], [480, 50], [480, 250], [300, 250], [300, 140], [q.g[0], 140]], C2, 'acPath', 1);
    put('figSoft', S.svg(650, 270, h, { mh: '230px' }));
  })();

  /* ================================================================ 7. worked example: evolving schematic */
  (function () {
    const P = (k, body) => `<g class="wxpart" data-k="${k}">${body}</g>`;
    const TOP = 40, BOT = 630, X = 880;
    const qh = S.nmos(X, 110, { k: 1.3, body: true }), ql = S.nmos(X, 380, { k: 1.3, body: true });
    let h = '';
    // 1 power stage
    let p1 = W([[X, TOP], [X, qh.d[1]]]) + W([[X, qh.s[1]], [X, ql.d[1]]]) + W([[X, ql.s[1]], [X, BOT]]) + qh.svg + ql.svg;
    p1 += W([[X, TOP], [960, TOP], [960, 305]]) + S.cap(960, 305, 960, 345, 'C_dc', '', -1) + W([[960, 345], [960, BOT], [X, BOT]]);
    p1 += L(965, 30, '400 V', { a: 'end', b: 1, fs: 15 }) + W([[X, 245], [925, 245]]) + S.dot(X, 245) + L(930, 250, 'SW', { a: 'start', b: 1, fs: 14 });
    p1 += L(915, 116, 'Q_H', { a: 'start', b: 1 }) + L(915, 386, 'Q_L', { a: 'start', b: 1 });
    h += P(1, p1);
    // 2 device data
    h += P(2, `<rect x="30" y="500" width="235" height="92" rx="8" fill="var(--soft)" stroke="var(--line)"/>` + L(42, 524, 'Q_H, Q_L: 650 V / 60 mΩ SiC', { a: 'start', fs: 15, b: 1 }) + L(42, 548, 'TO-247-4 · Q_G 46 nC · Q_GD 12 nC', { a: 'start', fs: 14 }) + L(42, 572, 'R_G,I 5 Ω · V_TH 1.8 V hot', { a: 'start', fs: 14 }));
    // 3 rails: Zener split on both channels + aux supply
    const split = (yV, yC, yS, lab) => {
      let s = W([[500, yV], [612, yV]]) + W([[500, yS], [612, yS]]);
      s += S.cap(560, yV, 560, yC, '', '', -1) + S.cap(560, yC, 560, yS, '', '', -1) + S.res(612, yV, 612, yC, '', '', 1) + S.diode(612, yS, 612, yC, '', '', 1, { zener: true });
      s += W([[560, yC], [X, yC]]) + S.dot(560, yC) + S.dot(612, yC) + S.dot(560, yV) + S.dot(560, yS) + S.dot(X, yC);
      s += L(X + 8, yC + 5, lab, { a: 'start', fs: 14, c: C3, b: 1 });
      return s;
    };
    h += P(3, split(450, 505, 560, 'K_L') + S.vsrc(530, 450, 560, '', 1) + L(515, 600, '22 V isolated aux', { a: 'start', fs: 14, b: 1 }) + L(625, 482, 'R_Z', { a: 'start', fs: 14 }) + L(625, 540, 'Z', { a: 'start', fs: 14 }) + L(570, 482, 'C+', { a: 'start', fs: 14 }) + L(570, 540, 'C−', { a: 'start', fs: 14 }) + L(505, 444, '+18 V', { a: 'start', fs: 13, c: C3, b: 1 }) + L(505, 578, '−3.9 V', { a: 'start', fs: 13, c: C3, b: 1 }));
    // 4 driver type: isolated dual driver + bootstrap + high-side split
    let p4 = `<rect x="320" y="60" width="180" height="540" rx="10" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`;
    p4 += `<rect x="403" y="64" width="14" height="532" fill="var(--c5)" opacity=".15"/><path d="M410 64 V596" stroke="var(--c5)" stroke-width="2" stroke-dasharray="7 5"/>`;
    p4 += L(410, 618, 'isolated dual driver', { fs: 14, b: 1 });
    [['VCCI', 120], ['INA', 250], ['INB', 310], ['EN', 370], ['DT', 430], ['GND', 520]].forEach(([n, y]) => p4 += L(328, y + 5, n, { a: 'start', fs: 13, c: MU }));
    [['OUTA', 110], ['VDDA', 170], ['VSSA', 280], ['OUTB', 380], ['VDDB', 450], ['VSSB', 560]].forEach(([n, y]) => p4 += L(492, y + 5, n, { a: 'end', fs: 13, c: MU }));
    p4 += S.box(50, 210, 150, 200, '', {}) + L(125, 236, 'MCU / DSP', { b: 1, fs: 14 }) + L(125, 258, 'PWM, dead time', { fs: 12, c: MU });
    p4 += W([[200, 250], [320, 250]]) + W([[200, 310], [320, 310]]) + L(260, 243, 'PWM_H', { fs: 14 }) + L(260, 303, 'PWM_L', { fs: 14 });
    p4 += split(170, 225, 280, 'K_H');
    // bootstrap: VDDB -> R_boot -> D_boot -> VDDA at x = 660 (vertical continuous, horizontals hop over it)
    p4 += W([[612, 450], [660, 450], [660, 442]]) + S.res(660, 442, 660, 395, '', '', 1) + W([[660, 395], [660, 332]]);
    p4 += S.diode(660, 332, 660, 262, '', '', 1) + W([[660, 262], [660, 170], [612, 170]]) + S.hop(660, 225) + S.dot(612, 170) + S.dot(612, 450);
    p4 += L(672, 416, 'R_boot', { a: 'start', fs: 14, c: C2, b: 1 }) + L(672, 300, 'D_boot', { a: 'start', fs: 14, c: C2, b: 1 });
    h += P(4, p4);
    // 5 gate resistors with steering diode (single-output driver)
    const gate = (y, g, ron, roff) => {
      let s = W([[500, y], [700, y]]) + W([[700, y], [700, y - 16], [718, y - 16]]) + S.res(718, y - 16, 768, y - 16, '', '', 1) + W([[768, y - 16], [790, y - 16], [790, y]]);
      s += W([[700, y], [700, y + 18], [712, y + 18]]) + S.diode(742, y + 18, 712, y + 18, '', '', 1) + S.res(742, y + 18, 782, y + 18, '', '', -1) + W([[782, y + 18], [790, y + 18], [790, y]]) + W([[790, y], [g, y]]);
      if (y > 300) s += S.hop(660, y);
      s += S.dot(700, y) + S.dot(790, y) + L(743, y - 30, 'R_on ' + ron, { fs: 14, b: 1 }) + L(762, y + 50, 'D + R_off ' + roff, { fs: 14, b: 1 });
      return s;
    };
    h += P(5, gate(110, qh.g[0], '2.2 Ω', '1 Ω') + gate(380, ql.g[0], '2.2 Ω', '1 Ω'));
    // 6 driver IC
    h += P(6, `<rect x="330" y="72" width="160" height="30" rx="6" fill="var(--accent)" opacity=".92"/>` + L(410, 93, 'UCC21530', { fs: 15, b: 1, c: '#fff' }) + L(365, 196, '4/6 A', { fs: 13, c: MU }) + L(365, 214, '125 V/ns', { fs: 13, c: MU }) + L(365, 232, 'UVLO 12 V', { fs: 13, c: MU }) + W([[320, 430], [290, 430]]) + S.res(290, 430, 290, 490, '', '', -1) + S.gnd(290, 490) + L(278, 466, 'R_DT', { a: 'end', fs: 12, b: 1 }));
    // 7 bias values
    h += P(7, L(548, 202, '1 µF', { a: 'end', fs: 13, c: C2, b: 1 }) + L(548, 259, '1 µF', { a: 'end', fs: 13, c: C2, b: 1 }) + L(548, 482, '1 µF', { a: 'end', fs: 13, c: C2, b: 1 }) + L(548, 539, '1 µF', { a: 'end', fs: 13, c: C2, b: 1 }) + L(625, 200, '4.7k', { a: 'start', fs: 13, c: C2 }) + L(625, 260, '3.9 V', { a: 'start', fs: 13, c: C2 }) + L(625, 498, '4.7 kΩ', { a: 'start', fs: 13, c: C2 }) + L(625, 556, '3.9 V', { a: 'start', fs: 13, c: C2 }) + L(672, 434, '2.2 Ω', { a: 'start', fs: 13, c: C2 }) + L(672, 318, '650 V SiC', { a: 'start', fs: 13, c: C2 }) +
      W([[320, 120], [270, 120]]) + S.cap(270, 120, 270, 170, '', '', -1) + S.gnd(270, 170) + L(258, 150, '0.1+1 µF', { a: 'end', fs: 13, c: C2, b: 1 }));
    // 8 protection: R_GS, EN from OCP
    h += P(8, S.res(820, 110, 820, 225, '', '', 1) + S.dot(820, 110) + S.dot(820, 225) + S.res(820, 380, 820, 505, '', '', 1) + S.dot(820, 380) + S.dot(820, 505) + L(832, 175, '10 kΩ', { a: 'start', fs: 13, b: 1 }) + L(832, 450, '10 kΩ', { a: 'start', fs: 13, b: 1 }) +
      W([[200, 370], [320, 370]], { c: C4 }) + L(260, 363, 'EN ← OCP', { fs: 14, c: C4, b: 1 }) + `<rect x="900" y="585" width="40" height="14" fill="none" stroke="var(--c4)" stroke-width="2"/>` + L(935, 618, 'shunt → OCP', { a: 'end', fs: 14, c: C4, b: 1 }));
    // 9 layout loops
    h += P(9, poly([[500, 98], [X, 98], [X, 232], [500, 232]], C1, 0.1) + poly([[500, 368], [X, 368], [X, 512], [500, 512]], C1, 0.1) + poly([[X, TOP], [960, TOP], [960, BOT], [X, BOT]], C2, 0.1) + L(690, 56, 'gate loops ≤ 15 nH: driver ≤ 15 mm from the pins', { fs: 13, b: 1, c: C1 }) + L(920, 470, 'power loop', { fs: 13, b: 1, c: C2 }));
    put('figWx', S.svg(960, 640, h, { mh: '660px', x0: 25 }));
  })();

  /* ================================================================ 8. probe illustrations */
  (function () {
    const probeBody = (x, y, ang = 0, col = '#2b2f36') => `<g transform="translate(${x} ${y}) rotate(${ang})"><rect x="0" y="-9" width="90" height="18" rx="9" fill="${col}"/><rect x="88" y="-5" width="22" height="10" rx="2" fill="#8a8f99"/><path d="M110 0 L124 0" stroke="#bbb" stroke-width="3"/><rect x="-60" y="-4" width="62" height="8" fill="#2b2f36"/></g>`;
    const board = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#2f6b3a" opacity=".85"/><rect x="${x + w / 2 - 22}" y="${y + 18}" width="44" height="34" rx="3" fill="#222"/><text x="${x + w / 2}" y="${y + 40}" text-anchor="middle" style="font-size:11px;fill:#ddd">FET</text>`;
    const pics = {};
    // passive with long ground lead
    pics.long = board(200, 50, 110, 90) + probeBody(60, 40, 18) + `<path d="M150 72 C 120 150, 40 160, 70 120 S 140 110, 214 120" fill="none" stroke="#111" stroke-width="2.5"/><circle cx="214" cy="120" r="6" fill="#d33"/><path d="M80 120 C 60 135, 50 145, 75 150" fill="var(--c2)" opacity=".18"/>` + `<text x="95" y="160" text-anchor="middle" style="font-size:12px;fill:var(--c2);font-weight:700">loop ≈ 150 nH</text>`;
    // passive with spring tip
    pics.spring = board(150, 50, 140, 90) + probeBody(30, 72, 0) + `<path d="M150 79 l12 0 l0 14 l4 -3 l4 6 l4 -6 l4 6 l-2 4" fill="none" stroke="#bbb" stroke-width="2"/><circle cx="154" cy="74" r="3" fill="#d4a017"/>` + `<text x="110" y="132" text-anchor="middle" style="font-size:12px;fill:var(--ok);font-weight:700">loop ≈ 5 nH</text>`;
    // HV differential probe
    pics.diff = board(210, 60, 100, 85) + `<rect x="40" y="60" width="90" height="50" rx="10" fill="#2b2f36"/><text x="85" y="90" text-anchor="middle" style="font-size:11px;fill:#ddd">DIFF ×100</text>` + `<path d="M130 75 C 170 70, 190 70, 225 78" fill="none" stroke="#d33" stroke-width="2.5"/><path d="M130 95 C 170 110, 190 120, 236 104" fill="none" stroke="#111" stroke-width="2.5"/><path d="M40 85 L10 85" stroke="#2b2f36" stroke-width="5"/>` + `<text x="160" y="150" text-anchor="middle" style="font-size:12px;fill:var(--warn);font-weight:700">CMRR falls at 100 V/ns</text>`;
    // optically isolated probe
    pics.opt = board(220, 55, 90, 85) + `<rect x="160" y="70" width="60" height="30" rx="5" fill="#2b2f36"/><text x="190" y="90" text-anchor="middle" style="font-size:10px;fill:#ddd">tip</text><path d="M160 85 C 120 85, 120 40, 70 45" fill="none" stroke="#e9a400" stroke-width="3" stroke-dasharray="1 0"/><rect x="20" y="30" width="60" height="40" rx="6" fill="#2b2f36"/><text x="50" y="55" text-anchor="middle" style="font-size:10px;fill:#ddd">scope</text>` + `<text x="125" y="150" text-anchor="middle" style="font-size:12px;fill:var(--ok);font-weight:700">optical fibre: no galvanic path</text>`;
    // Rogowski
    pics.rog = `<rect x="140" y="20" width="24" height="120" fill="#c67b31"/>` + `<ellipse cx="152" cy="80" rx="48" ry="20" fill="none" stroke="#2b2f36" stroke-width="7"/>` + `<path d="M104 80 L50 100 L20 100" stroke="#2b2f36" stroke-width="4" fill="none"/><rect x="10" y="92" width="40" height="18" rx="4" fill="#2b2f36"/>` + `<text x="152" y="160" text-anchor="middle" style="font-size:12px;fill:var(--muted);font-weight:700">flexible coil around a leg</text>`;
    // coaxial shunt / CT
    pics.shunt = `<rect x="110" y="40" width="70" height="80" rx="8" fill="#9aa0a8"/><rect x="128" y="22" width="34" height="20" fill="#c67b31"/><rect x="128" y="118" width="34" height="20" fill="#c67b31"/><path d="M180 80 L240 80" stroke="#2b2f36" stroke-width="5"/><circle cx="246" cy="80" r="8" fill="#d4a017"/>` + `<text x="145" y="84" text-anchor="middle" style="font-size:11px;fill:#222;font-weight:700">10 mΩ</text>` + `<text x="150" y="160" text-anchor="middle" style="font-size:12px;fill:var(--muted);font-weight:700">coaxial shunt in the source leg</text>`;
    Object.keys(pics).forEach(k => put('pt_' + k, `<svg viewBox="0 0 320 170">${pics[k]}</svg>`));
  })();

  /* ================================================================ 9. debug-clinic circuits (called from sims.js) */
  const probe = (x, y, lab, col, dir = 1) => `<g><path d="M${x} ${y} l${14 * dir} -14" stroke="${col}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="4.5" fill="${col}"/><rect x="${x + 14 * dir - (dir > 0 ? 0 : 44)}" y="${y - 30}" width="44" height="18" rx="4" fill="${col}"/><text x="${x + 14 * dir + (dir > 0 ? 22 : -22)}" y="${y - 16}" text-anchor="middle" style="font-size:12px;font-weight:700;fill:#111">${lab}</text></g>`;
  const ctProbe = (x, y, lab, col) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="none" stroke="${col}" stroke-width="3"/><rect x="${x + 16}" y="${y - 9}" width="44" height="18" rx="4" fill="${col}"/><text x="${x + 38}" y="${y + 5}" text-anchor="middle" style="font-size:12px;font-weight:700;fill:#111">${lab}</text>`;
  const bad = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--bad)" opacity=".16" stroke="var(--bad)" stroke-width="2" stroke-dasharray="5 4"/>`;
  const Y1 = '#ffd24a', Y2c = '#4ad7ff', Y3 = '#ff6b9b';
  const scopeCol = { vgs: Y1, vds: Y2c, id: Y3 };
  function lowSide(o) {   // single low-side cell, returns svg body; o: {Lg, Ls, Ldc, rgBad, kelvinBad, ch: [...]}
    const m = S.nmos(330, 150, { k: 1.3 });
    let h = S.box(20, 112, 80, 70, 'driver', { fs: 13 }) + W([[100, 135], [115, 135]]) + S.res(115, 135, 155, 135, 'R_G', '', 1);
    h += W([[155, 135], [170, 135]]) + S.ind(170, 135, 240, 135, 'L_G', '', 1) + W([[240, 135], [270, 135], [270, 150], [m.g[0], 150]]);
    h += W([[330, m.d[1]], [330, 70]]) + S.diode(330, 70, 330, 25, '', '', -1) + W([[330, 25], [430, 25]]);
    h += S.ind(400, 25, 400, 75, '', '', 1).replace(/^/, '') + W([[400, 75], [400, 85], [330, 85]]) + S.dot(330, 85);
    h += W([[430, 25], [470, 25]]) + S.ind(470, 25, 540, 25, 'L_loop', '', 1) + W([[540, 25], [560, 25], [560, 120]]) + S.cap(560, 120, 560, 160, 'C_dc', '', 1) + W([[560, 160], [560, 255], [330, 255]]);
    h += W([[330, m.s[1]], [330, 200]]) + S.ind(330, 200, 330, 245, 'L_S', '', 1) + W([[330, 245], [330, 255]]);
    h += W([[60, 182], [60, 255], [330, 255]]) + m.svg + S.dot(330, 255) + S.dot(60, 255);
    return { h, m };
  }
  window.ClinicFig = function (i) {
    let h = '', w = 600, hh = 290;
    if (i === 0) { const c = lowSide(); h = c.h + bad(150, 100, 140, 60) + probe(300, 150, 'CH1', Y1, -1) + probe(330, 100, 'CH2', Y2c, 1) + L(220, 196, '6 cm trace, R_G ≈ 0.5 Ω', { fs: 13, b: 1, c: 'var(--bad)' }); }
    if (i === 1) { const c = lowSide(); h = c.h + bad(300, 190, 70, 72) + probe(300, 150, 'CH1', Y1, -1) + ctProbe(330, 178, 'CH2', Y3) + L(420, 230, 'gate return below L_S', { fs: 13, b: 1, c: 'var(--bad)' }); }
    if (i === 3) { const c = lowSide(); h = c.h + bad(440, 2, 140, 50) + probe(330, 100, 'CH1', Y2c, -1) + ctProbe(330, 178, 'CH2', Y3) + L(470, 72, 'C_dc 5 cm away', { fs: 13, b: 1, c: 'var(--bad)' }); }
    if (i === 4) { const c = lowSide(); h = c.h + `<path d="M340 95 C 420 110, 470 200, 430 250 C 400 275, 360 262, 340 255" fill="none" stroke="var(--bad)" stroke-width="3"/>` + bad(370, 110, 110, 140) + probe(330, 95, 'CH1', Y2c, 1) + L(470, 285, '15 cm ground lead', { fs: 13, b: 1, c: 'var(--bad)' }); }
    if (i === 2) {   // half-bridge crosstalk
      const qh = S.nmos(330, 70, { k: 1.1 }), ql = S.nmos(330, 200, { k: 1.1 });
      h = W([[330, 10], [330, qh.d[1]]]) + W([[330, qh.s[1]], [330, ql.d[1]]]) + W([[330, ql.s[1]], [330, 270]]) + qh.svg + ql.svg + W([[330, 135], [440, 135]]) + L(446, 140, 'SW: +100 V/ns', { a: 'start', fs: 13, b: 1 });
      h += S.box(40, 50, 90, 40, 'drv H', { fs: 13 }) + W([[130, 70], [qh.g[0], 70]]) + S.box(40, 180, 90, 40, 'drv L', { fs: 13 }) + W([[130, 200], [160, 200]]) + S.res(160, 200, 220, 200, 'R_off 10 Ω', '', 1) + W([[220, 200], [ql.g[0], 200]]);
      h += S.cap(270, 165, 270, 145, '', '', 1, { c: 'var(--bad)' }) + W([[270, 165], [270, 200]]) + W([[270, 145], [270, 140], [330, 140]]) + L(262, 150, 'C_GD', { a: 'end', fs: 13, b: 1, c: 'var(--bad)' });
      h += W([[85, 220], [85, 270], [330, 270]]) + bad(150, 125, 210, 100) + probe(300, 200, 'CH1', Y1, -1) + ctProbe(330, 30, 'CH2', Y3) + L(160, 290, 'low-side OFF, V_off = 0 V, hot V_TH = 2 V', { a: 'start', fs: 13, b: 1, c: 'var(--bad)' }); hh = 300;
    }
    if (i === 5) {   // bootstrap
      const qh = S.nmos(430, 70, { k: 1.1 }), ql = S.nmos(430, 200, { k: 1.1 });
      h = W([[430, 10], [430, qh.d[1]]]) + W([[430, qh.s[1]], [430, ql.d[1]]]) + W([[430, ql.s[1]], [430, 270]]) + qh.svg + ql.svg;
      h += S.box(150, 40, 120, 200, '', {}) + L(210, 150, 'HVIC', { b: 1, fs: 15 });
      [['HB', 60], ['HO', 70], ['HS', 120], ['LO', 200]].forEach(([n, y]) => h += L(262, y + (n === 'HB' ? -4 : 5), n, { a: 'end', fs: 11, c: MU }));
      h += W([[270, 70], [qh.g[0], 70]]) + W([[270, 200], [ql.g[0], 200]]) + W([[270, 120], [430, 120]]) + S.dot(430, 120);
      h += W([[270, 55], [320, 55], [320, 78]]) + S.hop(320, 70) + S.cap(320, 85, 320, 110, '', '', 1, { c: 'var(--bad)' }) + W([[320, 78], [320, 85]]) + W([[320, 110], [320, 120]]) + S.dot(320, 120) + L(345, 100, 'C_boot 100 nF', { a: 'start', fs: 13, b: 1, c: 'var(--bad)' });
      h += S.diode(80, 55, 150, 55, 'D_boot', '', 1) + W([[40, 55], [80, 55]]) + L(36, 50, '12 V', { a: 'end', fs: 13 }) + bad(300, 45, 160, 80);
      h += probe(320, 55, 'CH1', Y1, -1) + probe(400, 70, 'CH2', Y2c, -1) + L(300, 290, 'high-side on for 4 ms (low motor speed)', { fs: 13, b: 1, c: 'var(--bad)' }); hh = 300;
    }
    return S.svg(w + 30, hh + 22, h, { mh: '300px', y0: -20 });
  };
  window.ClinicScopeCol = scopeCol;
})();
