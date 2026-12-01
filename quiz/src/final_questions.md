---
title: "EE561 — Potential Final Exam Questions (Gate Drive Design)"
---
<div class="meta">Three questions proposed for the final exam (solutions in a separate file) · Module owner: Mohammad Amirkhani</div>

## F1 · Bootstrap supply at low speed (numerical)
A 600 V HVIC drives the high side of a motor-drive leg. Q<sub>G</sub> = 60 nC, Q<sub>LS</sub> = 3 nC, I<sub>QBS</sub> = 120 µA, I<sub>lk</sub> = 10 µA, V<sub>DD</sub> = 15 V, V<sub>F</sub> = 0.8 V, high-side UVLO 8.3 V, 1 V margin, D<sub>max</sub> = 0.95.
a) Find C<sub>boot,min</sub> at f<sub>sw</sub> = 20 kHz and choose a value. b) At low motor speed the high side stays on as if f<sub>sw</sub> = 1 kHz. Is your capacitor still adequate? c) Give two other fixes.


## F2 · Miller clamp vs. negative bias (numerical + conceptual)
The OFF low-side SiC MOSFET of an 800 V leg sees 60 V/ns. In the fast part of the transition C<sub>GD</sub> ≈ 10 pF, C<sub>GS</sub> = 1.5 nF, R<sub>G,int</sub> = 4 Ω, R<sub>G,off,ext</sub> = 6 Ω, R<sub>OL</sub> = 1 Ω, V<sub>TH,min</sub> = 1.9 V (hot), V<sub>off</sub> = 0 V.
a) Estimate the peak v<sub>GS</sub> including the finite transition time. b) Repeat with an active Miller clamp (1 Ω at the gate pin). c) Repeat with V<sub>off</sub> = −4 V and the clamp. Comment.


## F3 · Isolated gate-drive supply and driver thermal (design)
A six-switch SiC traction inverter: Q<sub>G</sub> = 160 nC at +18/−4 V, f<sub>sw</sub> = 40 kHz, driver I<sub>Q</sub> ≈ 4 mA on the output side, R<sub>OH</sub> ≈ R<sub>OL</sub> ≈ 2.5 Ω, R<sub>G,ext</sub> = 3 Ω, R<sub>G,int</sub> = 3.5 Ω, driver θ<sub>JA</sub> = 100 K/W, T<sub>a</sub> = 85 °C, dv/dt = 50 V/ns.
a) Power per isolated channel and the module rating. b) Driver junction temperature. c) Required CMTI; common-mode current through a 10 pF bias supply. d) Minimum number of isolated supplies and why designers often use six.

