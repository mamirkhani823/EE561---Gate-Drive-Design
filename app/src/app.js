/* app.js — Gate Driver Design Studio logic. Depends on GDSim (gdsim.js), Kit (kit.js), db.js. */
(function () {
  'use strict';
  const G = GDSim, K = Kit, E = G.eng, $ = id => document.getElementById(id);
  const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
  const e24 = x => { if (!(x > 0)) return 0; const d = Math.pow(10, Math.floor(Math.log10(x))); let best = E24[0] * d; for (const m of E24.concat([10])) if (Math.abs(m * d - x) < Math.abs(best - x)) best = m * d; return +best.toPrecision(3); };
  const H = s => K.hsub(s);
  const CUR = DRIVERS.map(r => ({ pn: r[0], mk: r[1], cat: r[2], ch: r[3], iso: r[4], viso: r[5], vwork: r[6], vddMax: r[7], vddMin: r[8], isrc: r[9], isnk: r[10], tpd: r[11], cmti: r[12], f: r[13], pkg: r[14], area: r[15], tja: r[16], price: r[17], aec: !!r[18], uvlo: r[19], src: 'C', inf: '' }));
  const curKeys = CUR.map(d => d.pn.toUpperCase());
  const CAT = (typeof CATALOG !== 'undefined' ? CATALOG : []).map(r => ({ pn: r[0], mk: r[1], cat: r[2], ch: r[3], iso: r[4], viso: r[5], vwork: r[6], vddMax: r[7], vddMin: r[8], isrc: r[9], isnk: r[10], tpd: r[11], cmti: r[12], f: r[13], pkg: r[14], area: r[15], tja: r[16], price: r[17], aec: !!r[18], uvlo: r[19], src: 'M', inf: r[20] }))
    .filter(d => !curKeys.some(k => d.pn.toUpperCase().startsWith(k)));
  const DRV = CUR.concat(CAT);
  const has = (d, c) => d.f.indexOf(c) >= 0;
  const ISO_RANK = { none: 0, func: 1, basic: 2, reinf: 3 };

  /* ------------------------------------------------------------ UI setup */
  const WEIGHTS = [['price', 'Price', 3], ['eff', 'Efficiency', 3], ['size', 'Size', 2]];
  function setupUI() {
    $('topo').innerHTML = Object.entries(TOPO).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join('');
    $('tech').innerHTML = Object.entries(TECH).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join('');
    $('weights').innerHTML = WEIGHTS.map(([k, n, v]) => `<div class="wt"><span>${n}</span><input type="range" min="0" max="5" step="1" value="${v}" id="w_${k}"><span class="mono" id="wv_${k}">${v}</span></div>`).join('');
    $('topo').value = 'hb'; $('tech').value = 'sic';
    fillDevices(); loadDevice();
    $('nCat').textContent = CAT.length; $('libInfo').innerHTML = `Libraries: ${CUR.length} curated drivers (data-sheet values) + ${CAT.length} Mouser catalogue drivers (captured ${typeof CATALOG_INFO !== 'undefined' ? CATALOG_INFO.captured : ''}; isolation, CMTI, delay, offset voltage and UVLO inferred from the part family), ${SWITCHES.length} switches, ${BIAS.length} bias supplies. Prices: indicative 1-pc EUR.`;
    document.querySelectorAll('aside input, aside select').forEach(e => e.addEventListener('input', ev => {
      if (/^w_/.test(ev.target.id)) { WEIGHTS.forEach(([k]) => $('wv_' + k).textContent = $('w_' + k).value); render(false); return; }
      if (ev.target.id === 'tech') { fillDevices(); loadDevice(); }
      else if (ev.target.id === 'dev') loadDevice();
      WEIGHTS.forEach(([k]) => $('wv_' + k).textContent = $('w_' + k).value);
      schedule();
    }));
    const tabs = Array.from(document.querySelectorAll('.panel')).map(p => p.dataset.tab);
    $('tabs').innerHTML = tabs.map((t, i) => `<button class="tab ${i ? '' : 'on'}" data-t="${t}">${t}</button>`).join('');
    document.querySelectorAll('.panel')[0].classList.add('on');
    $('bHelp').onclick = () => document.querySelector('.tab[data-t="Help"]').click();
    ['axX', 'axY'].forEach(id => $(id).onchange = () => render(true));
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
      req: { desat: $('rDesat').value, clamp: $('rClamp').value, soft: $('rSoft').checked, fault: $('rFault').checked, aec: $('rAec').checked }, w, useCat: $('useCat').checked, catPen: +$('catPen').value };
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
      else (severe ? d.err : d.warn).push(`dv/dt-induced turn-on risk (off-state v_GS ≈ ${xtC.peak.toFixed(1)} V with clamp vs V_TH,min ${sw.VthMin} V at ${(S.dvdt / 1e9).toFixed(0)} V/ns; partial shoot-through ≈ ${xtC.ishPeak.toFixed(1)} A).${alt} Options: more negative V_off, lower dv/dt, Kelvin-source package; verify the OFF-device gate in simulation (LTspice 03_crosstalk_miller_clamp.cir).`);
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
      if (dr.src === 'M' && !S.useCat) continue;
      if (dr.cat === '3PH' && S.topoKey !== 'inv3') continue;
      if (d.arch !== 'LS' && dr.vwork < S.Vbus) why.push(`${dr.cat.startsWith('ISO') ? 'working' : 'offset'} voltage ${dr.vwork} V < ${S.Vbus} V`);
      if (ISO_RANK[dr.iso] < ISO_RANK[d.isoMin]) why.push(`isolation ${dr.iso} < ${d.isoMin}`);
      if (dr.vddMax < dV) why.push(`output supply max ${dr.vddMax} V < swing ${dV} V`);
      if (dr.uvlo > S.Von - 0.8 && !(S.Voff < 0 && dr.uvlo <= dV - 0.8)) why.push(`UVLO ${dr.uvlo} V too high for V_on`);
      if (S.tech === 'gan' && dr.uvlo > 5) why.push('UVLO too high for a 5–6 V GaN gate');
      if (/sic|igbt/.test(S.tech) && S.Von >= 14 && dr.uvlo < 10) why.push(`UVLO ${dr.uvlo} V too low for ${S.tech === 'igbt' ? 'an IGBT' : 'SiC'} (device would run half-on below ≈ 10–12 V)`);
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
      // efficiency: estimated device switching loss with this driver (driver-limited plateau current) + driver quiescent loss
      const Rdrv = dV / Math.max(dr.isrc, 0.05), RdrvOff = dV / Math.max(dr.isnk, 0.05);
      const IgOn = Math.min(d.Ig, dr.isrc * 0.6), IgOff = Math.min(d.Ig, dr.isnk * 0.6);
      const tOn = sw.Qgd / IgOn, tOff = sw.Qgd / IgOff;
      const Esw = 0.5 * S.Vbus * S.Ipk * ((S.topo.soft ? 0 : tOn) + tOff) * 1.3;
      const Psw = Esw * S.fsw * S.topo.n + 0.003 * dV * S.topo.n;
      out.push({ dr, why, cost, area, Psw, Rdrv, RdrvOff, bias });
    }
    const ok = out.filter(o => !o.why.length);
    if (ok.length) {
      const cMin = Math.min(...ok.map(o => o.cost)), aMin = Math.min(...ok.map(o => o.area)), pMin = Math.min(...ok.map(o => o.Psw));
      const W = S.w, sumW = Math.max(1e-9, W.price + W.eff + W.size);
      ok.forEach(o => { o.s = { price: cMin / o.cost, eff: pMin / o.Psw, size: aMin / o.area };
        o.score = (W.price * o.s.price + W.eff * o.s.eff + W.size * o.s.size) / sumW * (o.dr.src === 'M' ? 1 - S.catPen : 1); });
      ok.sort((a, b) => b.score - a.score || (a.dr.src === 'C' ? -1 : 1));
      // Pareto front in all three objectives (independent of the weights)
      ok.forEach(o => o.pareto = !ok.some(q => q !== o && q.cost <= o.cost && q.Psw <= o.Psw && q.area <= o.area && (q.cost < o.cost || q.Psw < o.Psw || q.area < o.area)));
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
    if (c) { try { renderConverter(S, d, c, r); } catch (e) { console.error(e); } renderSchematic(S, d, c, r); renderCalc(S, d, c, r); renderPCB(S, d, c, r); renderThermal(S, d, c, r); renderBOM(S, d, c, r); }
    const wPanel = document.querySelector('.panel[data-tab="Waveforms"]');
    if (c && wPanel.classList.contains('on')) renderWave(S, d, c, r);
  }
  function kpi(k, v, s) { return `<div class="kpi"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${s || ''}</div></div>`; }
  function renderKPI(S, d, c, r) {
    $('kpis').innerHTML = kpi('Architecture', d.arch, d.archText) + kpi(sel ? 'Selected driver' : 'Top driver', c ? c.dr.pn : '—', c ? `${c.dr.mk} · score ${(100 * c.score).toFixed(0)}${c.dr.src === 'M' ? ' · catalogue' : ''}` : 'no candidate')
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
  const AX = { cost: ['driver cost per switch incl. bias (€)', o => o.cost], loss: ['est. loss: switching + driver, whole converter (W)', o => o.Psw], area: ['board area per switch (mm²)', o => o.area], score: ['weighted score (0–100)', o => 100 * o.score] };
  function scoreCol(v) { const a = [[31, 78, 156], [122, 63, 176], [200, 16, 46]]; const t = Math.max(0, Math.min(1, v)), k = t < 0.5 ? 0 : 1, f = t < 0.5 ? t * 2 : (t - 0.5) * 2; const c = a[k].map((x, i) => Math.round(x + (a[k + 1][i] - x) * f)); return `rgb(${c.join(',')})`; }
  function renderPareto(ev, c) {
    const el = $('pareto'); if (!ev.ok.length) { el.innerHTML = '<p class="muted">No feasible driver.</p>'; return; }
    if (!el.clientWidth) return;
    const kx = $('axX').value, ky = $('axY').value, fx = AX[kx][1], fy = AX[ky][1];
    const xs = ev.ok.map(fx), ys = ev.ok.map(fy);
    const pad = (lo, hi) => { const d = (hi - lo) || Math.abs(hi) || 1; return [Math.max(0, lo - 0.08 * d), hi + 0.12 * d]; };
    const q = (a, f) => { const b = a.slice().sort((u, v) => u - v); return b[Math.min(b.length - 1, Math.floor(f * (b.length - 1)))]; };
    const cap = a => { const hi = Math.max(...a), p = q(a, 0.85); return hi > 3 * p && a.length > 6 ? 1.6 * p : hi; };
    const xc = cap(xs), yc = cap(ys);
    const [x0, x1] = pad(Math.min(...xs), xc), [y0, y1] = pad(Math.min(...ys), yc);
    const fr = ev.ok.filter(o => o.pareto).sort((a, b) => fx(a) - fx(b));
    const P = K.plot(el, { x: { min: x0, max: x1, label: AX[kx][0] }, y: { min: y0, max: y1, label: AX[ky][0] }, series: kx !== 'score' && ky !== 'score' ? [{ x: fr.map(fx), y: fr.map(fy), color: '--c3', dash: '5 4', width: 1.5, label: 'Pareto front (price · loss · size)' }] : [], legend: kx !== 'score' && ky !== 'score' });
    const sMin = Math.min(...ev.ok.map(o => o.score)), sMax = Math.max(...ev.ok.map(o => o.score));
    const aMax = Math.max(...ev.ok.map(o => o.area));
    const order = ev.ok.map((o, i) => i).sort((a, b) => ev.ok[a].score - ev.ok[b].score);
    let nOut = 0;
    order.forEach(i => { const o = ev.ok[i]; const out = fx(o) > x1 || fy(o) > y1; if (out) nOut++;
      const cx = P.sx(Math.min(fx(o), x1)), cy = P.sy(Math.min(fy(o), y1));
      const r = 4 + 7 * Math.sqrt(o.area / aMax), isSel = o === c;
      const g = K.el('g', { class: 'pt', 'data-i': i, style: 'cursor:pointer' }, P.svg);
      K.el('circle', { cx, cy, r: r + (isSel ? 4 : 0), fill: isSel ? 'none' : scoreCol((o.score - sMin) / Math.max(1e-9, sMax - sMin)), 'fill-opacity': isSel ? 0 : 0.78, stroke: isSel ? 'var(--accent)' : (o.pareto ? 'var(--c3)' : 'var(--paper)'), 'stroke-width': isSel ? 3 : (o.pareto ? 2.2 : 1) }, g);
      if (isSel) K.el('circle', { cx, cy, r, fill: scoreCol((o.score - sMin) / Math.max(1e-9, sMax - sMin)) }, g);
      const t = K.el('title', {}, g); t.textContent = `${o.dr.pn} (${o.dr.mk})${o.dr.src === 'M' ? ' · catalogue' : ''}\n€${o.cost.toFixed(2)}/switch · ${E(o.Psw, 'W')} · ${o.area.toFixed(0)} mm² · score ${(100 * o.score).toFixed(0)}`;
      if (isSel || i === 0) { const tx = K.el('text', { x: cx + r + 6, y: cy - r - 2, style: 'font-weight:700;fill:var(--ink);font-size:12px' }, g); tx.textContent = (isSel ? '★ ' : '1st ') + o.dr.pn; }
      g.onclick = () => { sel = i; render(true); };
    });
    $('paretoNote').innerHTML = (nOut ? `${nOut} outlier(s) drawn at the edge of the chart (e.g. plug-and-play module drivers) · ` : '') + `${ev.ok.length} feasible drivers · colour = weighted score (<span style="color:${scoreCol(0)}">●</span> low → <span style="color:${scoreCol(1)}">●</span> high) · size = board area · green ring = Pareto-optimal · <b>click a point to select it</b>. Weights change the colours and the ranking, not the positions.`;
  }
  function pill(ok, t) { return `<span class="pill ${ok ? 'y' : ''}">${t}</span>`; }
  function renderRank(ev, c) {
    const bar = v => `<div class="bar"><i style="width:${(100 * v).toFixed(0)}%"></i></div>`;
    let h = `<tr><th>#</th><th>Driver</th><th>Type</th><th class="right">Src/Snk A</th><th class="right">t<sub>pd</sub></th><th class="right">CMTI</th><th>Features</th><th class="right">€/sw</th><th class="right">loss</th><th class="right">mm²</th><th>Price</th><th>Eff.</th><th>Size</th><th>Score</th></tr>`;
    ev.ok.forEach((o, i) => { const dr = o.dr;
      h += `<tr class="rank ${o === c ? 'sel' : ''}" data-i="${i}"><td>${i + 1}${o.pareto ? ' <span title="Pareto-optimal" style="color:var(--c3)">◆</span>' : ''}</td><td><b>${dr.pn}</b> ${dr.src === 'M' ? `<span class="pill" title="Mouser catalogue part — inferred: ${dr.inf}">catalogue</span>` : '<span class="pill y" title="curated: data-sheet values">curated</span>'}<br><span class="muted">${dr.mk} · ${dr.pkg}</span> <a href="https://www.mouser.com.tr/c/?q=${encodeURIComponent(dr.pn)}" target="_blank" title="search Mouser">↗</a></td>
      <td>${dr.cat}<br><span class="muted">${dr.iso}${dr.viso ? ' ' + dr.viso + ' kV' : ''}</span></td><td class="right mono">${dr.isrc}/${dr.isnk}</td><td class="right mono">${dr.tpd}</td><td class="right mono">${dr.cmti || '—'}</td>
      <td>${pill(has(dr, 'D'), 'DESAT')}${pill(has(dr, 'O'), 'OCP')}${pill(has(dr, 'C'), 'clamp')}${pill(has(dr, 'S') || has(dr, 'T'), 'soft-off')}${pill(has(dr, 'F'), 'fault')}${pill(has(dr, 'N'), '±V')}${pill(dr.aec, 'AEC')}</td>
      <td class="right mono">${o.cost.toFixed(2)}</td><td class="right mono">${E(o.Psw, 'W')}</td><td class="right mono">${o.area.toFixed(0)}</td><td>${bar(o.s.price)}</td><td>${bar(o.s.eff)}</td><td>${bar(o.s.size)}</td><td class="mono"><b>${(100 * o.score).toFixed(0)}</b></td></tr>`; });
    ev.bad.slice(0, 150).forEach(o => { h += `<tr class="excl"><td>✕</td><td>${o.dr.pn}<br><span class="muted">${o.dr.mk}${o.dr.src === 'M' ? ' · catalogue' : ''}</span></td><td>${o.dr.cat}</td><td colspan="11">${H(o.why.join('; '))}</td></tr>`; });
    if (ev.bad.length > 150) h += `<tr class="excl"><td></td><td colspan="13">… and ${ev.bad.length - 150} more excluded parts</td></tr>`;
    $('rank').innerHTML = h;
    $('rank').querySelectorAll('tr.rank').forEach(tr => tr.onclick = () => { sel = +tr.dataset.i; render(true); });
  }

  /* ---------- schematic (drawn with the deck's symbol library Sch) */
  /* ------------------------------------------------------------ whole converter: power stage + one driver per switch */
  function renderConverter(S, d, c, r) {
    const Y = window.Sch, W = Y.wire, L = Y.lbl, dr = c.dr, MU = 'var(--muted)', A2 = 'var(--accent2)';
    const key = S.topoKey, short = (dr.pn || 'driver').replace(/\s.*$/, '').slice(0, 12);
    let h = '', n = 0; const U = [];
    const T = 90, B = 450;                                    // DC rails
    const note = (x, y, t, o = {}) => L(x, y, t, Object.assign({ fs: 13, c: MU, m: false }, o));
    // ---- a switch with its own driver block. side: -1 driver on the left, +1 on the right
    function Q(x, y, name, hs, side = -1, o = {}) {
      const m = Y.nmos(x, y, { k: 1, flip: side > 0, body: S.tech !== 'igbt' && S.tech !== 'gan' ? undefined : false });
      let g = m.svg + (side < 0 ? L(x + 26, y - 30, name, { a: 'start', fs: 15, m: true }) : L(x - 32, y + 6, name, { a: 'end', fs: 15, m: true }));
      n++; const id = 'U' + n, bw = 80, bh = 42, gx = m.g[0], bx = side < 0 ? gx - 44 - bw : gx + 44, by = y - bh / 2;
      const kind = d.arch === 'ISO' || (d.arch === 'LS' && hs) ? 'ISO' : d.arch === 'HB' ? (hs ? 'HO' : 'LO') : 'LS';
      const col = kind === 'ISO' ? 'var(--c5)' : kind === 'HO' ? 'var(--c2)' : 'var(--c1)';
      g += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="${col}" fill-opacity=".08" stroke="${col}" stroke-width="1.5"/>`;
      if (kind === 'ISO') g += `<path d="M${side < 0 ? bx + 22 : bx + bw - 22} ${by + 3} V${by + bh - 3}" stroke="${col}" stroke-width="1.3" stroke-dasharray="3 3"/>`;
      g += L(bx + bw / 2 + (kind === 'ISO' ? (side < 0 ? 11 : -11) : 0), by + 17, id, { fs: 13, b: 1, m: false }) + L(bx + bw / 2 + (kind === 'ISO' ? (side < 0 ? 11 : -11) : 0), by + 33, kind === 'ISO' ? 'iso' : kind, { fs: 11, c: col, m: false });
      const ex = side < 0 ? bx + bw : bx;
      g += Y.res(ex, y, gx, y, '', '', 1);
      // gate return (Kelvin / source) — its own trace back to the driver reference
      const rx = side < 0 ? bx + bw - 10 : bx + 10;
      g += W([[rx, by + bh], [rx, m.s[1]], [x, m.s[1]]], { c: col, w: 1.3 }) + Y.dot(x, m.s[1]);
      g += note(side < 0 ? bx - 6 : bx + bw + 6, y + 5, 'PWM', { a: side < 0 ? 'end' : 'start', fs: 11 });
      h += g;
      U.push({ id, name, kind, hs });
      return m;
    }
    // a half-bridge leg between rails yt/yb; returns mid node
    function leg(x, names, side = -1, yt = T, yb = B) {
      const ym = (yt + yb) / 2, qh = Q(x, yt + (yb - yt) * 0.26, names[0], 1, side), ql = Q(x, yt + (yb - yt) * 0.74, names[1], 0, side);
      h += W([[x, yt], [x, qh.d[1]]]) + W([[x, qh.s[1]], [x, ql.d[1]]]) + W([[x, ql.s[1]], [x, yb]]) + Y.dot(x, yt) + Y.dot(x, yb);
      return { x, ym, qh, ql };
    }
    const vin = (x, lab = 'V_in') => Y.vsrc(x, T, B, lab, -1, 'dc');
    const ac = (x, y1, y2, lab = 'v_ac') => { const m = (y1 + y2) / 2; return W([[x, y1], [x, m - 18]]) + W([[x, m + 18], [x, y2]]) + `<circle cx="${x}" cy="${m}" r="18" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/><path d="M${x - 10} ${m} c3 -9 7 -9 10 0 s7 9 10 0" fill="none" stroke="var(--ink)" stroke-width="1.5"/>` + L(x - 26, m + 5, lab, { a: 'end', m: true }); };
    const capV = (x, y1, y2, lab, side = 1) => { const m = (y1 + y2) / 2; return W([[x, y1], [x, m - 14]]) + Y.cap(x, m - 14, x, m + 14 - 6, lab, '', side) + W([[x, m + 8], [x, y2]]); };
    const loadV = (x, y1, y2, lab = 'R_L') => { const m = (y1 + y2) / 2; return W([[x, y1], [x, m - 25]]) + Y.res(x, m - 25, x, m + 25, lab, '', 1) + W([[x, m + 25], [x, y2]]); };
    const hop = (x, y) => `<path d="M${x - 7} ${y} a7 7 0 0 1 14 0" fill="none" stroke="var(--ink)" stroke-width="1.7"/>`;   // horizontal wire jumps a vertical one
    const vhop = (x, y) => `<path d="M${x} ${y + 7} a7 7 0 0 1 0 -14" fill="none" stroke="var(--ink)" stroke-width="1.7"/>`;
    // transformer: vertical windings at x-14 / x+14 between y1, y2, dots at the top
    const xfmr = (x, y1, y2, lab = 'T', fly) => W([[x - 14, y1], [x - 14, y1 + 10]]) + Y.ind(x - 14, y1 + 10, x - 14, y2 - 10, '', '', -1) + W([[x - 14, y2 - 10], [x - 14, y2]]) + W([[x + 14, y1], [x + 14, y1 + 10]]) + Y.ind(x + 14, y2 - 10, x + 14, y1 + 10, '', '', 1) + W([[x + 14, y2 - 10], [x + 14, y2]]) +
      `<path d="M${x - 3} ${y1 + 8} V${y2 - 8} M${x + 3} ${y1 + 8} V${y2 - 8}" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${x - 24}" cy="${y1 + 12}" r="2.6" fill="var(--ink)"/><circle cx="${x + 24}" cy="${fly ? y2 - 12 : y1 + 12}" r="2.6" fill="var(--ink)"/>` + L(x, y1 - 8, lab, { m: true, fs: 15 });
    // diode-bridge rectifier + output filter on the secondary (two terminals at (x0,ya),(x0,yb))
    function rectOut(x0, ya, yb, xo) {
      const xa = x0 + 40, xb = x0 + 110, yt = ya - 60, ybt = yb + 60;
      let g = W([[x0, ya], [xa, ya]]) + W([[x0, yb], [xa - 7, yb]]) + hop(xa, yb) + W([[xa + 7, yb], [xb, yb]]);
      g += Y.diode(xa, ya, xa, yt, '', '', 1) + Y.diode(xa, ybt, xa, ya, '', '', 1) + Y.diode(xb, yb, xb, yt, '', '', 1) + Y.diode(xb, ybt, xb, yb, '', '', 1);
      g += Y.dot(xa, ya) + Y.dot(xb, yb) + Y.dot(xb, yt) + Y.dot(xb, ybt) + W([[xa, yt], [xb + 20, yt]]) + Y.ind(xb + 20, yt, xb + 90, yt, 'L_o', '', 1) + W([[xb + 90, yt], [xo + 60, yt]]) + W([[xa, ybt], [xo + 60, ybt]]);
      g += capV(xo, yt, ybt, 'C_o') + loadV(xo + 60, yt, ybt, 'R_L') + Y.dot(xo, yt) + Y.dot(xo, ybt) + note(xa - 8, ybt + 22, 'diode bridge', { a: 'start', fs: 11 });
      return g;
    }
    let title = TOPO[key].name, vb = [1200, 540], foot = '';
    if (key === 'buck') {
      h += vin(60) + capV(150, T, B, 'C_in') + W([[60, T], [420, T]]) + W([[60, B], [800, B]]);
      const g = leg(420, ['Q_1', 'Q_2']);
      h += W([[420, g.ym], [520, g.ym]]) + Y.dot(420, g.ym) + note(430, g.ym - 8, 'SW', { a: 'start' }) + Y.ind(520, g.ym, 600, g.ym, 'L', '', 1) + W([[600, g.ym], [800, g.ym]]) + capV(680, g.ym, B, 'C_o') + loadV(800, g.ym, B) + Y.dot(680, g.ym) + Y.dot(680, B);
      vb = [880, 520];
    } else if (key === 'boost' || key === 'flyback') {
      h += vin(60) + capV(150, T, B, 'C_in') + W([[60, T], [150, T]]) + W([[60, B], [440, B]]) + Y.dot(150, T) + Y.dot(150, B);
      const q = Q(440, 340, 'Q_1', 0);
      h += W([[440, q.s[1]], [440, B]]);
      if (key === 'boost') {
        h += W([[150, T], [220, T]]) + Y.ind(220, T, 320, T, 'L', '', 1) + W([[320, T], [500, T]]) + W([[440, T], [440, q.d[1]]]) + Y.dot(440, T) + Y.diode(500, T, 580, T, 'D', '', 1) + W([[580, T], [800, T]]) + capV(680, T, B, 'C_o') + loadV(800, T, B) + W([[440, B], [800, B]]) + Y.dot(680, T) + Y.dot(680, B);
        vb = [880, 520];
      } else {
        h += W([[150, T], [526, T]]) + xfmr(540, T, 250, 'T  n:1', 1) + W([[526, 250], [360, 250]]) + W([[440, 250], [440, q.d[1]]]) + Y.dot(440, 250);
        // RCD clamp across the primary
        h += W([[360, T], [360, 120]]) + Y.dot(360, T) + note(352, 108, 'RCD clamp', { a: 'end', fs: 11 }) + Y.cap(330, 120, 330, 160, '', '', -1) + Y.res(390, 120, 390, 160, '', '', 1) + W([[330, 120], [390, 120]]) + W([[330, 160], [390, 160]]) + Y.diode(360, 250, 360, 160, '', '', -1) + Y.dot(360, 250) + Y.dot(360, 160);
        h += W([[554, T], [600, T]]) + Y.diode(600, T, 680, T, 'D_o', '', 1) + W([[680, T], [840, T]]) + W([[554, 250], [554, 300], [840, 300]]) + capV(740, T, 300, 'C_o') + loadV(840, T, 300) + Y.dot(740, T) + Y.dot(740, 300);
        foot = 'secondary ground is isolated from the primary ground';
        vb = [920, 520];
      }
    } else if (key === 'forward') {
      h += Y.vsrc(40, T, 470, 'V_in', -1, 'dc') + capV(110, T, 470, 'C_in') + W([[40, T], [380, T]]) + W([[40, 470], [420, 470]]) + Y.dot(110, T) + Y.dot(110, 470);
      const q1 = Q(300, 170, 'Q_1', 1), q2 = Q(420, 400, 'Q_2', 0);
      h += W([[300, T], [300, q1.d[1]]]) + W([[300, q1.s[1]], [300, 240]]) + W([[230, 240], [373, 240]]) + hop(380, 240) + W([[387, 240], [486, 240]]);
      h += W([[380, 340], [486, 340]]) + W([[420, 340], [420, q2.d[1]]]) + W([[420, q2.s[1]], [420, 470]]) + xfmr(500, 240, 340, 'T');
      h += Y.diode(230, 470, 230, 240, 'D_1', '', -1) + Y.dot(300, 240) + Y.dot(230, 470) + Y.dot(420, 340) + Y.diode(380, 340, 380, T, 'D_2', '', -1) + Y.dot(380, T);
      h += W([[514, 240], [560, 240]]) + Y.diode(560, 240, 630, 240, 'D_3', '', 1) + W([[630, 240], [700, 240]]) + Y.diode(680, 390, 680, 240, 'D_4', '', -1) + Y.dot(680, 240) + Y.ind(700, 240, 780, 240, 'L_o', '', 1) + W([[780, 240], [940, 240]]) + W([[514, 340], [514, 390], [940, 390]]) + capV(840, 240, 390, 'C_o') + loadV(940, 240, 390) + Y.dot(840, 240) + Y.dot(840, 390) + Y.dot(680, 390);
      vb = [1010, 520];
    } else if (key === 'hb' || key === 'llc') {
      h += vin(60) + W([[60, T], [400, T]]) + W([[60, B], [400, B]]);
      const g = leg(400, ['Q_1', 'Q_2']);
      h += Y.dot(400, g.ym) + note(410, g.ym - 10, 'SW', { a: 'start' });
      if (key === 'hb') {
        h += W([[400, T], [800, T]]) + W([[400, B], [800, B]]) + capV(800, T, g.ym, 'C_1') + capV(800, g.ym, B, 'C_2') + Y.dot(800, g.ym);
        h += W([[400, g.ym], [470, g.ym]]) + Y.ind(470, g.ym, 550, g.ym, 'L', '', 1) + W([[550, g.ym], [600, g.ym]]) + Y.res(600, g.ym, 680, g.ym, 'load', '', 1) + W([[680, g.ym], [800, g.ym]]);
        foot = 'load (or transformer primary) between the switch node and the split-capacitor mid-point';
        vb = [880, 520];
      } else {
        h += W([[400, g.ym], [460, g.ym]]) + Y.cap(460, g.ym, 500, g.ym, 'C_r', '', 1) + W([[500, g.ym], [520, g.ym]]) + Y.ind(520, g.ym, 590, g.ym, 'L_r', '', 1) + W([[590, g.ym], [636, g.ym]]) + xfmr(650, g.ym, g.ym + 110, 'T (L_m)') + W([[636, g.ym + 110], [636, B], [400, B]]);
        h += rectOut(664, g.ym, g.ym + 110, 960);
        vb = [1080, 540];
      }
    } else if (key === 'fb' || key === 'psfb' || key === 'dab') {
      const dab = key === 'dab';
      const xA = dab ? 320 : 360, xB = dab ? 540 : 580;
      h += vin(dab ? 50 : 60) + capV(dab ? 120 : 150, T, B, 'C_in') + W([[dab ? 50 : 60, T], [xB, T]]) + W([[dab ? 50 : 60, B], [xB, B]]) + Y.dot(dab ? 120 : 150, T) + Y.dot(dab ? 120 : 150, B);
      const a = leg(xA, ['Q_1', 'Q_2']), b = leg(xB, ['Q_3', 'Q_4']);
      const ya = a.ym - 40, yb = b.ym + 40;
      h += Y.dot(xA, ya) + Y.dot(xB, yb) + W([[xA, ya], [xB - 7, ya]]) + hop(xB, ya) + W([[xB + 7, ya], [xB + 60, ya]]) + W([[xB, yb], [xB + 60, yb]]);
      if (key === 'fb') {
        h += W([[xB + 60, ya], [xB + 90, ya]]) + Y.ind(xB + 90, ya, xB + 170, ya, 'L', '', 1) + W([[xB + 170, ya], [xB + 200, ya]]) + Y.res(xB + 200, ya, xB + 200, yb, 'load', '', 1) + W([[xB + 60, yb], [xB + 200, yb]]);
        vb = [xB + 290, 520];
      } else {
        h += W([[xB + 60, ya], [xB + 80, ya]]) + Y.ind(xB + 80, ya, xB + 150, ya, dab ? 'L_k' : 'L_r', '', 1) + W([[xB + 150, ya], [xB + 186, ya]]) + W([[xB + 60, yb], [xB + 186, yb]]) + xfmr(xB + 200, ya, yb, 'T');
        if (!dab) { h += rectOut(xB + 214, ya, yb, xB + 520); vb = [xB + 640, 540]; }
        else {
          const xC = xB + 380, xD = xB + 600;  // secondary bridge, drivers on the right
          const cc = leg(xC, ['Q_5', 'Q_6'], 1), dd = leg(xD, ['Q_7', 'Q_8'], 1);
          h += W([[xC, T], [xD, T]]) + W([[xC, B], [xD, B]]);
          h += W([[xB + 214, ya], [xC - 7, ya]]) + hop(xC, ya) + W([[xC + 7, ya], [xD, ya]]) + Y.dot(xD, ya) + W([[xB + 214, yb], [xC, yb]]) + Y.dot(xC, yb);
          h += W([[xD, T], [xD + 160, T]]) + W([[xD, B], [xD + 160, B]]) + capV(xD + 160, T, B, 'C_2') + note(xD + 175, T + 20, 'V_2', { a: 'start', m: true, fs: 15, c: 'var(--ink)' });
          vb = [xD + 230, 540];
        }
      }
    } else if (key === 'tppfc') {
      h += ac(90, 270, 490) + W([[90, 270], [150, 270]]) + Y.ind(150, 270, 240, 270, 'L', '', 1) + W([[240, 270], [400, 270]]);
      leg(400, ['Q_1', 'Q_2']); leg(600, ['Q_3', 'Q_4'], 1);
      h += Y.dot(400, 270) + W([[400, T], [600, T]]) + W([[400, B], [600, B]]) + W([[90, 490], [560, 490], [560, B + 7]]) + vhop(560, B) + W([[560, B - 7], [560, 300], [600, 300]]) + Y.dot(600, 300);
      h += W([[600, T], [900, T]]) + W([[600, B], [900, B]]) + capV(800, T, B, 'C_o') + loadV(900, T, B) + Y.dot(800, T) + Y.dot(800, B);
      foot = 'Q_1/Q_2: fast (switching-frequency) leg · Q_3/Q_4: slow line-frequency leg';
      vb = [980, 540];
    } else if (key === 'inv3') {
      h += vin(50) + capV(120, T, B, 'C_dc') + W([[50, T], [790, T]]) + W([[50, B], [790, B]]);
      const xs = [330, 560, 790], ys = [248, 270, 292], ph = ['a', 'b', 'c'];
      xs.forEach((x, i) => { leg(x, ['Q_' + (2 * i + 1), 'Q_' + (2 * i + 2)]); });
      xs.forEach((x, i) => {
        let w = [[x, ys[i]]]; h += Y.dot(x, ys[i]);
        let px = x;
        xs.slice(i + 1).forEach(xx => { h += W([[px, ys[i]], [xx - 7, ys[i]]]) + hop(xx, ys[i]); px = xx + 7; });
        h += W([[px, ys[i]], [880, ys[i]]]) + Y.ind(880, ys[i], 950, ys[i], '', '', 1) + W([[950, ys[i]], [990, ys[i]]]) + note(870, ys[i] - 6, ph[i], { a: 'end', m: true, fs: 14 });
      });
      h += W([[990, ys[0]], [990, ys[2]]]) + Y.dot(990, ys[1]) + note(1000, ys[1] + 5, 'motor (star)', { a: 'start' });
      vb = [1100, 520];
    } else if (key === 'npc') {
      const x = 540, yN = 270;
      h += Y.vsrc(60, T - 20, B + 20, 'V_dc', -1, 'dc') + W([[60, T - 20], [x, T - 20]]) + W([[60, B + 20], [x, B + 20]]) + capV(220, T - 20, yN, 'C_1') + capV(220, yN, B + 20, 'C_2') + Y.dot(220, T - 20) + Y.dot(220, B + 20);
      const ys = [128, 214, 326, 412], q = ys.map((y, i) => Q(x, y, 'Q_' + (i + 1), i < 2 ? 1 : 0, 1));
      h += W([[x, T - 20], [x, q[0].d[1]]]) + W([[x, q[0].s[1]], [x, q[1].d[1]]]) + W([[x, q[1].s[1]], [x, q[2].d[1]]]) + W([[x, q[2].s[1]], [x, q[3].d[1]]]) + W([[x, q[3].s[1]], [x, B + 20]]);
      const y12 = (q[0].s[1] + q[1].d[1]) / 2, y34 = (q[2].s[1] + q[3].d[1]) / 2;
      h += W([[220, yN], [440, yN]]) + Y.dot(220, yN) + Y.dot(440, yN) + note(230, yN - 8, 'N', { a: 'start', m: true, c: 'var(--ink)' });
      h += Y.diode(440, yN, 440, y12, 'D_5', '', -1) + W([[440, y12], [x, y12]]) + Y.dot(x, y12) + Y.diode(440, y34, 440, yN, 'D_6', '', -1) + W([[440, y34], [x, y34]]) + Y.dot(x, y34);
      h += Y.dot(x, yN) + W([[x, yN], [700, yN]]) + Y.ind(700, yN, 780, yN, 'L_f', '', 1) + W([[780, yN], [830, yN]]) + note(840, yN + 5, 'phase a (×3)', { a: 'start' });
      foot = 'one phase shown; the other two phases are identical (12 drivers in total)';
      vb = [960, 540];
    } else if (key === 'vienna') {
      const xn = 800, xc = 860, xl = 960;
      h += ac(80, 270, 490) + W([[80, 270], [140, 270]]) + Y.ind(140, 270, 220, 270, 'L', '', 1) + W([[220, 270], [300, 270]]) + Y.dot(300, 270);
      h += W([[80, 490], [xn, 490], [xn, B + 7]]) + vhop(xn, B) + W([[xn, B - 7], [xn, 270], [xc, 270]]);
      h += Y.diode(300, 270, 300, T, 'D_1', '', -1) + Y.diode(300, B, 300, 270, 'D_2', '', -1) + W([[300, T], [xl, T]]) + W([[300, B], [xl, B]]);
      const qa = Q(480, 190, 'Q_1a', 0, 1);
      const qb = Y.nmos(480, 350, { k: 1, flip: true });
      h += `<g transform="translate(0 700) scale(1 -1)">${qb.svg}</g>` + L(448, 356, 'Q_1b', { a: 'end', fs: 15, m: true });
      h += W([[300, 270], [400, 270], [400, 130], [480, 130], [480, qa.d[1]]]) + W([[480, qa.s[1]], [480, 700 - qb.s[1]]]);
      h += Y.res(554, 350, qb.g[0], 350, '', '', 1) + W([[554, 350], [594, 350], [594, 211]]);
      h += W([[480, 700 - qb.d[1]], [480, 420], [xn, 420]]) + Y.dot(xn, 420);
      h += capV(xc, T, 270, 'C_1') + capV(xc, 270, B, 'C_2') + Y.dot(xc, T) + Y.dot(xc, B) + Y.dot(xc, 270) + loadV(xl, T, B) + note(xc - 12, 262, 'N', { a: 'end', m: true, c: 'var(--ink)' });
      foot = 'one phase shown (×3) · back-to-back switch Q_1a/Q_1b with a common source; both gates are driven by the same isolated driver U1';
      vb = [1040, 540];
    }
    const kindTxt = { ISO: 'isolated driver + isolated bias', HO: 'high-side (bootstrap) channel', LO: 'low-side channel', LS: 'low-side driver' };
    const sup = k => k === 'ISO' ? (c.bias ? `${c.bias.pn}${/any/.test(c.bias.rails || '') ? '' : ' ' + c.bias.rails}, isolated` : 'isolated DC/DC') : k === 'HO' ? `bootstrap ${E(r.boot.Crec, 'F')}` : `V_DD ${S.Von} V`;
    const shared = d.arch === 'HB' ? ' (one dual-channel IC per leg)' : '';
    $('conv').innerHTML = `<div class="conv-h"><b>${H(title)}</b> · ${U.length} switch${U.length > 1 ? 'es' : ''} · ${H(d.archText)}${shared} · ${H(dr.pn)}</div>` + Y.svg(vb[0] + 50, vb[1], h, { mh: '620px', x0: -50 }) +
      (foot ? `<div class="muted small">${H(foot)}</div>` : '') +
      `<table class="conv-t"><tr><th>block</th><th>switch</th><th>channel</th><th>driver</th><th>supply</th><th>R<sub>G,on</sub> / R<sub>G,off</sub></th></tr>${U.map(u => `<tr><td><b>${u.id}</b></td><td>${Kit.hsub(u.name)}</td><td>${kindTxt[u.kind]}</td><td>${H(dr.pn)}</td><td>${Kit.hsub(sup(u.kind))}</td><td class="mono">${r.RgOn} / ${r.RgOff} Ω</td></tr>`).join('')}</table>`;
  }

  function renderSchematic(S, d, c, r) {
    const Y = window.Sch, W = Y.wire, L = Y.lbl, dr = c.dr;
    const val = (x, y, t, a = 'middle') => L(x, y, t, { a, fs: 14, b: 1, c: 'var(--accent2)' });
    const pin = (x, y, n, a) => L(x, y + 5, n, { a, fs: 12, c: 'var(--muted)' });
    const net = (x, y, t, dir = 1) => `<path d="M${x} ${y} l${8 * dir} -8 h${(t.length * 7 + 10) * dir} v16 h${-(t.length * 7 + 10) * dir} Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="1.4"/>` + L(x + dir * (t.length * 3.5 + 13), y + 5, t, { fs: 12, b: 1 });
    const gateNet = (x0, y, xg, two) => {   // R_G,on / R_G,off network from (x0,y) to gate x
      let h = '';
      if (two) { h += Y.res(x0 + 20, y - 18, x0 + 80, y - 18, '', '', 1) + Y.res(x0 + 20, y + 18, x0 + 80, y + 18, '', '', -1) + W([[x0, y - 18], [x0 + 20, y - 18]]) + W([[x0, y + 18], [x0 + 20, y + 18]]); }
      else { h += W([[x0, y], [x0 + 10, y], [x0 + 10, y - 18], [x0 + 20, y - 18]]) + Y.res(x0 + 20, y - 18, x0 + 80, y - 18, '', '', 1) + W([[x0 + 10, y], [x0 + 10, y + 18], [x0 + 14, y + 18]]) + Y.diode(x0 + 44, y + 18, x0 + 14, y + 18, '', '', 1) + Y.res(x0 + 44, y + 18, x0 + 84, y + 18, '', '', -1) + Y.dot(x0 + 10, y); }
      h += W([[x0 + (two ? 80 : 80), y - 18], [x0 + 100, y - 18], [x0 + 100, y + 18], [x0 + (two ? 80 : 84), y + 18]]) + W([[x0 + 100, y], [xg, y]]) + Y.dot(x0 + 100, y);
      h += val(x0 + 50, y - 36, `R_G,on ${r.RgOn} Ω`) + val(x0 + 52, y + 54, `R_G,off ${r.RgOff} Ω${two ? '' : ' + D'}`);
      return h;
    };
    let h = '';
    if (d.arch === 'ISO') {
      const m = Y.nmos(880, 230, { k: 1.4, body: S.tech !== 'gan' && S.tech !== 'igbt' }), split = has(dr, 'P');
      h += Y.box(20, 175, 130, 90, '', {}) + L(85, 212, 'MCU / PWM', { b: 1, fs: 15 }) + L(85, 236, '3.3 / 5 V', { fs: 13, c: 'var(--muted)' });
      h += `<rect x="220" y="90" width="250" height="330" rx="12" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/><rect x="313" y="94" width="14" height="322" fill="var(--c5)" opacity=".15"/><path d="M320 94 V416" stroke="var(--c5)" stroke-width="2" stroke-dasharray="7 5"/>`;
      h += L(345, 80, `${dr.pn} · ${dr.mk}`, { b: 1, fs: 15 }) + L(345, 440, `${dr.iso} isolation${dr.viso ? ' ' + dr.viso + ' kV_rms' : ''} · CMTI ${dr.cmti || '?'} V/ns · ${dr.isrc}/${dr.isnk} A`, { fs: 12, c: 'var(--muted)' });
      [['VCC1', 120], ['IN', 210], [has(dr, 'F') ? 'FLT' : '', 260], ['GND1', 380]].forEach(([n, y]) => { if (n) h += pin(228, y, n, 'start'); });
      h += W([[150, 210], [220, 210]]) + W([[220, 120], [190, 120]]) + net(190, 120, '3.3 V', -1) + W([[220, 380], [190, 380]]) + Y.gnd(190, 380);
      if (has(dr, 'F')) h += Y.arrow(220, 260, 150, 260, 'var(--c4)') + L(185, 252, 'fault', { fs: 12, c: 'var(--c4)' });
      const pins = [[has(dr, 'D') ? 'DESAT' : has(dr, 'O') ? 'OC' : '', 120], [split ? 'OUTH' : 'OUT', split ? 180 : 230], [split ? 'OUTL' : '', 280], [has(dr, 'C') ? 'CLAMP' : '', 330], ['VDD', 360], [S.Voff < 0 ? 'VEE' : 'VEE/COM', 400]];
      pins.forEach(([n, y]) => { if (n) h += pin(462, y, n, 'end'); });
      // gate network
      if (split) { h += W([[470, 180], [520, 180]]) + Y.res(520, 180, 580, 180, '', '', 1) + W([[580, 180], [640, 180], [640, 230]]) + W([[470, 280], [520, 280]]) + Y.res(520, 280, 580, 280, '', '', -1) + W([[580, 280], [640, 280], [640, 230]]) + W([[640, 230], [m.g[0], 230]]) + Y.dot(640, 230) + val(550, 160, `R_G,on ${r.RgOn} Ω`) + val(550, 312, `R_G,off ${r.RgOff} Ω`); }
      else h += gateNet(470, 230, m.g[0], false);
      if (has(dr, 'C')) h += W([[470, 330], [700, 330], [700, 230]]) + Y.dot(700, 230) + L(585, 322, 'clamp: short trace to the gate', { fs: 12, c: 'var(--c3)', b: 1 });
      // device
      h += m.svg + W([[880, m.d[1]], [880, 50]]) + L(892, 62, 'D → load / V_bus', { a: 'start', fs: 13 }) + W([[880, m.s[1]], [880, 460]]) + L(892, 455, 'to DC−', { a: 'start', fs: 13 });
      h += W([[880, 300], [770, 300]]) + Y.dot(880, 300) + L(892, 305, S.sw.kelvin ? 'Kelvin source' : 'source pin root', { a: 'start', fs: 13, c: 'var(--c3)', b: 1 });
      h += Y.res(770, 230, 770, 300, '', '', -1) + Y.dot(770, 230) + Y.dot(770, 300) + val(756, 270, 'R_GS 10 kΩ', 'end');
      h += W([[770, 300], [770, 380], [560, 380]]);
      // supply rails and bypass caps (COM = Kelvin)
      if (S.Voff < 0) {
        h += W([[470, 360], [540, 360]]) + W([[470, 400], [540, 400]]) + Y.cap(540, 360, 540, 380, '', '', 1) + Y.cap(540, 380, 540, 400, '', '', 1) + W([[540, 380], [560, 380]]) + Y.dot(540, 380);
        h += L(585, 345, `VDD +${S.Von} V · VEE ${S.Voff} V`, { a: 'start', fs: 13 }) + val(585, 368, `${E(r.Cbyp, 'F')} + 100 nF / rail`, 'start') + L(660, 396, 'COM = Kelvin', { fs: 12, c: 'var(--c3)', b: 1 });
      } else {
        h += W([[470, 360], [540, 360]]) + W([[470, 400], [540, 400], [540, 380]]) + Y.cap(540, 360, 540, 380, '', '', 1) + W([[540, 380], [560, 380]]);
        h += L(585, 345, `VDD +${S.Von} V`, { a: 'start', fs: 13 }) + val(585, 368, `${E(r.Cbyp, 'F')} + 100 nF`, 'start') + L(660, 396, 'VEE = COM = Kelvin', { fs: 12, c: 'var(--c3)', b: 1 });
      }
      if (r.Cblk && !has(dr, 'D') && !has(dr, 'O')) h += L(480, 112, 'no DESAT pin: add shunt/Rogowski OCP → EN/DIS', { a: 'start', fs: 13, c: 'var(--c4)', b: 1 });
      if (r.Cblk && (has(dr, 'D') || has(dr, 'O'))) { h += W([[470, 120], [500, 120]]) + Y.res(500, 120, 560, 120, '', '', 1) + Y.diode(580, 120, 650, 120, '', '', 1) + W([[560, 120], [580, 120]]) + W([[650, 120], [880, 120]]) + Y.dot(880, 120);
        h += Y.cap(490, 120, 490, 160, '', '', -1) + Y.dot(490, 120) + L(478, 150, '', {}) + val(605, 100, `1 kΩ + ${r.nDiode}× HV diode, C_blk ${E(r.Cblk, 'F')}`); h += W([[490, 160], [490, 168]]) + net(490, 168, 'COM', 1); }
      // bias supply block
      const b = c.bias || {};
      h += Y.box(500, 412, 300, 52, '', { fill: 'var(--soft)' }) + L(650, 434, `bias: ${b.pn || 'isolated DC/DC'}`, { b: 1, fs: 14 }) + L(650, 454, `${b.rails || ''} · C_iso ${b.ciso || '?'} pF`, { fs: 12, c: 'var(--muted)' });
      if (S.tech === 'gan' || S.Von > S.sw.VgsMax - 3) h += L(640, 30, 'add a bidirectional TVS (G–K) at the device: small V_GS margin', { fs: 12, c: 'var(--warn)', b: 1 });
    } else if (d.arch === 'HB') {
      const qh = Y.nmos(840, 150, { k: 1.3, label: 'Q_H' }), ql = Y.nmos(840, 340, { k: 1.3, label: 'Q_L' });
      h += Y.box(20, 175, 130, 110, '', {}) + L(85, 215, 'MCU / PWM', { b: 1, fs: 15 }) + L(85, 240, 'HIN / LIN', { fs: 13, c: 'var(--muted)' });
      h += Y.box(260, 90, 220, 330, '', {}) + L(370, 330, `${dr.pn} · ${dr.mk}`, { b: 1, fs: 15 }) + L(370, 440, `${dr.cat === 'GHB' ? 'GaN half-bridge driver' : 'bootstrap HVIC'} · offset ${dr.vwork} V · ${dr.isrc}/${dr.isnk} A`, { fs: 12, c: 'var(--muted)' });
      [['VCC', 120], ['HIN', 210], ['LIN', 260], ['COM', 400]].forEach(([n, y]) => h += pin(268, y, n, 'start'));
      [['VB', 110], ['HO', 150], ['VS', 245], ['LO', 340]].forEach(([n, y]) => h += pin(472, y, n, 'end'));
      h += W([[150, 210], [260, 210]]) + W([[150, 260], [260, 260]]);
      h += W([[260, 120], [230, 120], [230, 50], [300, 50]]) + Y.diode(300, 50, 380, 50, '', '', 1) + Y.res(390, 50, 440, 50, '', '', 1) + W([[380, 50], [390, 50]]) + W([[440, 50], [520, 50], [520, 110]]) + W([[480, 110], [520, 110]]);
      h += val(340, 34, 'D_boot') + val(415, 34, 'R_boot 2.2 Ω') + L(345, 82, (r.Dboot || '').split(' (')[0], { fs: 12, c: 'var(--muted)' });
      h += Y.dot(230, 120) + W([[230, 120], [200, 120]]) + net(200, 120, `V_DD ${S.Von} V`, -1) + Y.cap(215, 135, 215, 170, '', '', -1) + W([[215, 120], [215, 135]]) + Y.gnd(215, 170) + Y.dot(215, 120);
      h += Y.cap(520, 110, 520, 245, '', '', 1, { c: 'var(--c2)' }).replace(/<g transform/, '<g transform') + val(532, 200, `C_boot ${E(r.boot.Crec, 'F')}`, 'start');
      h += W([[480, 150], [560, 150]]) + Y.hop(520, 150) + Y.res(600, 150, 660, 150, '', '', 1) + W([[560, 150], [600, 150]]) + W([[660, 150], [qh.g[0], 150]]) + val(630, 132, `R_G ${r.RgOn}/${r.RgOff} Ω`);
      h += W([[480, 245], [840, 245]]) + Y.dot(520, 245) + Y.dot(840, 245) + L(852, 250, 'SW', { a: 'start', b: 1 });
      h += W([[480, 340], [600, 340]]) + Y.res(600, 340, 660, 340, '', '', 1) + W([[660, 340], [ql.g[0], 340]]) + val(630, 322, `R_G ${r.RgOn}/${r.RgOff} Ω`);
      h += W([[840, qh.s[1]], [840, ql.d[1]]]) + W([[840, qh.d[1]], [840, 40]]) + L(852, 50, `V_bus ${S.Vbus} V`, { a: 'start', fs: 13 }) + W([[840, ql.s[1]], [840, 440]]) + W([[480, 400], [560, 400], [560, 430], [840, 430]]) + Y.dot(840, 430) + qh.svg + ql.svg;
      h += L(560, 470, 'COM to the source of Q_L by its own trace; C_boot at the VB–VS pins', { a: 'start', fs: 12, c: 'var(--muted)' });
    } else {
      const m = Y.nmos(840, 230, { k: 1.4, label: S.sw.pn.slice(0, 14) });
      h += Y.box(20, 190, 130, 80, '', {}) + L(85, 228, 'PWM', { b: 1, fs: 15 }) + L(85, 250, 'controller', { fs: 13, c: 'var(--muted)' });
      h += Y.box(260, 130, 200, 220, '', {}) + L(360, 120, `${dr.pn} · ${dr.mk}`, { b: 1, fs: 15 }) + L(360, 372, `low-side · ${dr.isrc}/${dr.isnk} A · ${dr.pkg}`, { fs: 12, c: 'var(--muted)' });
      [['VDD', 160], ['IN', 230], ['GND', 320]].forEach(([n, y]) => h += pin(268, y, n, 'start')); h += pin(452, 230, 'OUT', 'end');
      h += W([[150, 230], [260, 230]]) + W([[260, 160], [220, 160]]) + net(220, 160, `V_DD ${S.Von} V`, -1) + Y.cap(235, 175, 235, 215, '', '', -1) + W([[235, 160], [235, 175]]) + Y.gnd(235, 215) + Y.dot(235, 160) + val(225, 200, E(r.Cbyp, 'F'), 'end');
      h += gateNet(460, 230, m.g[0], false) + m.svg;
      h += W([[840, m.d[1]], [840, 60]]) + L(852, 70, 'D → inductor / transformer', { a: 'start', fs: 13 }) + W([[840, m.s[1]], [840, 420]]) + W([[260, 320], [230, 320], [230, 400], [840, 400]]) + Y.dot(840, 400) + Y.gnd(840, 420);
      h += Y.res(760, 230, 760, 400, '', '', -1) + Y.dot(760, 230) + Y.dot(760, 400) + val(748, 320, 'R_GS 10 kΩ', 'end');
      h += L(300, 450, 'driver GND to the source pin by its own trace (not through the power-ground plane)', { a: 'start', fs: 12, c: 'var(--muted)' });
    }
    $('sch').innerHTML = Y.svg(1000, 480, h, { mh: '560px' });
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
    L.push('<b>Probing:</b> place a test point pair for v<sub>GS</sub> (spring-tip/MMCX) at the device for measurements.');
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
