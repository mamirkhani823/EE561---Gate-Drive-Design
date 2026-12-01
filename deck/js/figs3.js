/* figs3.js — gate turn-on / turn-off circuit variants (slide s-rgcirc). */
(function () {
  'use strict';
  const S = window.Sch, W = S.wire, L = (x, y, t, o = {}) => S.lbl(x, y, t, o);
  const put = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  function cell(xo, yo, title, sub, net) {
    let h = `<rect x="${xo}" y="${yo}" width="380" height="270" rx="8" fill="none" stroke="var(--line)" stroke-width="1.2"/>`;
    h += L(xo + 14, yo + 24, title, { a: 'start', fs: 16, b: 1, m: false }) + L(xo + 14, yo + 256, sub, { a: 'start', fs: 13, c: 'var(--muted)', m: false });
    const y = yo + 120, q = S.nmos(xo + 320, y, { k: 1.1 });
    h += q.svg + W([[xo + 320, q.d[1]], [xo + 320, yo + 50]]) + W([[xo + 320, q.s[1]], [xo + 320, yo + 215], [xo + 45, yo + 215], [xo + 45, y + 22]]);
    h += `<path d="M${xo + 25} ${y - 22} L${xo + 25} ${y + 22} L${xo + 62} ${y} Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>` + L(xo + 18, y + 5, 'drv', { a: 'end', fs: 11, c: 'var(--muted)', m: false });
    return h + net(xo, y, q.g[0]);
  }
  let h = '';
  h += cell(10, 10, '(a) one resistor', 'same R for both edges', (x, y, g) => W([[x + 62, y], [x + 120, y]]) + S.res(x + 120, y, x + 190, y, 'R_G', '', 1) + W([[x + 190, y], [g, y]]));
  h += cell(410, 10, '(b) split driver outputs', 'OUT_H / OUT_L pins, no diode', (x, y, g) =>
    W([[x + 62, y - 10], [x + 80, y - 10], [x + 80, y - 40], [x + 110, y - 40]]) + S.res(x + 110, y - 40, x + 180, y - 40, 'R_G,on', '', 1) + W([[x + 180, y - 40], [x + 230, y - 40], [x + 230, y]]) +
    W([[x + 62, y + 10], [x + 80, y + 10], [x + 80, y + 40], [x + 110, y + 40]]) + S.res(x + 110, y + 40, x + 180, y + 40, 'R_G,off', '', -1) + W([[x + 180, y + 40], [x + 230, y + 40], [x + 230, y]]) + S.dot(x + 230, y) + W([[x + 230, y], [g, y]]));
  h += cell(10, 290, '(c) steering diode', 'R_off,eq = R_G,on ∥ R_G,off', (x, y, g) =>
    W([[x + 62, y], [x + 85, y], [x + 85, y - 35], [x + 110, y - 35]]) + S.res(x + 110, y - 35, x + 180, y - 35, 'R_G,on', '', 1) + W([[x + 180, y - 35], [x + 230, y - 35], [x + 230, y]]) +
    W([[x + 85, y], [x + 85, y + 35], [x + 100, y + 35]]) + S.diode(x + 140, y + 35, x + 100, y + 35, '', '', 1) + W([[x + 140, y + 35], [x + 150, y + 35]]) + S.res(x + 150, y + 35, x + 210, y + 35, 'R_G,off', '', -1) + W([[x + 210, y + 35], [x + 230, y + 35], [x + 230, y]]) +
    S.dot(x + 85, y) + S.dot(x + 230, y) + W([[x + 230, y], [g, y]]));
  h += cell(410, 290, '(d) PNP pull-down at the gate', 'shortest turn-off loop; V_BE ≈ 0.7 V stays on the gate', (x, y, g) => {
    const b = S.bjt(x + 222, y + 50, true);
    return W([[x + 62, y], [x + 92, y]]) + S.dot(x + 80, y) + S.res(x + 92, y, x + 150, y, 'R_G,on', '', 1) + W([[x + 150, y], [x + 158, y]]) + S.diode(x + 158, y, x + 192, y, '', '', 1) + W([[x + 192, y], [g, y]]) +
      b.svg + W([[b.top[0], b.top[1]], [b.top[0], y]]) + S.dot(b.top[0], y) + W([[b.bot[0], b.bot[1]], [b.bot[0], y + 95]]) + S.dot(b.bot[0], y + 95) + W([[b.b[0], b.b[1]], [x + 80, b.b[1]], [x + 80, y]]);
  });
  put('figRgc', S.svg(800, 570, h, { mh: '640px' }));
})();
