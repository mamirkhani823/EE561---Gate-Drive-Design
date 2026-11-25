---
title: "EE561 Quiz — Answer Key (Gate Drive Design)"
---
<div class="meta">Module owner: Mohammad Amirkhani · numbers reproduced with the deck’s GDSim model and checked by hand</div>

## Q1
a) V<sub>pl</sub> = V<sub>TH</sub> + √(I<sub>L</sub>/K) = 3 + √(15/3) = **5.24 V**. (3)

b) I<sub>G</sub> = Q<sub>GD</sub>/t<sub>pl</sub> = 15 nC / 20 ns = 0.75 A; R<sub>G,tot</sub> = (15 − 5.24)/0.75 = 13.0 Ω; R<sub>G,ext</sub> = 13.0 − R<sub>OH</sub> − R<sub>G,int</sub> = 13.0 − 2 − 2 = 9.0 Ω → **9.1 Ω**. Average dv/dt = 400 V/20 ns = **20 V/ns**. (5)

c) I<sub>G,off</sub> = (V<sub>pl</sub> − 0)/(9.1 + 1 + 2) = 5.24/12.1 = 0.433 A → t<sub>pl,off</sub> = 15 nC/0.433 A ≈ **34.7 ns** (slower because V<sub>pl</sub> − V<sub>off</sub> ≪ V<sub>on</sub> − V<sub>pl</sub>). For 20 ns: R<sub>tot</sub> = 5.24/0.75 = 6.98 Ω → R<sub>G,off,ext</sub> = 6.98 − 3 = 3.98 → **3.9 Ω** (with a steering diode or split output). (5)

d) R<sub>crit</sub> = 2√(L<sub>G</sub>/C<sub>iss</sub>) = 2√(20 nH/1.8 nF) = 6.67 Ω. Turn-off R<sub>tot</sub> = 3.9 + 1 + 2 = 6.9 Ω → ζ ≈ 1.03: **just adequately damped**; turn-on ζ ≈ 1.97. Any shorter layout improves margin. (3)

## Q2
During the plateau the diode is off, so the channel must carry exactly I<sub>L</sub>; the transfer characteristic pins v<sub>GS</sub> = V<sub>TH</sub> + √(I<sub>L</sub>/K). With v<sub>GS</sub> constant, C<sub>GS</sub> takes no current and all of I<sub>G</sub> discharges C<sub>GD</sub> (v<sub>DS</sub> falls at I<sub>G</sub>/C<sub>GD</sub>). (4)
(i) Level rises: overdrive × √2 (5.24 → 6.16 V in Q1); duration rises a little because I<sub>G</sub> = (V<sub>on</sub>−V<sub>pl</sub>)/R falls. (3)
(ii) Level unchanged; duration ≈ doubles (I<sub>G</sub> halves). (2)
(iii) L<sub>S</sub>·di/dt opposes the driver during current rise → v<sub>GS</sub> rises more slowly, current-rise interval lengthens; during the plateau di/dt ≈ 0 so the level is the same, but E<sub>on</sub> increases. (3)

## Q3
L<sub>S</sub> appears in the gate loop: V<sub>drv</sub> = i<sub>G</sub>R + L<sub>G</sub>di<sub>G</sub>/dt + v<sub>GS</sub> + L<sub>S</sub>(di<sub>D</sub>/dt + di<sub>G</sub>/dt). During current rise L<sub>S</sub>di<sub>D</sub>/dt subtracts from the drive → slower di/dt and dv/dt, longer v·i overlap. Model result: E<sub>on</sub> 41 → **≈ 64 µJ (+55 %)**, turn-on dv/dt 33 → **≈ 24 V/ns**, E<sub>off</sub> 17 → ≈ 35 µJ, v<sub>DS</sub> peak 463 → **≈ 493 V** (L<sub>S</sub> is also part of the power loop). Full marks for correct directions, a magnitude estimate of tens of %, and the gate-loop argument. (10)

## Q4 (any five, 12 pts)
1. **IR2110 offset 500 V < 800 V** → isolated driver (reinforced, ≥ 1.2 kV working).
2. **CMTI ≈ 50 V/ns** too low for SiC edges → CMTI ≥ 100 V/ns.
3. **+12 V on**: SiC R<sub>DS(on)</sub> still high, near-linear operation → +15…+18 V per datasheet.
4. **0 V off with V<sub>TH,min</sub> 1.8 V** → crosstalk/shoot-through → −3…−5 V and/or Miller clamp.
5. **UVLO 8.6 V** allows driving SiC in its resistive region → UVLO ≥ 12–15 V.
6. **R<sub>G,ext</sub> = 0 Ω with 8 cm loop (≈ 60–80 nH)** → ζ ≪ 1, gate ringing beyond −8/+19 V → driver at the device, R<sub>G</sub> from dv/dt and damping, gate/return pair on adjacent layers.
7. **Return through power ground / no Kelvin** → common-source inductance → Kelvin-source (TO-247-4) and separate return.
8. **Electrolytic DC link 10 cm away** → large commutation loop, overshoot → film + ceramic decoupling directly across the leg.
9. **No short-circuit protection** with 2–3 µs withstand → DESAT (short blanking) or shunt OCP, soft turn-off.
10. **Bootstrap at 800 V with SiC** → isolated bipolar bias supply with low C<sub>iso</sub>.
