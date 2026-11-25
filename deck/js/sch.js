/* sch.js — tiny schematic-symbol library (SVG strings). All symbols use the CSS variables of the deck.
 * Two-terminal parts are drawn between two points (horizontal or vertical); transistors return pin coordinates.
 */
(function (root) {
  'use strict';
  const sub = s => (root.Kit ? root.Kit.sub(s) : s);
  const INK = 'var(--ink)';
  const st = (c = INK, w = 2) => `stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  function wire(pts, o = {}) {
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
    return `<path d="${d}" ${st(o.c || INK, o.w || 2)} ${o.dash ? `stroke-dasharray="${o.dash}"` : ''} ${o.id ? `id="${o.id}"` : ''} ${o.cls ? `class="${o.cls}"` : ''} ${o.op != null ? `style="opacity:${o.op}"` : ''}/>`;
  }
  // geometry helper for 2-terminal parts: returns rotate transform so the part is drawn along +x
  function along(x1, y1, x2, y2, bodyLen, draw) {
    const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const s = (L - bodyLen) / 2;
    return `<g transform="translate(${x1} ${y1}) rotate(${a})"><path d="M0 0 H${s} M${s + bodyLen} 0 H${L}" ${st()}/>${draw(s, bodyLen)}</g>`;
  }
  function lbl(x, y, t, o = {}) {
    return `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" style="font-size:${o.fs || 16}px;font-weight:${o.b ? 700 : 400};fill:${o.c || 'var(--ink)'};font-family:var(--font)">${sub(t)}</text>`;
  }
  function partLabel(x1, y1, x2, y2, t, v, side = 1) {
    if (!t && !v) return '';
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, horiz = Math.abs(y2 - y1) < Math.abs(x2 - x1);
    const txt = [t, v].filter(Boolean).join(' ');
    return horiz ? lbl(mx, side > 0 ? my - 21 : my + 32, txt) : lbl(mx + 22 * side, my + 5, txt, { a: side > 0 ? 'start' : 'end' });
  }
  function res(x1, y1, x2, y2, t, v, side) {
    return along(x1, y1, x2, y2, 40, s => { let d = `M${s} 0`; for (let i = 0; i < 6; i++) d += ` L${s + 3.33 + i * 6.67} ${i % 2 ? 7 : -7}`; d += ` L${s + 40} 0`; return `<path d="${d}" ${st()}/>`; }) + partLabel(x1, y1, x2, y2, t, v, side);
  }
  function cap(x1, y1, x2, y2, t, v, side, o = {}) {
    return along(x1, y1, x2, y2, 10, s => `<path d="M${s} -13 V13 M${s + 10} -13 V13" ${st(o.c || INK, 2.4)}/>`) + partLabel(x1, y1, x2, y2, t, v, side);
  }
  function ind(x1, y1, x2, y2, t, v, side) {
    return along(x1, y1, x2, y2, 44, s => { let d = `M${s} 0`; for (let i = 0; i < 4; i++) d += ` a5.5 6 0 0 1 11 0`; return `<path d="${d}" ${st()}/>`; }) + partLabel(x1, y1, x2, y2, t, v, side);
  }
  function diode(x1, y1, x2, y2, t, v, side, o = {}) {   // anode (x1,y1) → cathode (x2,y2)
    return along(x1, y1, x2, y2, 22, s => `<path d="M${s} -10 L${s + 18} 0 L${s} 10 Z" ${st()} ${o.fill ? 'fill="var(--ink)"' : ''}/><path d="M${s + 18} -10 V10 ${o.zener ? `M${s + 18} -10 h-5 M${s + 18} 10 h5` : ''}" ${st()}/>`) + partLabel(x1, y1, x2, y2, t, v, side);
  }
  function dot(x, y) { return `<circle cx="${x}" cy="${y}" r="3.6" fill="var(--ink)"/>`; }
  function gnd(x, y) { return `<path d="M${x} ${y} v8 M${x - 12} ${y + 8} h24 M${x - 7} ${y + 13} h14 M${x - 3} ${y + 18} h6" ${st()}/>`; }
  function vsrc(x, y1, y2, t, side = -1, kind = 'dc') {   // vertical source, + at top
    const my = (y1 + y2) / 2;
    const body = kind === 'pulse' ? `<path d="M${x - 8} ${my + 5} h5 v-10 h6 v10 h5" ${st()}/>` : `<text x="${x}" y="${my - 3}" text-anchor="middle" style="font-size:14px;fill:var(--ink)">+</text><text x="${x}" y="${my + 12}" text-anchor="middle" style="font-size:14px;fill:var(--ink)">−</text>`;
    return `<path d="M${x} ${y1} V${my - 16} M${x} ${my + 16} V${y2}" ${st()}/><circle cx="${x}" cy="${my}" r="16" ${st()}/>${body}` + (t ? lbl(x + 26 * side, my + 5, t, { a: side > 0 ? 'start' : 'end' }) : '');
  }
  // N-channel enhancement MOSFET, size factor k. (x,y) = vertical drain/source line at the channel centre.
  // Pins: g (left, or right if flip), d (top), s (bottom), ks (Kelvin tap). o.p = P-channel arrow, o.body = body diode.
  function nmos(x, y, o = {}) {
    const k = o.k || 1, f = o.flip ? -1 : 1, X = v => x + v * k * f, Y = v => y + v * k;
    let s = `<path d="M${X(-32)} ${y} H${X(-17)} M${X(-17)} ${Y(-15)} V${Y(15)}" ${st()}/>`;
    s += `<path d="M${X(-10)} ${Y(-19)} V${Y(-9)} M${X(-10)} ${Y(-5)} V${Y(5)} M${X(-10)} ${Y(9)} V${Y(19)}" ${st(INK, 3)}/>`;
    s += `<path d="M${X(-10)} ${Y(-14)} H${x} V${Y(-36)} M${X(-10)} ${Y(14)} H${x} V${Y(36)} M${x} ${y} V${Y(14)}" ${st()}/>`;
    s += o.p ? `<path d="M${X(-3)} ${y} H${x}" ${st()}/><path d="M${X(-10)} ${y} L${X(-3)} ${Y(-4)} L${X(-3)} ${Y(4)} Z" fill="var(--ink)"/>`
             : `<path d="M${X(-10)} ${y} H${X(-3)}" ${st()}/><path d="M${X(-1)} ${y} L${X(-9)} ${Y(-4)} L${X(-9)} ${Y(4)} Z" fill="var(--ink)"/>`;
    if (o.body) { const bx = X(18); s += `<path d="M${x} ${Y(-26)} H${bx} V${Y(26)} H${x}" ${st(INK, 1.5)}/><path d="M${bx - 6 * k} ${Y(6)} H${bx + 6 * k} L${bx} ${Y(-5)} Z M${bx - 6 * k} ${Y(-5)} H${bx + 6 * k}" ${st(INK, 1.5)}/>`; }
    if (o.label) s += lbl(X(o.body ? 30 : 12), y + 6, o.label, { a: f > 0 ? 'start' : 'end', b: 1, fs: o.fs || 16 });
    return { svg: s, g: [X(-32), y], d: [x, Y(-36)], s: [x, Y(36)], ks: [x, Y(28)] };
  }
  function head(x, y, ang, c = 'var(--ink)', h = 9) {   // filled arrow head with tip at (x,y) pointing along ang (rad)
    return `<path d="M${x} ${y} L${x - h * Math.cos(ang - 0.42)} ${y - h * Math.sin(ang - 0.42)} L${x - h * Math.cos(ang + 0.42)} ${y - h * Math.sin(ang + 0.42)} Z" fill="${c}"/>`;
  }
  // bipolar transistor; (x,y) circle centre. NPN: c top, e bottom (arrow out). PNP: e top (arrow in), c bottom.
  function bjt(x, y, pnp, label) {
    let s = `<circle cx="${x}" cy="${y}" r="21" ${st(INK, 1.5)}/><path d="M${x - 32} ${y} H${x - 8} M${x - 8} ${y - 13} V${y + 13}" ${st(INK, 2.6)}/>`;
    s += `<path d="M${x - 8} ${y - 6} L${x + 7} ${y - 17} V${y - 36} M${x - 8} ${y + 6} L${x + 7} ${y + 17} V${y + 36}" ${st()}/>`;
    const a = Math.atan2(11, 15);
    s += pnp ? head(x - 3, y - 10, Math.PI - a) : head(x + 6, y + 16, a);
    if (label) s += lbl(x + 28, y + 5, label, { a: 'start', fs: 14 });
    return { svg: s, b: [x - 32, y], top: [x + 7, y - 36], bot: [x + 7, y + 36] };
  }
  function hop(x, y) { return `<path d="M${x - 8} ${y} H${x + 8}" stroke="var(--paper)" stroke-width="6"/><path d="M${x - 7} ${y} a7 7 0 0 1 14 0" ${st()}/>`; }
  function box(x, y, w, h, t, o = {}) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 8}" fill="${o.fill || 'var(--paper)'}" stroke="${o.c || INK}" stroke-width="${o.w || 2}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ''}/>` + (t ? lbl(x + w / 2, y + h / 2 + 6, t, { b: 1, fs: o.fs || 16 }) : '');
  }
  function arrow(x1, y1, x2, y2, c = 'var(--muted)', w = 2) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 10;
    return `<path d="M${x1} ${y1} L${x2} ${y2}" ${st(c, w)}/><path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${c}"/>`;
  }
  // highlighted current path (animated dashes); hidden until toggled
  function flow(pts, color, id, op = 0) { return wire(pts, { c: color, w: 5, id, cls: 'flow', op }); }
  function svg(w, h, body, o = {}) { return `<svg class="sch" viewBox="0 0 ${w} ${h}" style="width:100%;height:${o.h || 'auto'};max-height:${o.mh || 'none'}">${body}</svg>`; }
  root.Sch = { head, hop, wire, res, cap, ind, diode, dot, gnd, vsrc, nmos, bjt, box, lbl, arrow, flow, svg };
})(this);
