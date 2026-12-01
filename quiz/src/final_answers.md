---
title: "EE561 — Final Exam Questions: Solutions (Gate Drive Design)"
---
<div class="meta">Worked solutions to the three proposed final-exam questions · Module owner: Mohammad Amirkhani</div>

## F1 · Bootstrap supply at low speed (numerical)
A 600 V HVIC drives the high side of a motor-drive leg. Q<sub>G</sub> = 60 nC, Q<sub>LS</sub> = 3 nC, I<sub>QBS</sub> = 120 µA, I<sub>lk</sub> = 10 µA, V<sub>DD</sub> = 15 V, V<sub>F</sub> = 0.8 V, high-side UVLO 8.3 V, 1 V margin, D<sub>max</sub> = 0.95.
a) Find C<sub>boot,min</sub> at f<sub>sw</sub> = 20 kHz and choose a value. b) At low motor speed the high side stays on as if f<sub>sw</sub> = 1 kHz. Is your capacitor still adequate? c) Give two other fixes.

<div class="ans"><b>Solution.</b> a) t<sub>on</sub> = 0.95/20 kHz = 47.5 µs; Q<sub>tot</sub> = 60 + 3 + 130 µA·47.5 µs = 69.2 nC; ΔV = 15 − 0.8 − 8.3 − 1 = 4.9 V → C<sub>min</sub> = 14.1 nF; choose ≥ 3× and ≥ 10 C<sub>G</sub> (C<sub>G</sub> ≈ Q<sub>G</sub>/V<sub>DD</sub> = 4 nF) → <b>47 nF</b>. b) t<sub>on</sub> = 950 µs → Q<sub>tot</sub> = 63 + 123.5 = 186.5 nC → C<sub>min</sub> = 38 nF: 47 nF works with almost no margin → choose ≥ 150 nF. c) Periodic refresh pulse of the low side; isolated bias for the high side; lower-leakage driver; larger V<sub>DD</sub> within limits.</div>

## F2 · Miller clamp vs. negative bias (numerical + conceptual)
The OFF low-side SiC MOSFET of an 800 V leg sees 60 V/ns. In the fast part of the transition C<sub>GD</sub> ≈ 10 pF, C<sub>GS</sub> = 1.5 nF, R<sub>G,int</sub> = 4 Ω, R<sub>G,off,ext</sub> = 6 Ω, R<sub>OL</sub> = 1 Ω, V<sub>TH,min</sub> = 1.9 V (hot), V<sub>off</sub> = 0 V.
a) Estimate the peak v<sub>GS</sub> including the finite transition time. b) Repeat with an active Miller clamp (1 Ω at the gate pin). c) Repeat with V<sub>off</sub> = −4 V and the clamp. Comment.

<div class="ans"><b>Solution.</b> Model: first-order RC driven by i = C<sub>GD</sub>dv/dt = 0.6 A for t<sub>r</sub> = 800/60 = 13.3 ns. a) R = 11 Ω, τ = R(C<sub>GS</sub>+C<sub>GD</sub>) = 16.6 ns; ΔV = R·i·(1 − e<sup>−t<sub>r</sub>/τ</sup>) = 6.6 × 0.55 = <b>3.6 V</b> &gt; 1.9 V → false turn-on. b) Clamp bypasses R<sub>G,ext</sub> and the driver: R = 4 + 1 = 5 Ω, τ = 7.6 ns → 3.0 × 0.83 = <b>2.5 V</b> — still above V<sub>TH,min</sub>: the clamp cannot remove R<sub>G,int</sub>. c) −4 + 2.5 = <b>−1.5 V</b>, margin 3.4 V → safe. Also check the negative spike at the opposite edge stays above V<sub>GS,min</sub>.</div>

## F3 · Isolated gate-drive supply and driver thermal (design)
A six-switch SiC traction inverter: Q<sub>G</sub> = 160 nC at +18/−4 V, f<sub>sw</sub> = 40 kHz, driver I<sub>Q</sub> ≈ 4 mA on the output side, R<sub>OH</sub> ≈ R<sub>OL</sub> ≈ 2.5 Ω, R<sub>G,ext</sub> = 3 Ω, R<sub>G,int</sub> = 3.5 Ω, driver θ<sub>JA</sub> = 100 K/W, T<sub>a</sub> = 85 °C, dv/dt = 50 V/ns.
a) Power per isolated channel and the module rating. b) Driver junction temperature. c) Required CMTI; common-mode current through a 10 pF bias supply. d) Minimum number of isolated supplies and why designers often use six.

<div class="ans"><b>Solution.</b> a) P<sub>G</sub> = 160 nC·22 V·40 kHz = 0.141 W; quiescent 4 mA·22 V = 0.088 W → 0.23 W; with 2× margin → ≥ 0.46 W → <b>1 W module</b> (+18/−4 V or +20/−5 V with regulation). b) Driver share = 2.5/(2.5+3+3.5) = 0.28 → 0.039 + 0.088 = 0.127 W → ΔT = 12.7 K → <b>T<sub>j</sub> ≈ 98 °C</b>. c) CMTI ≥ 2 × 50 = <b>100 V/ns</b>; i<sub>CM</sub> = 10 pF · 50 V/ns = <b>0.5 A</b> per edge. d) <b>Four</b> (three high-side + one shared low-side); six are used to avoid ground-loop and common-source-inductance coupling between the low-side devices and for fault isolation.</div>
