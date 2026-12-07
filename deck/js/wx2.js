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
    h += val(4, 655, 392, 'ΔV_GS 0.95 V');
    h += part(5, `<rect x="408" y="362" width="96" height="24" rx="5" fill="var(--c3)" opacity=".15"/>` + L(456, 379, 'UVLO 12 V', { fs: 13, b: 1, c: C3 }));
    h += val(6, 318, 292, '220 nF', 'end');
    h += val(7, 210, 76, '1.5 Ω') + val(8, 290, 76, '650 V SiC');
    h += val(9, 164, 366, '4.7 µF + 100 nF', 'start') + part(9, L(96, 236, '0.1 W', { a: 'start', fs: 13, b: 1, c: C3 }));
    // Miller current path (clamp step only)
    const R = 'var(--bad)';
    h += `<g class="w2x" data-n="5">` + W([[800, 168], [748, 168], [748, 182]], { c: R, dash: '5 4' }) + S.cap(748, 182, 748, 214, '', '', 1, { c: R }) + W([[748, 214], [748, 240]], { c: R, dash: '5 4' })
      + S.flow([[800, 150], [800, 168], [748, 168], [748, 182]], R, 'w2m1', 1) + S.flow([[748, 214], [748, 240], [740, 240], [740, 400], [588, 400]], R, 'w2m2', 1) + S.flow([[490, 446], [490, 480], [800, 480], [800, 300]], R, 'w2m3', 1)
      + L(740, 160, 'C_GD', { a: 'end', fs: 15, b: 1, m: true, c: R }) + L(812, 128, 'v_DS ↑ 30 V/ns', { a: 'start', fs: 15, b: 1, c: R }) + L(812, 392, 'i_M 0.27 A', { a: 'start', fs: 15, b: 1, c: R }) + L(812, 412, 'via clamp → COM', { a: 'start', fs: 13, c: R }) + `</g>`;
    // arrows (only the current one is shown)
    h += arrow(1, 640, 128, 640, 160) + arrow(2, 640, 362, 640, 322) + arrow(3, 760, 160, 745, 232) + arrow(4, 690, 448, 690, 406);
    h += arrow(5, 360, 410, 404, 380) + arrow(6, 262, 200, 322, 250) + arrow(7, 210, 30, 210, 62) + arrow(8, 290, 30, 290, 62) + arrow(9, 240, 420, 160, 372);
    S.fsScale = fs0;
    return S.svg(980, 620, h, { mh: '690px' });
  }
  const f = (s) => `<div class="w2f">${s}</div>`;
  const bars = (rows, vth) => {   // small v_GS margin chart: rows = [[label, value, colour]]
    const X = v => 120 + v * 165; let b = '';
    rows.forEach((r, i) => { const y = 6 + i * 30; b += `<text x="112" y="${y + 17}" text-anchor="end" style="font:600 15px var(--font);fill:var(--ink)">${r[0]}</text><rect x="120" y="${y}" width="${X(r[1]) - 120}" height="22" rx="4" fill="${r[2]}" opacity=".85"/><text x="${X(r[1]) - 6}" y="${y + 17}" text-anchor="end" style="font:700 15px var(--mono);fill:#fff">${r[1].toFixed(2)} V</text>`; });
    b += `<line x1="${X(vth)}" y1="2" x2="${X(vth)}" y2="66" stroke="var(--bad)" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${X(vth) + 4}" y="82" style="font:700 14px var(--font);fill:var(--bad)">V<tspan dy="3" font-size="11">TH,min</tspan><tspan dy="-3"> 1.9 V</tspan></text><line x1="${X(vth - 1)}" y1="2" x2="${X(vth - 1)}" y2="66" stroke="var(--ok)" stroke-width="2" stroke-dasharray="3 4"/><text x="${X(vth - 1) - 4}" y="82" text-anchor="end" style="font:600 13px var(--font);fill:var(--ok)">limit (1 V margin) 0.9 V</text>`;
    return `<svg viewBox="0 0 560 88" style="width:100%;height:auto;margin-top:4px">${b}</svg>`;
  };
  const STEPS = [
    ['Design brief', `<p><b>One high-side switch</b> of a 400 V half-bridge, 100 kHz, D ≤ 0.9, load current I<sub>L</sub> = 30 A, power-loop inductance L<sub>loop</sub> ≈ 10 nH. Gate drive 0/15 V from a <b>bootstrap</b>, driver with split outputs, <b>active Miller clamp</b> and <b>UVLO</b>. Q<sub>L</sub> is designed the same way.</p>
      <p class="small"><b>Device</b> (650 V / 60 mΩ SiC, TO-247-4): Q<sub>G</sub> 46 nC, Q<sub>GD</sub> 17 nC, R<sub>G,int</sub> 3 Ω, C<sub>iss</sub> ≈ 1 nF, C<sub>rss</sub> ≈ 9 pF (at 400 V), V<sub>pl</sub> ≈ 7 V, V<sub>TH</sub> 2.5 V typ / 1.9 V min (hot).<br><b>Driver:</b> R<sub>src</sub> ≈ 1.5 Ω, R<sub>sink</sub> ≈ 0.8 Ω, I<sub>Q</sub> ≈ 2 mA.<br><b>Limits we design to:</b> dv/dt ≤ 25–30 V/ns (EMI, crosstalk), overshoot &lt; 0.8·V<sub>DSS</sub> = 520 V.</p>
      <p class="tiny">Each click: an arrow points at one part, the formula appears here, the value stays on the schematic.</p>`],
    ['R<sub>G,on</sub> from the dv/dt limit', `<p>The speed is set by the gate current <b>on the plateau</b>, not by the peak. Start from the dv/dt we allow:</p>` + f('C<sub>GD,eq</sub> = Q<sub>GD</sub> / V<sub>bus</sub> = 17 nC / 400 V = 42.5 pF') + f('I<sub>G,pl</sub> = C<sub>GD,eq</sub> · dv/dt = 42.5 pF × 25 V/ns = 1.06 A') + `<p>On the plateau the gate sits at V<sub>pl</sub>, so the driving voltage is V<sub>DD</sub> − V<sub>pl</sub> = 8 V:</p>` + f('R<sub>tot</sub> = 8 V / 1.06 A = 7.5 Ω') + f('R<sub>G,on</sub> = 7.5 − R<sub>src</sub> 1.5 − R<sub>G,int</sub> 3 = 3.0 Ω → <b>3.3 Ω</b>')],
    ['Check di/dt and the peak current', `<p><b>di/dt</b> happens before the plateau: v<sub>GS</sub> climbs V<sub>TH</sub> → V<sub>pl</sub> (RC charge, τ = R<sub>tot</sub>C<sub>iss</sub> = 7.8 ns):</p>` + f('t<sub>ri</sub> = τ · ln[(V<sub>DD</sub> − V<sub>TH</sub>)/(V<sub>DD</sub> − V<sub>pl</sub>)] = 7.8 × ln(12.5/8) = 3.5 ns') + f('di/dt = I<sub>L</sub>/t<sub>ri</sub> = 30 A / 3.5 ns ≈ 8.6 A/ns  →  L<sub>loop</sub>·di/dt ≈ 86 V') + `<p>(the V<sub>DS</sub> dip and the diode-side ringing; too much EMI → raise R<sub>G,on</sub>, slows dv/dt and di/dt together.)</p><p><b>I<sub>pk</sub></b> is the current at the first instant (gate still at 0 V, only resistors limit it). It does <b>not</b> set the speed; it sizes the driver and the resistor pulse rating:</p>` + f('I<sub>pk,on</sub> = 15 V / 7.8 Ω = 1.9 A  →  driver source ≥ 4 A')],
    ['R<sub>G,off</sub>: why smaller', `<p>At turn-off the plateau current is driven only by V<sub>pl</sub> (the driver pulls to 0 V), so we need less resistance for the same speed. Target ≈ 30 V/ns:</p>` + f('I<sub>G,pl</sub> = 42.5 pF × 30 V/ns = 1.28 A  →  R<sub>tot</sub> = 7 V / 1.28 A = 5.5 Ω') + f('R<sub>G,off</sub> = 5.5 − 0.8 − 3 = 1.7 Ω → <b>2.2 Ω</b> (27 V/ns)') + `<p><b>Overshoot check</b> (v<sub>GS</sub> falls V<sub>pl</sub> → V<sub>TH</sub>, τ = 6 ns):</p>` + f('t<sub>fi</sub> = 6 × ln(7/2.5) = 6.2 ns → di/dt = 4.8 A/ns') + f('V<sub>pk</sub> = 400 + 10 nH × 4.8 A/ns = 448 V &lt; 520 V ✓') + `<p>I<sub>pk,off</sub> = 15/6 = 2.5 A → driver sink ≥ 5 A.</p>`],
    ['Damping check (no gate ringing)', `<p>The gate loop is a series RLC: it does not ring if</p>` + f('R<sub>G,tot</sub> ≥ 2 √(L<sub>G</sub> / C<sub>iss</sub>)  ⇔  L<sub>G</sub> ≤ C<sub>iss</sub> R<sub>G,tot</sub><sup>2</sup> / 4') + `<p>Worst case is turn-off (R<sub>tot</sub> = 0.8 + 2.2 + 3 = 6 Ω):</p>` + f('L<sub>G</sub> ≤ 1 nF × 6² / 4 = <b>9 nH</b>  (turn-on: 15 nH)') + `<p>→ a layout rule: driver ≤ ≈ 10 mm from the gate, return stacked under the gate trace.</p>`],
    ['Active Miller clamp: keep Q<sub>H</sub> off', `<p><b>①</b> Q<sub>H</sub> is off (gate 0 V). Q<sub>L</sub> turns on → Q<sub>H</sub>'s v<sub>DS</sub> jumps 0 → 400 V at 30 V/ns. C<sub>GD</sub> injects:</p>` + f('i<sub>M</sub> = C<sub>rss</sub> · dv/dt = 9 pF × 30 V/ns = 0.27 A') + `<p><b>②</b> i<sub>M</sub> leaves through the gate path and lifts v<sub>GS</sub> by i<sub>M</sub>·R<sub>path</sub>:</p>` + f('no clamp: 0.27 A × (3 + 2.2 + 0.8) Ω = <b>1.6 V</b>') + f('clamp at the gate pin: 0.27 A × (3 + 0.5) Ω = <b>0.95 V</b>') + `<p><b>③</b> Rule: bump ≤ V<sub>TH,min</sub>(hot) − 1 V = 0.9 V</p>` + bars([['no clamp', 1.62, 'var(--bad)'], ['clamp', 0.95, 'var(--ok)']], 1.9) + `<p class="tiny">0.95 V ≈ at the limit → acceptable at 30 V/ns; faster edges need a −3…−4 V off-rail. R<sub>G,int</sub> (3 Ω, inside the package) can never be bypassed.</p>`],
    ['UVLO level', `<p>SiC needs V<sub>GS</sub> ≳ 13 V for its rated R<sub>DS(on)</sub>; at ≈ 10 V it runs hot or in the linear region. Pick a driver with <b>UVLO ≈ 12 V</b> (SiC version), not 8–9 V (Si/IGBT version).</p>` + f('V<sub>boot,max</sub> = V<sub>DD</sub> − V<sub>F</sub> = 15 − 1.3 = 13.7 V') + f('ΔV<sub>boot</sub> ≤ 13.7 − 12 − 0.5 (margin) = 1.2 V') + `<p>Design target: ΔV<sub>boot</sub> = <b>0.5 V</b>.</p>`],
    ['C<sub>boot</sub>', f('Q<sub>tot</sub> = Q<sub>G</sub> + I<sub>Q</sub>·t<sub>on,max</sub> = 46 nC + 2 mA × 9 µs = 64 nC') + f('C<sub>boot</sub> ≥ Q<sub>tot</sub> / ΔV<sub>boot</sub> = 64 nC / 0.5 V = 128 nF') + `<p>→ <b>220 nF X7R, 50 V</b>, 0805. With DC-bias derating ≈ 180 nF at 15 V → droop 0.36 V ✓. Also ≥ 10·C<sub>iss</sub> ✓.</p>`],
    ['R<sub>boot</sub> (start-up resistor)', `<p>C<sub>boot</sub> refills only while Q<sub>L</sub> is on; shortest off-time t<sub>off,min</sub> = (1 − 0.9)/100 kHz = 1 µs:</p>` + f('τ = R<sub>boot</sub> C<sub>boot</sub> ≤ t<sub>off,min</sub>/3  →  R<sub>boot</sub> ≤ 0.33 µs / 220 nF = <b>1.5 Ω</b>') + `<p>Start-up, C<sub>boot</sub> empty:</p>` + f('I<sub>inrush</sub> = (V<sub>DD</sub> − V<sub>F</sub>) / R<sub>boot</sub> = 13.7 / 1.5 ≈ 9 A') + `<p>→ pulse-rated 1206 resistor; pre-charge by turning Q<sub>L</sub> on for ≥ 5τ ≈ 2 µs before the first Q<sub>H</sub> pulse.</p>`],
    ['D<sub>boot</sub>', `<p>When Q<sub>H</sub> is on, D<sub>boot</sub> blocks the whole bus:</p>` + f('V<sub>RRM</sub> ≥ 1.5 × V<sub>bus</sub> = 600 V  →  650 V') + `<p>No reverse recovery (Q<sub>rr</sub> would be pulled out of C<sub>boot</sub> each cycle) → <b>SiC Schottky</b>.</p>` + f('I<sub>F,avg</sub> = Q<sub>tot</sub>·f = 64 nC × 100 kHz = 6.4 mA') + f('I<sub>FSM</sub> ≥ I<sub>inrush</sub> ≈ 9 A') + `<p>→ <b>650 V, 2 A SiC Schottky</b>.</p>`],
    ['V<sub>DD</sub> bypass and supply power', f('C<sub>VDD</sub> ≥ 10 × C<sub>boot</sub> = 2.2 µF  →  <b>4.7 µF X7R + 100 nF</b> at the pin') + `<p>(each refill then dips V<sub>DD</sub> by ≤ 1/10 of the bootstrap droop)</p>` + f('P<sub>drv</sub> = Q<sub>G</sub>·ΔV·f + I<sub>Q</sub>·V<sub>DD</sub> = 69 + 30 ≈ <b>0.1 W</b> per switch') + f('P<sub>R,on</sub> = ½ Q<sub>G</sub> ΔV f · R<sub>G,on</sub>/R<sub>tot</sub> ≈ 15 mW;  pulse I<sub>pk</sub><sup>2</sup>R ≈ 12 W') + `<p>→ anti-surge 0805 gate resistors; V<sub>DD</sub> supply ≥ 15 V × 15 mA for the leg.</p>`],
    ['The whole gate drive', `<table class="tiny w2t">
      <tr><td>R<sub>G,on</sub></td><td>I<sub>G,pl</sub> = (Q<sub>GD</sub>/V<sub>bus</sub>)·dv/dt;  R<sub>G</sub> = (V<sub>DD</sub> − V<sub>pl</sub>)/I<sub>G,pl</sub> − R<sub>drv</sub> − R<sub>G,int</sub></td></tr>
      <tr><td>R<sub>G,off</sub></td><td>same with V<sub>pl</sub> (0 V off) as driving voltage</td></tr>
      <tr><td>di/dt</td><td>t = R<sub>tot</sub>C<sub>iss</sub>·ln[(V<sub>DD</sub>−V<sub>TH</sub>)/(V<sub>DD</sub>−V<sub>pl</sub>)];  V<sub>pk</sub> = V<sub>bus</sub> + L<sub>loop</sub>·I<sub>L</sub>/t</td></tr>
      <tr><td>Peak current</td><td>I<sub>pk</sub> = ΔV / R<sub>tot</sub> → driver rating, resistor pulse rating</td></tr>
      <tr><td>Damping</td><td>R<sub>G,tot</sub> ≥ 2√(L<sub>G</sub>/C<sub>iss</sub>)</td></tr>
      <tr><td>Miller clamp</td><td>C<sub>rss</sub>·dv/dt·(R<sub>clamp</sub> + R<sub>G,int</sub>) ≤ V<sub>TH,min</sub> − 1 V</td></tr>
      <tr><td>UVLO</td><td>V<sub>DD</sub> − V<sub>F</sub> − ΔV<sub>boot</sub> &gt; V<sub>UVLO</sub> + margin</td></tr>
      <tr><td>C<sub>boot</sub></td><td>≥ (Q<sub>G</sub> + I<sub>Q</sub> t<sub>on,max</sub>) / ΔV<sub>boot</sub></td></tr>
      <tr><td>R<sub>boot</sub></td><td>R<sub>boot</sub>C<sub>boot</sub> ≤ t<sub>off,min</sub>/3;  I<sub>inrush</sub> = (V<sub>DD</sub> − V<sub>F</sub>)/R<sub>boot</sub></td></tr>
      <tr><td>D<sub>boot</sub></td><td>V<sub>RRM</sub> ≥ 1.5 V<sub>bus</sub>, Q<sub>rr</sub> ≈ 0, I<sub>FSM</sub> ≥ I<sub>inrush</sub></td></tr>
      <tr><td>C<sub>VDD</sub> / power</td><td>≥ 10 C<sub>boot</sub> + 100 nF;  P = Q<sub>G</sub>ΔV f + I<sub>Q</sub>V<sub>DD</sub></td></tr></table>
      <p class="small" style="margin-top:8px"><b>Result:</b> 3.3 Ω / 2.2 Ω, L<sub>G</sub> ≤ 9 nH, clamp, UVLO 12 V, 220 nF, 1.5 Ω, 650 V SiC Schottky, 4.7 µF, 0.1 W.</p>`]
  ];
  const KMAP = [0, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];   // step → schematic part
  const LAST = STEPS.length - 1;
  Deck.hook('s-example', {
    enter() {
      $('figWx2').innerHTML = fig();
      $('w2Chips').innerHTML = STEPS.slice(1, -1).map((s, i) => `<span class="wx-chip" data-i="${i + 1}">${i + 1}</span>`).join('');
    },
    step(n, sl) {
      const k = KMAP[Math.min(n, LAST)];
      sl.querySelectorAll('.w2a').forEach(g => g.classList.toggle('on', +g.dataset.k === k && n < LAST));
      sl.querySelectorAll('.w2v').forEach(g => { const kk = +g.dataset.k; g.classList.toggle('on', kk <= k); g.classList.toggle('new', kk === k && n < LAST); });
      sl.querySelectorAll('.w2x').forEach(g => g.classList.toggle('on', +g.dataset.n === n));
      sl.querySelectorAll('.wx-chip').forEach(c => { const i = +c.dataset.i; c.classList.toggle('cur', i === n); c.classList.toggle('done', i < n); });
      const s = STEPS[Math.min(n, LAST)];
      const box = $('w2Info');
      box.innerHTML = `<div class="kicker">${n === 0 ? 'Worked example' : n === LAST ? 'Total picture' : 'Step ' + n + ' of ' + (LAST - 1)}</div><h3 style="font-size:26px;margin:4px 0 8px">${s[0]}</h3>${s[1]}`;
      box.classList.remove('w2in'); if (!navigator.webdriver) { void box.offsetWidth; box.classList.add('w2in'); }
    }
  });
})();
