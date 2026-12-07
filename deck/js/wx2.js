/* wx2.js — worked example: one high-side SiC switch, every gate-drive part calculated in turn (slide s-example). */
(function () {
  'use strict';
  const S = window.Sch, K = window.Kit, W = S.wire, $ = id => document.getElementById(id);
  const L = (x, y, t, o = {}) => S.lbl(x, y, t, Object.assign({ m: false }, o));
  const A = 'var(--accent)', C3 = 'var(--c3)';
  const part = (k, body) => `<g class="w2v" data-k="${k}">${body}</g>`;
  const arrow = (k, x1, y1, x2, y2) => {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    return `<g class="w2a" data-k="${k}"><path d="M${x1} ${y1} L${x2 - 9 * Math.cos(ang)} ${y2 - 9 * Math.sin(ang)}" stroke="${A}" stroke-width="3.2"/>${S.head(x2, y2, ang, A, 13)}<circle cx="${x1}" cy="${y1}" r="13" fill="${A}"/><text x="${x1}" y="${y1 + 5}" text-anchor="middle" style="font:700 14px var(--mono);fill:#fff">${k}</text></g>`;
  };
  function fig() {
    const fs0 = S.fsScale; S.fsScale = 1.28;
    const q = S.nmos(800, 240, { k: 1.4, body: true });
    let h = '';
    // supply side
    h += S.vsrc(70, 110, 250, '', 1) + L(96, 186, 'V_DD', { a: 'start', fs: 15, b: 1, m: true }) + L(96, 206, '15 V', { a: 'start', fs: 14 });
    h += W([[70, 250], [70, 600], [800, 600]]) + W([[70, 110], [180, 110]]) + S.dot(150, 110);
    h += W([[150, 110], [150, 330]]) + S.cap(150, 330, 150, 370, '', '', 1) + W([[150, 370], [150, 600]]) + S.dot(150, 600);
    h += L(164, 346, 'C_VDD', { a: 'start', fs: 15, b: 1, m: true });
    h += S.res(180, 110, 240, 110, '', '', 1) + W([[240, 110], [262, 110]]) + S.diode(262, 110, 318, 110, '', '', 1) + W([[318, 110], [470, 110], [470, 150]]) + S.dot(330, 110);
    h += L(210, 96, 'R_boot', { fs: 15, b: 1, m: true }) + L(290, 96, 'D_boot', { fs: 15, b: 1, m: true });
    h += W([[330, 110], [330, 250]]) + S.cap(330, 250, 330, 300, '', '', 1) + W([[330, 300], [330, 480], [800, 480]]);
    h += L(318, 270, 'C_boot', { a: 'end', fs: 15, b: 1, m: true });
    // driver
    h += S.box(400, 150, 180, 290, '', { fill: 'var(--paper)' }) + L(490, 262, 'driver', { fs: 16, b: 1 });
    h += L(470, 172, 'VDD', { fs: 12, c: 'var(--muted)' }) + L(408, 335, 'IN', { a: 'start', fs: 12, c: 'var(--muted)' }) + L(490, 432, 'COM', { fs: 12, c: 'var(--muted)' });
    h += L(572, 214, 'OUTH', { a: 'end', fs: 12, c: 'var(--muted)' }) + L(572, 274, 'OUTL', { a: 'end', fs: 12, c: 'var(--muted)' }) + L(572, 404, 'CLAMP', { a: 'end', fs: 12, c: 'var(--muted)' });
    h += W([[490, 440], [490, 480]]) + S.dot(490, 480);
    h += W([[205, 330], [400, 330]]) + S.hop(330, 330) + L(205, 322, 'PWM', { a: 'start', fs: 14 });
    // gate network
    h += W([[580, 210], [610, 210]]) + S.res(610, 210, 670, 210, '', '', 1) + W([[670, 210], [700, 210], [700, 270], [670, 270]]);
    h += W([[580, 270], [610, 270]]) + S.res(610, 270, 670, 270, '', '', 1) + W([[700, 240], q.g]) + S.dot(700, 240) + S.dot(740, 240);
    h += L(640, 194, 'R_G,on', { fs: 15, b: 1, m: true }) + L(640, 296, 'R_G,off', { fs: 15, b: 1, m: true });
    h += W([[580, 400], [740, 400], [740, 240]]);
    // power switch
    h += q.svg + W([[800, q.d[1]], [800, 40]]) + L(812, 48, 'V_bus 400 V', { a: 'start', fs: 15, b: 1 }) + L(838, 246, 'Q_H', { a: 'start', fs: 16, b: 1, m: true });
    h += L(838, 268, '650 V SiC', { a: 'start', fs: 13, c: 'var(--muted)' });
    h += W([[800, q.s[1]], [800, 520]]) + S.dot(800, 480) + W([[800, 480], [880, 480]]) + L(886, 485, 'SW', { a: 'start', fs: 15, b: 1 });
    h += S.box(760, 520, 80, 56, '', { dash: '6 5', c: 'var(--muted)' }) + L(800, 553, 'Q_L', { fs: 15, b: 1, m: true, c: 'var(--muted)' }) + L(852, 553, 'same design', { a: 'start', fs: 13, c: 'var(--muted)' }) + W([[800, 576], [800, 600]]);
    // values (appear and stay)
    const val = (k, x, y, t, a = 'middle') => part(k, L(x, y, t, { a, fs: 15, b: 1, c: C3 }));
    h += val(1, 640, 176, '3.3 Ω') + val(2, 640, 316, '2.2 Ω');
    h += part(3, `<path d="M585 196 H790 V470 H495 V446 H585 Z" fill="var(--c1)" opacity=".07" stroke="var(--c1)" stroke-width="1.6" stroke-dasharray="6 5"/>` + L(560, 462, 'L_G ≤ 9 nH', { fs: 15, b: 1, c: 'var(--c1)', m: true }));
    h += val(4, 660, 392, 'clamp < 2 V');
    h += part(5, `<rect x="408" y="362" width="96" height="24" rx="5" fill="var(--c3)" opacity=".15"/>` + L(456, 379, 'UVLO 12 V', { fs: 13, b: 1, c: C3 }));
    h += val(6, 318, 292, '220 nF', 'end');
    h += val(7, 210, 76, '1.5 Ω') + val(8, 290, 76, '650 V SiC');
    h += val(9, 164, 366, '4.7 µF + 100 nF', 'start') + part(9, L(96, 236, '0.1 W', { a: 'start', fs: 13, b: 1, c: C3 }));
    // arrows (only the current one is shown)
    h += arrow(1, 640, 128, 640, 160) + arrow(2, 640, 362, 640, 322) + arrow(3, 760, 160, 745, 232) + arrow(4, 690, 448, 690, 406);
    h += arrow(5, 360, 410, 404, 380) + arrow(6, 262, 200, 322, 250) + arrow(7, 210, 30, 210, 62) + arrow(8, 290, 30, 290, 62) + arrow(9, 240, 420, 160, 372);
    S.fsScale = fs0;
    return S.svg(980, 620, h, { mh: '690px' });
  }
  const f = (s) => `<div class="w2f">${s}</div>`;
  const STEPS = [
    ['Design brief', `<p><b>One high-side switch</b> of a 400 V half-bridge, 100 kHz, D ≤ 0.9. Gate drive 0/15 V from a <b>bootstrap</b>, driver with split outputs, <b>active Miller clamp</b> and <b>UVLO</b>. Q<sub>L</sub> is designed the same way.</p>
      <p class="small"><b>Example data</b> (650 V / 60 mΩ SiC, TO-247-4): Q<sub>G</sub> 46 nC, Q<sub>GD</sub> 17 nC, R<sub>G,int</sub> 3 Ω, C<sub>iss</sub> ≈ 1 nF, C<sub>rss</sub> ≈ 9 pF, V<sub>pl</sub> ≈ 7 V, V<sub>TH,min</sub> (hot) ≈ 1.9 V.<br><b>Driver:</b> R<sub>src</sub> ≈ 1.5 Ω, R<sub>sink</sub> ≈ 0.8 Ω, I<sub>Q</sub> ≈ 2 mA.</p>
      <p class="tiny">Each click: an arrow points at one part, the formula appears here, the value stays on the schematic.</p>`],
    ['R<sub>G,on</sub> from the peak current', f('I<sub>pk,on</sub> = ΔV / (R<sub>src</sub> + R<sub>G,on</sub> + R<sub>G,int</sub>)') + `<p>Turn on gently: target I<sub>pk</sub> ≈ 2 A (limits di/dt and the diode recovery).</p>` + f('R<sub>G,on</sub> = 15 V / 2 A − 1.5 − 3 = 3.0 Ω → <b>3.3 Ω</b>') + `<p>Check speed: I<sub>G,pl</sub> = (15 − 7) / 7.8 Ω ≈ 1.0 A → t<sub>fv</sub> ≈ Q<sub>GD</sub>/I<sub>G</sub> ≈ 17 ns → dv/dt ≈ <b>24 V/ns</b>. Driver source rating ≥ 2 × I<sub>pk</sub> ≈ 4 A.</p>`],
    ['R<sub>G,off</sub>: turn off faster', f('I<sub>pk,off</sub> = ΔV / (R<sub>sink</sub> + R<sub>G,off</sub> + R<sub>G,int</sub>)') + `<p>Target I<sub>pk,off</sub> ≈ 2.5 A (low E<sub>off</sub>, firm hold-off):</p>` + f('R<sub>G,off</sub> = 15 V / 2.5 A − 0.8 − 3 = <b>2.2 Ω</b>') + `<p>Plateau current V<sub>pl</sub>/R<sub>tot</sub> = 7/6 ≈ 1.2 A → t<sub>rv</sub> ≈ 15 ns. Then check the overshoot: V<sub>bus</sub> + L<sub>loop</sub>·di/dt &lt; 0.8·V<sub>DSS</sub>.</p>`],
    ['Damping check (no gate ringing)', `<p>The gate loop is a series RLC: it does not ring if</p>` + f('R<sub>G,tot</sub> ≥ 2 √(L<sub>G</sub> / C<sub>iss</sub>)  ⇔  L<sub>G</sub> ≤ C<sub>iss</sub> R<sub>G,tot</sub><sup>2</sup> / 4') + `<p>Worst case is turn-off (R<sub>tot</sub> = 0.8 + 2.2 + 3 = 6 Ω):</p>` + f('L<sub>G</sub> ≤ 1 nF × 6² / 4 = <b>9 nH</b>  (turn-on: 15 nH)') + `<p>→ a layout rule: driver ≤ ≈ 10 mm from the gate, return stacked under the gate trace.</p>`],
    ['Active Miller clamp', `<p>Q<sub>H</sub> is off at 0 V when Q<sub>L</sub> turns on (≈ 30 V/ns). Current through C<sub>rss</sub>:</p>` + f('i<sub>M</sub> = C<sub>rss</sub>·dv/dt = 9 pF × 30 V/ns = 0.27 A') + f('no clamp: ΔV<sub>GS</sub> = 0.27 A × (2.2 + 0.8 + 3) Ω = 1.6 V  ✗') + f('clamp (≈ 0.5 Ω at the pin): 0.27 A × (0.5 + 3) Ω = <b>0.95 V</b>  ✓') + `<p>vs V<sub>TH,min</sub> 1.9 V: margin 0.3 V → ≈ 1 V. R<sub>G,int</sub> cannot be bypassed; if the margin stays &lt; 1 V add a negative rail.</p>`],
    ['UVLO level', `<p>SiC needs V<sub>GS</sub> ≳ 13 V for its rated R<sub>DS(on)</sub>; at ≈ 10 V it runs hot or in the linear region. Pick a driver with <b>UVLO ≈ 12 V</b> (SiC version), not 8–9 V (Si/IGBT version).</p>` + f('V<sub>boot,max</sub> = V<sub>DD</sub> − V<sub>F</sub> = 15 − 1.3 = 13.7 V') + f('ΔV<sub>boot</sub> ≤ 13.7 − 12 − 0.5 (margin) = 1.2 V') + `<p>Design target: ΔV<sub>boot</sub> = <b>0.5 V</b>.</p>`],
    ['C<sub>boot</sub>', f('Q<sub>tot</sub> = Q<sub>G</sub> + I<sub>Q</sub>·t<sub>on,max</sub> = 46 nC + 2 mA × 9 µs = 64 nC') + f('C<sub>boot</sub> ≥ Q<sub>tot</sub> / ΔV<sub>boot</sub> = 64 nC / 0.5 V = 128 nF') + `<p>→ <b>220 nF X7R, 50 V</b>, 0805. With DC-bias derating ≈ 180 nF at 15 V → droop 0.36 V ✓. Also ≥ 10·C<sub>iss</sub> ✓.</p>`],
    ['R<sub>boot</sub> (start-up resistor)', `<p>C<sub>boot</sub> refills only while Q<sub>L</sub> is on; shortest off-time t<sub>off,min</sub> = (1 − 0.9)/100 kHz = 1 µs:</p>` + f('τ = R<sub>boot</sub> C<sub>boot</sub> ≤ t<sub>off,min</sub>/3  →  R<sub>boot</sub> ≤ 0.33 µs / 220 nF = <b>1.5 Ω</b>') + `<p>Start-up, C<sub>boot</sub> empty:</p>` + f('I<sub>inrush</sub> = (V<sub>DD</sub> − V<sub>F</sub>) / R<sub>boot</sub> = 13.7 / 1.5 ≈ 9 A') + `<p>→ pulse-rated 1206 resistor; pre-charge by turning Q<sub>L</sub> on for ≥ 5τ ≈ 2 µs before the first Q<sub>H</sub> pulse.</p>`],
    ['D<sub>boot</sub>', `<p>When Q<sub>H</sub> is on, D<sub>boot</sub> blocks the whole bus:</p>` + f('V<sub>RRM</sub> ≥ 1.5 × V<sub>bus</sub> = 600 V  →  650 V') + `<p>No reverse recovery (Q<sub>rr</sub> would be pulled out of C<sub>boot</sub> each cycle) → <b>SiC Schottky</b>.</p>` + f('I<sub>F,avg</sub> = Q<sub>tot</sub>·f = 64 nC × 100 kHz = 6.4 mA') + f('I<sub>FSM</sub> ≥ I<sub>inrush</sub> ≈ 9 A') + `<p>→ <b>650 V, 2 A SiC Schottky</b>.</p>`],
    ['V<sub>DD</sub> bypass and supply power', f('C<sub>VDD</sub> ≥ 10 × C<sub>boot</sub> = 2.2 µF  →  <b>4.7 µF X7R + 100 nF</b> at the pin') + `<p>(each refill then dips V<sub>DD</sub> by ≤ 1/10 of the bootstrap droop)</p>` + f('P<sub>drv</sub> = Q<sub>G</sub>·ΔV·f + I<sub>Q</sub>·V<sub>DD</sub> = 69 + 30 ≈ <b>0.1 W</b> per switch') + f('P<sub>R,on</sub> = ½ Q<sub>G</sub> ΔV f · R<sub>G,on</sub>/R<sub>tot</sub> ≈ 15 mW;  pulse I<sub>pk</sub><sup>2</sup>R ≈ 12 W') + `<p>→ anti-surge 0805 gate resistors; V<sub>DD</sub> supply ≥ 15 V × 15 mA for the leg.</p>`],
    ['The whole gate drive', `<table class="tiny w2t">
      <tr><td>Peak current</td><td>I<sub>pk</sub> = ΔV / (R<sub>drv</sub> + R<sub>G,ext</sub> + R<sub>G,int</sub>)</td></tr>
      <tr><td>R<sub>G,on</sub> / R<sub>G,off</sub></td><td>R<sub>G,ext</sub> = ΔV/I<sub>pk</sub> − R<sub>drv</sub> − R<sub>G,int</sub>;  t ≈ Q<sub>GD</sub>/I<sub>G,pl</sub></td></tr>
      <tr><td>Damping</td><td>R<sub>G,tot</sub> ≥ 2√(L<sub>G</sub>/C<sub>iss</sub>)</td></tr>
      <tr><td>Miller clamp</td><td>C<sub>rss</sub>·dv/dt·(R<sub>clamp</sub> + R<sub>G,int</sub>) &lt; V<sub>TH,min</sub> − 1 V</td></tr>
      <tr><td>UVLO</td><td>V<sub>DD</sub> − V<sub>F</sub> − ΔV<sub>boot</sub> &gt; V<sub>UVLO</sub> + margin</td></tr>
      <tr><td>C<sub>boot</sub></td><td>≥ (Q<sub>G</sub> + I<sub>Q</sub> t<sub>on,max</sub>) / ΔV<sub>boot</sub></td></tr>
      <tr><td>R<sub>boot</sub></td><td>R<sub>boot</sub>C<sub>boot</sub> ≤ t<sub>off,min</sub>/3;  I<sub>inrush</sub> = (V<sub>DD</sub> − V<sub>F</sub>)/R<sub>boot</sub></td></tr>
      <tr><td>D<sub>boot</sub></td><td>V<sub>RRM</sub> ≥ 1.5 V<sub>bus</sub>, Q<sub>rr</sub> ≈ 0, I<sub>FSM</sub> ≥ I<sub>inrush</sub></td></tr>
      <tr><td>C<sub>VDD</sub></td><td>≥ 10 C<sub>boot</sub> + 100 nF at the pin</td></tr>
      <tr><td>Supply power</td><td>P = Q<sub>G</sub>ΔV f + I<sub>Q</sub>V<sub>DD</sub></td></tr></table>
      <p class="small" style="margin-top:8px"><b>Result:</b> 3.3 Ω / 2.2 Ω, L<sub>G</sub> ≤ 9 nH, clamp, UVLO 12 V, 220 nF, 1.5 Ω, 650 V SiC Schottky, 4.7 µF, 0.1 W.</p>`]
  ];
  Deck.hook('s-example', {
    enter() {
      $('figWx2').innerHTML = fig();
      $('w2Chips').innerHTML = STEPS.slice(1).map((s, i) => `<span class="wx-chip" data-i="${i + 1}">${i + 1}</span>`).join('');
    },
    step(n, sl) {
      sl.querySelectorAll('.w2a').forEach(g => g.classList.toggle('on', +g.dataset.k === n));
      sl.querySelectorAll('.w2v').forEach(g => { const k = +g.dataset.k; g.classList.toggle('on', k <= n); g.classList.toggle('new', k === n); });
      sl.querySelectorAll('.wx-chip').forEach(c => { const i = +c.dataset.i; c.classList.toggle('cur', i === n); c.classList.toggle('done', i < n); });
      const s = STEPS[Math.min(n, STEPS.length - 1)];
      const box = $('w2Info');
      box.innerHTML = `<div class="kicker">${n === 0 ? 'Worked example' : n === 10 ? 'Total picture' : 'Step ' + n + ' of 9'}</div><h3 style="font-size:26px;margin:4px 0 8px">${s[0]}</h3>${s[1]}`;
      box.classList.remove('w2in'); if (!navigator.webdriver) { void box.offsetWidth; box.classList.add('w2in'); }
    }
  });
})();
