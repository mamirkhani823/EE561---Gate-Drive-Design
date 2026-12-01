# PLECS simulations — Gate Drive Design (EE561)

PLECS models switches as ideal on/off elements, so it **cannot** show the Miller plateau or ringing; that is the job of the LTspice files.
PLECS answers the *system* questions a gate-drive designer has to settle: what R<sub>G</sub> and dead time cost in losses and junction temperature, whether the bootstrap and bias supplies hold up over a whole operating cycle, how fast DESAT has to act, and how parasitics and a failed driver show up in the load current.

| # | Model file | Question it answers | Status |
|---|---|---|---|
| P1 | `P1_buck_RG_thermal.plecs` (+ `P1_buck_RG_thermal_plecs/C3M0045065K.xml`) | How does R<sub>G</sub> change switching loss, efficiency and T<sub>j</sub>? | built and run (4 R<sub>G</sub> values) |
| P2 | `P2_halfbridge_deadtime.plecs` | How much dead time is enough, and what does too much cost? | built and run (3 dead times) |
| P3 | `P3_bootstrap_uvlo.plecs` | Does C<sub>boot</sub> hold the high side above UVLO at high duty and at start-up? | built and run (3 cases × 2 C<sub>boot</sub>) |
| P4 | `P4_short_circuit_desat.plecs` | How much energy does a short deposit before DESAT acts, and why soft turn-off? | built and run (4 blanking times + hard turn-off + V<sub>GS</sub> 18 V) |
| P5 | `P5_bias_supply.plecs` | How does an isolated (push-pull) bias supply fail: input tolerance, load, Zener split, decoupling, C<sub>ps</sub>? | built and run (5 cases) |
| P6 | `P6_npc_parasitics.plecs` | How do parasitics and a failed outer-switch driver distort the load current of a 3-level NPC inverter? | built and run (4 cases) |

Built and simulated in **PLECS Standalone 5.0.6** on 1 Dec 2026 (P1–P3 in the morning, P4–P6 in the afternoon). Scope data are in `results/` (CSV, decimated to ≤ 6000 rows per file for the repository; re-run a model for full resolution). Slide figures are in `deck/img/plecs/`, drawn from these CSVs by `make_figures.py`.

## How to run

1. Open the `.plecs` file in PLECS Standalone (5.0 or later; keep the `P1_buck_RG_thermal_plecs` folder next to P1, it holds the thermal description).
2. Every case parameter is in *Simulation → Simulation Parameters → Initialization* (top lines, with the sweep values in the comment). The quickest way to run a case is to add one override line at the end, e.g. `tblk = 2e-6;`, and delete it afterwards.
3. *Ctrl+T* runs. Displays show the steady-state numbers; double-click a scope for waveforms.

| Model | Stop time | Parameter to change | Values used |
|---|---|---|---|
| P1 | 3 s | `Rg` | 2.5, 5, 10, 20 Ω |
| P2 | 0.1 s | `td` | 100 ns, 500 ns, 2 µs |
| P3 | 0.06 s | `m`, `Cboot`, `Vboot0` | m = 0.9 / 1.15; C<sub>boot</sub> = 100 nF / 1 µF; V<sub>boot0</sub> = 11.3 V / 0 V (start-up) |
| P4 | 8 µs | `tblk`, `didt`, `VGS` | t<sub>blk</sub> = 0.5 / 1 / 2 / 5 µs (soft 2 A/ns); 10 A/ns hard turn-off; V<sub>GS</sub> = 18 V |
| P5 | `Tstop` (0.6 ms; 30 ms for the low-line runs) | `Vin`, `split`, `Cg`, `Cb`, `SR` | see the P5 case table; long runs also set `SR = 0`, `hmax = 2e-7`, `tload = 3e-3` and the initial rails `V1_0`, `V2_0` |
| P6 | 0.08 s | `Rpg`, `Cdc`, `dC`, `drop` | ideal; `Rpg = 10` (C<sub>pg</sub> on); `Cdc = 100e-6, dC = -0.3`; `drop = 1` |

## Results

### P1 — R<sub>G</sub> → losses → T<sub>j</sub>  (400 V → 200 V buck, 100 kHz, 2 kW, Wolfspeed C3M0045065K)

![P1_rg_losses_tj](../../deck/img/plecs/P1_rg_losses_tj.png)

| R<sub>G</sub> (Ω) | P<sub>sw</sub> high side (W) | P<sub>cond</sub> high / low (W) | T<sub>j</sub> high / low (°C) | T<sub>heatsink</sub> (°C) | η (%) |
|---|---|---|---|---|---|
| 2.5 | 5.00 | 2.30 / 3.26 | 58.8 / 54.2 | 50.5 | 99.45 |
| 5 | 7.27 | 2.33 / 3.27 | 63.7 / 56.5 | 52.8 | 99.33 |
| 10 | 11.83 | 2.38 / 3.29 | 73.6 / 61.1 | 57.3 | 99.10 |
| 20 | 20.91 | 2.48 / 3.32 | 93.2 / 70.2 | 66.5 | 98.63 |

8× R<sub>G</sub> → 4.2× switching loss and +34 °C on the high-side junction. Pair this with the LTspice dv/dt and overshoot vs R<sub>G</sub> (file 02): lower R<sub>G</sub> is cooler but faster and noisier.

*Checks.* Hand calculation from the Wolfspeed tables at R<sub>G</sub> = 2.5 Ω: E<sub>on</sub>(8.9 A) ≈ 38.8 µJ + E<sub>off</sub>(11.1 A) ≈ 11.8 µJ → 5.06 W at 100 kHz (sim 5.00 W); at 20 Ω the model's R<sub>G</sub> formulas give ×3.27 (E<sub>on</sub>) and ×7.01 (E<sub>off</sub>) → 21.0 W (sim 20.9 W). Thermal: T<sub>hs</sub> = 40 + 10.56 W × 1.0 K/W = 50.6 °C; T<sub>j,H</sub> = 50.6 + 7.30 W × (0.85 + 0.30) K/W = 59.0 °C (sim 58.8 °C).

### P2 — dead time  (half-bridge, 600 V split link, 20 kHz sine PWM, m = 0.8, 10 Ω + 5 mH)

![P2_deadtime](../../deck/img/plecs/P2_deadtime.png)

| t<sub>d</sub> | Voltage error, sim (V) | t<sub>d</sub>·f<sub>sw</sub>·V<sub>dc</sub> (V) | THD of i<sub>L</sub> | Diode conduction loss |
|---|---|---|---|---|
| 100 ns | 1.20 | 1.2 | 1.89 % | 0.10 W |
| 500 ns | 6.01 | 6.0 | 2.31 % | 0.49 W |
| 2 µs | 24.07 | 24.0 | 5.75 % | 1.71 W |

The error is a square wave that opposes the current (the volt-seconds are lost at the second dead time of each period, where the lower diode keeps the output low). Diode loss check: 2·t<sub>d</sub>·f<sub>sw</sub>·(V<sub>F</sub>·2Î/π + R<sub>d</sub>·Î²/2) = 0.49 W at 500 ns. The minimum t<sub>d</sub> is the driver propagation-delay mismatch plus the device turn-off time; anything above it only buys distortion and diode loss.

### P3 — bootstrap and UVLO  (3-phase inverter, 300 V, 10 kHz; V<sub>DD</sub> 12 V, R<sub>boot</sub> 4.7 Ω, I<sub>QBS</sub> 150 µA, Q<sub>G</sub> 60 nC, UVLO 8.5 / 8.0 V)

![P3_bootstrap_uvlo](../../deck/img/plecs/P3_bootstrap_uvlo.png)

| Case | C<sub>boot</sub> | V<sub>boot</sub> range | High side blanked by UVLO |
|---|---|---|---|
| (a) m = 0.9 | 100 nF | 10.0 – 12.0 V | never |
| (a) m = 0.9 | 1 µF | 10.6 – 11.9 V | never |
| (b) m = 1.15 (over-modulation) | 100 nF | **8.0** – 11.9 V | **1.83 ms in 60 ms** (≈0.6 ms at every positive peak) |
| (b) m = 1.15 | 1 µF | 10.5 – 12.0 V | never |
| (c) start-up, C<sub>boot</sub> empty | 100 nF | reaches 8.5 V at 26 µs | first high-side pulse (25 µs) |
| (c) start-up, C<sub>boot</sub> empty | 1 µF | reaches 8.5 V at 32 µs | first high-side pulse (25 µs) |

With m = 1.15 the reference stays above the carrier for 59° of each cycle (≈3.3 ms), so the high side is never refreshed: V<sub>boot</sub> falls at I<sub>QBS</sub>/C<sub>boot</sub> = 1.5 V/ms (100 nF), UVLO trips at 8.0 V and the phase current collapses at its peak — the symptom of debug-clinic case 6. 1 µF droops only 0.15 V/ms and never trips. Fixes: larger C<sub>boot</sub>, a minimum off-time (limit m), or pre-charging by turning the low sides on first.

Side effect worth a slide: V<sub>boot</sub> peaks at 11.95 V, above V<sub>DD</sub> − V<sub>F</sub> = 11.3 V, because the low-side R<sub>on</sub>·i pulls the switch node about 0.65 V below ground while C<sub>boot</sub> charges. With real negative switch-node undershoot this is how a bootstrap over-charges the high side.

### P4 — short circuit and DESAT timing  (650 V SiC MOSFET turned on into a shorted phase, 400 V, 30 nH loop; T<sub>case</sub> 75 °C)

![P4_short_circuit_desat](../../deck/img/plecs/P4_short_circuit_desat.png)

| Case | Trip at | i<sub>D</sub> at trip | E<sub>sc</sub> | Peak T<sub>j</sub> (package model) | Peak v<sub>DS</sub> at turn-off |
|---|---|---|---|---|---|
| t<sub>blk</sub> = 0.5 µs, soft 2 A/ns | 1.71 µs | 214 A | 69.7 mJ | 149 °C | 481 V |
| t<sub>blk</sub> = 1 µs, soft 2 A/ns | 2.21 µs | 194 A | 109.5 mJ | 191 °C | 481 V |
| t<sub>blk</sub> = 2 µs, soft 2 A/ns | 3.21 µs | 167 A | 180.0 mJ | 265 °C | 481 V |
| t<sub>blk</sub> = 5 µs, soft 2 A/ns | 6.21 µs | 126 A | 350.1 mJ | 440 °C | 481 V |
| t<sub>blk</sub> = 1 µs, **hard 10 A/ns** | 2.21 µs | 194 A | 106.4 mJ | 188 °C | **800 V (avalanche clamp)** |
| t<sub>blk</sub> = 1 µs, **V<sub>GS</sub> = 18 V** | 2.21 µs | 273 A (peak 428 A) | 161.8 mJ | 247 °C | 481 V |

The gate turns on at 1 µs; the fault is latched t<sub>blk</sub> + 200 ns later. The current peaks at I<sub>sat</sub> and then falls as the die heats (lower mobility), so the energy grows a little less than linearly: each extra µs of blanking costs 55–80 mJ. SiC MOSFETs survive only a few µs of short circuit (far less than the ~10 µs of an IGBT) and many datasheets give no rating at all, so t<sub>blk</sub> + t<sub>response</sub> has to stay within roughly 1–2 µs. Hard turn-off of 194 A in 30 nH puts 300 V on top of the bus and the device avalanches; soft turn-off (2 A/ns) keeps it at 460 V. Raising V<sub>GS</sub> from 15 to 18 V lowers R<sub>DS(on)</sub> in normal operation but raises the short-circuit current by 50 % and the energy by 48 %.

*Checks.* Trip time = t<sub>on</sub> + t<sub>blk</sub> + t<sub>resp</sub> (1 + 1 + 0.2 = 2.2 µs). Current at the trip: I<sub>sat0</sub>·298/(T<sub>j</sub> + 273) = 300 × 298/459 = 195 A (sim 194 A). Energy: 400 V × ~240 A (average) × 1.2 µs ≈ 115 mJ (sim 109.5 mJ). Temperature: the first Cauer time constant R<sub>1</sub>C<sub>1</sub> = 0.1315 K/W × 0.936 mJ/K = 123 µs is much longer than the event, so the heating is almost adiabatic: ΔT ≈ E/C<sub>1</sub> = 109.5/0.936 = 117 K → 192 °C (sim 191 °C); for 5 µs, 350/0.936 = 374 K → 449 °C (sim 440 °C). Soft turn-off time 194 A ÷ 2 A/ns = 97 ns (sim 97 ns); overshoot L<sub>s</sub>·di/dt = 30 nH × 2 A/ns = 60 V (sim plateau 460 V). The package Cauer network spreads the heat over the whole die, so the real die surface is hotter than these numbers: read them as lower bounds.

### P5 — isolated bias supply and how it fails  (SN6505-style 5 V push-pull, 410 kHz, 1:4.6, Schottky bridge, Zener split; gate switched at 100 kHz)

![P5_bias_supply](../../deck/img/plecs/P5_bias_supply.png)

| Case | Input | Gate load | Zener regulates | V<sub>+</sub> = VDD − COM | V<sub>−</sub> = VEE − COM | What goes wrong |
|---|---|---|---|---|---|---|
| (a) nominal | 5.0 V | 66 nC (discrete) | − rail (4.0 V) | +18.0 V | −4.0 V | nothing; Zener carries 18 mA |
| (e) high line | 5.5 V | 66 nC | − rail | **+20.3 V** | −4.0 V | V<sub>GS(on)</sub> above +20 V: check the device's V<sub>GS,max</sub> |
| (b) low line + module | 4.5 V | 1.5 µC | − rail | +15.8 V idle → **+14.6 V** loaded | −4.0 V | V<sub>GS(on)</sub> sags towards the driver UVLO and R<sub>DS(on)</sub> rises |
| (c) low line + module | 4.5 V | 1.5 µC | + rail (18 V) | +17.9 V | −2.0 V idle → **−0.8 V** loaded | the negative bias is gone: no margin against Miller turn-on |
| (d) small rail caps | 5.0 V | 1.5 µC, C<sub>1</sub> = C<sub>2</sub> = 0.47 µF | − rail | 16.3 – 18.9 V | **−4.2 to −1.7 V** | each edge dips Q<sub>G</sub>/C ≈ 3 V; v<sub>GS</sub> only reaches −2.9 V after turn-off |
| CM (all short runs) | — | switch node 400 V at 50 V/ns | — | — | — | 0.49 A through C<sub>ps</sub> = 10 pF; ±3.2 V bounce on a 10 nH primary ground |

The push-pull is open loop, so the rectified total V<sub>tot</sub> = V<sub>+</sub> + |V<sub>−</sub>| follows the input (±10 % in, ±2.3 V out) and drops with load (≈ 10 Ω output resistance). The Zener fixes only one rail; the other one absorbs all of it. Regulating the negative rail (a, b, e) is the safer choice because the gate still turns off hard, but the positive rail can then exceed V<sub>GS,max</sub> at high line. Regulating the positive rail (c) is a classic trap: at low line and full load the "−4 V" rail is −0.8 V. Fixes: a regulated isolated supply (closed-loop push-pull, flyback or an isolated DC-DC module with a post-regulator), a turns ratio chosen for low line + full load with an LDO or second Zener on the other rail, and local capacitors sized from C ≥ Q<sub>G</sub>/ΔV<sub>allowed</sub> (1.5 µC with 0.2 V ripple → 7.5 µF per rail). C<sub>ps</sub> of the bias transformer is part of the CMTI budget: choose a low-coupling transformer and give the CM current a short return path.

*Checks.* No-load V<sub>tot</sub> = 4.6 × 5 − 2 × 0.35 − 20 mA × ~10 Ω = 22.1 V (sim 18.07 + 4.04 = 22.11 V). High line: 25.3 − 0.7 − 0.2 = 24.4 V → V<sub>+</sub> = 20.35 V (sim 20.3 V). Low line, module: load = Q<sub>G</sub>·f + I<sub>Rz</sub> + I<sub>q</sub> = 68 nF × 18.6 V × 100 kHz + 15 mA + 2.5 mA = 143 mA → V<sub>tot</sub> = 20.7 − 0.7 − 0.143 × 9.7 Ω = 18.6 V (sim 18.61 V), and with the Zener on the + rail V<sub>−</sub> = −(18.74 − 17.9) = −0.84 V. Model output resistance R<sub>sec</sub> + n²(R<sub>pri</sub> + R<sub>on</sub>) + 2R<sub>d</sub> + 4 f<sub>pp</sub> L<sub>lk</sub> = 1.5 + 21.2 × 0.26 + 0.2 + 3.3 ≈ 10.5 Ω (fitted from the runs: 9.2–9.7 Ω). Small caps: Q<sub>G</sub>/C = 68 nF × 22 V / 0.47 µF = 3.2 V (sim 2.5–2.6 V; the rectifier refills part of it during the edge). CM: C<sub>ps</sub>·dv/dt = 10 pF × 50 V/ns = 0.5 A (sim 0.49 A).

### P6 — 3-level NPC inverter: parasitics and a failed driver  (800 V, 10 kHz PD-PWM, m = 0.9, 50 Hz, 10 Ω + 5 mH star load, t<sub>d</sub> 300 ns)

![P6_npc_faults](../../deck/img/plecs/P6_npc_faults.png)

| Case | i<sub>a</sub> fundamental | DC in i<sub>a</sub> | THD(2–40) of i<sub>a</sub> | Largest harmonic | NP ripple (p-p) | NP offset, last cycle | CM current peak |
|---|---|---|---|---|---|---|---|
| (a) ideal: 2 × 470 µF, no C<sub>pg</sub> | 35.3 A | 0.0 A | 1.0 % | 5th, 0.9 % | 39 V | −4.5 V | — |
| (b) C<sub>pg</sub> = 2 nF/phase, L<sub>cab</sub> = 2 µH, R<sub>pg</sub> = 10 Ω | 35.3 A | 0.0 A | 1.0 % | 5th, 0.9 % | 39 V | −4.5 V | **12.3 A** at ~2.5 MHz |
| (c) small, mismatched DC link 100 / 70 µF | 35.4 A | 0.0 A | **4.8 %** | 5th, 4.7 % | **217 V** | −0.6 V | — |
| (d) S1a never turns on (driver fault) | **19.5 A** | **−9.7 A** | **14.4 %** | 2nd, 12 % | 83 V | **−144 V, still drifting** | — |

THD(2–40) is from an FFT of the last 50 Hz cycle (the display in the model includes the switching ripple). (b) The load current is untouched, but every switching edge pushes a CM current through the cable/motor capacitance, and the inverter-side current sensors see ±12 A spikes on a 35 A signal: a sampled current controller, a DESAT/over-current comparator or a bearing sees them, the load does not. (c) The NP current of PD-PWM has a strong 3rd-harmonic component; with a small DC link it moves the midpoint by ±110 V and the output gets 5th and 7th harmonics. Capacitor mismatch alone does not shift the midpoint on average (same NP offset), it only changes the ripple. (d) A dead outer switch removes the +V<sub>dc</sub>/2 level of phase a (the phase is clamped to NP except when its current is negative and S1's body diode conducts): DC and even harmonics in all three currents and a midpoint that drifts away. That is the signature to recognise when debugging: one phase with DC and a 2nd harmonic, NP voltage running off, and an outer-switch gate that never goes high (UVLO, DESAT latch or a missing gate supply).

*Checks.* Fundamental: m·V<sub>dc</sub>/2 / |R + jωL| = 360 / |10 + j1.57| = 35.6 A (sim 35.3 A, R<sub>on</sub> and dead-time losses). NP ripple from the switching-averaged NP current i<sub>NP</sub> = Σ(1 − |m sin θ<sub>x</sub>|)·i<sub>x</sub>: 37.5 V p-p for 2 × 470 µF (sim 39 V) and 207 V p-p for 170 µF (sim 217 V). CM: each level change moves the CM voltage by V<sub>dc</sub>/2/3 = 133 V; the loop is L<sub>cab</sub>/3 = 0.67 µH, 3C<sub>pg</sub> = 6 nF, R<sub>pg</sub>/3 = 3.3 Ω → Z<sub>0</sub> = 10.5 Ω, 133 V/10.5 Ω = 12.7 A, f<sub>0</sub> = 2.5 MHz (sim 12.3 A, 2.5 MHz).

## How the built models differ from the guide below

- **P4** (new; not in the guide): the MOSFET is a behavioural model so that its saturation can be controlled — the channel is a controlled current source i = I<sub>lim</sub>·x/√(1 + x²) with x = v<sub>DS</sub>/(R<sub>on</sub>I<sub>lim</sub>) (ohmic at low v<sub>DS</sub>, saturating at I<sub>lim</sub>), with C<sub>oss</sub>, an RC damper and an 800 V Zener as the avalanche clamp. I<sub>sat</sub> = 300 A at V<sub>GS</sub> = 15 V and 25 °C is illustrative, scaled by ((V<sub>GS</sub> − 3)/12)² and by (298 K/T<sub>j</sub>). T<sub>j</sub> comes from the Wolfspeed C3M0045065K junction-to-case Cauer network (same device as P1) with the case held at 75 °C. The DESAT detector is (v<sub>DS</sub> > 7 V) AND gate, followed by a blanking delay and a 200 ns response delay; after the trip I<sub>lim</sub> ramps down at `didt`.
- **P5** (the guide's "P4"): the transformer is a Linear Trafo3 (centre-tapped primary, 1:4.6, L<sub>lk</sub> 2 µH on the secondary, 150 µH magnetising per primary half) and the gate load is a real totem-pole stage (R<sub>drv</sub> 0.5 Ω, R<sub>G</sub> 2.5 Ω) charging the gate capacitance C<sub>g</sub> between −4 and +18 V, plus 3 mA driver quiescent load. The Zener split is selectable (`split`): 1 = 1 kΩ from VDD to COM and a 4.0 V Zener COM→VEE; 2 = 18 V Zener VDD→COM and 1 kΩ COM→VEE. The driver reference COM is moved by the switch-node source (400 V at 50 V/ns, corners rounded with 2 ns) so the CM current flows through C<sub>ps</sub> = 10 pF (+10 Ω) into the primary ground, which returns to PE through 10 nH. The rails start at their expected values (`V1_0`, `V2_0`), because the midpoint of a Zener split moves with R<sub>z</sub>(C<sub>1</sub> + C<sub>2</sub>) ≈ 9 ms; the low-line runs last 30 ms with the CM source off (`SR = 0`).
- **P6** (new): ideal MOSFETs with body diodes (R<sub>on</sub> 20 mΩ), clamp diodes 1 V / 10 mΩ, 50 mΩ source resistance in front of the split DC link, 47 kΩ balancing resistors and a 100 nF Y capacitor from the midpoint to PE. Each phase line has the current sensor, L<sub>cab</sub> and C<sub>pg</sub> + R<sub>pg</sub> to PE before the R-L load; with R<sub>pg</sub> = 1 GΩ the parasitic is effectively disconnected. The S1a fault is a gain of 0 on that gate only (S3a still follows its complementary signal).
- **P1**: Wolfspeed **C3M0045065K** (650 V, 45 mΩ — the SiC thermal model shipped with the PLECS 5 demos) instead of C3M0075120K, at **100 kHz** instead of 50 kHz. Its thermal description already has `Rgon`/`Rgoff` variables, so R<sub>G</sub> is set directly (no k<sub>RG</sub> table). Gates come from two Pulse Generators with a 100 ns dead time (fixed duty, so no carrier is needed). Heat sink: R<sub>TIM</sub> 0.3 K/W, R<sub>th,ha</sub> 1.0 K/W, heat-sink capacitance scaled down so steady state is reached in 3 s. The electrical circuit is ideal (R<sub>on</sub> = 0); losses come from the device tables, so η = P<sub>out</sub>/(P<sub>out</sub> + ΣP<sub>loss</sub>). The low-side switch has no switching loss: it switches while its own body diode conducts, and the diode recovery is inside the high-side E<sub>on</sub> measured by Wolfspeed.
- **P2**: each switch is a MOSFET (R<sub>on</sub> 50 mΩ) with a separate diode (V<sub>F</sub> 1.5 V, 10 mΩ), so the diode current and loss can be measured directly. Dead time uses two **Turn-on Delay** blocks after the comparator. The voltage error is the switching-period average of v<sub>AN</sub> minus the same-averaged reference; THD uses the continuous THD block at 50 Hz.
- **P3**: the bootstrap is wired directly to the phase-a switch node (no copied voltage source). "m → 1" is run as **m = 1.15**: at m = 1 the high side is still switched off briefly in almost every carrier period, so C<sub>boot</sub> keeps being refreshed. The C<sub>boot</sub> load is I<sub>QBS</sub> plus a 0.6 A × 100 ns pulse (Q<sub>G</sub> = 60 nC) at every high-side turn-on; the UVLO is a Relay (8.5 V on / 8.0 V off) ANDed with the PWM. Solver: RADAU (the circuit is stiff).

---
## Build-it-yourself guide (written before the models were built)
## P1 — R<sub>G</sub> → losses → junction temperature

**Circuit.** 400 V DC source → synchronous buck → 200 V, 10 A load (L = 470 µH, C = 47 µF, R = 20 Ω). f<sub>sw</sub> = 50 kHz.

1. *Library → Electrical → Power Semiconductors →* **MOSFET with Diode** for both switches.
2. Download a vendor PLECS thermal model (Wolfspeed: device page → *Design Resources → PLECS model*; Infineon: *Simulation models → PLECS*). Example part: C3M0075120K. In each switch, set *Thermal description* to that file.
3. *Library → Thermal →* **Heat Sink** around both switches, a **Thermal Resistance** of 0.5 K/W to a **Constant Temperature** of 40 °C.
4. Gate signals: **Triangular Carrier** + **Comparator** (D = 0.5) and **Not** for the low-side switch. Add dead time with *Library → Control → Modulators →* **Blanking Time** (200 ns).
5. Probes: a **Probe** on each switch with *Conduction loss*, *Switching loss* and *Junction temperature*. Pass the losses through **Periodic Average** blocks (period 1/f<sub>sw</sub>).
6. **R<sub>G</sub> dependence.** The loss tables are measured at one external R<sub>G</sub>, which is stated in the datasheet. Read the factor k(R<sub>G</sub>) = E<sub>sw</sub>(R<sub>G</sub>)/E<sub>sw</sub>(R<sub>G,datasheet</sub>) from the *Switching energy vs. R<sub>G</sub>* curve. Then do one of the following:
   - if the thermal description has an R<sub>G</sub> variable (newer Wolfspeed/Infineon models do), set it in the switch dialog;
   - otherwise open the thermal description, add a custom variable `kRg`, and multiply the E<sub>on</sub>/E<sub>off</sub> tables by `kRg`.
7. Sweep R<sub>G</sub> = 2.5, 5, 10, 20 Ω using *Simulation → Simulation Scripts*:
   ```
   Rg  = [2.5 5 10 20]; kRg = [0.8 1.0 1.5 2.4];   % read kRg from the datasheet curve
   for i = 1:4
     plecs('set', '', 'InitialState', ''); plecs('set','Buck','kRg', num2str(kRg(i)));
     out = plecs('simulate'); % store mean losses and final Tj from out.Values
   end
   ```
8. **Result to show:** a table and plot of P<sub>sw</sub>, efficiency and T<sub>j</sub> against R<sub>G</sub>. Put it next to the LTspice dv/dt and overshoot against R<sub>G</sub> from file 02. Together they show the whole trade-off: a lower R<sub>G</sub> means lower loss and cooler, but more dv/dt and ringing.

## P2 — dead time

**Circuit.** 600 V split DC link → one half-bridge (ideal **MOSFET with Diode**, with diode forward voltage 1.5 V and R<sub>on</sub> 50 mΩ) → R-L load (10 Ω, 5 mH) to the mid-point. Sine PWM: 50 Hz reference, m = 0.8, 20 kHz **Triangular Carrier**.

1. Insert **Blanking Time** between the comparator and the two gates, with t<sub>d</sub> = 100 ns, 500 ns and 2 µs (three runs, or a script).
2. Measure the load current, then **Fourier Transform** / **THD** blocks on the load current, and the diode conduction loss (Probe → *Diode conduction loss*).
3. **Result to show:** the current waveform zero-crossing distortion and THD against t<sub>d</sub>. Then link it back to the driver. The minimum t<sub>d</sub> is set by the driver propagation-delay mismatch plus the switch's turn-off time (deck slide on dead time). Anything above that only adds distortion and diode loss.

## P3 — bootstrap supply in a 3-phase inverter

**Circuit.** 3-phase two-level inverter (six **MOSFET with Diode**, 300 V DC), sine PWM 10 kHz, star R-L load.

1. Gate-drive supply of phase a, as its own small circuit:
   - V<sub>DD</sub> = 12 V **DC Voltage Source** → **Resistor** 4.7 Ω → **Diode** (D<sub>boot</sub>) → node HB;
   - **Capacitor** C<sub>boot</sub> from HB to the phase-a switch node (use a **Voltage Meter** + **Controlled Voltage Source** to copy the switch-node voltage, or wire it directly to the power stage);
   - load on C<sub>boot</sub>: a **Controlled Current Source** = I<sub>QBS</sub> + Q<sub>G</sub>·f<sub>sw</sub> while the high-side is on, I<sub>QBS</sub> otherwise (I<sub>QBS</sub> = 150 µA, Q<sub>G</sub> = 60 nC).
2. **Relay** (on 8.5 V, off 8.0 V) on V<sub>HB−SW</sub> = the high-side UVLO. AND its output with the high-side PWM before it reaches the switch.
3. Run three cases:
   - (a) normal operation, m = 0.9;
   - (b) m → 1 (over-modulation, so the high side is on for a long time);
   - (c) start-up with C<sub>boot</sub> discharged.

   Repeat each with C<sub>boot</sub> = 100 nF and 1 µF.
4. **Result to show:** V<sub>boot</sub> droop and the moment UVLO cuts the gate, which is exactly the symptom in debug-clinic case 6. Also the fix: a larger C<sub>boot</sub>, a minimum off-time, or pre-charging by turning the low-side switches on first.

## P4 — isolated bias supply  *(built as P5 above)*

**Circuit.** 5 V → push-pull, i.e. two ideal switches at 410 kHz with 50 % duty and break-before-make (SN6505-style) → **Transformer** (centre-tapped primary, 1:2.6) → full-bridge rectifier → 22 V → Zener split into +18/−4 V (or 15/−4 V) with two 1 µF caps.

1. The load is the gate. Use a **Controlled Current Source** that draws a 2 A, 30 ns pulse into +18 V at each turn-on and from −4 V at each turn-off, at f<sub>sw</sub> = 100 kHz (that's Q<sub>G</sub> ≈ 60 nC).
2. **Result to show:** the ripple on +18 V and −4 V. Then the effect of making the bulk capacitors 10× smaller. A good last check: does −4 V collapse when the Zener bias current is too low?

---
### Putting PLECS results in the deck
Slide-ready figures made from the exported scope data are already in `deck/img/plecs/` (P1_rg_sweep, P1_thermal_transient, P2_deadtime_error, P2_thd_diode_loss, P2_gate_detail, P3_overmodulation_uvlo, P3_startup, P4_desat_blanking, P4_softoff_vgs, P5_rails_split, P5_decoupling_cm, P6_currents_cases, P6_np_cm_harmonics). To export more, use the scope’s *File → Export → as Bitmap / as CSV*. They go on the *Simulation* slide next to the LTspice results; the browser simulator in the deck shows the same trends interactively.
