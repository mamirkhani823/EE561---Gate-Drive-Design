# Draws the PLECS result figures for the deck from the CSV exports.
# usage: python make_figures.py results ../../deck/img/plecs   (needs numpy + matplotlib; IBM Plex Sans / Source Serif 4 optional)
import numpy as np, matplotlib, csv, os, sys
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.ticker import NullFormatter
F = '/home/claude/ext/gfonts/fonts/ofl/'
for f in ['ibmplexsans/IBMPlexSans[wdth,wght].ttf', 'sourceserif4/SourceSerif4[opsz,wght].ttf']:
    if os.path.exists(F + f): fm.fontManager.addfont(F + f)
plt.rcParams.update({'font.family': 'IBM Plex Sans', 'font.size': 13, 'axes.spines.top': False, 'axes.spines.right': False,
    'axes.edgecolor': '#5d6470', 'axes.labelcolor': '#14161c', 'xtick.color': '#5d6470', 'ytick.color': '#5d6470',
    'axes.grid': True, 'grid.color': '#e6e7ea', 'grid.linewidth': .8, 'axes.titlesize': 14, 'axes.titleweight': 600,
    'axes.titlelocation': 'left', 'legend.frameon': False, 'legend.fontsize': 11.5, 'lines.linewidth': 1.8,
    'mathtext.fontset': 'custom', 'mathtext.it': 'Source Serif 4:italic', 'mathtext.rm': 'Source Serif 4', 'savefig.dpi': 200})
C1, C2, C3, C4, C5, C6, MU = '#1f4e9c', '#c8102e', '#1d8a4e', '#c97a00', '#7a3fb0', '#0f8a95', '#5d6470'
R = sys.argv[1]; OUT = sys.argv[2]
def load(n, step=1):
    with open(os.path.join(R, n)) as f:
        rd = csv.reader(f); h = next(rd)
        d = np.array([[float(x) for x in r] for i, r in enumerate(rd) if i % step == 0])
    return h, d
def save(fig, n): fig.savefig(os.path.join(OUT, n), bbox_inches='tight', facecolor='white'); plt.close(fig); print('wrote', n)

# ---------- P1
Rg = np.array([2.5, 5, 10, 20]); Psw = [5.00, 7.27, 11.83, 20.91]; TjH = [58.8, 63.7, 73.6, 93.2]; TjL = [54.2, 56.5, 61.1, 70.2]; Ths = [50.5, 52.8, 57.3, 66.5]; eta = [99.45, 99.33, 99.10, 98.63]
fig, ax = plt.subplots(1, 2, figsize=(12, 4.3))
a = ax[0]; a.plot(Rg, Psw, 'o-', c=C2, label='$P_\\mathrm{sw}$ high side'); a.set_xscale('log'); a.set_xticks(Rg); a.set_xticklabels(['2.5', '5', '10', '20']); a.xaxis.set_minor_formatter(NullFormatter())
a.set_xlabel('external gate resistance $R_\\mathrm{G}$ (Ω)'); a.set_ylabel('switching loss (W)', color=C2); a.set_title('Switching loss and efficiency')
b = a.twinx(); b.plot(Rg, eta, 's--', c=C1, label='η'); b.set_ylabel('efficiency η (%)', color=C1); b.grid(False); b.spines['right'].set_visible(True)
for x, y in zip(Rg, Psw): a.annotate(f'{y:.1f} W', (x, y), textcoords='offset points', xytext=(-8, 8), ha='right', fontsize=11, color=C2)
a = ax[1]; a.plot(Rg, TjH, 'o-', c=C2, label='$T_\\mathrm{j}$ high side'); a.plot(Rg, TjL, 'o-', c=C1, label='$T_\\mathrm{j}$ low side'); a.plot(Rg, Ths, 'o--', c=MU, label='heat sink')
a.set_xscale('log'); a.set_xticks(Rg); a.set_xticklabels(['2.5', '5', '10', '20']); a.xaxis.set_minor_formatter(NullFormatter()); a.set_xlabel('$R_\\mathrm{G}$ (Ω)'); a.set_ylabel('temperature (°C)'); a.set_title('Junction temperature (40 °C ambient)'); a.legend(loc='upper left')
a.annotate('+34 °C', (20, 93.2), textcoords='offset points', xytext=(-50, -4), fontsize=12, color=C2, weight=600)
fig.suptitle('P1 · 400 V → 200 V SiC buck, 100 kHz, 2 kW, Wolfspeed C3M0045065K thermal model', x=0.01, ha='left', fontsize=12, color=MU)
fig.tight_layout(); save(fig, 'P1_rg_losses_tj.png')

# ---------- P2
fig, ax = plt.subplots(1, 2, figsize=(12, 4.3), gridspec_kw={'width_ratios': [1.6, 1]})
a = ax[0]
for n, c, lab in [('100ns', C3, '100 ns'), ('500ns', C4, '500 ns'), ('2us', C2, '2 µs')]:
    h, d = load(f'P2_td{n}_deadtime.csv', 2); t = d[:, 0]; m = t >= t[-1] - 0.02
    a.plot((t[m] - t[m][0]) * 1e3, d[m, 4], c=c, label=f'$t_\\mathrm{{d}}$ = {lab}')
a2 = a.twinx(); a2.plot((t[m] - t[m][0]) * 1e3, d[m, 1], c=MU, lw=1.2, ls=':', label='$i_\\mathrm{L}$'); a2.set_ylabel('load current $i_\\mathrm{L}$ (A)', color=MU); a2.grid(False); a2.spines['right'].set_visible(True)
a.set_xlabel('time (ms), one 50 Hz cycle'); a.set_ylabel('output-voltage error (V)'); a.set_title('Dead-time voltage error opposes the current'); a.legend(loc='upper center', bbox_to_anchor=(0.5, -0.2), ncol=3)
a = ax[1]; x = np.arange(3); thd = [1.89, 2.31, 5.75]; pd = [0.10, 0.49, 1.71]
a.bar(x - 0.18, thd, 0.36, color=C1, label='THD of $i_\\mathrm{L}$ (%)'); a.bar(x + 0.18, pd, 0.36, color=C4, label='diode loss (W)')
for i in range(3): a.text(x[i] - 0.18, thd[i] + .1, f'{thd[i]:.2f}', ha='center', fontsize=11); a.text(x[i] + 0.18, pd[i] + .1, f'{pd[i]:.2f}', ha='center', fontsize=11)
a.set_xticks(x); a.set_xticklabels(['100 ns', '500 ns', '2 µs']); a.set_xlabel('dead time $t_\\mathrm{d}$'); a.set_title('What extra dead time costs'); a.legend(loc='upper left')
fig.suptitle('P2 · half-bridge, 600 V split link, 20 kHz sine PWM, m = 0.8, 10 Ω + 5 mH', x=0.01, ha='left', fontsize=12, color=MU)
fig.tight_layout(); save(fig, 'P2_deadtime.png')

# ---------- P3
fig, ax = plt.subplots(2, 1, figsize=(12, 5.4), sharex=True, gridspec_kw={'height_ratios': [1.25, 1]})
for n, c, lab in [('100nF', C2, '$C_\\mathrm{boot}$ = 100 nF'), ('1uF', C1, '$C_\\mathrm{boot}$ = 1 µF')]:
    h, d = load(f'P3_b_m1p15_{n}.csv', 1 if n == '1uF' else 4); t = d[:, 0] * 1e3; m = t >= 20
    ax[0].plot(t[m], d[m, 1], c=c, label=lab, lw=1.3); ax[1].plot(t[m], d[m, 6], c=c, lw=1.1, label=lab)
ax[0].axhline(8.5, c=MU, ls='--', lw=1); ax[0].axhline(8.0, c=MU, ls=':', lw=1); ax[0].text(59.8, 8.55, 'UVLO on 8.5 V', fontsize=11, color=MU, va='bottom', ha='right'); ax[0].text(37, 8.05, 'UVLO off 8.0 V', fontsize=11, color=MU, va='bottom')
ax[0].set_ylabel('$v_\\mathrm{boot}$ (V)'); ax[0].set_title('Over-modulation (m = 1.15): the high side is not refreshed for ≈ 3.3 ms per cycle'); ax[0].legend(loc='lower left', bbox_to_anchor=(0.3, 0.3), ncol=2)
ax[1].set_ylabel('$i_\\mathrm{a}$ (A)'); ax[1].set_xlabel('time (ms)'); ax[1].set_title('UVLO blanks the high-side gate → phase current collapses at its positive peak')
fig.suptitle('P3 · 3-phase inverter, 300 V, 10 kHz; $V_\\mathrm{DD}$ 12 V, 4.7 Ω, $I_\\mathrm{QBS}$ 150 µA, $Q_\\mathrm{G}$ 60 nC', x=0.01, ha='left', fontsize=12, color=MU)
fig.tight_layout(); save(fig, 'P3_bootstrap_uvlo.png')

# ---------- P4
fig, ax = plt.subplots(1, 3, figsize=(13, 4.2))
for n, c, lab in [('0p5us', C3, '0.5 µs'), ('1us', C1, '1 µs'), ('2us', C4, '2 µs'), ('5us', C2, '5 µs')]:
    h, d = load(f'P4_tblk{n}_soft.csv'); t = d[:, 0] * 1e6
    ax[0].plot(t, d[:, 1], c=c, label=f'$t_\\mathrm{{blk}}$ = {lab}'); ax[1].plot(t, d[:, 3], c=c, label=lab)
ax[0].set_xlabel('time (µs)'); ax[0].set_ylabel('drain current $i_\\mathrm{D}$ (A)'); ax[0].set_title('Short-circuit current'); ax[0].legend(loc='upper right')
ax[1].set_xlabel('time (µs)'); ax[1].set_ylabel('$T_\\mathrm{j}$ (°C)'); ax[1].set_title('Junction temperature (lower bound)')
for n, c, lab in [('1us_soft', C1, 'soft 2 A/ns'), ('1us_hard', C2, 'hard 10 A/ns')]:
    h, d = load(f'P4_tblk{n}.csv'); t = d[:, 0] * 1e6; m = (t > 2.0) & (t < 2.8)
    ax[2].plot((t[m] - 2.0) * 1e3, d[m, 2], c=c, label=lab)
ax[2].set_xlabel('time after 2.0 µs (ns)'); ax[2].set_ylabel('$v_\\mathrm{DS}$ (V)'); ax[2].set_title('Turn-off of 194 A in 30 nH'); ax[2].legend(loc='center right')
fig.suptitle('P4 · 650 V SiC MOSFET switched into a short, 400 V bus; DESAT trips at $t_\\mathrm{on}$ + $t_\\mathrm{blk}$ + 200 ns', x=0.01, ha='left', fontsize=12, color=MU)
fig.tight_layout(); save(fig, 'P4_short_circuit_desat.png')

# ---------- P5
fig, ax = plt.subplots(1, 2, figsize=(12, 4.3))
for n, c, lab in [('b_split1', C1, 'Zener on the − rail'), ('c_split2', C2, 'Zener on the + rail')]:
    h, d = load(f'P5_{n}_lowline_module.csv', 40); t = d[:, 0] * 1e3
    ax[0].plot(t, d[:, 1], c=c, label=f'$V_+$, {lab}'); ax[0].plot(t, d[:, 2], c=c, ls='--', label=f'$V_-$, {lab}')
ax[0].axvline(3, c=MU, lw=1, ls=':'); ax[0].text(3.3, 9, 'gate starts switching\n(1.5 µC module, 100 kHz)', fontsize=10.5, color=MU)
ax[0].set_xlabel('time (ms)'); ax[0].set_ylabel('rail voltage (V)'); ax[0].set_title('Low line (4.5 V): the unregulated rail takes all of it'); ax[0].legend(loc='center right', fontsize=10)
for n, c, lab in [('a_nominal', C1, 'nominal, 66 nC'), ('d_smallcaps_module', C2, '1.5 µC, rail caps 0.47 µF')]:
    h, d = load(f'P5_{n}.csv'); t = d[:, 0] * 1e6; m = (t > 400) & (t < 420)
    ax[1].plot(t[m] - 400, d[m, 3], c=c, label=lab)
ax[1].axhline(-4, c=MU, lw=1, ls=':'); ax[1].set_xlabel('time (µs)'); ax[1].set_ylabel('$v_\\mathrm{GS}$ (V)'); ax[1].set_title('Undersized local capacitors: the gate never reaches −4 V'); ax[1].legend(loc='upper center', bbox_to_anchor=(0.5, -0.2), ncol=2)
fig.suptitle('P5 · 5 V push-pull (SN6505-style), 410 kHz, 1:4.6, Zener split +18 / −4 V', x=0.01, ha='left', fontsize=12, color=MU)
fig.tight_layout(); save(fig, 'P5_bias_supply.png')

# ---------- P6
fig, ax = plt.subplots(1, 3, figsize=(13, 4.2))
for i, (n, ttl) in enumerate([('a_ideal', 'Healthy: balanced currents'), ('d_dropout', 'S1a driver dead: DC + 2nd harmonic')]):
    h, d = load(f'P6_{n}.csv', 4); t = d[:, 0] * 1e3; m = t >= 40
    for k, c in zip([1, 2, 3], [C1, C2, C3]): ax[i].plot(t[m], d[m, k], c=c, lw=1.2, label='$i_\\mathrm{' + 'abc'[k - 1] + '}$')
    ax[i].set_title(ttl); ax[i].set_xlabel('time (ms)'); ax[i].set_ylabel('phase current (A)'); ax[i].set_ylim(-60, 50)
ax[0].legend(loc='lower right', ncol=3)
for n, c, lab in [('a_ideal', C1, 'ideal, 2 × 470 µF'), ('c_smalldc', C4, '100 / 70 µF'), ('d_dropout', C2, 'S1a dead')]:
    h, d = load(f'P6_{n}.csv', 4); t = d[:, 0] * 1e3; ax[2].plot(t, d[:, 5], c=c, lw=1.2, label=lab)
ax[2].set_title('Neutral-point voltage deviation'); ax[2].set_xlabel('time (ms)'); ax[2].set_ylabel('$v_\\mathrm{NP}$ − $V_\\mathrm{dc}$/2 (V)'); ax[2].legend(loc='upper center', bbox_to_anchor=(0.5, -0.3), ncol=3, fontsize=10.5)
fig.suptitle('P6 · 3-level NPC, 800 V, 10 kHz PD-PWM, m = 0.9, 10 Ω + 5 mH', x=0.01, ha='left', fontsize=12, color=MU)
fig.tight_layout(); save(fig, 'P6_npc_faults.png')
