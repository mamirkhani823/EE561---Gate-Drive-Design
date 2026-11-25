/* app.js — Gate Driver Design Studio logic. Depends on GDSim (gdsim.js), Kit (kit.js), db.js. */
(function () {
  'use strict';
  const G = GDSim, K = Kit, E = G.eng, $ = id => document.getElementById(id);
  const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
  const e24 = x => { if (!(x > 0)) return 0; const d = Math.pow(10, Math.floor(Math.log10(x))); let best = E24[0] * d; for (const m of E24.concat([10])) if (Math.abs(m * d - x) < Math.abs(best - x)) best = m * d; return +best.toPrecision(3); };
  const H = s => K.hsub(s);
  const DRV = DRIVERS.map(r => ({ pn: r[0], mk: r[1], cat: r[2], ch: r[3], iso: r[4], viso: r[5], vwork: r[6], vddMax: r[7], vddMin: r[8], isrc: r[9], isnk: r[10], tpd: r[11], cmti: r[12], f: r[13], pkg: r[14], area: r[15], tja: r[16], price: r[17], aec: !!r[18], uvlo: r[19] }));
  const has = (d, c) => d.f.indexOf(c) >= 0;
  const ISO_RANK = { none: 0, func: 1, basic: 2, reinf: 3 };

  /* ------------------------------------------------------------ UI setup */
  const WEIGHTS = [['price', 'Price', 3], ['perf', 'Performance', 3], ['eff', 'Efficiency', 2], ['size', 'Size', 1], ['robust', 'Robustness', 3]];
  function setupUI() {
    $('topo').innerHTML = Object.entries(TOPO).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join('');
    $('tech').innerHTML = Object.entries(TECH).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join('');
    $('weights').innerHTML = WEIGHTS.map(([k, n, v]) => `<div class="wt"><span>${n}</span><input type="range" min="0" max="5" step="1" value="${v}" id="w_${k}"><span class="mono" id="wv_${k}">${v}</span></div>`).join('');
    $('topo').value = 'hb'; $('tech').value = 'sic';
    fillDevices(); loadDevice();
    document.querySelectorAll('aside input, aside select').forEach(e => e.addEventListener('input', ev => {
      if (ev.target.id === 'tech') { fillDevices(); loadDevice(); }
      else if (ev.target.id === 'dev') loadDevice();
      WEIGHTS.forEach(([k]) => $('wv_' + k).textContent = $('w_' + k).value);
      schedule();
    }));
    const tabs = Array.from(document.querySelectorAll('.panel')).map(p => p.dataset.tab);
    $('tabs').innerHTML = tabs.map((t, i) => `<button class="tab ${i ? '' : 'on'}" data-t="${t}">${t}</button>`).join('');
    document.querySelectorAll('.panel')[0].classList.add('on');
    $('tabs').onclick = e => { const b = e.target.closest('.tab'); if (!b) return; document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.dataset.tab === b.dataset.t)); render(true); };
    $('bTheme').onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; render(true); };
    $('bPrint').onclick = () => { document.querySelectorAll('.panel').forEach(p => p.classList.add('on')); render(true); setTimeout(() => window.print(), 300); };
    $('bReset').onclick = () => location.reload();
    $('bCsv').onclick = exportCSV;
  }
  function fillDevices() {
    const t = $('tech').value; const list = SWITCHES.filter(s => s.tech === t);
    $('dev').innerHTML = list.map(s => `<option value="${s.pn}">${s.pn} · ${s.mk} · ${s.V} V</option>`).join('') + '<option value="custom">Custom (edit values below)</option>';
  }
  function loadDevice() {
    const s = SWITCHES.find(x => x.pn === $('dev').value); const T = TECH[$('tech').value];
    if (!s) { $('Vonoff').value = `${T.Von} / ${T.Voff}`; $('dvdt').value = T.dvdt; return; }
    $('Qg').value = +(s.Qg * 1e9).toPrecision(4); $('Qgd').value = +(s.Qgd * 1e9).toPrecision(4); $('Ciss').value = +(s.Ciss * 1e12).toPrecision(4);
    $('Crss').value = +(s.Crss * 1e12).toPrecision(3); $('Coss').value = +(s.Coss * 1e12).toPrecision(4); $('Rgi').value = s.Rgi;
    $('Vth').value = `${s.Vth} / ${s.VthMin}`; $('Vpl').value = s.Vpl; $('Vgsmax').value = `${s.VgsMax} / ${s.VgsMin}`; $('kelvin').value = s.kelvin;
    $('Vonoff').value = `${s.Von} / ${s.Voff}`; $('dvdt').value = T.dvdt;
    if (+$('Vbus').value > s.V * 0.8) $('Vbus').title = 'above 80 % of the device rating';
  }
  const num = id => parseFloat($(id).value);
  const pair = id => { const p = $(id).value.split('/').map(x => parseFloat(x)); return [p[0], isFinite(p[1]) ? p[1] : p[0]]; };

  /* ------------------------------------------------------------ inputs → state */
  function readState() {
    const topo = TOPO[$('topo').value], tech = $('tech').value, T = TECH[tech];
    const sw0 = SWITCHES.find(x => x.pn === $('dev').value) || {};
    const [Von, Voff] = pair('Vonoff'); const [Vth, VthMin] = pair('Vth'); const [VgsMax, VgsMin] = pair('Vgsmax');
    const sw = { pn: sw0.pn || 'Custom', mk: sw0.mk || '', tech, V: sw0.V || num('Vbus') * 1.5, Qg: num('Qg') * 1e-9, Qgd: num('Qgd') * 1e-9, Ciss: num('Ciss') * 1e-12, Crss: num('Crss') * 1e-12, Coss: num('Coss') * 1e-12,
      Rgi: num('Rgi') || 0, Vth, VthMin, Vpl: num('Vpl'), VgsMax, VgsMin, kelvin: +$('kelvin').value, tsc: sw0.tsc || 0, pkg: sw0.pkg || '' , Von0: sw0.Von || Von, Voff0: sw0.Voff != null ? sw0.Voff : Voff };
    const Vbus = num('Vbus'), P = num('P'), fsw = num('fsw') * 1e3;
    const IpkAuto = topo.k * P / Vbus * (topo.n >= 6 ? 0.5 : 1);
    const Ipk = num('Ipk') > 0 ? num('Ipk') : IpkAuto;
    const w = {}; WEIGHTS.forEach(([k]) => w[k] = +$('w_' + k).value);
    return { topoKey: $('topo').value, topo, tech, T, sw, Vbus, P, fsw, Ipk, IpkAuto, Ta: num('Ta'), isoReq: $('isoReq').value, arch: $('arch').value,
      Von, Voff, dvdt: num('dvdt') * 1e9, Lg: num('layout') * 1e-9 + (tech.endsWith('mod') ? 10e-9 : 0), layoutQ: num('layout'),
      req: { desat: $('rDesat').value, clamp: $('rClamp').value, soft: $('rSoft').checked, fault: $('rFault').checked, aec: $('rAec').checked }, w };
  }

  /* ------------------------------------------------------------ engineering */
  function analyse(S) {
    const sw = S.sw, d = { warn: [], info: [], err: [] };
    const dV = S.Von - S.Voff, dV0 = (sw.Von0 - sw.Voff0) || dV;
    d.Qg = sw.Qg * dV / dV0;                                         // rescale Q_G to the chosen swing
    if (Math.abs(dV - dV0) > 0.5) d.info.push(`Q_G rescaled from the datasheet swing (${dV0} V) to ${dV} V: ${E(d.Qg, 'C')}.`);
    d.Pg = d.Qg * dV * S.fsw;
    d.tpl = S.Vbus / S.dvdt;
    d.Ig = sw.Qgd / d.tpl;
    d.RtotOn = (S.Von - sw.Vpl) / d.Ig; d.RtotOff = (sw.Vpl - S.Voff) / d.Ig;
    d.Rcrit = 2 * Math.sqrt(S.Lg / sw.Ciss);
    d.dampLimited = d.RtotOn < 0.8 * d.Rcrit;
    if (d.dampLimited) { d.RtotOn = 0.8 * d.Rcrit; d.info.push(`Target dv/dt would need R_G,tot < 0.8·2√(L_G/C_iss); R_G raised to ${d.RtotOn.toFixed(1)} Ω for gate-loop damping — improve the layout to go faster.`); }
    d.RtotOff = Math.max(d.RtotOff, 0.6 * d.Rcrit);
    d.IreqSrc = dV / d.RtotOn; d.IreqSnk = dV / d.RtotOff;
    // checks on voltages
    if (S.Von > sw.VgsMax) d.err.push(`V_on = ${S.Von} V exceeds V_GS,max = ${sw.VgsMax} V.`);
    if (S.Voff < sw.VgsMin) d.err.push(`V_off = ${S.Voff} V is below V_GS,min = ${sw.VgsMin} V.`);
    if (S.Vbus > 0.8 * sw.V) d.warn.push(`V_bus is ${(100 * S.Vbus / sw.V).toFixed(0)} % of the ${sw.V} V rating; turn-off overshoot may exceed it (aim ≤ 65–80 %).`);
    // architecture
    const topo = S.topo; const wbg = /sic|gan/.test(S.tech);
    let arch = S.arch;
    const needSafety = S.isoReq === 'basic' || S.isoReq === 'reinf';
    if (arch === 'auto') {
      if (topo.hs === 0 && S.topoKey !== 'vienna' && !needSafety) arch = 'LS';
      else if (topo.boot && S.Vbus <= 600 && S.dvdt <= 50e9 && !needSafety && !/mod/.test(S.tech) && (S.tech !== 'sic') && S.Voff >= 0 && !(S.tech === 'igbt')) arch = 'HB';
      else arch = 'ISO';
      if (S.tech === 'gan' && topo.hs > 0 && S.Vbus <= 650 && !needSafety && topo.boot) arch = 'HB';
    }
    d.arch = arch;
    if (arch === 'HB' && S.Voff < 0) { d.info.push(`Bootstrap half-bridge driver: off-state is 0 V (V_off = ${S.Voff} V not possible without an isolated bipolar supply) — using 0 V.`); S.Voff = 0; }
    if (arch === 'HB' && S.tech === 'gan' && S.Von > 5.2) { d.info.push('GaN half-bridge drivers (LMG1210, LM5113, NCP51820) regulate the gate to ≈ 5 V — using V_on = 5 V.'); S.Von = 5; }
    d.archText = { LS: 'Low-side, non-isolated driver', HB: 'Bootstrap half-bridge driver (HVIC/SOI)', ISO: 'Isolated gate driver + isolated bias' }[arch];
    if (S.topoKey === 'vienna' && arch !== 'ISO') d.warn.push('Vienna switches are referenced to the mid-point: isolated drivers are normally required.');
    if (S.Von - S.Voff !== dV) { const dV2 = S.Von - S.Voff; d.Qg = sw.Qg * dV2 / dV0; d.Pg = d.Qg * dV2 * S.fsw; d.RtotOn = Math.max((S.Von - sw.Vpl) / d.Ig, 0.8 * d.Rcrit); d.RtotOff = Math.max((sw.Vpl - S.Voff) / d.Ig, 0.6 * d.Rcrit); d.IreqSrc = dV2 / d.RtotOn; d.IreqSnk = dV2 / d.RtotOff; }
    if (S.Von > sw.VgsMax - 1.5 && S.tech === 'gan') d.warn.push('GaN: less than 1.5 V margin to V_GS,max — use a regulated driver supply and a well-damped gate loop.');
    d.isoMin = S.isoReq === 'auto' ? (arch === 'ISO' ? (S.Vbus > 600 || wbg ? 'basic' : 'func') : 'none') : S.isoReq;
    d.cmtiReq = 2 * S.dvdt / 1e9;
    // protection needs
    d.needDesat = S.req.desat === 'yes' || (S.req.desat === 'auto' && S.T.desat && topo.bridge && sw.tsc > 0);
    // crosstalk
    const m = Object.assign(fitModel(S, d)); m.CgdHi = Math.min(m.CgdHi, 0.5 * sw.Ciss);  // off-state C_GD (no accumulation layer): ≤ ½ C_iss
    const xt = G.crosstalkSim(Object.assign({}, m, { dvdt: S.dvdt, Vbus: S.Vbus, Voff: S.Voff, Roff: Math.max(0, d.RtotOff - sw.Rgi - 1), Rgi: sw.Rgi, Lg: S.Lg, Vth: sw.VthMin, tEnd: Math.max(40e-9, 6 * d.tpl + 20e-9), dt: Math.min(2e-12, d.tpl / 2000) }));
    const xtC = G.crosstalkSim(Object.assign({}, m, { dvdt: S.dvdt, Vbus: S.Vbus, Voff: S.Voff, clamp: true, Rgi: sw.Rgi, Lg: S.Lg, Vth: sw.VthMin, tEnd: Math.max(40e-9, 6 * d.tpl + 20e-9), dt: Math.min(2e-12, d.tpl / 2000) }));
    d.xt = xt; d.xtC = xtC; d.xtMargin = sw.VthMin - xt.peak; d.xtMarginC = sw.VthMin - xtC.peak;
    d.needClamp = S.req.clamp === 'yes' || (S.req.clamp === 'auto' && topo.bridge && d.xtMargin < 1.0);
    if (topo.bridge && d.xtMargin < 1.0) {
      const vAlt = Math.max(sw.VgsMin + 2, S.Voff - 2);
      const xtA = vAlt < S.Voff ? G.crosstalkSim(Object.assign({}, m, { dvdt: S.dvdt, Vbus: S.Vbus, Voff: vAlt, clamp: true, Rgi: sw.Rgi, Lg: S.Lg, Vth: sw.VthMin, tEnd: Math.max(40e-9, 6 * d.tpl + 20e-9), dt: Math.min(2e-12, d.tpl / 2000) })) : null;
      const alt = xtA ? ` With V_off = ${vAlt} V and a clamp: ${xtA.peak.toFixed(1)} V.` : '';
      const severe = xtC.ishPeak > 0.2 * S.Ipk;
      if (d.xtMarginC >= 1.0) d.warn.push(`dv/dt-induced turn-on: off-state v_GS peaks at ${xt.peak.toFixed(1)} V vs V_TH,min ${sw.VthMin} V. An active Miller clamp brings it to ${xtC.peak.toFixed(1)} V.`);
      else if (topo.soft) d.info.push(`Soft-switched topology: the off-state v_GS may reach ≈ ${xtC.peak.toFixed(1)} V during the ZVS transition (V_TH,min ${sw.VthMin} V). The complementary switch is also off then, so this is not a shoot-through path — but keep R_G,off low and check the gate in the lab.`);
      else (severe ? d.err : d.warn).push(`dv/dt-induced turn-on risk (off-state v_GS ≈ ${xtC.peak.toFixed(1)} V with clamp vs V_TH,min ${sw.VthMin} V at ${(S.dvdt / 1e9).toFixed(0)} V/ns; partial shoot-through ≈ ${xtC.ishPeak.toFixed(1)} A).${alt} Options: more negative V_off, lower dv/dt, Kelvin-source package; verify the OFF-device gate in a DPT.`);
    }
    if (arch === 'HB' && S.Voff < 0) d.warn.push('Bootstrap HVICs give a unipolar 0 V off-state; V_off < 0 needs an isolated bipolar supply.');
    if (topo.soft) d.info.push(`${topo.name}: zero-voltage turn-on — turn-on loss and turn-on dv/dt stress are small; size R_G,on for damping, R_G,off for the ZVS transition.`);
    return d;
  }
  function fitModel(S, d) {
    const sw = S.sw, V = Math.max(10, S.Vbus), Vk = Math.max(2, Math.min(20, V / 30));
    const lo = Math.max(sw.Crss, 0.5e-12);
    const hi = lo + Math.max(0, sw.Qgd - lo * V) / (Vk * (1 - 1 / (1 + V / Vk)));
    const Vj = 2;
    return { Cgs: Math.max(sw.Ciss - lo, sw.Ciss * 0.5), CgdHi: Math.max(hi, lo * 1.01), CgdLo: lo, Vk, Cds0: Math.max(1e-12, sw.Coss - lo) * Math.sqrt(1 + V / Vj), Vj,
      Vth: sw.Vth, K: S.Ipk / Math.pow(Math.max(0.3, sw.Vpl - sw.Vth), 2), Rgi: sw.Rgi, Cj: Math.max(sw.Coss, 5e-12) };
  }

  /* ------------------------------------------------------------ candidate filtering & scoring */
  function evaluate(S, d) {
    const sw = S.sw, dV = S.Von - S.Voff;
    const cats = d.arch === 'LS' ? (S.tech === 'gan' ? ['GLS', 'LS'] : ['LS']) : d.arch === 'HB' ? (S.tech === 'gan' ? ['GHB'] : (S.topoKey === 'inv3' ? ['HB', '3PH'] : ['HB'])) : ['ISO1', 'ISO2'];
    const out = [];
    for (const dr of DRV) {
      const why = [];
      if (!cats.includes(dr.cat)) { continue; }
      if (dr.cat === '3PH' && S.topoKey !== 'inv3') continue;
      if (d.arch !== 'LS' && dr.vwork < S.Vbus) why.push(`${dr.cat.startsWith('ISO') ? 'working' : 'offset'} voltage ${dr.vwork} V < ${S.Vbus} V`);
      if (ISO_RANK[dr.iso] < ISO_RANK[d.isoMin]) why.push(`isolation ${dr.iso} < ${d.isoMin}`);
      if (dr.vddMax < dV) why.push(`output supply max ${dr.vddMax} V < swing ${dV} V`);
      if (dr.uvlo > S.Von - 0.8 && !(S.Voff < 0 && dr.uvlo <= dV - 0.8)) why.push(`UVLO ${dr.uvlo} V too high for V_on`);
      if (S.tech === 'gan' && dr.uvlo > 5) why.push('UVLO too high for a 5–6 V GaN gate');
      if (dr.isrc < 0.6 * d.IreqSrc) why.push(`source ${dr.isrc} A ≪ ${d.IreqSrc.toFixed(1)} A needed`);
      if (dr.isnk < 0.6 * d.IreqSnk) why.push(`sink ${dr.isnk} A ≪ ${d.IreqSnk.toFixed(1)} A needed`);
      if (dr.cmti && dr.cmti < d.cmtiReq / 2 && d.arch !== 'LS') why.push(`CMTI ${dr.cmti} V/ns < ${(d.cmtiReq / 2).toFixed(0)} V/ns`);
      if (d.needDesat && !(has(dr, 'D') || has(dr, 'O')) && S.req.desat === 'yes') why.push('no DESAT/OCP');
      if (S.req.clamp === 'yes' && !has(dr, 'C')) why.push('no Miller clamp');
      if (S.req.soft && !(has(dr, 'S') || has(dr, 'T'))) why.push('no soft turn-off');
      if (S.req.fault && !has(dr, 'F')) why.push('no fault output');
      if (S.req.aec && !dr.aec) why.push('not AEC-Q100');
      if (d.arch === 'HB' && S.topo.Dmax > 0.95 && S.fsw < 5e3) why.push('bootstrap at ~100 % duty and low f_sw');
      // cost & size per switch position
      const icsPerSw = 1 / dr.ch;
      const biasPerSw = d.arch === 'ISO' ? (S.topo.hs + (S.topo.ls > 0 ? 1 : 0)) / S.topo.n : 0;
      const bias = pickBias(S, d);
      const bootCost = d.arch === 'HB' ? 0.45 * (S.topo.hs / S.topo.n) : 0;
      const extraNeg = (S.Voff < 0 && d.arch === 'ISO' && !has(dr, 'N')) ? 0.25 : 0;                        // Zener split parts
      const clampDisc = (d.needClamp && !has(dr, 'C')) ? (S.Voff < 0 ? 0 : 0.3) : 0;                          // discrete clamp MOSFET
      const cost = dr.price * icsPerSw + (bias ? bias.price * biasPerSw : 0) + bootCost + extraNeg + clampDisc + 0.15;
      const area = dr.area * icsPerSw + (bias ? bias.area * biasPerSw : 0) + (d.arch === 'HB' ? 12 : 0) + 8;
      // performance
      const Rdrv = dV / Math.max(dr.isrc, 0.05), RdrvOff = dV / Math.max(dr.isnk, 0.05);
      const mS = Math.min(1, dr.isrc / d.IreqSrc), mK = Math.min(1, dr.isnk / d.IreqSnk);
      const cmS = d.arch === 'LS' ? 1 : Math.min(1, (dr.cmti || 50) / d.cmtiReq);
      const perf = 0.55 * (0.5 * mS + 0.5 * mK) + 0.2 / (1 + dr.tpd / 60) * 1.0 + 0.25 * cmS;
      // efficiency: estimated device switching loss with this driver (driver-limited plateau current)
      const IgOn = Math.min(d.Ig, dr.isrc * 0.6), IgOff = Math.min(d.Ig, dr.isnk * 0.6);
      const tOn = sw.Qgd / IgOn, tOff = sw.Qgd / IgOff;
      const Esw = 0.5 * S.Vbus * S.Ipk * ((S.topo.soft ? 0 : tOn) + tOff) * 1.3;
      const Psw = Esw * S.fsw * S.topo.n;
      // robustness
      let rb = 0;
      if (d.needDesat || S.T.desat) rb += (has(dr, 'D') ? 0.25 : has(dr, 'O') ? 0.18 : 0); else rb += 0.15;
      rb += has(dr, 'C') ? 0.15 : (S.Voff < 0 ? 0.1 : 0);
      rb += (has(dr, 'S') || has(dr, 'T')) ? 0.08 : 0;
      rb += has(dr, 'F') ? 0.08 : 0;
      rb += d.arch === 'LS' ? 0.1 : Math.min(0.1, 0.1 * (dr.vwork / S.Vbus - 1) / 0.5);
      rb += d.arch === 'LS' ? 0.14 : 0.14 * Math.min(1, (dr.cmti || 50) / d.cmtiReq);
      const uvloIdeal = S.tech === 'gan' ? 4 : (/sic|igbt/.test(S.tech) ? 0.72 * S.Von : 0.6 * S.Von);
      rb += 0.12 * Math.max(0, 1 - Math.abs(dr.uvlo - uvloIdeal) / uvloIdeal);
      rb += dr.aec ? 0.04 : 0; rb += ISO_RANK[dr.iso] >= 3 ? 0.04 : 0;
      out.push({ dr, why, cost, area, perf, Psw, rb: Math.min(1, rb), Rdrv, RdrvOff, bias });
    }
    const ok = out.filter(o => !o.why.length);
    if (ok.length) {
      const cMin = Math.min(...ok.map(o => o.cost)), aMin = Math.min(...ok.map(o => o.area)), pMin = Math.min(...ok.map(o => o.Psw));
      const pMax = Math.max(...ok.map(o => o.perf)), rMax = Math.max(...ok.map(o => o.rb));
      const W = S.w, sumW = Math.max(1e-9, W.price + W.perf + W.eff + W.size + W.robust);
      ok.forEach(o => { o.s = { price: cMin / o.cost, perf: o.perf / pMax, eff: pMin / o.Psw, size: aMin / o.area, robust: o.rb / rMax };
        o.score = (W.price * o.s.price + W.perf * o.s.perf + W.eff * o.s.eff + W.size * o.s.size + W.robust * o.s.robust) / sumW;
        o.tech = (o.s.perf + o.s.eff + o.s.robust) / 3; });
      ok.sort((a, b) => b.score - a.score);
      ok.forEach(o => o.pareto = !ok.some(q => q !== o && q.cost <= o.cost && q.tech >= o.tech && (q.cost < o.cost || q.tech > o.tech)));
    }
    return { ok, bad: out.filter(o => o.why.length) };
  }
  function pickBias(S, d) {
    if (d.arch !== 'ISO') return null;
    const need = 2 * (d.Pg + 0.004 * (S.Von - S.Voff));
    const neg = S.Voff < 0;
    const fits = BIAS.map(b => ({ pn: b[0], mk: b[1], P: b[2], rails: b[3], ciso: b[4], viso: b[5], price: b[6], area: b[7], note: b[8] })).filter(b => b.P >= need)
      .filter(b => { if (!neg) return /SN6505|UCC14240/.test(b.pn) || true; if (/sic/.test(S.tech)) return /−5|−4|−3|adjust|any/.test(b.rails) && !/−9/.test(b.rails); if (/igbt/.test(S.tech)) return /−9|−5|adjust|any/.test(b.rails); return true; });
    fits.sort((a, b) => a.price - b.price);
    return fits[0] || { pn: 'custom flyback / larger module', mk: '—', P: need, rails: `${S.Von}/${S.Voff} V`, ciso: 20, viso: 5, price: 30, area: 1200, note: 'no library part covers this power' };
  }

  /* ------------------------------------------------------------ design of the chosen driver */
  function design(S, d, c) {
    const sw = S.sw, dr = c.dr, dV = S.Von - S.Voff;
    const r = {};
    const rMin = S.tech === 'gan' ? 0.5 : 1.0;   // keep a real resistor: tolerance of R_OH/R_G,int, damping, a place to tune
    r.RgOn = e24(Math.max(rMin, d.RtotOn - sw.Rgi - c.Rdrv)); r.RgOff = e24(Math.max(rMin, d.RtotOff - sw.Rgi - c.RdrvOff));
    r.split = has(dr, 'P') || has(dr, 'C') && /ISO/.test(dr.cat) && !has(dr, 'P') ? has(dr, 'P') : false;
    r.steer = !has(dr, 'P');
    r.IpkOn = dV / (r.RgOn + sw.Rgi + c.Rdrv); r.IpkOff = dV / (r.RgOff + sw.Rgi + c.RdrvOff);
    const Rt = r.RgOn + sw.Rgi + c.Rdrv;
    r.zeta = Rt / d.Rcrit;
    const pd = G.driverPower({ Qg: d.Qg, Von: S.Von, Voff: S.Voff, fsw: S.fsw, Rdrv: (c.Rdrv + c.RdrvOff) / 2, Rext: (r.RgOn + r.RgOff) / 2, Rgi: sw.Rgi, Iq: 0.003, Vdd: dV });
    r.pd = pd; r.Tj = S.Ta + dr.tja * pd.Pdriver * (dr.ch);
    r.PRpulse = 0.5 * d.Qg * dV;
    r.Rpkg = pd.Pext / 2 < 0.06 ? '0805 anti-surge' : pd.Pext / 2 < 0.12 ? '1206 anti-surge' : '2 × 1206 in parallel or 2512';
    r.Cbyp = e24(Math.max(1e-6, 20 * d.Qg / 0.5));
    if (d.arch === 'HB') { r.boot = G.bootstrap({ Qg: d.Qg, fsw: S.fsw, Dmax: S.topo.Dmax, Vdd: S.Von, Vuvlo: dr.uvlo || 8, Iqbs: 150e-6 }); r.Dboot = S.Vbus <= 100 ? 'BAT46W-class Schottky' : S.Vbus <= 200 ? 'ES1D (200 V, fast)' : S.Vbus <= 600 ? 'ES1J / STTH1R06 (600 V, fast)' : 'SiC Schottky 1200 V'; }
    if (d.needDesat || has(dr, 'D')) {
      const tsc = sw.tsc || 10e-6;
      r.tblank = Math.min(3e-6, Math.max(0.2e-6, 0.3 * tsc));
      r.Cblk = e24(500e-6 * r.tblank / 9) ; r.nDiode = Math.max(1, Math.ceil(1.5 * S.Vbus / 1000));
    }
    r.bias = c.bias; r.xt = d.xt;
    return r;
  }

  /* ------------------------------------------------------------ simulation with the chosen values */
  function simulate(S, d, r, c) {
    const m = fitModel(S, d);
    const tOnWin = 12 * (r.RgOn + S.sw.Rgi + c.Rdrv) * S.sw.Ciss + 4 * d.tpl + 60e-9;
    const fr = 1 / (2 * Math.PI * Math.sqrt(S.layoutQ * 1.5e-9 * Math.max(S.sw.Coss, 10e-12)));
    const tauOn = (m.Cds0 + m.CgdHi) / (2 * m.K * Math.max(1, S.Von - S.sw.Vth));   // on-state channel time constant (explicit-RK4 stiffness)
    const dt = Math.max(0.5e-12, Math.min(100e-12, 1 / fr / 80, d.tpl / 300, 0.25 * tauOn));
    const tOn = 10e-9, tOff = tOn + tOnWin, tEnd = tOff + tOnWin * 1.3;
    const decim = Math.max(1, Math.round(tEnd / dt / 3000));
    const p = Object.assign(m, { Vbus: S.Vbus, IL: S.Ipk, Von: S.Von, Voff: S.Voff, RdrvOn: c.Rdrv, RdrvOff: c.RdrvOff, RgOn: r.RgOn, RgOff: r.RgOff, Lg: S.Lg, Ls: S.sw.kelvin ? 0.3e-9 : (S.tech === 'gan' ? 0.5e-9 : 4e-9), Ld: S.layoutQ * 1.5e-9, tOn, tOff, tEnd, dt, decim, Rloop: 0.5 });
    return G.switchSim(p);
  }

  /* ------------------------------------------------------------ rendering */
  let pend = null, state = null, sel = 0;
  function schedule() { clearTimeout(pend); pend = setTimeout(() => render(false), 120); }
  function render(keepSel) {
    const S = readState(); const d = analyse(S); const ev = evaluate(S, d);
    if (!keepSel) sel = 0;
    const c = ev.ok[Math.min(sel, ev.ok.length - 1)];
    $('IpkHint').textContent = `auto estimate: ${S.IpkAuto.toFixed(1)} A (k = ${S.topo.k} · P/V_bus${S.topo.n >= 6 ? ' per phase' : ''})`;
    state = { S, d, ev, c };
    const r = c ? design(S, d, c) : null; state.r = r;
    renderKPI(S, d, c, r); renderAlerts(d, ev);
    renderSummary(S, d, c, r); renderPareto(ev, c); renderRank(ev, c);
    if (c) { renderSchematic(S, d, c, r); renderCalc(S, d, c, r); renderPCB(S, d, c, r); renderThermal(S, d, c, r); renderBOM(S, d, c, r); }
    const wPanel = document.querySelector('.panel[data-tab="Waveforms"]');
    if (c && wPanel.classList.contains('on')) renderWave(S, d, c, r);
  }
  function kpi(k, v, s) { return `<div class="kpi"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${s || ''}</div></div>`; }
  function renderKPI(S, d, c, r) {
    $('kpis').innerHTML = kpi('Architecture', d.arch, d.archText) + kpi('Top driver', c ? c.dr.pn : '—', c ? `${c.dr.mk} · score ${(100 * c.score).toFixed(0)}` : 'no candidate')
      + kpi('R<sub>G,on</sub> / R<sub>G,off</sub>', r ? `${r.RgOn} / ${r.RgOff} Ω` : '—', `R<sub>G,int</sub> ${S.sw.Rgi} Ω · ζ ${r ? r.zeta.toFixed(2) : '—'}`)
      + kpi('Gate power / switch', E(d.Pg, 'W'), `${E(d.Qg, 'C')} × ${S.Von - S.Voff} V × ${E(S.fsw, 'Hz')}`)
      + kpi('Bias / switch', d.arch === 'HB' && r ? E(r.boot.Crec, 'F') : (c && c.bias ? c.bias.pn : (d.arch === 'LS' ? 'V_DD rail' : '—')), d.arch === 'HB' ? 'bootstrap capacitor' : (c && c.bias ? `${c.bias.rails}, C_iso ${c.bias.ciso} pF` : ''))
      + kpi('System driver cost', c ? '€ ' + (c.cost * S.topo.n).toFixed(1) : '—', `${S.topo.n} switches · est. P<sub>sw</sub> ${c ? E(c.Psw, 'W') : '—'}`);
  }
  function renderAlerts(d, ev) {
    let h = d.err.map(x => `<div class="al e">⛔ ${H(x)}</div>`).join('') + d.warn.map(x => `<div class="al w">⚠ ${H(x)}</div>`).join('') + d.info.map(x => `<div class="al i">ℹ ${H(x)}</div>`).join('');
    if (!ev.ok.length) h += `<div class="al e">⛔ No driver in the library meets all hard constraints. See “Driver ranking” for the reasons (e.g. add a booster stage for very large Q<sub>G</sub>, or relax a requirement).</div>`;
    $('alerts').innerHTML = h;
  }
  function renderSummary(S, d, c, r) {
    if (!c) { $('summary').innerHTML = '<p>No feasible driver.</p>'; return; }
    const rows = [['Converter', `${S.topo.name}, ${S.Vbus} V, ${E(S.P, 'W')}, ${E(S.fsw, 'Hz')}, ${S.topo.n} switches`],
      ['Switch', `${S.sw.pn} (${TECH[S.tech].name}), I<sub>pk</sub> ≈ ${S.Ipk.toFixed(1)} A`],
      ['Gate rails', `${S.Von} V / ${S.Voff} V (window ${S.sw.VgsMin} … ${S.sw.VgsMax} V)`],
      ['Driver', `<b>${c.dr.pn}</b> (${c.dr.mk}), ${c.dr.ch} ch, ${c.dr.isrc}/${c.dr.isnk} A, ${c.dr.tpd} ns, CMTI ${c.dr.cmti || '—'} V/ns, ${c.dr.iso} isolation`],
      ['R<sub>G</sub>', `on ${r.RgOn} Ω, off ${r.RgOff} Ω${r.steer ? ' (diode-steered)' : ' (split outputs)'}; I<sub>pk</sub> ${r.IpkOn.toFixed(1)}/${r.IpkOff.toFixed(1)} A`],
      ['Target edge', `${(S.dvdt / 1e9).toFixed(0)} V/ns → plateau ${E(d.tpl, 's')}, I<sub>G</sub> ≈ ${d.Ig.toFixed(2)} A`],
      ['Supply', d.arch === 'HB' ? `bootstrap C<sub>boot</sub> = ${E(r.boot.Crec, 'F')} (min ${E(r.boot.Cmin, 'F')}), ${r.Dboot}` : d.arch === 'ISO' ? `${c.bias.pn} (${c.bias.mk}) ${c.bias.rails}, ${c.bias.P} W, C<sub>iso</sub> ${c.bias.ciso} pF` : `local V<sub>DD</sub> = ${S.Von} V`],
      ['Protection', [d.needDesat ? (has(c.dr, 'D') ? 'DESAT ✓' : has(c.dr, 'O') ? 'shunt OCP ✓' : 'add external DESAT/OCP') : null, d.needClamp ? (has(c.dr, 'C') ? 'Miller clamp ✓' : (S.Voff < 0 ? 'negative bias instead of clamp' : 'add discrete clamp')) : null, has(c.dr, 'F') ? 'fault output ✓' : null].filter(Boolean).join(' · ') || 'UVLO only'],
      ['Driver T<sub>j</sub>', `${r.Tj.toFixed(0)} °C at T<sub>a</sub> = ${S.Ta} °C (θ<sub>JA</sub> ≈ ${c.dr.tja} K/W)`]];
    $('summary').innerHTML = `<table>${rows.map(([a, b]) => `<tr><th style="width:120px">${a}</th><td>${b}</td></tr>`).join('')}</table>`;
  }
  function renderPareto(ev, c) {
    const el = $('pareto'); if (!ev.ok.length) { el.innerHTML = ''; return; }
    if (!el.clientWidth) return;
    const xs = ev.ok.map(o => o.cost), ys = ev.ok.map(o => o.tech);
    const pts = ev.ok.map(o => ({ x: o.cost, y: o.tech, color: o === c ? '--accent' : (o.pareto ? '--c3' : '--muted'), r: o === c ? 8 : (o.pareto ? 6 : 4), text: (o.pareto || o === c) ? (o === c ? '★ ' : '') + o.dr.pn : '' }));
    const fr = ev.ok.filter(o => o.pareto).sort((a, b) => a.cost - b.cost);
    K.plot(el, { x: { min: 0, max: Math.max(...xs) * 1.15, label: 'driver cost per switch incl. bias (€)' }, y: { min: Math.max(0, Math.min(...ys) - 0.1), max: 1.05, label: 'technical score' },
      series: [{ x: fr.map(o => o.cost), y: fr.map(o => o.tech), color: '--c3', dash: '5 4', width: 1.5 }], points: pts, legend: false });
  }
  function pill(ok, t) { return `<span class="pill ${ok ? 'y' : ''}">${t}</span>`; }
  function renderRank(ev, c) {
    const bar = v => `<div class="bar"><i style="width:${(100 * v).toFixed(0)}%"></i></div>`;
    let h = `<tr><th>#</th><th>Driver</th><th>Type</th><th class="right">Src/Snk A</th><th class="right">t<sub>pd</sub></th><th class="right">CMTI</th><th>Features</th><th class="right">€/sw</th><th>Price</th><th>Perf</th><th>Eff</th><th>Size</th><th>Robust</th><th>Score</th></tr>`;
    ev.ok.forEach((o, i) => { const dr = o.dr;
      h += `<tr class="rank ${o === c ? 'sel' : ''}" data-i="${i}"><td>${i + 1}${o.pareto ? ' <span title="Pareto-optimal" style="color:var(--c3)">◆</span>' : ''}</td><td><b>${dr.pn}</b><br><span class="muted">${dr.mk} · ${dr.pkg}</span> <a href="https://www.mouser.com.tr/c/?q=${encodeURIComponent(dr.pn)}" target="_blank" title="search Mouser">↗</a></td>
      <td>${dr.cat}<br><span class="muted">${dr.iso}${dr.viso ? ' ' + dr.viso + ' kV' : ''}</span></td><td class="right mono">${dr.isrc}/${dr.isnk}</td><td class="right mono">${dr.tpd}</td><td class="right mono">${dr.cmti || '—'}</td>
      <td>${pill(has(dr, 'D'), 'DESAT')}${pill(has(dr, 'O'), 'OCP')}${pill(has(dr, 'C'), 'clamp')}${pill(has(dr, 'S') || has(dr, 'T'), 'soft-off')}${pill(has(dr, 'F'), 'fault')}${pill(has(dr, 'N'), '±V')}${pill(dr.aec, 'AEC')}</td>
      <td class="right mono">${o.cost.toFixed(2)}</td><td>${bar(o.s.price)}</td><td>${bar(o.s.perf)}</td><td>${bar(o.s.eff)}</td><td>${bar(o.s.size)}</td><td>${bar(o.s.robust)}</td><td class="mono"><b>${(100 * o.score).toFixed(0)}</b></td></tr>`; });
    ev.bad.forEach(o => { h += `<tr class="excl"><td>✕</td><td>${o.dr.pn}<br><span class="muted">${o.dr.mk}</span></td><td>${o.dr.cat}</td><td colspan="11">${H(o.why.join('; '))}</td></tr>`; });
    $('rank').innerHTML = h;
    $('rank').querySelectorAll('tr.rank').forEach(tr => tr.onclick = () => { sel = +tr.dataset.i; render(true); });
  }

  /* ---------- schematic */
  function renderSchematic(S, d, c, r) {
    const dr = c.dr, iso = d.arch === 'ISO', hb = d.arch === 'HB';
    const v = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" class="v" text-anchor="${a}">${t}</text>`;
    const t = (x, y, s, a = 'start', st = '') => `<text x="${x}" y="${y}" text-anchor="${a}" style="${st}">${s}</text>`;
    const R = (x, y, w = 50) => `<rect x="${x}" y="${y - 8}" width="${w}" height="16" class="w" fill="var(--paper)"/>`;
    const Cv = (x, y) => `<line class="w" x1="${x - 14}" y1="${y}" x2="${x + 14}" y2="${y}"/><line class="w" x1="${x - 14}" y1="${y + 8}" x2="${x + 14}" y2="${y + 8}"/>`;
    const fet = (x, y, lbl) => `<path class="w" d="M${x} ${y - 40} V${y - 18} M${x - 20} ${y - 22} V${y + 22} M${x - 14} ${y - 26} V${y + 26} M${x - 14} ${y - 18} H${x} M${x - 14} ${y + 18} H${x} V${y + 40}"/><text x="${x + 10}" y="${y + 5}" style="font-weight:700">${lbl}</text>`;
    let h = `<svg class="sch" viewBox="0 0 1100 520">`;
    if (iso) {
      h += `<rect x="20" y="150" width="130" height="90" rx="8" class="box"/>${t(85, 190, 'MCU / PWM', 'middle', 'font-weight:700')}${t(85, 212, '3.3/5 V', 'middle')}`;
      h += `<rect x="230" y="110" width="250" height="250" rx="10" class="box"/>${t(355, 140, dr.pn, 'middle', 'font-weight:700;font-size:15px')}${t(355, 160, `${dr.mk} · ${dr.iso} ${dr.viso || ''} kV · CMTI ${dr.cmti} V/ns`, 'middle', 'font-size:11px')}`;
      h += `<line x1="330" y1="170" x2="330" y2="360" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 5"/>${t(334, 352, 'isolation barrier', 'start', 'font-size:11px;fill:var(--accent)')}`;
      h += `<path class="w" d="M150 195 H230"/>${t(236, 200, 'IN', 'start', 'font-size:11px')}${t(236, 250, 'VCC1, GND1', 'start', 'font-size:11px')}${t(236, 290, has(dr, 'F') ? 'FLT/RDY →' : '', 'start', 'font-size:11px')}`;
      const pins = [['VDD', 150], [has(dr, 'P') ? 'OUTH' : 'OUT', 190], [has(dr, 'P') ? 'OUTL' : '', 230], [has(dr, 'C') ? 'CLAMP' : '', 265], [has(dr, 'D') ? 'DESAT' : (has(dr, 'O') ? 'OC' : ''), 300], [has(dr, 'N') ? 'VEE' : 'VSS', 335]];
      pins.forEach(([n, y]) => { if (n) h += t(474, y + 4, n, 'end', 'font-size:11px') + `<path class="w" d="M480 ${y} H520"/>`; });
      // bias supply
      h += `<rect x="520" y="20" width="200" height="60" rx="8" class="box"/>${t(620, 45, c.bias ? c.bias.pn : 'isolated DC/DC', 'middle', 'font-weight:700')}${t(620, 65, c.bias ? c.bias.rails + ', ' + c.bias.P + ' W' : '', 'middle', 'font-size:11px')}`;
      h += `<path class="w" d="M520 150 H560 V80"/>${t(566, 110, `+${S.Von} V`)}${Cv(600, 150)}<path class="w" d="M560 150 H600 M600 158 V175 H640"/>${v(616, 145, E(r.Cbyp, 'F'))}`;
      if (S.Voff < 0) h += `<path class="w" d="M520 335 H660 V80"/>${t(666, 300, `${S.Voff} V`)}`;
      // gate network
      h += R(560, 190) + v(560, 178, `R<tspan baseline-shift="sub" font-size="9">G,on</tspan> ${r.RgOn} Ω`) + `<path class="w" d="M610 190 H760"/>`;
      if (has(dr, 'P')) h += `<path class="w" d="M520 230 H560"/>` + R(560, 230) + v(560, 252, `R<tspan baseline-shift="sub" font-size="9">G,off</tspan> ${r.RgOff} Ω`) + `<path class="w" d="M610 230 H700 V190"/>`;
      else h += `<path class="w" d="M540 190 V230 H560"/>` + R(560, 230) + `<path class="w" d="M610 230 H640"/><path d="M640 222 V238 L656 230 Z" class="w"/><line class="w" x1="656" y1="222" x2="656" y2="238"/><path class="w" d="M656 230 H700 V190"/>` + v(560, 262, `R<tspan baseline-shift="sub" font-size="9">G,off</tspan> ${r.RgOff} Ω + Schottky`);
      if (has(dr, 'C')) h += `<path class="w" d="M520 265 H740 V190"/>${t(600, 280, 'clamp at the gate pin', 'start', 'font-size:11px')}`;
      if (r.Cblk) h += `<path class="w" d="M520 300 H600"/>` + R(600, 300, 40) + v(600, 290, '1 kΩ') + `<path class="w" d="M640 300 H690"/><path d="M690 292 V308 L706 300 Z" class="w"/><line class="w" x1="706" y1="292" x2="706" y2="308"/><path class="w" d="M706 300 H900 V90"/>` + v(714, 318, `${r.nDiode}× HV fast diode`) + Cv(580, 310) + v(520, 345, `C<tspan baseline-shift="sub" font-size="9">blk</tspan> ${E(r.Cblk, 'F')} C0G`);
      // device
      h += fet(900, 190, S.sw.pn) + `<path class="w" d="M880 190 H760"/><path class="w" d="M900 150 V60"/>${t(906, 70, 'D (to load / V_bus)')}`;
      h += `<path class="w" d="M900 230 V420 H520 V335"/>${t(906, 300, S.sw.kelvin ? 'Kelvin source' : 'source')}`;
      h += R(800, 300, 16).replace('width="16" height="16"', 'width="16" height="40"') ;
      h += `<path class="w" d="M808 190 V292 M808 332 V420"/>${v(820, 320, 'R_GS 10 kΩ')}`;
      if (S.tech === 'gan' || S.Von > S.sw.VgsMax - 3) h += `${t(760, 460, 'add a bidirectional TVS / Zener gate clamp (G–KS) at the device', 'start', 'font-size:12px;fill:var(--warn)')}`;
    } else {
      // HB or LS
      const hs = hb;
      h += `<rect x="20" y="200" width="130" height="80" rx="8" class="box"/>${t(85, 236, 'PWM', 'middle', 'font-weight:700')}${t(85, 258, hs ? 'HI / LI' : 'IN', 'middle')}`;
      h += `<rect x="260" y="120" width="220" height="260" rx="10" class="box"/>${t(370, 150, dr.pn, 'middle', 'font-weight:700;font-size:15px')}${t(370, 170, `${dr.mk} · ${dr.cat === 'GHB' ? 'GaN half-bridge' : (hs ? 'HVIC ' + dr.vwork + ' V' : 'low-side')}`, 'middle', 'font-size:11px')}`;
      h += `<path class="w" d="M150 240 H260"/>`;
      h += `<path class="w" d="M120 330 V420 H260"/>${t(100, 450, `V_DD = ${S.Von} V`)}` + Cv(200, 400) + v(214, 395, E(r.Cbyp, 'F'));
      if (hs) {
        h += t(474, 194, 'HB', 'end', 'font-size:11px') + t(474, 224, 'HO', 'end', 'font-size:11px') + t(474, 254, 'HS', 'end', 'font-size:11px') + t(474, 330, 'LO', 'end', 'font-size:11px');
        h += `<path class="w" d="M480 190 H540 V200"/>` + Cv(540, 208) + `<path class="w" d="M540 216 V250 H480"/>` + v(556, 214, `C<tspan baseline-shift="sub" font-size="9">boot</tspan> ${E(r.boot.Crec, 'F')}`);
        h += `<path class="w" d="M540 190 V100 H300 V120"/><path d="M400 92 V108 L384 100 Z" class="w"/><line class="w" x1="384" y1="92" x2="384" y2="108"/>${v(300, 90, r.Dboot)}`;
        h += `<path class="w" d="M480 220 H600"/>` + R(600, 220) + v(600, 208, `R<tspan baseline-shift="sub" font-size="9">G</tspan> ${r.RgOn}/${r.RgOff} Ω`) + `<path class="w" d="M650 220 H880"/>`;
        h += fet(900, 220, 'Q_H') + `<path class="w" d="M900 180 V60"/>${t(906, 70, `V_bus ${S.Vbus} V`)}<path class="w" d="M900 260 V280 H1000"/>${t(1006, 285, 'SW')}<path class="w" d="M540 250 V280 H900"/>`;
        h += `<path class="w" d="M480 330 H600"/>` + R(600, 330) + v(600, 318, `R<tspan baseline-shift="sub" font-size="9">G</tspan> ${r.RgOn}/${r.RgOff} Ω`) + `<path class="w" d="M650 330 H880"/>` + fet(900, 330, 'Q_L') + `<path class="w" d="M900 290 V280 M900 370 V470 H260 V420"/>`;
      } else {
        h += t(474, 244, 'OUT', 'end', 'font-size:11px') + `<path class="w" d="M480 240 H600"/>` + R(600, 240) + v(600, 228, `R<tspan baseline-shift="sub" font-size="9">G</tspan> ${r.RgOn}/${r.RgOff} Ω`) + `<path class="w" d="M650 240 H880"/>` + fet(900, 240, S.sw.pn) + `<path class="w" d="M900 200 V80"/>${t(906, 90, 'to inductor / transformer')}<path class="w" d="M900 280 V470 H260 V420"/>`;
      }
      h += `${t(560, 500, 'Place V_DD bypass and the gate loop within a few mm of the device; separate R_G,on/R_G,off with a Schottky if the driver has a single output.', 'start', 'font-size:12px;fill:var(--muted)')}`;
    }
    h += `</svg>`;
    $('sch').innerHTML = h.replace(/(V|R|I|C|Q)_(bus|DD|GS|H|L|G)/g, '$1<tspan baseline-shift="sub" font-size="9">$2</tspan>');
  }

  /* ---------- calculations */
  function tbl(rows) { return `<table>${rows.map(r => `<tr><td>${H(r[0])}</td><td class="mono right">${r[1]}</td><td class="muted">${H(r[2] || '')}</td></tr>`).join('')}</table>`; }
  function renderCalc(S, d, c, r) {
    const sw = S.sw;
    $('calcRg').innerHTML = tbl([['plateau time t_pl = V_bus/(dv/dt)', E(d.tpl, 's'), ''], ['plateau gate current I_G = Q_GD/t_pl', d.Ig.toFixed(2) + ' A', ''],
      ['R_G,tot,on = (V_on − V_pl)/I_G', d.RtotOn.toFixed(2) + ' Ω', d.dampLimited ? 'raised for damping' : ''], ['R_G,tot,off = (V_pl − V_off)/I_G', d.RtotOff.toFixed(2) + ' Ω', ''],
      ['driver R_OH / R_OL (≈ ΔV/I_pk)', c.Rdrv.toFixed(2) + ' / ' + c.RdrvOff.toFixed(2) + ' Ω', 'estimate'], ['R_G,int', sw.Rgi + ' Ω', ''],
      ['<b>R_G,on,ext (E24)</b>', '<b>' + r.RgOn + ' Ω</b>', ''], ['<b>R_G,off,ext (E24)</b>', '<b>' + r.RgOff + ' Ω</b>', r.steer ? 'via Schottky steering diode' : 'split output'],
      ['peak gate current on/off', r.IpkOn.toFixed(2) + ' / ' + r.IpkOff.toFixed(2) + ' A', `driver ${c.dr.isrc}/${c.dr.isnk} A`],
      ['gate loop L_G', E(S.Lg, 'H'), 'from layout choice'], ['critical R = 2√(L_G/C_iss)', d.Rcrit.toFixed(2) + ' Ω', ''], ['damping ζ', r.zeta.toFixed(2), r.zeta < 0.5 ? '⚠ under-damped' : 'OK'],
      ['R_G pulse energy per edge', E(r.PRpulse, 'J'), 'choose anti-surge'], ['R_G package', r.Rpkg, '']]);
    const b = r.boot;
    $('calcBias').innerHTML = d.arch === 'HB' ? tbl([['Q_G (at swing)', E(d.Qg, 'C'), ''], ['max on-time D_max/f_sw', E(b.ton, 's'), ''], ['total charge per cycle', E(b.Qtot, 'C'), 'Q_G + Q_LS + I·t_on'], ['allowed droop ΔV', b.dV.toFixed(2) + ' V', 'V_DD − V_F − UVLO − 1 V'], ['C_boot,min', E(b.Cmin, 'F'), ''], ['<b>C_boot (≥ 3× min, ≥ 10 C_G)</b>', '<b>' + E(b.Crec, 'F') + '</b>', 'X7R, ≥ 25 V'], ['bootstrap diode', r.Dboot, ''], ['R_boot', '2.2–10 Ω', 'limits first-charge current [SLUA887]'], ['V_DD bypass', E(Math.max(10 * b.Crec, 1e-6), 'F'), '≥ 10 × C_boot']])
      : d.arch === 'ISO' ? tbl([['gate power Q_G·ΔV·f', E(d.Pg, 'W'), ''], ['quiescent (≈ 3–4 mA·ΔV)', E(0.004 * (S.Von - S.Voff), 'W'), ''], ['required per channel (×2)', E(2 * (d.Pg + 0.004 * (S.Von - S.Voff)), 'W'), ''], ['<b>selected supply</b>', '<b>' + c.bias.pn + '</b>', c.bias.mk + ', ' + c.bias.rails + ', ' + c.bias.P + ' W'], ['isolation capacitance', c.bias.ciso + ' pF', 'i_CM = ' + E(c.bias.ciso * 1e-12 * S.dvdt, 'A') + ' per edge'], ['supplies in the converter', String(S.topo.hs + (S.topo.ls > 0 ? 1 : 0)), 'one per high-side + one shared low-side'], ['negative rail', S.Voff < 0 ? (has(c.dr, 'N') ? 'driver VEE pin' : 'Zener split (+/−) on the output side') : 'not used', '']])
      : tbl([['gate power Q_G·ΔV·f', E(d.Pg, 'W'), ''], ['V_DD bypass', E(r.Cbyp, 'F'), 'at the driver pins'], ['V_DD current', E(d.Pg / S.Von + 0.002, 'A'), 'average']]);
    $('calcXt').innerHTML = tbl([['dv/dt imposed by the other switch', (S.dvdt / 1e9).toFixed(0) + ' V/ns', ''], ['V_TH,min (hot)', S.sw.VthMin + ' V', ''], ['off-state v_GS peak, R_G,off path', d.xt.peak.toFixed(2) + ' V', 'transient model'], ['…with an active Miller clamp', d.xtC.peak.toFixed(2) + ' V', ''], ['analytic RC bound R·C_GD·dv/dt', d.xt.dVrc.toFixed(2) + ' V', '[SLUP170]'], ['capacitive-divider bound', d.xt.dVcap.toFixed(2) + ' V', 'V_bus·C_GD/C_iss'], ['margin to V_TH', d.xtMargin.toFixed(2) + ' V', d.xtMargin < 1 ? '⚠ low' : 'OK']]);
    const p = [['UVLO (driver output side)', c.dr.uvlo + ' V', `V_on = ${S.Von} V`], ['CMTI required (2 × dv/dt)', d.cmtiReq.toFixed(0) + ' V/ns', `driver: ${c.dr.cmti || '—'} V/ns`]];
    if (r.Cblk) p.push(['short-circuit withstand', E(S.sw.tsc || 10e-6, 's'), ''], ['DESAT blanking target (0.3·t_sc)', E(r.tblank, 's'), ''], ['C_blank = I_chg·t/V_DESAT (500 µA, 9 V)', E(r.Cblk, 'F'), 'C0G'], ['DESAT diodes in series', r.nDiode + ' × 1 kV fast', 'low C_j'], ['R_DESAT', '1 kΩ', 'limits diode current']);
    p.push(['Miller clamp', d.needClamp ? (has(c.dr, 'C') ? 'integrated' : (S.Voff < 0 ? 'negative rail instead' : 'add discrete PNP/MOSFET clamp')) : 'not required', ''], ['gate–source resistor', '10 kΩ', 'keeps gate off unpowered']);
    $('calcProt').innerHTML = tbl(p);
  }

  /* ---------- waveforms */
  function renderWave(S, d, c, r) {
    const w = simulate(S, d, r, c); const p = w.p_;
    const ns = t => t * 1e9;
    const draw = (el, t0, t1, title) => {
      const i0 = w.t.findIndex(t => t >= t0), i1 = w.t.findIndex(t => t >= t1);
      const sl = k => w[k].slice(i0, i1 < 0 ? undefined : i1); const x = sl('t').map(ns);
      K.plot(el, { title, x: { min: ns(t0), max: ns(t1), label: 'time (ns)' }, y: { min: Math.min(S.Voff - 2, -1), max: S.Von + 4, label: 'v_GS (V)', color: '--c1' }, y2: { min: -0.05 * S.Vbus, max: Math.max(S.Vbus * 1.3, Math.max(...sl('vds')) * 1.05), label: 'v_DS (V)', color: '--c2' },
        series: [{ x, y: sl('vgs'), color: '--c1', label: 'v_GS' }, { x, y: sl('vds'), color: '--c2', axis: 'y2', label: 'v_DS' }, { x, y: sl('id').map(v => v * S.Vbus / (S.Ipk * 1.6)), color: '--c3', axis: 'y2', label: 'i_D (scaled)', width: 1.6 }],
        hlines: [{ y: S.sw.VthMin, label: 'V_TH,min', color: '--c4' }, { y: S.sw.VgsMax, label: 'V_GS,max', color: '--bad' }] });
    };
    draw($('wOn'), p.tOn - 5e-9, p.tOff, 'Turn-on'); draw($('wOff'), p.tOff - 5e-9, p.tEnd, 'Turn-off');
    $('wRead').innerHTML = `E<sub>on</sub> ${E(w.Eon, 'J')} · E<sub>off</sub> ${E(w.Eoff, 'J')} · P<sub>sw</sub> ≈ ${E((S.topo.soft ? 0 : w.Eon) * S.fsw * S.topo.n + w.Eoff * S.fsw * S.topo.n, 'W')} for ${S.topo.n} switches · v<sub>DS</sub> peak ${w.vdsPeak.toFixed(0)} V · dv/dt on/off ${(w.dvdtOn / 1e9).toFixed(0)}/${(w.dvdtOff / 1e9).toFixed(0)} V/ns · v<sub>GS</sub> ${w.vgsMin.toFixed(1)}…${w.vgsMax.toFixed(1)} V · model fitted from Q<sub>GD</sub>, C<sub>iss</sub>, C<sub>rss</sub>, C<sub>oss</sub>, V<sub>TH</sub>, V<sub>pl</sub>; power loop ≈ ${(S.layoutQ * 1.5).toFixed(0)} nH, ${S.sw.kelvin ? 'Kelvin source' : 'shared source ≈ 4 nH'}. Indicative — confirm with a DPT.`;
  }

  /* ---------- PCB */
  const CREEP = [[50, 1.2], [100, 1.4], [160, 1.6], [200, 2.0], [250, 2.5], [320, 3.2], [400, 4.0], [500, 5.0], [630, 6.3], [800, 8.0], [1000, 10.0], [1250, 12.5], [1600, 16]];
  function creep(V) { for (const [v, mm] of CREEP) if (V <= v) return mm; return V / 100; }
  function renderPCB(S, d, c, r) {
    const Vw = S.Vbus; const basic = creep(Vw), reinf = 2 * basic;
    const need = d.isoMin === 'reinf' ? reinf : basic;
    const pkgCreep = /W|16|14|24|32|36|R16/.test(c.dr.pkg) ? 8 : 4;
    const L = [];
    L.push(`<b>Gate loop:</b> driver output, R<sub>G</sub>, gate and ${S.sw.kelvin ? 'Kelvin-source' : 'source'} return as a pair on adjacent layers; target L<sub>G</sub> ≤ ${S.tech === 'gan' ? '2' : '10'} nH (now assumed ${E(S.Lg, 'H')}).`);
    L.push(`<b>Power loop:</b> ceramic decoupling directly across the ${S.topo.bridge ? 'half-bridge' : 'switch + diode/transformer'}; return on the layer below (vertical loop) — target ≤ ${S.tech === 'gan' ? '1–2' : /sic/.test(S.tech) ? '5–10' : '15–20'} nH.`);
    if (!S.sw.kelvin) L.push('<b>No Kelvin pin:</b> take the gate return from the source pin root, not from the power plane; consider a 4-pin package.');
    L.push(`<b>Bypass:</b> ${E(r.Cbyp, 'F')} + 100 nF X7R on every driver rail${S.Voff < 0 ? ' including V<sub>EE</sub>' : ''}, ≤ 2 mm from the pins.`);
    if (d.arch === 'ISO') { L.push(`<b>Isolation:</b> working voltage ${Vw} V → creepage ≥ <b>${need.toFixed(1)} mm</b> (${d.isoMin}, PD2, MG III; IEC 60664-1 estimate). Package ${c.dr.pkg} gives ≈ ${pkgCreep} mm${pkgCreep < need ? ' — <b style="color:var(--bad)">insufficient, use a wide-body/stretched package or slot the board</b>' : ''}.`);
      L.push('<b>No copper under the isolator</b> on any layer; keep the output-side copper (switch-node potential) as small as possible: C<sub>par</sub>·dv/dt is injected into the barrier.'); L.push(`<b>Bias supply</b> next to the driver, C<sub>iso</sub> ${c.bias.ciso} pF; one supply per high-side switch.`); }
    if (d.arch === 'HB') { L.push('<b>Bootstrap:</b> C<sub>boot</sub> across HB–HS at the pins, D<sub>boot</sub> and R<sub>boot</sub> close; HS trace to the switch-node at the source of Q<sub>H</sub>, not through the power path.'); L.push(`<b>Negative HS spikes:</b> keep HS undershoot within the datasheet (−V<sub>S</sub> SOA); add a small R between HS and the switch node if needed [AN-978]. Spacing for ${Vw} V: ≥ ${basic.toFixed(1)} mm (functional).`); }
    if (r.Cblk) L.push('<b>DESAT:</b> blanking C at the DESAT pin referenced to the driver ground; HV diodes at the drain side; keep the DESAT trace away from the gate trace.');
    if (S.tech === 'gan') L.push('<b>GaN:</b> driver within 3–5 mm, 0402 R<sub>G</sub>, gate/return on L1/L2 with ≤ 0.1 mm dielectric; no vias in the gate loop if possible.');
    L.push('<b>Probing:</b> place a test point pair for v<sub>GS</sub> (spring-tip/MMCX) at the device for the DPT.');
    $('pcbList').innerHTML = `<ol class="chk2">${L.map(x => `<li>${x}</li>`).join('')}</ol>`;
    $('pcbStack').innerHTML = `<table><tr><th>Layer</th><th>Use (4-layer)</th></tr><tr><td>L1</td><td>devices, gate traces, driver outputs</td></tr><tr><td>L2</td><td>${S.sw.kelvin ? 'Kelvin-source' : 'source-referenced'} plane under the gate traces (flux cancellation, shield)</td></tr><tr><td>L3</td><td>power return (DC−) under the commutation loop</td></tr><tr><td>L4</td><td>DC+ / control-side ground (separated from L1–L3 output-side copper by the barrier)</td></tr></table>`;
    $('pcbSvg').innerHTML = `<svg class="sch" viewBox="0 0 520 250"><rect x="5" y="5" width="510" height="240" rx="12" fill="#2f6b3a" opacity=".15"/>
      <rect x="20" y="90" width="80" height="60" rx="6" class="box"/><text x="60" y="125" text-anchor="middle">MCU side</text>
      <line x1="125" y1="15" x2="125" y2="235" stroke="var(--accent)" stroke-dasharray="6 5"/><text x="130" y="30" style="font-size:11px;fill:var(--accent)">${d.arch === 'ISO' ? 'barrier ≥ ' + need.toFixed(1) + ' mm' : ''}</text>
      <rect x="140" y="95" width="70" height="50" rx="6" class="box"/><text x="175" y="125" text-anchor="middle" style="font-size:12px">${c.dr.pn.slice(0, 10)}</text>
      <rect x="225" y="108" width="30" height="14" fill="#555"/><text x="240" y="100" text-anchor="middle" style="font-size:11px">R_G</text>
      <rect x="290" y="80" width="80" height="80" rx="6" class="box"/><text x="330" y="125" text-anchor="middle">${S.sw.pkg.slice(0, 12) || 'switch'}</text>
      <rect x="400" y="80" width="40" height="80" rx="4" class="box"/><text x="420" y="175" text-anchor="middle" style="font-size:11px">C_dc</text>
      <path d="M210 115 H290 M210 130 H290" stroke="var(--c1)" stroke-width="4"/><text x="250" y="150" text-anchor="middle" style="font-size:11px;fill:var(--c1)">gate + return pair</text>
      <path d="M370 95 H400 M370 145 H400" stroke="var(--c2)" stroke-width="5"/><text x="455" y="70" text-anchor="middle" style="font-size:11px;fill:var(--c2)">power loop</text>
      <rect x="140" y="170" width="70" height="40" rx="6" class="box"/><text x="175" y="194" text-anchor="middle" style="font-size:11px">${d.arch === 'ISO' ? 'iso DC/DC' : d.arch === 'HB' ? 'C_boot/D_boot' : 'V_DD bypass'}</text></svg>`;
  }

  /* ---------- thermal */
  function boardThermal(o) {
    const NX = 80, NY = 50, dx = 1e-3; const Gs = 390 * 35e-6 * 2 * o.fill + 0.3 * 1.6e-3, Ga = 2 * o.h * dx * dx;
    const P = new Float64Array(NX * NY), T = new Float64Array(NX * NY);
    const add = (x0, y0, w, h, p) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) P[y * NX + x] += p / (w * h); };
    add(30, 22, 6, 5, o.Pdrv); add(44, 24, 2, 1, o.Pr);
    for (let it = 0; it < 900; it++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x; let s = 0, g = Ga; if (x) { s += T[i - 1]; g += Gs; } if (x < NX - 1) { s += T[i + 1]; g += Gs; } if (y) { s += T[i - NX]; g += Gs; } if (y < NY - 1) { s += T[i + NX]; g += Gs; } T[i] += 1.85 * ((Gs * s + P[i]) / g - T[i]); }
    let mx = 0; for (const v of T) mx = Math.max(mx, v);
    return { T, NX, NY, max: mx, drv: T[24 * NX + 33], rr: T[24 * NX + 44] };
  }
  function renderThermal(S, d, c, r) {
    const pd = r.pd;
    const PRext = pd.Pext;
    $('thTbl').innerHTML = tbl([['total gate-drive power per switch', E(pd.Ptot, 'W'), 'Q_G·ΔV·f_sw'], ['dissipated in the driver IC (per channel)', E(pd.Pdriver, 'W'), 'incl. quiescent'], ['in external R_G (on+off)', E(PRext, 'W'), r.Rpkg], ['inside the switch (R_G,int)', E(pd.Pint, 'W'), 'adds to device loss'],
      ['driver θ_JA (' + c.dr.pkg + ')', c.dr.tja + ' K/W', 'JEDEC board'], ['<b>driver T_j</b> (' + c.dr.ch + ' ch in package)', '<b>' + r.Tj.toFixed(0) + ' °C</b>', r.Tj > 125 ? '⚠ too hot: larger package, lower f_sw or move loss to R_G' : 'OK'],
      ['gate-drive loss, whole converter', E(pd.Ptot * S.topo.n, 'W'), S.topo.n + ' switches']]);
    const res = boardThermal({ Pdrv: pd.Pdriver * c.dr.ch, Pr: PRext, fill: 0.5, h: 12 });
    const cv = $('thMap'); const ctx = cv.getContext('2d'); cv.width = res.NX; cv.height = res.NY; const img = ctx.createImageData(res.NX, res.NY);
    for (let i = 0; i < res.T.length; i++) { const f = Math.min(1, res.T[i] / Math.max(1e-9, res.max)); img.data.set([255 * Math.min(1, 2 * f), 255 * (f < 0.5 ? 1.6 * f : 1.6 * (1 - f)), 255 * Math.max(0, 1 - 2 * f), 255], i * 4); }
    ctx.putImageData(img, 0, 0);
    $('thNote').innerHTML = `80 × 50 mm, 2 × 35 µm Cu at 50 % fill, still air (h = 12 W/m²K). Peak board rise +${res.max.toFixed(1)} K at T<sub>a</sub> = ${S.Ta} °C; driver footprint +${res.drv.toFixed(1)} K, R<sub>G</sub> +${res.rr.toFixed(1)} K. For a full 3-D model export the layout to ANSYS Icepak.`;
  }

  /* ---------- BOM */
  function bomRows(S, d, c, r) {
    const n = S.topo.n, rows = [];
    const add = (ref, part, val, qtyPerSw, unit, note) => rows.push({ ref, part, val, qty: Math.ceil(qtyPerSw * n), unit, note });
    add('U1', c.dr.pn + ' (' + c.dr.mk + ')', c.dr.pkg, 1 / c.dr.ch, c.dr.price, 'gate driver');
    add('R1', 'Thick-film anti-surge', r.RgOn + ' Ω, ' + r.Rpkg, 1, 0.05, 'R_G,on');
    add('R2', 'Thick-film anti-surge', r.RgOff + ' Ω, ' + r.Rpkg, 1, 0.05, 'R_G,off');
    if (r.steer) add('D1', 'Schottky 40 V, SOD-323', 'BAT46/BAS40-class', 1, 0.08, 'R_G,off steering');
    add('R3', 'Resistor 0603', '10 kΩ', 1, 0.01, 'gate–source pull-down');
    add('C1', 'MLCC X7R 50 V', E(r.Cbyp, 'F'), 1 + (S.Voff < 0 ? 1 : 0), 0.06, 'V_DD/V_EE bypass');
    add('C2', 'MLCC X7R 50 V', '100 nF', 1 + (S.Voff < 0 ? 1 : 0), 0.02, 'HF bypass');
    if (d.arch === 'HB') { add('C3', 'MLCC X7R 25 V', E(r.boot.Crec, 'F'), S.topo.hs / n, 0.08, 'bootstrap'); add('D2', r.Dboot, '', S.topo.hs / n, 0.25, 'bootstrap diode'); add('R4', 'Resistor 0805', '4.7 Ω', S.topo.hs / n, 0.02, 'bootstrap inrush'); }
    if (d.arch === 'ISO') { add('PS1', c.bias.pn + ' (' + c.bias.mk + ')', c.bias.rails + ', ' + c.bias.P + ' W', (S.topo.hs + (S.topo.ls > 0 ? 1 : 0)) / n, c.bias.price, 'isolated bias'); if (S.Voff < 0 && !has(c.dr, 'N')) add('Z1', 'Zener + resistor', `${-S.Voff} V split`, 1, 0.12, 'negative rail from single supply'); }
    if (r.Cblk) { add('D3', 'Fast HV diode 1 kV (e.g. US1M)', '', r.nDiode, 0.08, 'DESAT'); add('R5', 'Resistor 0805', '1 kΩ', 1, 0.02, 'DESAT series'); add('C4', 'MLCC C0G 50 V', E(r.Cblk, 'F'), 1, 0.04, 'DESAT blanking'); }
    if (d.needClamp && !has(c.dr, 'C') && S.Voff >= 0) add('Q1', 'Small PNP / N-MOSFET', 'Miller clamp', 1, 0.15, 'discrete clamp');
    if (S.tech === 'gan' || S.Von > S.sw.VgsMax - 3) add('D4', 'Bidirectional TVS / Zener', `${S.sw.VgsMax - 0.5} V`, 1, 0.1, 'gate clamp');
    return rows;
  }
  function renderBOM(S, d, c, r) {
    const rows = bomRows(S, d, c, r); let tot = 0;
    let h = `<table><tr><th>Ref</th><th>Part</th><th>Value</th><th class="right">Qty (converter)</th><th class="right">€/unit</th><th class="right">€ total</th><th>Function</th></tr>`;
    rows.forEach(x => { const t = x.qty * x.unit; tot += t; h += `<tr><td>${x.ref}</td><td>${H(x.part)}</td><td>${H(x.val)}</td><td class="right mono">${x.qty}</td><td class="right mono">${x.unit.toFixed(2)}</td><td class="right mono">${t.toFixed(2)}</td><td class="muted">${H(x.note)}</td></tr>`; });
    h += `<tr><th colspan="5">Total gate-drive BOM for ${S.topo.n} switches (indicative)</th><th class="right mono">€ ${tot.toFixed(2)}</th><th></th></tr></table>`;
    $('bom').innerHTML = h;
  }
  function exportCSV() {
    if (!state || !state.c) return; const { S, d, c, r } = state; const rows = bomRows(S, d, c, r);
    const csv = 'Ref,Part,Value,Qty,EUR_unit,Function\n' + rows.map(x => [x.ref, x.part, x.val, x.qty, x.unit, x.note].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `gate_drive_BOM_${c.dr.pn}.csv`; a.click();
  }

  window.GDStudio = { readState, analyse, evaluate, design, simulate, render };
  setupUI(); render(false);
})();
