---
title: "EE561 Quiz — Gate Drive Design for Power Switches"
---
<div class="meta">METU EE561 · Fall 2026 · Module owner: Mohammad Amirkhani · Closed book, your own one-page cheat sheet allowed · 20 minutes · 50 points<br>Name: ______________________________ Student no.: ______________</div>

## Q1 · Numerical design <span class="pts">16 pts</span>
A MOSFET switches a clamped inductive load in a 400 V half-bridge with I<sub>L</sub> = 15 A. Datasheet/model: C<sub>iss</sub> = 1.8 nF, Q<sub>GD</sub> = 15 nC, Q<sub>G</sub> = 50 nC (0 → 15 V), V<sub>TH</sub> = 3 V, channel I<sub>D</sub> = K(V<sub>GS</sub> − V<sub>TH</sub>)² with K = 3 A/V², R<sub>G,int</sub> = 2 Ω. The driver swings 15 V / 0 V with R<sub>OH</sub> = 2 Ω, R<sub>OL</sub> = 1 Ω.

a) Find the Miller plateau voltage V<sub>pl</sub>. (3)
b) Choose the external turn-on resistor R<sub>G,on</sub> (E24) for a turn-on plateau of 20 ns. What is the average dv/dt? (5)
c) With the same external resistor at turn-off, how long is the turn-off plateau? Which R<sub>G,off</sub> gives 20 ns? (5)
d) The gate loop inductance is 20 nH. Is the turn-off gate loop adequately damped? (3)
<div class="space"></div>

## Q2 · Conceptual <span class="pts">12 pts</span>
Explain physically why v<sub>GS</sub> stays constant during the Miller plateau. Then state, with one line of reasoning each, what happens to the plateau **level** and **duration** when (i) the load current doubles, (ii) R<sub>G</sub> doubles, (iii) a 5 nH common-source inductance is added.
<div class="space"></div>

## Q3 · Simulation “what-if” <span class="pts">10 pts</span>
In the deck’s switching playground (or `simulations/ltspice/01_dpt_miller.cir`) the base case (400 V, 10 A, R<sub>G,on</sub>/R<sub>G,off</sub> = 10/5 Ω, L<sub>S</sub> = 2 nH, L<sub>loop</sub> = 15 nH) gives E<sub>on</sub> ≈ 41 µJ and E<sub>off</sub> ≈ 17 µJ.
Predict the direction and rough size of the change in E<sub>on</sub>, turn-on dv/dt and the turn-off v<sub>DS</sub> peak when L<sub>S</sub> is increased to 8 nH. Justify with the gate-loop equation.
<div class="space"></div>

## Q4 · Critique a flawed design <span class="pts">12 pts</span>
<div class="box">An 800 V SiC MOSFET half-bridge (TO-247-3, V<sub>TH,min</sub> = 1.8 V at 175 °C, V<sub>GS</sub> range −8/+19 V) for a 100 kHz inverter uses: an IR2110 bootstrap driver (500 V offset, CMTI ≈ 50 V/ns, UVLO 8.6 V), +12 V / 0 V gate drive, R<sub>G,ext</sub> = 0 Ω “for minimum switching loss”, an 8 cm gate trace from the driver to the device with the return through the power-ground plane, and a single 10 µF electrolytic DC-link capacitor 10 cm from the leg. There is no short-circuit protection.</div>
List at least **five** problems and a fix for each.
<div class="space"></div>
