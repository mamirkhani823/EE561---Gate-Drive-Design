/* gdsim.js — gate-drive physics models used by the deck and the design app.
 * EE561 Gate Drive Design, M. Amirkhani, METU, Fall 2026.
 *
 * Model 1  switchSim(p): clamped-inductive switching of a low-side MOSFET with a
 *          free-wheeling diode (the double-pulse-test cell). States:
 *            vgs (internal, across die), vds (die), ig (gate loop), iD (power loop), vX (diode node)
 *          Nonlinear Cgd(vdg) and Cds(vds), square-law channel with linear region,
 *          gate-loop inductance Lg, common-source inductance Ls, power-loop inductance Ld,
 *          optional diode reverse-recovery peak Irr. RK4, fixed step.
 * Model 2  crosstalkSim(p): the OFF device of a phase leg under an imposed dv/dt
 *          (Cdv/dt-induced turn-on), with optional active Miller clamp and negative bias.
 * Model 3  desatTimeline(p): short-circuit event, blanking, DESAT detection, soft turn-off.
 * Helpers  gateLoopDamping, bootstrap, driverPower, isoSupply.
 */
(function (root) {
  'use strict';

  const DEF = {
    Vbus: 400, IL: 10,
    Von: 12, Voff: 0,
    RdrvOn: 2.0, RdrvOff: 1.0, RgOn: 10, RgOff: 5, Rgi: 1.5,
    Lg: 10e-9, Ls: 2e-9, Ld: 15e-9, Rloop: 1.0,   // Rloop: lumped ESR/skin/eddy damping of the power loop
    Cgs: 2.0e-9, CgdHi: 300e-12, CgdLo: 8e-12, Vk: 15,
    Cds0: 1.0e-9, Vj: 2.0,
    Vth: 3.5, K: 4.0,            // I = K (vgs-Vth)^2 in saturation
    Cj: 60e-12, Vf: 1.0, Irr: 0,  // diode
    tOn: 20e-9, tOff: 420e-9, tEnd: 800e-9, dt: 10e-12,
    decim: 20
  };

  function Cgd(p, vdg) { const x = Math.max(vdg, 0); return p.CgdLo + (p.CgdHi - p.CgdLo) / Math.pow(1 + x / p.Vk, 2); }
  function Cds(p, vds) { return p.Cds0 / Math.sqrt(1 + Math.max(vds, 0) / p.Vj); }
  function ich(p, vgs, vds) {
    const vov = vgs - p.Vth; if (vov <= 0) return 0;
    if (vds >= vov) return p.K * vov * vov;
    if (vds <= 0) return 2 * p.K * vov * vds;              // symmetric linear region (3rd quadrant small)
    return p.K * (2 * vov * vds - vds * vds);
  }

  function switchSim(user) {
    const p = Object.assign({}, DEF, user || {});
    // state: [vgs, vds, ig, iD, vX]
    let s = [p.Voff, p.Vbus + p.Vf, 0, 0, p.Vbus + p.Vf];
    let dOn = true;  // diode conducting
    const out = { t: [], vgs: [], vgsExt: [], vds: [], id: [], ig: [], vdrv: [], p: [], Eon: 0, Eoff: 0, p_: p };
    const n = Math.round(p.tEnd / p.dt);
    let lastD = [0,0,0,0,0];
    function drv(t) { if (p.drvFn) { const v = p.drvFn(t, p); if (v != null) return v; } return (t >= p.tOn && t < p.tOff) ? p.Von : p.Voff; }
    function rg(t, x) {
      const on = (t >= p.tOn && t < p.tOff);
      if (p.rgFn) { const r = p.rgFn(t, x, p, on); if (r != null) return r + (on ? p.RdrvOn : p.RdrvOff) + p.Rgi; }
      return on ? (p.RdrvOn + p.RgOn + p.Rgi) : (p.RdrvOff + p.RgOff + p.Rgi);
    }
    function deriv(t, x, diodeOn) {
      const [vgs, vds, ig, iD, vX] = x;
      const cgd = Cgd(p, vds - vgs), cds = Cds(p, vds);
      const ic = ich(p, vgs, vds);
      // gate & drain node KCL -> dvgs, dvds
      //   ig       = (Cgs+Cgd) dvgs - Cgd dvds
      //   iD - ic  = -Cgd dvgs + (Cds+Cgd) dvds
      const a11 = p.Cgs + cgd, a12 = -cgd, a21 = -cgd, a22 = cds + cgd;
      const det = a11 * a22 - a12 * a21;
      // active clamping (TVS chain drain→gate): current injected into the gate node above V_tvs
      const itvs = p.Vtvs ? Math.max(0, (vds - p.Vtvs) / (p.Rtvs || 2)) : 0;
      const b1 = ig + itvs, b2 = iD - ic - itvs;
      const dvgs = (b1 * a22 - a12 * b2) / det;
      const dvds = (a11 * b2 - a21 * b1) / det;
      // loops -> dig, diD
      //   (Lg+Ls) dig + Ls diD = Vdrv - ig Rg - vgs
      //   Ls dig + (Ld+Ls) diD = vX - vds
      const c11 = p.Lg + p.Ls, c12 = p.Ls, c21 = p.Ls, c22 = p.Ld + p.Ls;
      const detc = c11 * c22 - c12 * c21;
      const e1 = drv(t) - ig * rg(t, x) - vgs, e2 = vX - vds - iD * p.Rloop;
      const dig = (e1 * c22 - c12 * e2) / detc;
      const diD = (c11 * e2 - c21 * e1) / detc;
      const dvX = diodeOn ? 0 : (p.IL - iD) / p.Cj;
      return [dvgs, dvds, dig, diD, dvX];
    }
    const h = p.dt;
    for (let k = 0; k <= n; k++) {
      const t = k * h;
      if (k % p.decim === 0) {
        const vgsExt = s[0] + s[2] * p.Rgi + 0; // pin voltage ≈ die + drop across Rg,int
        out.t.push(t); out.vgs.push(s[0]); out.vgsExt.push(vgsExt); out.vds.push(s[1]);
        out.id.push(s[3]); out.ig.push(s[2]); out.vdrv.push(drv(t)); out.p.push(s[1] * s[3]);
      }
      const pw = s[1] * s[3];
      if (t >= p.tOn && t < p.tOff) out.Eon += pw * h; else if (t >= p.tOff) out.Eoff += pw * h;
      const k1 = deriv(t, s, dOn);
      const s2 = s.map((v, i) => v + 0.5 * h * k1[i]);
      const k2 = deriv(t + 0.5 * h, s2, dOn);
      const s3 = s.map((v, i) => v + 0.5 * h * k2[i]);
      const k3 = deriv(t + 0.5 * h, s3, dOn);
      const s4 = s.map((v, i) => v + h * k3[i]);
      const k4 = deriv(t + h, s4, dOn);
      s = s.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      // diode state machine
      if (dOn) {
        s[4] = p.Vbus + p.Vf;
        const iF = p.IL - s[3];
        if (iF < -p.Irr) dOn = false;           // snap-off after reverse-recovery peak
      } else {
        if (s[4] > p.Vbus + p.Vf) { dOn = true; s[4] = p.Vbus + p.Vf; }
      }
    }
    // Metrics
    out.Eon *= 1; out.Eoff *= 1;
    const vplIdx = out.vgs.findIndex((v, i) => out.t[i] > p.tOn && out.vds[i] < p.Vbus * 0.5);
    out.Vpl = vplIdx > 0 ? out.vgs[vplIdx] : NaN;
    out.Vpl_theory = p.Vth + Math.sqrt(p.IL / p.K);
    out.vdsPeak = Math.max(...out.vds);
    out.idPeak = Math.max(...out.id);
    out.vgsMax = Math.max(...out.vgs); out.vgsMin = Math.min(...out.vgs);
    // dv/dt (10-90 %) at turn-on and turn-off
    out.dvdtOn = slew(out.t, out.vds, p.tOn, p.tOff, p.Vbus, true);
    out.dvdtOff = slew(out.t, out.vds, p.tOff, p.tEnd, p.Vbus, false);
    return out;
  }

  function slew(t, v, t0, t1, V, falling) {
    let a = -1, b = -1;
    for (let i = 0; i < t.length; i++) {
      if (t[i] < t0 || t[i] > t1) continue;
      if (falling) { if (a < 0 && v[i] < 0.9 * V) a = i; if (a >= 0 && b < 0 && v[i] < 0.1 * V) { b = i; break; } }
      else { if (a < 0 && v[i] > 0.1 * V) a = i; if (a >= 0 && b < 0 && v[i] > 0.9 * V) { b = i; break; } }
    }
    if (a < 0 || b < 0 || b === a) return NaN;
    return 0.8 * V / (t[b] - t[a]);
  }

  /* Model 2: Cdv/dt-induced turn-on of the complementary (OFF) switch. */
  const DEFX = { Vbus: 400, dvdt: 50e9, Voff: 0, Roff: 5, Rgi: 1.5, Lg: 10e-9,
                 Cgs: 2.0e-9, CgdHi: 300e-12, CgdLo: 8e-12, Vk: 15, Vth: 3.5, K: 4.0,
                 clamp: false, clampV: 2.0, clampR: 0.5, Cext: 0, tEnd: 60e-9, dt: 2e-12, decim: 10 };
  function crosstalkSim(user) {
    const p = Object.assign({}, DEFX, user || {});
    const tr = p.Vbus / p.dvdt, t0 = 5e-9;
    let vgs = p.Voff, ig = 0, vpin = p.Voff;
    const out = { t: [], vgs: [], vds: [], ish: [], p_: p, Qsh: 0 };
    const n = Math.round(p.tEnd / p.dt);
    let clampOn = false;
    // current-driven mode (p.Cds0 given): the switch node is charged by a current, so dv/dt is slow at low
    // voltage (large Coss) and faster at high voltage; p.dvdt is then the dv/dt reached at V_bus/2.
    const cur = !!p.Cds0;
    const Ctot = v => 2 * (p.Cds0 / Math.sqrt(1 + v / (p.Vj || 2)) + p.CgdLo + (p.CgdHi - p.CgdLo) / Math.pow(1 + v / p.Vk, 2));
    const Inode = cur ? p.dvdt * Ctot(p.Vbus / 2) : 0;
    let vdsC = 0;
    for (let k = 0; k <= n; k++) {
      const t = k * p.dt;
      let vds, dv;
      if (cur) { dv = (t >= t0 && vdsC < p.Vbus) ? Math.min(2.5 * p.dvdt, Inode / Ctot(vdsC)) : 0; vdsC = Math.min(p.Vbus, vdsC + dv * p.dt); vds = vdsC; }
      else { vds = t < t0 ? 0 : (t < t0 + tr ? (t - t0) * p.dvdt : p.Vbus); dv = (t >= t0 && t < t0 + tr) ? p.dvdt : 0; }
      const cgd = p.CgdLo + (p.CgdHi - p.CgdLo) / Math.pow(1 + Math.max(vds - vgs, 0) / p.Vk, 2);
      // clamp engages when pin voltage below clampV (relative to Voff=source) before the event
      if (p.clamp) clampOn = true;
      const R = clampOn ? (p.clampR + p.Rgi) : (p.Roff + p.Rgi);
      // Gate node: ig_in (from driver) + Cgd dv(vds-vgs) = (Cgs+Cext) dvgs
      //  Lg dig = Voff - ig R - vgs  (ig flows from driver into gate)
      const dig = (p.Voff - ig * R - vgs) / p.Lg;
      const dvgs = (ig + cgd * dv) / (p.Cgs + p.Cext + cgd);
      ig += dig * p.dt; vgs += dvgs * p.dt;
      const vov = vgs - p.Vth; const ish = vov > 0 ? p.K * vov * vov : 0;
      out.Qsh += ish * p.dt;
      if (k % p.decim === 0) { out.t.push(t); out.vgs.push(vgs); out.vds.push(vds); out.ish.push(ish); }
    }
    out.peak = Math.max(...out.vgs);
    out.ishPeak = Math.max(...out.ish);
    out.Esh = out.Qsh * p.Vbus;
    // simple analytic bound (slup170 / slyy169): ΔVgs ≈ R·Cgd·dv/dt, capped by Cgd/(Cgd+Cgs)·Vbus
    const cgdAvg = p.CgdLo + (p.CgdHi - p.CgdLo) * p.Vk / p.Vbus * (1 - 1 / (1 + p.Vbus / p.Vk));
    out.dVrc = (p.Roff + p.Rgi) * cgdAvg * p.dvdt;
    out.dVcap = cgdAvg / (cgdAvg + p.Cgs + p.Cext) * p.Vbus;
    return out;
  }

  /* Model 3: DESAT timeline (analytic). */
  function desatTimeline(q) {
    const p = Object.assign({ Vbus: 600, Lsc: 300e-9, Inom: 100, Isat: 400, tblank: 1.0e-6,
      Ichg: 500e-6, Cblk: 100e-12, Vdesat: 9, Vce0: 1.8, tFilter: 200e-9, softR: 50, tsoftoff: 1.5e-6, device: 'IGBT', tsc: 10e-6 }, q || {});
    const t = [], i = [], v = [], vdes = [];
    const dt = 5e-9, T = 12e-6;
    const tsc0 = 1e-6;
    // detection: DESAT pin follows Vce once current exceeds Isat; capacitor charges at Ichg after blanking
    // internal blanking, then the blanking capacitor charges from (Vce0+Vf) to the DESAT threshold
    const tChg = p.Cblk * Math.max(0, p.Vdesat - (p.Vce0 + 0.7)) / p.Ichg;
    const tDetect = tsc0 + p.tblank + tChg + p.tFilter;
    let tOffEnd = tDetect + p.tsoftoff;
    let Ipk = 0;
    for (let x = 0; x <= T; x += dt) {
      let cur, vce, vd;
      if (x < tsc0) { cur = p.Inom; vce = p.Vce0; vd = p.Vce0 + 0.7; }
      else if (x < tDetect) {
        const r = p.Inom + p.Vbus / p.Lsc * (x - tsc0);
        cur = Math.min(r, p.Isat);
        vce = r < p.Isat ? p.Vce0 + (r / p.Isat) * 5 : p.Vbus * 0.95;
        const tb = x - tsc0;
        vd = Math.min(p.Vdesat * 1.2, tb < p.tblank ? (p.Vce0 + 0.7) : (p.Vce0 + 0.7 + p.Ichg / p.Cblk * (tb - p.tblank)));
      } else if (x < tOffEnd) {
        const f = (x - tDetect) / p.tsoftoff;
        cur = p.Isat * (1 - f); vce = p.Vbus * (0.95 + 0.08 * Math.sin(Math.PI * f)); vd = p.Vdesat * 1.2;
      } else { cur = 0; vce = p.Vbus; vd = p.Vdesat * 1.2; }
      Ipk = Math.max(Ipk, cur);
      t.push(x); i.push(cur); v.push(vce); vdes.push(vd);
    }
    const Esc = p.Vbus * p.Isat * (tDetect - tsc0);
    return { t, i, v, vdes, tDetect, tsc0, tOffEnd, ok: (tDetect - tsc0 + p.tsoftoff * 0.5) < p.tsc, Ipk, Esc, p };
  }

  /* Helpers */
  function gateLoopDamping({ Lg, Ciss, Rtot }) {
    const Rcrit = 2 * Math.sqrt(Lg / Ciss);
    const zeta = Rtot / Rcrit;
    const f0 = 1 / (2 * Math.PI * Math.sqrt(Lg * Ciss));
    const os = zeta < 1 ? Math.exp(-Math.PI * zeta / Math.sqrt(1 - zeta * zeta)) : 0;
    return { Rcrit, zeta, f0, overshoot: os };
  }
  function driverPower({ Qg, Von, Voff, fsw, Rdrv, Rext, Rgi, Iq = 0, Vdd }) {
    const dV = Von - Voff;
    const Ptot = Qg * dV * fsw;                  // total gate-drive power per switch
    const share = Rdrv / (Rdrv + Rext + Rgi);
    return { Ptot, Pdriver: Ptot * share + Iq * (Vdd || dV), Pext: Ptot * Rext / (Rdrv + Rext + Rgi), Pint: Ptot * Rgi / (Rdrv + Rext + Rgi) };
  }
  function bootstrap({ Qg, Iqbs = 100e-6, Ileak = 10e-6, Dmax = 0.9, fsw, Vdd = 12, Vf = 0.7, Vuvlo = 8, Qls = 5e-9, margin = 1.0 }) {
    const ton = Dmax / fsw;
    const Qtot = Qg + Qls + (Iqbs + Ileak) * ton;
    const dV = Math.max(0.1, Vdd - Vf - Vuvlo - margin);
    const Cmin = Qtot / dV;
    return { Qtot, dV, Cmin, Crec: niceE6(Math.max(3 * Cmin, 10 * Qg / Vdd)), ton };
  }
  function niceE6(x) {
    const e = [1.0, 1.5, 2.2, 3.3, 4.7, 6.8, 10];
    const d = Math.pow(10, Math.floor(Math.log10(x)));
    for (const m of e) if (m * d >= x * 0.999) return m * d;
    return 10 * d;
  }
  function eng(x, unit = '', digits = 3) {
    if (!isFinite(x)) return '—';
    if (x === 0) return '0 ' + unit;
    const pre = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
    const a = Math.abs(x);
    for (const [m, s] of pre) if (a >= m * 0.9995) return (x / m).toPrecision(digits).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '') + ' ' + s + unit;
    return x.toExponential(2) + ' ' + unit;
  }

  const api = { DEF, DEFX, switchSim, crosstalkSim, desatTimeline, gateLoopDamping, driverPower, bootstrap, niceE6, eng, Cgd, Cds };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GDSim = api;
})(this);
