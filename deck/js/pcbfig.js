/* pcbfig.js — PCB layout slide (s-pcb): EDA-style top view of a SiC half-bridge, first layout vs recommended.
   Layers: L1 top copper (red), L2 copper (blue), silkscreen (yellow), plated pads/vias (silver). */
(function () {
  'use strict';
  const BG = '#0b100d', BOARD = '#13201a', TOP = '#c8463d', BOT = '#3f6fd6', SILK = '#ecd04a', PAD = '#cfd2d4', HOLE = '#0b100d';
  const GL = '#27d3f2', PL = '#ff4fd8', SWC = '#ff9a1f', KS = '#4ade80', BAD = '#ff3b3b';
  const MONO = 'font-family:var(--mono)';
  const poly = (d, c, op = 0.9, extra = '') => `<path d="${d}" fill="${c}" opacity="${op}" ${extra}/>`;
  const tr = (pts, w, c, op = 1, extra = '') => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" opacity="${op}" ${extra}/>`;
  const th = (x, y, r = 10, sq = false) => (sq ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="2" fill="${PAD}"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${PAD}"/>`) + `<circle cx="${x}" cy="${y}" r="${r * 0.48}" fill="${HOLE}"/>`;
  const via = (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${PAD}"/><circle cx="${x}" cy="${y}" r="2.4" fill="${HOLE}"/>`;
  const smd = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1.5" fill="${PAD}"/>`;
  const silk = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" style="${MONO};font-size:${o.fs || 11}px;font-weight:700;fill:${o.c || SILK}">${t}</text>`;
  const net = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" style="font-family:var(--font);font-size:${o.fs || 14}px;font-weight:700;fill:${o.c || '#f2f2f2'};paint-order:stroke;stroke:${BG};stroke-width:3px">${t}</text>`;
  const sOut = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${SILK}" stroke-width="1.6" rx="2"/>`;
  // 0805 resistor / capacitor; horizontal (h) or vertical
  const r0805 = (x, y, ref, vert = false) => vert
    ? smd(x, y - 9, 11, 8) + smd(x, y + 9, 11, 8) + sOut(x - 8, y - 16, 16, 32) + silk(x - 12, y + 4, ref, { a: 'end' })
    : smd(x - 9, y, 8, 11) + smd(x + 9, y, 8, 11) + sOut(x - 16, y - 8, 32, 16) + silk(x, y - 12, ref);
  const mlcc = (x, y, ref) => smd(x, y - 16, 16, 10) + smd(x, y + 16, 16, 10) + sOut(x - 11, y - 24, 22, 48) + silk(x, y + 4, ref, { fs: 10 });
  // isolated driver, SOIC-8 wide: left = primary, right = secondary
  function soic(x, y, ref) {
    let s = `<rect x="${x}" y="${y}" width="56" height="52" rx="3" fill="#1d1d1d" stroke="${SILK}" stroke-width="1.6"/><circle cx="${x + 8}" cy="${y + 8}" r="2.5" fill="${SILK}"/>`;
    const pins = { L: [], R: [] };
    for (let i = 0; i < 4; i++) { const py = y + 8 + i * 12; s += smd(x - 8, py, 16, 7) + smd(x + 64, py, 16, 7); pins.L.push([x - 16, py]); pins.R.push([x + 72, py]); }
    s += silk(x + 28, y + 31, ref, { fs: 12 });
    return { s, pins };
  }
  // TO-247-4 standing: pads G, KS, S, D in a row (left → right), body outline above
  function to247(x, y, ref) {
    const X = [x, x + 40, x + 80, x + 120];
    let s = `<rect x="${x - 18}" y="${y - 46}" width="156" height="26" fill="none" stroke="${SILK}" stroke-width="1.6"/><line x1="${x - 18}" y1="${y - 26}" x2="${x + 138}" y2="${y - 26}" stroke="${SILK}" stroke-width="1"/>`;
    s += th(X[0], y, 10, true) + th(X[1], y) + th(X[2], y) + th(X[3], y);
    ['G', 'K', 'S', 'D'].forEach((t, i) => { s += silk(X[i], y + 24, t, { fs: 10 }); });
    s += silk(x + 60, y - 29, ref + ' · TO-247-4', { fs: 11 });
    return { s, G: [X[0], y], K: [X[1], y], S: [X[2], y], D: [X[3], y] };
  }
  const tag = (x, y, t, c, a = 'middle') => { const w = t.length * 7.6 + 16, x0 = a === 'start' ? x : a === 'end' ? x - w : x - w / 2; return `<rect x="${x0}" y="${y - 15}" width="${w}" height="22" rx="5" fill="${BG}" stroke="${c}" stroke-width="1.8"/><text x="${x0 + w / 2}" y="${y + 1}" text-anchor="middle" style="${MONO};font-size:13px;font-weight:700;fill:${c}">${window.Kit.sub(t)}</text>`; };
  const flow = (pts, c, w = 3.2) => tr(pts, w, c, 1, 'class="pflow"');
  const glowF = (d, c, op = 0.22) => `<path d="${d}" fill="${c}" opacity="${op}" stroke="${c}" stroke-width="2" stroke-dasharray="6 4"/>`;

  function board(good) {
    let h = `<rect x="0" y="0" width="760" height="470" rx="10" fill="${BG}"/><rect x="10" y="10" width="740" height="450" rx="8" fill="${BOARD}" stroke="#d9b200" stroke-width="1.5"/>`;
    const QH = to247(330, 140, 'Q1'), QL = to247(330, 320, 'Q2');
    let ov = { 1: '', 2: '', 3: '', 4: '' };
    if (good) {
      // L2: DC− plane under the DC+ copper (vertical power loop)
      h += poly('M300 30 H700 V215 H300 Z', BOT, 0.28) + poly('M300 245 H700 V440 H300 Z', BOT, 0.28);
      // L1 power copper
      const DCP = 'M300 30 H700 V215 H520 V160 H435 V105 H300 Z', SW = 'M395 122 H425 V215 H475 V340 H435 V245 H395 Z', DCN = 'M395 300 H425 V355 H520 V245 H700 V440 H300 V355 H395 Z';
      h += poly(DCP, TOP, 0.82) + poly(SW, TOP, 0.82) + poly(DCN, TOP, 0.82);
      // isolation slot (board cut-out) between primary and secondary
      h += [[20, 98], [176, 282], [356, 450]].map(([a, b]) => `<rect x="219" y="${a}" width="10" height="${b - a}" rx="5" fill="${BG}" stroke="#d9b200" stroke-width="1"/>`).join('');
      [[120, QH], [300, QL]].forEach(([yy, Q], i) => {
        const U = soic(196, yy - 12, i ? 'U2' : 'U1');
        const out = U.pins.R[2], clp = U.pins.R[1], vee = U.pins.R[3], vcc = U.pins.R[0];
        // L2 return straight under the gate trace: VEE2 → via → K pad
        h += tr([[vee[0] + 8, vee[1]], [282, Q.G[1] + 6], [Q.K[0] - 6, Q.G[1] + 6]], 8, BOT, 0.95) + via(vee[0] + 8, vee[1]);
        // L1 gate, clamp, VCC2 decoupling
        h += tr([out, [283, out[1]]], 5, TOP) + tr([[301, out[1]], [Q.G[0] - 8, out[1]]], 5, TOP);
        h += tr([clp, [312, clp[1]], [Q.G[0] - 6, Q.G[1] - 8]], 3, TOP);
        h += tr([vcc, [278, vcc[1]], [278, yy - 28]], 3.5, TOP) + r0805(287, yy - 28, i ? 'C4' : 'C3') + via(306, yy - 28);
        h += U.s + r0805(292, out[1], i ? 'R2' : 'R1');
        // primary side: PWM + GND to the header
        h += tr([U.pins.L[1], [120, U.pins.L[1][1]], [70, yy + 10]], 3, TOP) + tr([U.pins.L[2], [120, U.pins.L[2][1]], [70, yy + 26]], 3, TOP) + th(70, yy + 10, 6) + th(70, yy + 26, 6, true);
        h += silk(60, yy + 14, 'PWM', { a: 'end', fs: 10 }) + silk(60, yy + 30, 'GND', { a: 'end', fs: 10 });
        ov[1] += i ? '' : glowF(`M268 ${out[1] - 8} H${Q.K[0] + 6} V${out[1] + 12} H268 Z`, GL, 0.3) + flow([out, [283, out[1]]], GL) + flow([[301, out[1]], [Q.G[0] - 10, out[1]]], GL) + flow([[Q.K[0] - 8, Q.G[1] + 6], [282, Q.G[1] + 6], [vee[0] + 8, vee[1]]], GL) + tag(300, 196, 'L_G ≈ 5 nH', GL);
        ov[4] += tr([[vee[0] + 8, vee[1]], [282, Q.G[1] + 6], [Q.K[0] - 6, Q.G[1] + 6]], 10, KS, 0.55) + `<circle cx="${Q.K[0]}" cy="${Q.K[1]}" r="15" fill="none" stroke="${KS}" stroke-width="3"/>`;
      });
      h += QH.s + QL.s;
      // DC-link MLCCs right next to the leg, stitching vias to the L2 return
      [550, 590, 630, 670].forEach((x, i) => { h += mlcc(x, 230, 'C' + (10 + i)); });
      [560, 600, 640, 680].forEach(x => { h += via(x, 266); });
      h += th(722, 60, 13, true) + th(722, 410, 13) + th(455, 230, 11);
      h += net(722, 34, 'DC+') + net(722, 444, 'DC−') + net(500, 236, 'SW') + net(610, 132, 'DC+') + net(610, 404, 'DC−');
      h += silk(610, 296, 'L2: DC− plane under DC+', { fs: 10, c: '#9fb7ff' }) + silk(150, 455, 'isolation slot', { fs: 10 });
      ov[2] = glowF('M450 140 H590 V370 H410 V140 Z', PL, 0.18) + flow([[590, 214], [590, 186], [480, 186], [480, 140], [462, 140]], PL) + flow([[410, 152], [410, 230], [455, 230], [455, 308]], PL) + flow([[410, 332], [410, 372], [590, 372], [590, 248]], PL) + tag(600, 330, 'L_loop ≈ 6 nH', PL, 'start');
      ov[3] = poly(SW, SWC, 0.75, 'class="pblink"') + tag(500, 300, 'SW: small, away from U1/U2', SWC, 'start');
      ov[4] += tag(150, 250, 'K pin → own return', KS);
    } else {
      // L1 power copper: long DC+ / DC− runs to a far DC-link capacitor
      const SW = 'M395 122 H425 V185 H520 V350 H435 V300 H130 V360 H40 V185 H395 Z';
      h += poly(SW, TOP, 0.82);
      h += tr([[450, 130], [450, 40], [690, 40], [690, 318]], 18, TOP, 0.82) + tr([[410, 330], [410, 446], [690, 446], [690, 422]], 18, TOP, 0.82);
      // L2: switch-node copy under both drivers
      h += poly('M48 368 H236 V448 H48 Z', BOT, 0.35);
      // DC-link film capacitor far away
      h += `<rect x="645" y="298" width="90" height="144" rx="6" fill="none" stroke="${SILK}" stroke-width="1.6"/>` + th(690, 318, 12, true) + th(690, 422, 12) + silk(690, 374, 'C1', { fs: 12 });
      const U1 = soic(60, 380, 'U1'), U2 = soic(160, 380, 'U2');
      // Q1 gate on L2, running under the SW pour; return from the power S pad round the board
      h += tr([U1.pins.R[2], [140, 404], [140, 368]], 4, TOP) + tr([[140, 350], [140, 200], [300, 200], [300, 140], [320, 140]], 4, BOT) + via(140, 350) + via(300, 150);
      h += tr([[410, 130], [410, 60], [24, 60], [24, 446], [130, 446], [130, 416]], 4, TOP);
      // Q2 gate and a return tapped on the DC− power trace
      h += tr([U2.pins.R[2], [240, 404], [240, 320], [261, 320]], 4, TOP) + tr([[279, 320], [320, 320]], 4, TOP) + r0805(270, 320, 'R2');
      h += tr([U2.pins.R[3], [250, 416], [250, 380], [400, 380]], 4, TOP);
      h += U1.s + U2.s + r0805(140, 359, 'R1', true) + QH.s + QL.s;
      h += th(722, 40, 13, true) + th(722, 446, 13);
      h += net(570, 30, 'DC+') + net(560, 438, 'DC−') + net(280, 250, 'SW');
      h += silk(142, 360 + 92, 'SW copper on L2 under U1/U2', { fs: 10, c: '#9fb7ff' });
      [[370, 140], [370, 320]].forEach(([x, y]) => { h += `<path d="M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x + 7} ${y - 7} L${x - 7} ${y + 7}" stroke="${BAD}" stroke-width="2.4"/>`; });
      ov[1] = glowF('M140 404 V200 H300 V140 H410 V60 H24 V446 H130 V404 Z', GL, 0.16) + flow([[132, 404], [140, 404], [140, 200], [300, 200], [300, 140], [318, 140]], GL) + flow([[410, 130], [410, 60], [24, 60], [24, 446], [130, 446], [130, 418]], GL) + tag(200, 120, 'L_G ≈ 60 nH', GL);
      ov[2] = glowF('M430 140 V40 H690 V446 H410 V320 H430 Z', PL, 0.14) + flow([[690, 318], [690, 40], [450, 40], [450, 128]], PL) + flow([[410, 152], [410, 250], [470, 250], [470, 310]], PL) + flow([[410, 332], [410, 446], [690, 446], [690, 424]], PL) + tag(560, 130, 'L_loop ≈ 80 nH', PL);
      ov[3] = poly(SW, SWC, 0.75, 'class="pblink"') + poly('M48 368 H236 V448 H48 Z', SWC, 0.5, 'class="pblink"') + tag(300, 236, 'dv/dt 50 V/ns next to the gate path', SWC);
      ov[4] = `<circle cx="410" cy="140" r="17" fill="none" stroke="${BAD}" stroke-width="3.5"/><circle cx="400" cy="380" r="15" fill="none" stroke="${BAD}" stroke-width="3.5"/>` + tag(520, 395, 'return shares power path', BAD) + tag(372, 168, 'K pin unused', BAD);
    }
    return h + [1, 2, 3, 4].map(k => `<g class="pov" data-k="${k}">${ov[k]}</g>`).join('');
  }

  function fig(good) {
    let h = board(good);
    const key = [[TOP, 'L1 copper'], [BOT, 'L2 copper'], [SILK, 'silkscreen'], [PAD, 'pad / via']];
    h += key.map((k, i) => `<rect x="${12 + i * 130}" y="480" width="16" height="12" rx="2" fill="${k[0]}"/><text x="${34 + i * 130}" y="491" style="font-size:14px;fill:var(--muted)">${k[1]}</text>`).join('');
    const leg = good
      ? [[GL, '① gate loop: driver at the device, return on L2 under the gate trace'], [PL, '② power loop: MLCCs across the leg, DC− plane under DC+'], [SWC, '③ switch node: small, kept away from the drivers'], [KS, '④ dedicated Kelvin-source (K) return for each driver']]
      : [[GL, '① gate loop: long route, return round the board edge'], [PL, '② power loop: DC-link capacitor far from the leg'], [SWC, '③ switch-node copper next to and under the drivers'], [BAD, '④ gate return taps the power source → common L_S']];
    h += leg.map((l, i) => `<g class="pleg" data-k="${i + 1}"><rect x="12" y="${510 + i * 30}" width="18" height="16" rx="3" fill="${l[0]}"/><text x="38" y="${524 + i * 30}" style="font-size:18px;fill:var(--ink)">${window.Kit.sub(l[1])}</text></g>`).join('');
    return `<svg class="pcbv" viewBox="0 0 760 630" style="width:100%;height:auto;max-height:640px">${h}</svg>`;
  }

  const put = (id, s) => { const e = document.getElementById(id); if (e) e.innerHTML = s; };
  put('pcbBad', fig(false)); put('pcbGood', fig(true));
  Deck.hook('s-pcb', {
    step(n, el) {
      el.querySelectorAll('.pov').forEach(g => g.classList.toggle('on', +g.dataset.k === n));
      el.querySelectorAll('.pleg').forEach(g => { const k = +g.dataset.k; g.classList.toggle('on', k <= n); g.classList.toggle('cur', k === n); });
    }
  });
})();
