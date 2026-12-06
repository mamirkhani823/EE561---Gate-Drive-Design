/* kit.js — tiny SVG plotting + helpers used by the slides and the app. */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || v; }
  function niceTicks(a, b, n = 5) {
    const span = b - a; if (!(span > 0)) return [a];
    const step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const f = step0 / mag; const st = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
    const out = []; for (let v = Math.ceil(a / st) * st; v <= b + st * 1e-6; v += st) out.push(+v.toPrecision(10)); return out;
  }
  function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function fmtTick(v) { const a = Math.abs(v); if (a === 0) return '0'; if (a >= 1000 || a < 0.01) return v.toPrecision(2).replace(/e\+?/, 'e'); return (+v.toPrecision(3)).toString(); }

  function sub(s) {
    s = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    // explicit group: t_{d(on)}
    s = s.replace(/(^|[^A-Za-z0-9])([A-Za-z])_\{([^}]*)\}/g, '$1<tspan class="mi" font-style="italic" font-family="Source Serif 4, Georgia, serif">$2</tspan><tspan dy="0.36em" font-size="72%" font-style="normal" font-family="Source Serif 4, Georgia, serif">$3</tspan><tspan dy="-0.26em">\u200B</tspan>');
    s = s.replace(/(^|[^A-Za-z0-9])([A-Za-zΔτωζη])_(?=[A-Za-z0-9,α-ωµ])/g, '$1<tspan class="mi" font-style="italic" font-family="Source Serif 4, Georgia, serif">$2</tspan>_');
    // dy-based subscripts (baseline-shift mis-measures text width for middle/end-anchored text in Chrome)
    return s.replace(/_([A-Za-z0-9,α-ωµ]+)/g, '<tspan dy="0.36em" font-size="72%" font-style="normal" font-family="Source Serif 4, Georgia, serif">$1</tspan><tspan dy="-0.26em">\u200B</tspan>');
  }
  function hsub(s) { return String(s).replace(/(^|[^A-Za-z0-9<\/])([A-Za-z])_\{([^}]*)\}/g, '$1<i class="v">$2</i><sub>$3</sub>').replace(/(^|[^A-Za-z0-9<\/])([A-Za-zΔτωζη])_(?=[A-Za-z0-9,α-ωµ])/g, '$1<i class="v">$2</i>_').replace(/_([A-Za-z0-9,α-ωµ]+)/g, '<sub>$1</sub>'); }
  function setT(t, s) { if (String(s).indexOf('_') < 0) t.textContent = s; else t.innerHTML = sub(s); }
  function plot(container, o) {
    const r = container.getBoundingClientRect();
    const Wd = o.width || Math.max(300, (container.clientWidth || r.width || 600)), Ht = o.height || Math.max(180, (container.clientHeight || r.height || 300));
    container.innerHTML = '';
    const svg = el('svg', { class: 'plot', viewBox: `0 0 ${Wd} ${Ht}`, preserveAspectRatio: 'none' }, container);
    const m = Object.assign({ l: 62, r: o.y2 ? 62 : 18, t: o.title ? 30 : 14, b: 46 }, o.margin || {});
    const pw = Wd - m.l - m.r, ph = Ht - m.t - m.b;
    const X = o.x, Y = o.y, Y2 = o.y2;
    const sx = v => m.l + (v - X.min) / (X.max - X.min) * pw;
    const syF = A => v => m.t + ph - (Math.max(A.min - (A.max - A.min), Math.min(A.max + (A.max - A.min), v)) - A.min) / (A.max - A.min) * ph;
    const sy = syF(Y), sy2 = Y2 ? syF(Y2) : null;
    // grid & ticks
    (X.ticks || niceTicks(X.min, X.max, X.n || 6)).forEach(v => { el('line', { class: 'grid', x1: sx(v), x2: sx(v), y1: m.t, y2: m.t + ph }, svg); const t = el('text', { x: sx(v), y: m.t + ph + 20, 'text-anchor': 'middle' }, svg); t.textContent = X.fmt ? X.fmt(v) : fmtTick(v); });
    (Y.ticks || niceTicks(Y.min, Y.max, Y.n || 5)).forEach(v => { el('line', { class: 'grid', x1: m.l, x2: m.l + pw, y1: sy(v), y2: sy(v) }, svg); const t = el('text', { x: m.l - 8, y: sy(v) + 5, 'text-anchor': 'end' }, svg); t.textContent = fmtTick(v); });
    if (Y2) (Y2.ticks || niceTicks(Y2.min, Y2.max, Y2.n || 5)).forEach(v => { const t = el('text', { x: m.l + pw + 8, y: sy2(v) + 5, 'text-anchor': 'start' }, svg); t.textContent = fmtTick(v); });
    el('rect', { x: m.l, y: m.t, width: pw, height: ph, fill: 'none', class: 'axis' }, svg);
    if (X.label) { const t = el('text', { x: m.l + pw / 2, y: Ht - 6, 'text-anchor': 'middle', class: 'lbl' }, svg); setT(t, X.label); }
    if (Y.label) { const t = el('text', { x: 16, y: m.t + ph / 2, 'text-anchor': 'middle', class: 'lbl', transform: `rotate(-90 16 ${m.t + ph / 2})`, fill: Y.color ? css(Y.color) : '' }, svg); setT(t, Y.label); if (Y.color) t.style.fill = css(Y.color); }
    if (Y2 && Y2.label) { const x = Wd - 12; const t = el('text', { x, y: m.t + ph / 2, 'text-anchor': 'middle', class: 'lbl', transform: `rotate(90 ${x} ${m.t + ph / 2})` }, svg); setT(t, Y2.label); if (Y2.color) t.style.fill = css(Y2.color); }
    if (o.title) { const t = el('text', { x: m.l, y: 20, class: 'lbl' }, svg); setT(t, o.title); }
    // spans
    (o.spans || []).forEach(s => { const rr = el('rect', { x: sx(s.x0), y: m.t, width: Math.max(0, sx(s.x1) - sx(s.x0)), height: ph, fill: css(s.color || '--soft'), opacity: s.opacity || 0.55 }, svg); if (s.label) { const t = el('text', { x: (sx(s.x0) + sx(s.x1)) / 2, y: m.t + ph - 8, 'text-anchor': 'middle', class: 'lbl halo' }, svg); setT(t, s.label); } });
    (o.hlines || []).forEach(h => { const yy = (h.axis === 'y2' ? sy2 : sy)(h.y); el('line', { x1: m.l, x2: m.l + pw, y1: yy, y2: yy, stroke: css(h.color || '--muted'), 'stroke-dasharray': '6 5', 'stroke-width': 1.5 }, svg); if (h.label) { const t = el('text', { x: h.left ? m.l + 8 : m.l + pw - 10, y: yy - 7, 'text-anchor': h.left ? 'start' : 'end', class: 'lbl halo' }, svg); setT(t, h.label); t.style.fill = css(h.color || '--muted'); } });
    (o.vlines || []).forEach(h => { const xx = sx(h.x); el('line', { x1: xx, x2: xx, y1: m.t, y2: m.t + ph, stroke: css(h.color || '--muted'), 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }, svg); if (h.label) { const t = el('text', { x: xx + 6, y: m.t + 44 + (h.dy || 0), class: 'lbl halo' }, svg); setT(t, h.label); t.style.fill = css(h.color || '--muted'); } });
    // clip
    const cid = 'c' + Math.random().toString(36).slice(2);
    const cp = el('clipPath', { id: cid }, el('defs', {}, svg)); el('rect', { x: m.l, y: m.t, width: pw, height: ph }, cp);
    const g = el('g', { 'clip-path': `url(#${cid})` }, svg);
    (o.series || []).forEach(s => {
      const yy = s.axis === 'y2' ? sy2 : sy; let d = '';
      const n = s.x.length, stride = Math.max(1, Math.floor(n / 1500));
      for (let i = 0; i < n; i += stride) { if (!isFinite(s.y[i])) continue; d += (d ? 'L' : 'M') + sx(s.x[i]).toFixed(1) + ' ' + yy(s.y[i]).toFixed(1); }
      const p = el('path', { d, fill: 'none', stroke: css(s.color || '--c1'), 'stroke-width': s.width || 2.4, 'stroke-dasharray': s.dash || '', 'stroke-linejoin': 'round' }, g);
      if (s.animate) { const L = p.getTotalLength ? p.getTotalLength() : 3000; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.style.transition = `stroke-dashoffset ${s.animate}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => p.style.strokeDashoffset = 0)); }
    });
    (o.points || []).forEach(pt => { const yy = pt.axis === 'y2' ? sy2 : sy; el('circle', { cx: sx(pt.x), cy: yy(pt.y), r: pt.r || 5, fill: css(pt.color || '--accent') }, svg); if (pt.text) { const t = el('text', { x: sx(pt.x) + (pt.dx || 8), y: yy(pt.y) + (pt.dy || -8), class: 'lbl halo', 'text-anchor': pt.anchor || 'start' }, svg); setT(t, pt.text); t.style.fill = css(pt.color || '--ink'); } });
    if (o.legend !== false) {
      let lx = m.l + 10, ly = m.t + 18; const lgBg = el('rect', { x: m.l + 2, y: m.t + 2, width: 10, height: 24, rx: 4, fill: css('--paper'), opacity: 0.88 }, svg);
      (o.series || []).filter(s => s.label).forEach(s => { el('line', { x1: lx, x2: lx + 22, y1: ly - 5, y2: ly - 5, stroke: css(s.color || '--c1'), 'stroke-width': 3, 'stroke-dasharray': s.dash || '' }, svg); const t = el('text', { x: lx + 28, y: ly, class: 'lbl' }, svg); setT(t, s.label); t.style.fill = css(s.color || '--c1'); lx += 36 + s.label.length * 8.6; });
      lgBg.setAttribute('width', Math.max(0, Math.min(pw - 4, lx - m.l))); if (!(o.series || []).some(q => q.label)) lgBg.remove();
    }
    return { svg, sx, sy, sy2, m, pw, ph };
  }

  // bind a set of range inputs: spec = [{id,label,min,max,step,val,fmt,unit}] -> renders into .ctrl container
  function controls(container, spec, onchange) {
    container.innerHTML = '';
    const vals = {};
    spec.forEach(s => {
      vals[s.id] = s.val;
      const lab = document.createElement('label'); lab.innerHTML = hsub(s.label); container.appendChild(lab);
      const inp = document.createElement('input'); inp.type = 'range'; inp.min = s.min; inp.max = s.max; inp.step = s.step; inp.value = s.val; container.appendChild(inp);
      const out = document.createElement('output'); container.appendChild(out);
      const upd = () => { vals[s.id] = +inp.value; out.textContent = (s.fmt ? s.fmt(+inp.value) : inp.value) + (s.unit ? ' ' + s.unit : ''); };
      upd(); inp.addEventListener('input', () => { upd(); onchange(vals); });
      s._inp = inp; s._upd = upd;
    });
    return { vals, set(id, v) { const s = spec.find(q => q.id === id); s._inp.value = v; s._upd(); } };
  }
  root.Kit = { hsub, sub, setT, plot, niceTicks, controls, css, el };
})(this);
