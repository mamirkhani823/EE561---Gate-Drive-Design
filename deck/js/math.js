/* math.js — a very small TeX-subset typesetter for the deck and the app (no external library).
 * Journal style (as in IEEE/MDPI papers): serif face, italic single-letter variables, upright digits,
 * upright descriptive subscripts, true fractions and radicals, numbered display equations.
 *
 * Supported: letters/digits, _x _{..} ^x ^{..}, \frac{a}{b}, \sqrt{x}, \left( … \right), \text{..}, \mathrm{..},
 * Greek (\alpha … \omega, \Delta …), relations (= \ge \le \approx \Rightarrow \to \propto), \cdot \times \pm,
 * functions (\min \max \ln \exp), spacing (\, \; \quad), \tag{n}.
 * Usage: <span class="math" data-tex="V_{pl}=V_{TH}+\sqrt{I_L/K}"></span>  or  <div class="eq block" data-tex="… \tag{1}">
 */
(function (root) {
  'use strict';
  const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', kappa: 'κ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω',
    Delta: 'Δ', Omega: 'Ω', Phi: 'Φ', Sigma: 'Σ', Theta: 'Θ' };
  const UPRIGHT_GREEK = /[ΔΩΦΣΘπ]/;
  const REL = { '=': '=', ge: '≥', geq: '≥', le: '≤', leq: '≤', approx: '≈', Rightarrow: '⇒', to: '→', propto: '∝', ll: '≪', gg: '≫', sim: '∼', equiv: '≡', ne: '≠' };
  const OPS = { cdot: '·', times: '×', pm: '±' };
  const SYM = { int: '∫', uparrow: '↑', downarrow: '↓', infty: '∞', partial: '∂', degree: '°' };
  const FUN = ['min', 'max', 'ln', 'exp', 'log', 'sin', 'cos', 'tan', 'arctan'];
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function render(tex) {
    let i = 0, tag = '';
    const peek = () => tex[i];
    function group() {             // {…} or single token
      while (tex[i] === ' ') i++;
      if (tex[i] === '{') { i++; let d = 1, j = i; while (j < tex.length && d) { if (tex[j] === '{') d++; else if (tex[j] === '}') d--; j++; } const end = j - 1, save = tex; let h = ''; while (i < end) h += script(atom(false)); i = end + 1; return h; }
      return atom(true);
    }
    function rawGroup() { while (tex[i] === ' ') i++; if (tex[i] !== '{') return tex[i++]; let d = 1, s = ++i; while (i < tex.length && d) { if (tex[i] === '{') d++; else if (tex[i] === '}') d--; i++; } return tex.slice(s, i - 1); }
    function script(base) {
      let out = base;
      for (;;) {
        if (tex[i] === '_') { i++; out += `<sub>${upright(group())}</sub>`; }
        else if (tex[i] === '^') { i++; out += `<sup>${upright(group(), true)}</sup>`; }
        else break;
      }
      return out;
    }
    // descriptive subscripts (on, off, pl, G,tot, boot) are upright; single-letter physical-quantity subscripts stay as given
    function upright(h, sup) { return sup ? h : h.replace(/<\/?i>/g, ''); }
    function atom(single) {
      const c = tex[i];
      if (c === '\\') {
        let j = i + 1; while (j < tex.length && /[A-Za-z]/.test(tex[j])) j++;
        let cmd = tex.slice(i + 1, j); if (!cmd) { cmd = tex[j]; j++; }
        i = j;
        if (cmd === 'frac' || cmd === 'tfrac' || cmd === 'dfrac') { const a = group(), b = group(); return `<span class="fr"><span>${a}</span><span>${b}</span></span>`; }
        if (cmd === 'sqrt') { const a = group(); return `<span class="rad"><svg viewBox="0 0 10 24" preserveAspectRatio="none"><path d="M0 14 L2.6 12.6 L5.6 23 L10 0.6" fill="none" stroke="currentColor" stroke-width="1.1" vector-effect="non-scaling-stroke"/></svg><span>${a}</span></span>`; }
        if (cmd === 'text' || cmd === 'mathrm') return `<span class="up">${esc(rawGroup())}</span>`;
        if (cmd === 'tag') { tag = rawGroup(); return ''; }
        if (cmd === 'left') { const d = tex[i++]; const inner = seq('\\right'); i += 6; const e = tex[i++]; return `<span class="grp"><span class="lp" data-big>${d === '.' ? '' : esc(d)}</span><span class="in">${inner}</span><span class="rp" data-big>${e === '.' ? '' : esc(e)}</span></span>`; }
        if (cmd === ',') return '<span style="padding-left:.17em"></span>';
        if (cmd === ';') return '<span style="padding-left:.28em"></span>';
        if (cmd === 'quad') return '<span style="padding-left:1em"></span>';
        if (cmd === 'qquad') return '<span style="padding-left:2em"></span>';
        if (GREEK[cmd]) { const g = GREEK[cmd]; return UPRIGHT_GREEK.test(g) ? g : `<i>${g}</i>`; }
        if (REL[cmd]) return `<span class="rel">${REL[cmd]}</span>`;
        if (OPS[cmd]) return `<span class="op">${OPS[cmd]}</span>`;
        if (FUN.includes(cmd)) return `<span class="up">${cmd}</span><span style="padding-left:.1em"></span>`;
        if (SYM[cmd]) return SYM[cmd];
        if (cmd === 'infty') return '∞';
        if (cmd === 'partial') return '∂';
        return esc(cmd);
      }
      i++;
      if (/[A-Za-z]/.test(c)) return `<i>${c}</i>`;
      if (/[0-9.]/.test(c)) { let s = c; while (!single && /[0-9.]/.test(tex[i] || '')) s += tex[i++]; return s; }
      if (c === '=' || c === '<' || c === '>') return `<span class="rel">${esc(c)}</span>`;
      if (c === '+') return '<span class="op">+</span>';
      if (c === '-') return '<span class="op">−</span>';
      if (c === ' ') return '';
      if (c === '~') return '&nbsp;';
      if (/[α-ωµ]/.test(c)) return `<i>${c}</i>`;
      return esc(c);
    }
    function seq(stop) {
      let h = '';
      while (i < tex.length && !tex.startsWith(stop, i)) h += script(atom(false));
      return h;
    }
    const body = seq('\u0000');
    return { html: body, tag };
  }

  // grow \left( \right) delimiters to the height of what they enclose
  function sizeDelims(el) {
    el.querySelectorAll('.grp').forEach(g => {
      const h = g.getBoundingClientRect().height, fs = parseFloat(getComputedStyle(g).fontSize) || 20;
      const k = Math.max(1, Math.min(2.6, h / (fs * 1.15)));
      g.querySelectorAll(':scope>.lp,:scope>.rp').forEach(d => { d.style.transform = `scale(${0.8 + 0.2 * k},${k})`; d.style.margin = `0 ${0.08 * k}em`; });
    });
  }

  function typeset(scope) {
    (scope || document).querySelectorAll('[data-tex]:not([data-done])').forEach(el => {
      const r = render(el.getAttribute('data-tex'));
      el.classList.add('math');
      el.innerHTML = r.tag ? `<span class="mbody">${r.html}</span><span class="no">(${r.tag})</span>` : r.html;
      if (r.tag) el.classList.add('tagged');
      el.setAttribute('data-done', '1');
    });
    requestAnimationFrame(() => (scope || document).querySelectorAll('.math').forEach(sizeDelims));
  }

  // prose: italicise the single-letter base symbol in front of every <sub> (V<sub>TH</sub> → <i>V</i><sub>TH</sub>)
  function italicSymbols(scope) {
    (scope || document).querySelectorAll('sub').forEach(sb => {
      if (sb.closest('.math,code,pre,.mono,.kbd,svg,.no-it')) return;
      const t = sb.previousSibling;
      if (!t || t.nodeType !== 3) return;
      const m = /(^|[^A-Za-z0-9])([A-Za-zΔτωζηθ])$/.exec(t.data);
      if (!m) return;
      t.data = t.data.slice(0, -1);
      const it = document.createElement('i'); it.className = 'v'; it.textContent = m[2];
      if (/[Δ]/.test(m[2])) it.style.fontStyle = 'normal';
      sb.parentNode.insertBefore(it, sb);
    });
  }

  root.TeX = { render, typeset, italicSymbols };
  if (typeof document !== 'undefined') {
    const go = () => { typeset(); italicSymbols(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})(this);
