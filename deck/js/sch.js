/* sch.js — tiny schematic-symbol library (SVG strings). All symbols use the CSS variables of the deck.
 * Two-terminal parts are drawn between two points (horizontal or vertical); transistors return pin coordinates.
 */
(function (root) {
  'use strict';
  const sub = s => (root.Kit ? root.Kit.sub(s) : s);
  const INK = 'var(--ink)';
  const LW = 1.7;   // journal-style thin, uniform line weight
  const st = (c = INK, w = LW) => `stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="square" stroke-linejoin="miter"`;
  function wire(pts, o = {}) {
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
    return `<path d="${d}" ${st(o.c || INK, o.w || LW)} ${o.dash ? `stroke-dasharray="${o.dash}"` : ''} ${o.id ? `id="${o.id}"` : ''} ${o.cls ? `class="${o.cls}"` : ''} ${o.op != null ? `style="opacity:${o.op}"` : ''}/>`;
  }
  // geometry helper for 2-terminal parts: returns rotate transform so the part is drawn along +x
  function along(x1, y1, x2, y2, bodyLen, draw) {
    const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const s = (L - bodyLen) / 2;
    return `<g transform="translate(${x1} ${y1}) rotate(${a})"><path d="M0 0 H${s} M${s + bodyLen} 0 H${L}" ${st()}/>${draw(s, bodyLen)}</g>`;
  }
  // text label. Symbols (anything with a subscript, or o.m) are set like equations: serif, italic base letter, upright subscript.
  function lbl(x, y, t, o = {}) {
    const math = o.m != null ? o.m : (/_/.test(String(t)) && String(t).length < 22) || /^[A-Za-z]$/.test(String(t));
    const fam = math ? 'var(--serif)' : 'var(--font)', fs = (o.fs || 16) * (math ? 1.12 : 1) * ((root.Sch && root.Sch.fsScale) || 1);
    return `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" style="font-size:${fs}px;font-weight:${o.b && !math ? 600 : 400};fill:${o.c || 'var(--ink)'};font-family:${fam}">${sub(t)}</text>`;
  }
  function partLabel(x1, y1, x2, y2, t, v, side = 1) {
    if (!t && !v) return '';
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, horiz = Math.abs(y2 - y1) < Math.abs(x2 - x1);
    const txt = [t, v].filter(Boolean).join(' ');
    const o = { m: true };
    return horiz ? lbl(mx, side > 0 ? my - 17 : my + 29, txt, o) : lbl(mx + 20 * side, my + 6, txt, Object.assign(o, { a: side > 0 ? 'start' : 'end' }));
  }
  function res(x1, y1, x2, y2, t, v, side) {
    return along(x1, y1, x2, y2, 36, s => { let d = `M${s} 0 L${s + 3} -6`; for (let i = 1; i < 6; i++) d += ` L${s + 3 + i * 6} ${i % 2 ? 6 : -6}`; d += ` L${s + 36} 0`; return `<path d="${d}" stroke="${INK}" stroke-width="${LW}" fill="none" stroke-linejoin="miter"/>`; }) + partLabel(x1, y1, x2, y2, t, v, side);
  }
  function cap(x1, y1, x2, y2, t, v, side, o = {}) {
    return along(x1, y1, x2, y2, 8, s => `<path d="M${s} -12 V12 M${s + 8} -12 V12" stroke="${o.c || INK}" stroke-width="2.4" fill="none"/>`) + partLabel(x1, y1, x2, y2, t, v, side);
  }
  function ind(x1, y1, x2, y2, t, v, side) {
    return along(x1, y1, x2, y2, 40, s => { let d = `M${s} 0`; for (let i = 0; i < 4; i++) d += ` a5 5.5 0 0 1 10 0`; return `<path d="${d}" stroke="${INK}" stroke-width="${LW}" fill="none"/>`; }) + partLabel(x1, y1, x2, y2, t, v, side);
  }
  function diode(x1, y1, x2, y2, t, v, side, o = {}) {   // anode (x1,y1) → cathode (x2,y2)
    return along(x1, y1, x2, y2, 16, s => `<path d="M${s} -8 L${s + 14} 0 L${s} 8 Z" fill="${o.open ? 'var(--paper)' : INK}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="miter"/><path d="M${s + 14} -9 V9 ${o.zener ? `M${s + 14} -9 l-4 -3 M${s + 14} 9 l4 3` : ''}" stroke="${INK}" stroke-width="2" fill="none"/>`) + partLabel(x1, y1, x2, y2, t, v, side);
  }
  function dot(x, y) { return `<circle cx="${x}" cy="${y}" r="3" fill="var(--ink)"/>`; }
  function gnd(x, y) { return `<path d="M${x} ${y} v7 M${x - 11} ${y + 7} h22 M${x - 7} ${y + 11.5} h14 M${x - 3} ${y + 16} h6" stroke="${INK}" stroke-width="${LW}" fill="none"/>`; }
  function vsrc(x, y1, y2, t, side = -1, kind = 'dc') {   // vertical source, + at top
    const my = (y1 + y2) / 2;
    const body = kind === 'pulse' ? `<path d="M${x - 7} ${my + 4} h4 v-8 h6 v8 h4" ${st()}/>` : `<path d="M${x - 4} ${my - 6} h8 M${x} ${my - 10} v8 M${x - 4} ${my + 7} h8" stroke="${INK}" stroke-width="1.4"/>`;
    return `<path d="M${x} ${y1} V${my - 15} M${x} ${my + 15} V${y2}" ${st()}/><circle cx="${x}" cy="${my}" r="15" ${st()}/>${body}` + (t ? lbl(x + 24 * side, my + 5, t, { a: side > 0 ? 'start' : 'end' }) : '');
  }
  // N-channel enhancement MOSFET, size factor k. (x,y) = vertical drain/source line at the channel centre.
  // Pins: g (left, or right if flip), d (top), s (bottom), ks (Kelvin tap). o.p = P-channel arrow, o.body = body diode.
  function nmos(x, y, o = {}) {
    const k = o.k || 1, f = o.flip ? -1 : 1, X = v => x + v * k * f, Y = v => y + v * k;
    const w = LW;
    let s = `<path d="M${X(-30)} ${y} H${X(-16)} M${X(-16)} ${Y(-14)} V${Y(14)}" stroke="${INK}" stroke-width="${w}" fill="none"/>`;
    s += `<path d="M${X(-10)} ${Y(-18)} V${Y(-9)} M${X(-10)} ${Y(-4.5)} V${Y(4.5)} M${X(-10)} ${Y(9)} V${Y(18)}" stroke="${INK}" stroke-width="2.6" fill="none"/>`;
    s += `<path d="M${X(-10)} ${Y(-13.5)} H${x} V${Y(-34)} M${X(-10)} ${Y(13.5)} H${x} V${Y(34)} M${x} ${y} V${Y(13.5)}" stroke="${INK}" stroke-width="${w}" fill="none"/>`;
    s += o.p ? `<path d="M${X(-3)} ${y} H${x}" stroke="${INK}" stroke-width="${w}"/><path d="M${X(-10)} ${y} L${X(-3)} ${Y(-3.5)} L${X(-3)} ${Y(3.5)} Z" fill="${INK}"/>`
             : `<path d="M${X(-10)} ${y} H${X(-4)}" stroke="${INK}" stroke-width="${w}"/><path d="M${X(-9.5)} ${y} L${X(-2)} ${Y(-3.5)} L${X(-2)} ${Y(3.5)} Z" fill="${INK}" transform="rotate(${f > 0 ? 0 : 0})"/><path d="M${X(-2)} ${y} H${x}" stroke="${INK}" stroke-width="${w}"/>`;
    if (o.body !== false && !o.p) { const bx = X(17); s += `<path d="M${x} ${Y(-24)} H${bx} V${Y(24)} H${x}" stroke="${INK}" stroke-width="1.3" fill="none"/><path d="M${bx - 5.5 * k} ${Y(5)} H${bx + 5.5 * k} L${bx} ${Y(-5)} Z" fill="${INK}"/><path d="M${bx - 6 * k} ${Y(-5)} H${bx + 6 * k}" stroke="${INK}" stroke-width="1.6"/>` + dot(x, Y(-24)) + dot(x, Y(24)); }
    if (o.label) s += lbl(X(o.body === false ? 14 : 30), y + 6, o.label, { a: f > 0 ? 'start' : 'end', m: true, fs: o.fs || 16 });
    return { svg: s, g: [X(-30), y], d: [x, Y(-34)], s: [x, Y(34)], ks: [x, Y(26)] };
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
  function hop(x, y) { return `<path d="M${x - 7} ${y} H${x + 7}" stroke="var(--paper)" stroke-width="5"/><path d="M${x - 6} ${y} a6 6 0 0 1 12 0" stroke="${INK}" stroke-width="${LW}" fill="none"/>`; }
  function box(x, y, w, h, t, o = {}) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 3}" fill="${o.fill || 'var(--paper)'}" stroke="${o.c || INK}" stroke-width="${o.w || 1.6}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ''}/>` + (t ? lbl(x + w / 2, y + h / 2 + 5, t, { b: 1, fs: o.fs || 15 }) : '');
  }
  // subsystem frame, journal style: tinted fill, dashed coloured border, title at the top-left
  function group(x, y, w, h, t, c = 'var(--c1)') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}" fill-opacity=".07" stroke="${c}" stroke-width="1.4" stroke-dasharray="6 4"/>` + (t ? `<text x="${x + 8}" y="${y + 17}" style="font-size:13px;font-weight:600;fill:${c};font-family:var(--font);letter-spacing:.02em">${sub(t)}</text>` : '');
  }
  function arrow(x1, y1, x2, y2, c = 'var(--muted)', w = 1.6) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
    return `<path d="M${x1} ${y1} L${x2} ${y2}" ${st(c, w)}/><path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${c}"/>`;
  }
  // highlighted current path (animated dashes); hidden until toggled
  function flow(pts, color, id, op = 0) { return wire(pts, { c: color, w: 5, id, cls: 'flow', op }); }
  function svg(w, h, body, o = {}) { return `<svg class="sch" viewBox="${o.x0 || 0} ${o.y0 || 0} ${w} ${h}" style="width:100%;height:${o.h || 'auto'};max-height:${o.mh || 'none'}">${body}</svg>`; }
  root.Sch = { head, hop, wire, res, cap, ind, diode, dot, gnd, vsrc, nmos, bjt, box, group, lbl, arrow, flow, svg, LW };
})(this);
