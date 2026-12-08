# -*- coding: utf-8 -*-
# Lecture-notes text, keyed by slide id. HTML fragments. Numbers match the live models in the deck.
NOTES = {}
Q = {}   # "check yourself" questions (with short answers)

NOTES['s-title'] = """<p>This module covers how a power switch is turned on and off through its gate. That covers the switching physics, the circuits that drive the gate, the parasitics that spoil it, how to protect the switch, how to lay out the board and how to debug the result. Every waveform in the slides comes from a small circuit model that runs in the browser (<code>deck/js/gdsim.js</code>), so each figure can be changed live in class. The same model drives the design app.</p>"""

NOTES['s-refs'] = """<p>The instructor asked for the references at the start. References [1]–[9] are the application notes the course provides: TI's gate-driver fundamentals (SLUA618) and parameter-extraction appendix (SLUP170), Nexperia AN90059, the TI IGBT/SiC e-book (SLYY169), the Wolfspeed SiC-module note, Fuji's IGBT manual, the PCIM 2019 SiC supply paper, the CISTEM 2022 design-methodology paper and TI's bootstrap note. References [10]–[12] are the research papers behind the crosstalk and active-gate-drive material. [13]–[18] are textbooks and standards.</p>"""
NOTES['s-refs2'] = """<p>References [19]–[28] come from the second batch of reading. They are the source of several numbers used later:</p>
<ul><li>the TI seminar's architecture comparison [20];</li><li>the measured SiC crosstalk spikes and C<sub>rss</sub>/C<sub>iss</sub> ratios [21];</li><li>Fuji's dead-time test [22];</li><li>the IIT Madras discrete DESAT circuit with its 2.8 µs trip and nuisance-trip lesson [24].</li></ul>"""
NOTES['s-videos'] = """<p>This slide is a link list for self-study and is not presented. It holds the course video playlist and short application notes.</p>"""
NOTES['s-toc'] = """<p>The contents slide groups the slides by the nine topics of the course brief. Every entry is a link. During the talk the same index opens from any slide with <kbd>I</kbd> or the ☰ button, which is useful for jumping back during Q&amp;A.</p>"""
NOTES['s-obj'] = """<p>The objectives are practical: after the module you should be able to put numbers on a gate drive, not only describe it. Timing: switching physics about 11 min; driver fundamentals and parasitics 11 min; design and component selection 5 min; protection 4 min; debugging 6.5 min; PCB layout 3 min; SiC/GaN and isolated supplies 4.5 min; tools and wrap-up 4 min. Debugging gets the most time on purpose.</p>"""

NOTES['s-why'] = """<p>The external gate resistance R<sub>G</sub> is the single most important design variable of a gate drive. Each point of the sweep is a complete transient simulation of a 400 V / 10 A clamped-inductive switching cell.</p>
<p>As R<sub>G</sub> decreases, the gate current during the switching transition grows, so the voltage and current transitions get shorter and the switching energy E<sub>on</sub> + E<sub>off</sub> falls roughly in proportion to R<sub>G</sub>. The price is a higher dv/dt and di/dt. Those raise:</p>
<ul><li>conducted and radiated EMI;</li><li>the voltage overshoot L<sub>loop</sub>·di/dt;</li><li>the current injected into the complementary switch's gate (crosstalk);</li><li>the stress on the isolation barrier (CMTI).</li></ul>
<p>Gate-drive design is therefore a constrained optimisation: as fast as the parasitics, EMI and the other switch allow. The three jobs of the driver summarise the rest of the module:</p>
<ol><li>Move charge quickly where it matters, which is the Miller plateau.</li><li>Hold the gate firmly off when the other switch moves.</li><li>Survive and report faults.</li></ol>"""

NOTES['s-caps'] = """<p>For the gate driver, a MOSFET (or IGBT) is three capacitances and a voltage-controlled current source:</p>
<ul><li><b>C<sub>GS</sub></b> is almost constant.</li><li><b>C<sub>DS</sub></b> falls with v<sub>DS</sub> like a junction capacitance.</li><li><b>C<sub>GD</sub></b>, the Miller capacitance, is strongly nonlinear: large when v<sub>DS</sub> is small and tens of times smaller at the bus voltage.</li></ul>
<p>Datasheets give C<sub>iss</sub>, C<sub>oss</sub> and C<sub>rss</sub>, from which C<sub>GS</sub> = C<sub>iss</sub> − C<sub>rss</sub>, C<sub>GD</sub> = C<sub>rss</sub> and C<sub>DS</sub> = C<sub>oss</sub> − C<sub>rss</sub> [2].</p>
<p>The channel is modelled as i<sub>D</sub> = K(v<sub>GS</sub> − V<sub>TH</sub>)² in saturation, with a linear region below. The parameters K and V<sub>TH</sub> come from the transfer curve. The internal gate resistance R<sub>G,I</sub> (typically 1–2 Ω for Si, 2–10 Ω for SiC) sits inside the package and cannot be bypassed. In the SLUP170 example (IRFP450), C<sub>GS</sub> = 2600 − 340 = 2260 pF and R<sub>G,I</sub> ≈ 1.6 Ω, measured with an impedance bridge [2].</p>
<p>The key observation for what follows: the driver sees a <i>huge</i> capacitance at the end of the turn-on transition, when v<sub>DS</sub> is low and C<sub>GD</sub> is large.</p>"""

NOTES['s-ton'] = """<p>The standard test circuit is the clamped inductive load: an inductor carrying I<sub>L</sub>, a free-wheeling diode, and the switch under test (the double-pulse-test cell). Turn-on has four intervals:</p>
<ol>
<li><b>Delay (t<sub>0</sub>–t<sub>1</sub>).</b> The driver charges C<sub>iss</sub> through R<sub>G,tot</sub>. v<sub>GS</sub> rises exponentially to V<sub>TH</sub>; nothing happens in the power stage.</li>
<li><b>Current rise (t<sub>1</sub>–t<sub>2</sub>).</b> The channel starts to conduct and takes current from the diode. The diode still conducts, so v<sub>DS</sub> stays at V<sub>bus</sub>, apart from a dip of L<sub>loop</sub>·di/dt. v<sub>GS</sub> keeps rising because the channel current must increase.</li>
<li><b>Miller plateau (t<sub>2</sub>–t<sub>3</sub>).</b> Once i<sub>D</sub> = I<sub>L</sub> the diode turns off and v<sub>DS</sub> can fall. The gate current now discharges C<sub>GD</sub>, and v<sub>GS</sub> stays at the plateau voltage.</li>
<li><b>Overdrive (t<sub>3</sub>–t<sub>4</sub>).</b> v<sub>DS</sub> has collapsed and v<sub>GS</sub> rises to V<sub>on</sub>. This lowers R<sub>DS(on)</sub> but is not part of the switching loss.</li></ol>
<p>Switching energy is dissipated only in intervals 2 and 3, where voltage and current overlap. The driver needs to be strong precisely there.</p>
<p><b>Datasheet switching times.</b> t<sub>d(on)</sub>, t<sub>r</sub>, t<sub>d(off)</sub> and t<sub>f</sub> are read on v<sub>DS</sub> at 10 %/90 % crossings: t<sub>d(on)</sub> runs from 10 % of the v<sub>GS</sub> swing until v<sub>DS</sub> has fallen to 90 %, and t<sub>r</sub> from 90 % to 10 % of v<sub>DS</sub>. With an inductive load v<sub>DS</sub> does not move before i<sub>D</sub> = I<sub>L</sub>, so t<sub>d(on)</sub> contains interval 1 and most of interval 2 (it is not pure delay; the L<sub>loop</sub>·di/dt dip can pull v<sub>DS</sub> below 90 % a little early), and t<sub>r</sub> is essentially the Miller plateau, t<sub>r</sub> ≈ Q<sub>GD</sub>/I<sub>G,pl</sub>. Turn-off mirrors this: t<sub>d(off)</sub> covers the fall of v<sub>GS</sub> to V<sub>pl</sub>, t<sub>f</sub> the rise of v<sub>DS</sub>, and the later current fall is in neither. Wolfspeed measures these times with a resistive load (C2M0080120D: 800 V, 20 A, R<sub>L</sub> = 40 Ω, R<sub>G(ext)</sub> = 2.5 Ω), so they are for comparing parts. E<sub>on</sub>/E<sub>off</sub> come from a clamped inductive test and are the numbers to use for losses; scale both roughly with R<sub>G,tot</sub>.</p>
<p>The small current overshoot at the start of interval 3 is the discharge of the switch-node capacitance (and any diode reverse-recovery charge) through the channel. In the schematic, red marks the power current path and blue the gate current path for each interval.</p>
<p><b>Ideal first, then real.</b> The first six clicks use an idealised switch (no diode recovery, no C<sub>oss</sub> or C<sub>j</sub> currents, no loop inductance), so the four intervals are clean and the plateau sits exactly at V<sub>TH</sub> + √(I<sub>L</sub>/K). The last click overlays the real waveforms: (a) v<sub>DS</sub> dips by L<sub>loop</sub>·di/dt while the current rises; (b) i<sub>D</sub> overshoots I<sub>L</sub> by the diode recovery current plus C<sub>j</sub>·dv/dt; (c) v<sub>GS</sub> bumps above the ideal plateau because the channel must carry those extra currents; and the loop rings afterwards.</p>"""

NOTES['s-plateau'] = """<p>During the plateau the diode is off, so the channel must carry exactly the load current. The transfer characteristic then fixes the gate voltage:</p>
<div class="eq">I<sub>L</sub> = K(V<sub>pl</sub> − V<sub>TH</sub>)² &nbsp;⇒&nbsp; V<sub>pl</sub> = V<sub>TH</sub> + √(I<sub>L</sub>/K)</div>
<p>Because v<sub>GS</sub> is constant, no current flows into C<sub>GS</sub>. All of the gate current therefore flows through C<sub>GD</sub>, and the drain voltage falls at the rate the gate current allows:</p>
<div class="eq">I<sub>G</sub> = (V<sub>on</sub> − V<sub>pl</sub>)/R<sub>G,tot</sub>, &nbsp; dv<sub>DS</sub>/dt = −I<sub>G</sub>/C<sub>GD</sub>(v<sub>DS</sub>), &nbsp; t<sub>pl</sub> = Q<sub>GD</sub>/I<sub>G</sub></div>
<p>With V<sub>TH</sub> = 3.5 V, K = 4 A/V² and I<sub>L</sub> = 10 A the static plateau is 5.08 V. With V<sub>on</sub> = 12 V and R<sub>G,tot</sub> = 13.5 Ω the plateau gate current is ≈ 0.51 A, which gives ≈ 30 V/ns (10–90 %).</p>
<p>The gate-charge curve on the right is obtained by integrating the simulated gate current. It is the same curve as the datasheet's “gate charge characteristic”; the flat part is Q<sub>GD</sub>. Its small bump is real physics: while v<sub>DS</sub> falls, the switch-node capacitance discharges through the channel, so the channel briefly carries more than I<sub>L</sub> and needs a slightly higher v<sub>GS</sub>.</p>
<p><b>Turn-off is the mirror image.</b> The plateau current is (V<sub>pl</sub> − V<sub>off</sub>)/R<sub>G,tot</sub>. Because V<sub>pl</sub> is only a few volts above zero, this current is much smaller than at turn-on, and turn-off is slower for the same resistor. That is why designs use a smaller R<sub>G,off</sub> and/or a negative V<sub>off</sub>.</p>"""

NOTES['s-toff'] = """<p>Turn-off runs the intervals in reverse:</p>
<ol><li>Delay while C<sub>iss</sub> discharges from V<sub>on</sub> to the plateau.</li><li>The plateau, while v<sub>DS</sub> rises to V<sub>bus</sub> and the gate current charges C<sub>GD</sub>.</li><li>The current fall, as v<sub>GS</sub> drops from V<sub>pl</sub> to V<sub>TH</sub> and the current commutates to the diode.</li><li>Off.</li></ol>
<p>The voltage overshoot at the end of the current fall is L<sub>loop</sub>·di/dt, followed by ringing between the loop inductance and C<sub>oss</sub>.</p>
<p>The plateau gate current is (V<sub>pl</sub> − V<sub>off</sub>)/R<sub>G,off,tot</sub>. Moving V<sub>off</sub> from 0 to −5 V roughly doubles it. That shortens the plateau and lowers E<sub>off</sub> (14 µJ at 0 V in the model), at the cost of a faster di/dt and a slightly larger overshoot.</p>
<p>A negative rail has a second, often more important, benefit: it adds several volts of margin against dv/dt-induced turn-on (crosstalk slide). This is why IGBTs (−5 to −15 V) and SiC MOSFETs (−3 to −5 V) are usually driven with a negative off-state [4], [7].</p>"""

NOTES['s-play'] = """<p>The playground runs the full model with every parasitic exposed. Two experiments are worth doing in class:</p>
<ol>
<li><b>Common-source inductance.</b> Raise L<sub>S</sub> from 2 to 8 nH. E<sub>on</sub> rises from ≈ 41 µJ to ≈ 64 µJ and the turn-on dv/dt falls. The voltage L<sub>S</sub>·di/dt opposes the driver during the current rise (negative feedback).</li>
<li><b>Gate-loop resonance.</b> Set R<sub>G</sub> to 0–1 Ω and L<sub>G</sub> to 40 nH. The gate rings, overshooting V<sub>on</sub> and undershooting during the edges.</li></ol>
<p>Other things to try:</p>
<ul><li>diode I<sub>rr</sub>, which adds a current overshoot at turn-on;</li><li>a larger L<sub>loop</sub>, which gives turn-off overshoot and ringing;</li><li>a lower V<sub>bus</sub>, which makes dv/dt depend more on the nonlinear C<sub>GD</sub>.</li></ul>
<p>These base-case numbers are also used in quiz question 3.</p>"""

NOTES['s-igbt'] = """<p>(Optional slide.) An IGBT has a MOS gate, so it has the same four intervals and a Miller plateau, typically 9–11 V for modules. Fuji recommends +15 V ±10 % on and −5 to −15 V off [6]. A lower on-voltage raises V<sub>CE(sat)</sub> and changes the short-circuit current.</p>
<p>The difference is at turn-off. After the voltage rise, the stored minority charge in the drift region produces a <b>tail current</b> that the gate cannot remove. E<sub>off</sub> is therefore largely a device property.</p>
<p>IGBTs can withstand a short circuit for about 10 µs, which makes DESAT protection comfortable. Large modules use separate R<sub>G,on</sub>/R<sub>G,off</sub>, sometimes an extra C<sub>GE</sub>, and active clamping (a TVS chain from collector to gate) [13]. The figure is a qualitative sketch, not the MOSFET model.</p>"""

NOTES['s-role'] = """<p>Between the controller's PWM pin (3.3 V, milliamps) and the gate (±V, amperes) a driver does five jobs:</p>
<ol>
<li><b>Isolation or level shifting.</b> The gate voltage is defined relative to the source, which in a bridge moves by hundreds of volts at 10–150 V/ns.</li>
<li><b>Timing</b>: dead time, interlock, propagation delay and channel matching.</li>
<li><b>Current gain</b>: amperes of peak current through low output resistances R<sub>OH</sub>/R<sub>OL</sub>.</li>
<li><b>Protection</b>: UVLO, DESAT, Miller clamp, fault reporting.</li>
<li><b>Bias supply</b> for the floating side.</li></ol>
<p>Two formulas apply to every design. The peak current is set by the total resistance, not by the driver's datasheet peak:</p>
<div class="eq">I<sub>pk</sub> ≈ (V<sub>on</sub> − V<sub>off</sub>)/(R<sub>OH</sub> + R<sub>G,ext</sub> + R<sub>G,I</sub>)</div>
<p>The gate-drive power is independent of R<sub>G</sub>:</p>
<div class="eq">P<sub>G</sub> = Q<sub>G</sub>·ΔV<sub>G</sub>·f<sub>sw</sub></div>
<p>R<sub>G</sub> only decides <i>where</i> this power is dissipated: in the driver, the external resistor or R<sub>G,I</sub>. <b>This expression already includes both edges.</b> Charging the gate draws Q<sub>G</sub>·ΔV from the supply each cycle; half is dissipated during charging and half during discharging. A common slip, which appears in one of the reading lists, is to add a second “turn-off” term. Example [23]: 1.7 µC × 20 V × 10 kHz = 0.34 W in total.</p>"""

NOTES['s-discrete'] = """<p>(Optional slide.) Every driver IC contains one of these output stages:</p>
<ul>
<li><b>NPN/PNP emitter-follower totem pole.</b> Cheap and fast, with no cross-conduction because both transistors are followers. It loses V<sub>BE</sub> ≈ 0.7 V at each rail.</li>
<li><b>CMOS push-pull.</b> Swings rail to rail with low R<sub>DS(on)</sub>, but needs break-before-make timing; otherwise a shoot-through current spike occurs at every edge.</li>
<li><b>Pulse transformer.</b> Provides isolation and energy in one part. Because it is AC-coupled through C<sub>c</sub>, the gate amplitude depends on duty cycle unless a DC-restore circuit is added [1]. Leakage inductance causes ringing, so a gate Zener is recommended here [19].</li></ul>
<p>Nexperia AN90059 builds each stage from discretes and discusses level shifting from MCU logic [3].</p>"""

NOTES['s-types'] = """<p>The driver type follows from four questions:</p>
<ol><li>Is the switch ground-referenced?</li><li>How high is the floating voltage?</li><li>How fast are the edges?</li><li>Is safety isolation required?</li></ol>
<p>The options, from simplest to most capable:</p>
<ul>
<li><b>Low-side drivers</b> serve boost, flyback and PFC switches.</li>
<li><b>Bootstrap half-bridge HVICs</b> (junction-isolated or SOI, 100–1200 V) are the cheapest high-side solution. They provide <i>no galvanic isolation</i>, need periodic refresh of the bootstrap capacitor, and typically tolerate about 50 V/ns.</li>
<li><b>Pulse transformers</b> remain in rugged and resonant designs.</li>
<li><b>Optocoupler drivers</b> are slower and age with LED degradation.</li>
<li><b>Digital-isolator drivers</b> (capacitive or magnetic coupling, 2.5–5.7 kV<sub>rms</sub>, CMTI 100–300 V/ns) are the default for SiC, GaN and fast IGBTs.</li>
<li><b>“Smart” drivers</b> add configurability, diagnostics and functional-safety features.</li></ul>
<p>TI's quantitative comparison for one half-bridge [20]:</p>
<ul><li>pulse transformer + low-side driver: ≈ 20 ns delay, C<sub>IO</sub> ≥ 10 pF, ≈ 451 mm²;</li><li>digital isolator + HVIC: ≈ 100 ns, C<sub>IO</sub> &lt; 1 pF, ≈ 215 mm²;</li><li>dual isolated driver: 19 ns, CMTI &gt; 100 V/ns, ≈ 110 mm².</li></ul>
<p>Rule of thumb: above roughly 600 V, above 20 V/ns, for wide-bandgap devices, or when safety isolation is needed, use an isolated driver.</p>"""

NOTES['s-boot'] = """<p>When the low-side switch is on, the switch node is near 0 V and V<sub>DD</sub> charges C<sub>boot</sub> through D<sub>boot</sub> and R<sub>boot</sub>. When the high side turns on, the switch node rises to V<sub>bus</sub>, D<sub>boot</sub> blocks, and C<sub>boot</sub> alone supplies the high-side gate charge plus the driver's quiescent current I<sub>Q</sub>, which flows for the whole on-time. The capacitor must keep the high-side supply above the lowest gate voltage you accept for the longest on-time [9]:</p>
<div class="eq">C<sub>boot</sub> ≥ [Q<sub>G</sub> + I<sub>Q</sub>·D<sub>max</sub>/f<sub>sw</sub>] / (V<sub>DD</sub> − V<sub>F</sub> − V<sub>GS,min</sub> − margin)</div>
<p>Default values on the slide: Q<sub>G</sub> = 40 nC, 100 kHz, D<sub>max</sub> = 0.9, 150 µA. These give 41.4 nC per cycle and an allowed droop of 2.3 V, so C<sub>min</sub> = 18 nF, and 68 nF is chosen (≥ 3× the minimum and ≥ 10 C<sub>G</sub>).</p>
<p>Moving f<sub>sw</sub> to a few kHz with D close to 1 makes the quiescent-current term dominate. This is why low-speed motor drives need a refresh pulse or an isolated supply.</p>
<p>Other pitfalls:</p>
<ul><li>start-up with an empty C<sub>boot</sub>;</li><li>negative V<sub>S</sub> transients below COM [16];</li><li>reverse recovery of D<sub>boot</sub> (use fast or Schottky diodes);</li><li>the first-charge inrush current (limited by R<sub>boot</sub>);</li><li>C<sub>VDD</sub>, which should be ≥ 10 C<sub>boot</sub>.</li></ul>
<p>SOI drivers remove the parasitic bipolar paths that cause latch-up on negative V<sub>S</sub> spikes, lower the level-shift loss and integrate the bootstrap diode (R<sub>BS</sub> ≤ 40 Ω) [19].</p>"""

NOTES['s-crit'] = """<p>The driver datasheet parameters that matter, and how to use them:</p>
<ul>
<li><b>Peak source and sink current.</b> These must exceed ΔV/R<sub>G,tot</sub>. Sink is usually rated higher because turn-off has the smaller plateau current.</li>
<li><b>Split outputs.</b> These allow independent R<sub>G,on</sub>/R<sub>G,off</sub> without a steering diode.</li>
<li><b>Output voltage range.</b> It must cover V<sub>on</sub> − V<sub>off</sub> (SiC 20–25 V, IGBT up to 30 V).</li>
<li><b>Propagation delay and mismatch.</b> The mismatch adds directly to the required dead time.</li>
<li><b>CMTI.</b> Keep at least 2× the maximum switch-node dv/dt.</li>
<li><b>UVLO.</b> It must prevent operation where R<sub>DS(on)</sub> or V<sub>CE(sat)</sub> is still high; SiC needs 12–15 V.</li>
<li><b>Isolation ratings.</b> V<sub>IORM</sub> must cover the working voltage; V<sub>IOTM</sub> and surge ratings matter too, and reinforced isolation is required if users can touch the low-voltage side.</li>
<li><b>Package creepage.</b> About 4 mm for narrow SOIC, 8 mm for wide-body.</li></ul>
<p>R<sub>G</sub> must satisfy three constraints:</p>
<ol><li>speed, from the plateau-time relation;</li><li>gate-loop damping;</li><li>stress: overshoot, diode recovery and EMI.</li></ol>
<p>Datasheet traps:</p>
<ul><li>the “peak current” is often quoted at 18 V into a short;</li><li>R<sub>OH</sub> rises 30–50 % when hot;</li><li>Q<sub>G</sub> is quoted for one specific gate swing and must be rescaled to yours.</li></ul>"""

NOTES['s-lg'] = """<p>The gate driver output, the gate trace, C<sub>iss</sub> and the return path form a series RLC circuit with resonant frequency f<sub>0</sub> = 1/(2π√(L<sub>G</sub>C<sub>iss</sub>)) and damping ratio</p>
<div class="eq">ζ = R<sub>G,tot</sub>/(2√(L<sub>G</sub>/C<sub>iss</sub>))</div>
<p>Below ζ ≈ 0.5 the gate overshoots. This can exceed V<sub>GS,max</sub>, which is critical for GaN at +7 V. The undershoot can briefly re-open a switch that should be off, or close one that should be on.</p>
<p>With the default 50 nH and 0 Ω external resistance, ζ ≈ 0.38 and the gate rings at ≈ 15 MHz from −4 V to +15 V. A 1 cm loop is roughly 6–10 nH.</p>
<p>The fixes, in order of preference:</p>
<ol><li>Put the driver next to the switch, with the gate trace and its return on adjacent layers so their fields cancel [5].</li><li>Add a few ohms.</li><li>Use a ferrite bead only as a last resort; it adds loss and temperature dependence.</li></ol>"""

NOTES['s-ls'] = """<p>Common-source inductance L<sub>S</sub> is the part of the source connection shared by the gate loop and the power loop. During turn-on the drain current rises, and the voltage L<sub>S</sub>·di<sub>D</sub>/dt appears in series with the gate loop, <i>opposing</i> the driver. The gate current drops exactly when it is needed, the current rise slows and the switching loss increases. At turn-off the sign reverses but the effect again slows the edge.</p>
<p>In the model, E<sub>on</sub> is 32, 45 and 64 µJ for L<sub>S</sub> = 0.2, 3 and 8 nH. A TO-247-3 source leg alone contributes 5–8 nH.</p>
<p>The cure is a <b>Kelvin source</b>: a separate pin or trace that returns the gate current from the die's source, above the shared inductance. Four-pin packages (TO-247-4, D2PAK-7) and power modules provide it. Wolfspeed recommends always using it for the gate return [5].</p>"""

NOTES['s-xtalk'] = """<p>When one switch of a half-bridge turns on, the other switch (which is off) sees a positive dv/dt across its drain-source. The displacement current C<sub>GD</sub>·dv/dt flows through its gate resistance and the driver's pull-down, and raises its gate voltage. If v<sub>GS</sub> exceeds V<sub>TH</sub>, both switches conduct briefly: a partial shoot-through that adds loss and stress.</p>
<p>Two simple estimates bound the effect [2]:</p>
<div class="eq">ΔV<sub>GS</sub> ≈ R<sub>off,tot</sub>·C<sub>GD</sub>·dv/dt &nbsp;and&nbsp; ΔV<sub>GS</sub> ≤ V<sub>DS</sub>·C<sub>GD</sub>/C<sub>iss</sub></div>
<p>The second is the capacitive-divider limit. The ratio C<sub>rss</sub>/C<sub>iss</sub> varies between vendors by more than 2× for SiC (0.0015–0.0039) [21]. In the SLUP170 example (IRFP450) there is no dv/dt turn-on below V<sub>DS</sub> = 26.8 V, and R<sub>G,I</sub> alone limits the immune dv/dt to 6.4 kV/µs [2].</p>
<p>In the model at 50 V/ns the off-state gate reaches 2.6 V, a margin of 0.9 V to V<sub>TH</sub> = 3.5 V. Lowering V<sub>TH</sub> to its hot value or raising dv/dt shows the shoot-through current. The remedies are:</p>
<ul><li>an <b>active Miller clamp</b>, a low-impedance switch from the gate pin to source;</li><li>a <b>negative V<sub>off</sub></b>;</li><li>extra C<sub>GS</sub>, which slows the device;</li><li>lower dv/dt.</li></ul>
<p>The clamp acts at the pin, so it cannot remove R<sub>G,I</sub> or the gate-loop inductance. For SiC, with R<sub>G,I</sub> of several ohms, a negative rail is still needed [10]. Measured on a 2 kW SiC LLC, the spike was 2.49 V with 0 V off and 0.97 V with −3 V off [21]. Wang and Chung [12] show that L<sub>S</sub>·di/dt adds to this spike in synchronous bucks.</p>"""

NOTES['s-flow'] = """<p>The design proceeds in nine steps. The design app follows the same order.</p>
<ol>
<li><b>Converter specification</b>: topology, bus voltage, peak current, f<sub>sw</sub>, environment, standard.</li>
<li><b>Device data</b>: Q<sub>G</sub> at <i>your</i> gate swing, Q<sub>GD</sub>, C<sub>iss</sub>, R<sub>G,I</sub>, V<sub>TH</sub> at maximum T<sub>j</sub>, and the allowed V<sub>GS</sub> window.</li>
<li><b>Gate voltages</b> and UVLO.</li>
<li><b>Driver type</b>: low-side, bootstrap or isolated, plus the CMTI requirement.</li>
<li><b>R<sub>G,on</sub>/R<sub>G,off</sub></b> from the dv/dt target, then checked for damping and stress.</li>
<li><b>Driver IC</b>: peak currents, output range, delay matching, features, cost.</li>
<li><b>Bias supply</b>: power with margin, isolation capacitance.</li>
<li><b>Protection</b>: detection time must be shorter than the withstand time.</li>
<li><b>Layout and double-pulse test</b>, whose results feed back into step 5.</li></ol>
<p>Ben Ghorbal and Naouar formalise a similar systematic procedure for MOSFET drivers [8].</p>"""


NOTES['s-comp'] = """<p>The passive parts around the driver decide whether the design works.</p>
<ul>
<li><b>Gate resistors.</b> The pulse rating matters more than the average power: use anti-surge thick-film 0805/1206 parts, two or three in parallel to spread heat and lower ESL.</li>
<li><b>Steering Schottky.</b> Needed only for single-output drivers.</li>
<li><b>Bypass capacitors</b> on <i>every</i> rail, including V<sub>EE</sub>. Size them as C ≥ Q<sub>G</sub>/ΔV<sub>ripple</sub> and then use 10× that, placed at the pins [2].</li>
<li><b>R<sub>GS</sub></b> of 10–47 kΩ keeps the gate off when the driver is unpowered [19].</li>
<li><b>Gate clamp.</b> Back-to-back Zeners or a TVS at ≤ 80 % of V<sub>GS,max</sub>. These are often unnecessary with modern driver ICs and can even cause oscillation, so keep them for pulse-transformer drives and GaN [19].</li>
<li><b>Bootstrap parts</b>, sized as on the bootstrap slide.</li>
<li><b>DESAT network:</b> fast high-voltage diodes with low junction capacitance and a C0G blanking capacitor.</li>
<li><b>Isolated bias supply:</b> at least 2× the computed power, with C<sub>iso</sub> &lt; 10 pF.</li></ul>"""

NOTES['s-prot'] = """<p>Protection features map onto three classes of fault:</p>
<ul>
<li><b>Supply faults.</b> UVLO on both sides so the switch is never driven in its resistive region, a ready/power-good signal, and an active pull-down when unpowered.</li>
<li><b>Switching faults.</b> Interlock and dead time against logic errors, an active Miller clamp against dv/dt turn-on, input glitch filters against common-mode events, and a gate clamp.</li>
<li><b>Load and device faults.</b> DESAT or shunt over-current detection, soft or two-level turn-off to limit the L·di/dt overvoltage when interrupting a fault current, active clamping, over-temperature sensing, and a latched fault output reported across the barrier.</li></ul>
<p>A protection feature is only useful if the controller firmware reads and handles the fault line. Many “mysterious” lab trips are an unread FLT pin.</p>"""

NOTES['s-desat'] = """<p>In a short circuit the switch leaves saturation (IGBT) or the ohmic region (MOSFET): the current rises until the device limits it, and v<sub>CE</sub>/v<sub>DS</sub> rises to the bus voltage. The DESAT pin watches the on-state voltage through a high-voltage diode. While the device is on and healthy, the pin is clamped low; when the voltage rises, an internal current source charges the blanking capacitor until the threshold (typically 9 V) is crossed:</p>
<div class="eq">t<sub>detect</sub> = t<sub>blank,int</sub> + C<sub>blk</sub>(V<sub>DESAT</sub> − V<sub>on</sub>)/I<sub>chg</sub> + t<sub>filter</sub></div>
<p>The default IGBT case gives 1 µs + 100 pF × 6.5 V/500 µA + 0.2 µs ≈ 2.5 µs, well inside a 10 µs withstand time. With the same settings a SiC MOSFET (2–3 µs withstand) fails; shrinking C<sub>blk</sub> and the internal blanking makes it pass. Blanking as short as about 200 ns is used for SiC [7].</p>
<p>After detection the driver must <b>not</b> switch off hard. Interrupting several times the rated current at full speed would create a destructive L·di/dt spike, so soft or two-level turn-off is used.</p>
<p>SiC desaturates gradually, without a sharp knee, so a lower DESAT threshold or a shunt/Rogowski sensor is often preferred [4]. The IIT Madras thesis builds a discrete DESAT circuit (1–3 µs blanking) that tripped after 2.8 µs in a short-circuit test [24].</p>"""

NOTES['s-backup'] = """<p>Backup slides, not presented: what a gate driver does, isolation technologies, driver types, the component table, the protection map, soft turn-off and active clamping, the debugging checklist and IGBT differences. They are kept for questions.</p>"""
NOTES['s-example'] = """<p>Worked example: the gate drive of <b>one</b> high-side SiC switch in a 400 V half-bridge at 100 kHz (D ≤ 0.9), load current 30 A, power-loop inductance ≈ 10 nH, driven 0/15 V from a bootstrap through a driver with split outputs. Device (650 V / 60 mΩ SiC): Q<sub>G</sub> 46 nC, Q<sub>GD</sub> 17 nC, R<sub>G,int</sub> 3 Ω, C<sub>iss</sub> ≈ 1 nF, V<sub>pl</sub> ≈ 7 V, V<sub>TH</sub> ≈ 2.5 V; driver R<sub>src</sub> ≈ 1.5 Ω, R<sub>sink</sub> ≈ 0.8 Ω, I<sub>Q</sub> ≈ 2 mA. Design limits: dv/dt ≤ 25–30 V/ns, overshoot below 0.8·V<sub>DSS</sub> = 520 V.</p>
<p><b>Why we do not start from a "target peak current".</b> The peak gate current I<sub>pk</sub> = ΔV/R<sub>tot</sub> flows only at the first instant, when the gate is still at 0 V. The switching speed is set by the gate current on the Miller plateau, (V<sub>DD</sub> − V<sub>pl</sub>)/R<sub>tot</sub>, because that current charges C<sub>GD</sub> while v<sub>DS</sub> swings. So the resistor is chosen from the allowed dv/dt (and checked against di/dt); I<sub>pk</sub> is then computed only to size the driver output and the resistor pulse rating.</p>
<ol>
<li><b>R<sub>G,on</sub> from dv/dt</b>: average C<sub>GD,eq</sub> = Q<sub>GD</sub>/V<sub>bus</sub> = 42.5 pF; for 25 V/ns, I<sub>G,pl</sub> = 1.06 A; R<sub>tot</sub> = (15 − 7)/1.06 = 7.5 Ω; R<sub>G,on</sub> = 7.5 − 1.5 − 3 = 3.0 → 3.3 Ω.</li>
<li><b>di/dt and I<sub>pk</sub></b>: during the current rise v<sub>GS</sub> charges from V<sub>TH</sub> to V<sub>pl</sub> with τ = R<sub>tot</sub>C<sub>iss</sub> = 7.8 ns, so t<sub>ri</sub> = τ·ln[(15 − 2.5)/(15 − 7)] = 3.5 ns and di/dt = 30 A/3.5 ns ≈ 8.6 A/ns. With 10 nH that is an 86 V dip/ring. Raising R<sub>G,on</sub> slows dv/dt and di/dt together. I<sub>pk,on</sub> = 15/7.8 = 1.9 A → driver source ≥ 4 A. (Common-source inductance would lower di/dt further; with a Kelvin-source package it is small.)</li>
<li><b>R<sub>G,off</sub></b>: at turn-off the plateau current is driven only by V<sub>pl</sub> (7 V to the 0 V rail), so a smaller resistor gives a similar speed. For ≈ 30 V/ns: I<sub>G,pl</sub> = 1.28 A, R<sub>tot</sub> = 5.5 Ω, R<sub>G,off</sub> = 1.7 → 2.2 Ω (27 V/ns). Overshoot: t<sub>fi</sub> = 6 ns × ln(7/2.5) = 6.2 ns, di/dt = 4.8 A/ns, V<sub>pk</sub> = 400 + 48 = 448 V &lt; 520 V. I<sub>pk,off</sub> = 2.5 A → driver sink ≥ 5 A.</li>
<li><b>Damping</b>: R<sub>G,tot</sub> ≥ 2√(L<sub>G</sub>/C<sub>iss</sub>), i.e. L<sub>G</sub> ≤ C<sub>iss</sub>R<sub>G,tot</sub>²/4. Turn-off (6 Ω) is the worst case: L<sub>G</sub> ≤ 9 nH (turn-on 15 nH). This becomes a layout rule: driver within about 10 mm, return stacked under the gate trace.</li>
<li><b>C<sub>boot</sub></b>: the bootstrap gives 15 − 1.3 = 13.7 V and SiC wants about 13 V or more for its rated R<sub>DS(on)</sub>, so allow a droop of 0.5 V. Q<sub>tot</sub> = Q<sub>G</sub> + I<sub>Q</sub>t<sub>on,max</sub> = 46 + 2 mA × 9 µs = 64 nC; C<sub>boot</sub> ≥ 64 nC/0.5 V = 128 nF → 220 nF X7R 50 V (≈ 180 nF at 15 V after DC-bias derating, droop 0.36 V).</li>
<li><b>R<sub>boot</sub></b>: refill in the shortest off-time (1 µs) needs τ = R<sub>boot</sub>C<sub>boot</sub> ≤ 0.33 µs → R<sub>boot</sub> ≤ 1.5 Ω. Start-up inrush (13.7 V)/1.5 Ω ≈ 9 A → pulse-rated resistor; pre-charge with the low side on for ≥ 5τ ≈ 2 µs.</li>
<li><b>D<sub>boot</sub></b>: blocks the bus when the high side is on: V<sub>RRM</sub> ≥ 1.5 × 400 = 600 V → 650 V; no Q<sub>rr</sub> → SiC Schottky; I<sub>F,avg</sub> = 64 nC × 100 kHz = 6.4 mA; I<sub>FSM</sub> ≥ 9 A.</li></ol>
<p>The last click shows all values on the schematic and the formula sheet.</p>"""
NOTES['s-gan'] = """<p><b>What a GaN HEMT is.</b> The channel is a two-dimensional electron gas at the AlGaN/GaN interface, which exists without any gate voltage: the basic device is normally on (depletion mode). A p-GaN layer under the gate empties the channel at 0 V, giving an enhancement-mode (normally-off) switch that a positive gate voltage turns on. The device is lateral and small, so its capacitances are tiny: Q<sub>G</sub> ≈ 6 nC against 46 nC for a SiC MOSFET of similar rating, and edges of 1–5 ns. It has no p-n junction, so no body diode and no reverse recovery; it still conducts backwards when the gate–drain voltage exceeds V<sub>TH</sub>, with a drop of V<sub>TH</sub> + |V<sub>off</sub>|, about 2–4 V.</p>
<p><b>Three gate types.</b> E-mode Schottky-gate parts (GaN Systems, EPC) are voltage-driven at +5…6 V with an absolute maximum of +7 V and V<sub>TH</sub> ≈ 1.3 V. Infineon's GIT behaves like a diode at the gate and needs a steady few-mA gate current, provided by an RC network. Cascode parts (a depletion GaN with a low-voltage silicon MOSFET) are driven like a silicon MOSFET.</p>
<p><b>Four rules for e-mode parts.</b> (1) Only about 1 V of margin between the 6 V drive and the 7 V maximum: a regulated supply and gate ringing below 1 V, so L<sub>G</sub> &lt; 2 nH and a damped loop. (2) A low threshold and 100–200 V/ns edges make Miller turn-on likely: a very strong pull-down (split outputs, small R<sub>off</sub>) and a Kelvin source. (3) A negative off-voltage raises the reverse-conduction drop in the dead time, so keep the dead time to a few ns or use 0 V off. (4) The driver needs CMTI ≥ 150 V/ns and a low UVLO, or comes integrated with the switch (TI LMG342x, Navitas), which removes the gate loop altogether. Lidow et al. [13] has a chapter on driving GaN.</p>"""
NOTES['s-devtbl'] = """<p>What physically changes from one device family to the next, and the consequence for the gate drive.</p><ul>
<li><b>Si MOSFET:</b> strongly nonlinear charge (C<sub>GD</sub> and C<sub>oss</sub> rise steeply at low voltage) and conduction through the body diode during dead time. Estimate the Miller current at the intended bus voltage and load, and verify the body diode's recovery current.</li>
<li><b>IGBT:</b> stored minority carriers produce a turn-off current tail. The gate resistance controls the early di/dt, but not the tail, which belongs to the device; integrate the tail when measuring E<sub>off</sub>.</li>
<li><b>SiC MOSFET:</b> fast dv/dt, package inductance and device-specific gate limits. Use a Kelvin source if available, verify the gate bias and the short-circuit withstand time for that exact part, and specify a CMTI margin for the driver.</li>
<li><b>Enhancement-mode GaN:</b> a tight gate-voltage window on many parts and reverse conduction without a PN body diode. Use the specified driver and rail and a compact loop, and optimise the dead time to limit reverse-conduction loss.</li></ul>"""
NOTES['s-numbers'] = """<p>Backup: typical orders of magnitude for Si MOSFETs, IGBTs, SiC MOSFETs and e-mode GaN (gate voltages, V<sub>TH</sub>, Q<sub>G</sub>, dv/dt, di/dt, dead time, UVLO, short-circuit withstand time, driver CMTI), plus three rules of thumb: 1 nH × 1 A/ns = 1 V, 1 pF × 1 V/ns = 1 mA, and about 1 nH per mm of trace (0.1–0.2 nH/mm with the return stacked underneath). Always check the datasheet of the actual part.</p>"""
NOTES['s-parts'] = """<p>Backup: capacitor and resistor types. Class I ceramics (C0G/NP0) are stable but small; Class II (X7R/X5R) give high capacitance with very low ESR but lose 30–70 % of it under DC bias, so they are rated well above the working voltage (C<sub>boot</sub>, bypass). X1/Y2 is a safety class, unrelated to the X7R code. Gate resistors and R<sub>boot</sub> are anti-surge thick-film parts because each edge is a short high-power pulse; thin-film parts are for precise dividers and sensing.</p>"""
NOTES['s-smart'] = """<p>An ordinary driver applies one gate resistance for the whole edge, so a single number trades switching loss against overshoot and EMI. An <b>active gate driver (AGD)</b> changes the gate drive <i>during</i> the edge: the resistance, the gate current or the gate-voltage level, in steps or in a closed loop. The change is triggered by time or by a sensed signal, such as v<sub>DS</sub> or the voltage across the common-source inductance (which is proportional to di/dt).</p>
<p>The slide animates three turn-offs of the same switch (400 V, 10 A, 40 nH loop):</p>
<ul><li><b>Fixed 2 Ω:</b> fast voltage rise, low E<sub>off</sub> (≈ 10 µJ), but the current also falls fast and L·di/dt gives ≈ 124 V of overshoot.</li>
<li><b>Fixed 30 Ω:</b> overshoot ≈ 13 V, but the voltage rise drags on at full current and E<sub>off</sub> grows to ≈ 80 µJ.</li>
<li><b>Two-stage AGD:</b> 2 Ω while v<sub>DS</sub> rises (speed costs nothing there), then 30 Ω once v<sub>DS</sub> passes 85 % of V<sub>bus</sub>, because the current fall, which creates the overshoot, is about to start. Overshoot ≈ 92 V with E<sub>off</sub> ≈ 12 µJ, close to the fast case.</li></ul>
<p>Analogy: brake hard while far from the wall and gently just before it. Products: TI UCC5880-Q1 (drive strength set over SPI), Infineon X3 digital 1ED38xx (two-level turn-off), PI SCALE-iDriver. Research: multi-level and closed-loop slew control for SiC [11], crosstalk suppression [10].</p>"""

NOTES['s-probe'] = """<p>Before debugging the circuit, debug the measurement. A passive probe's ground lead (about 1 nH/mm) forms an LC resonator with the probe-tip capacitance (about 10 pF). A 15 cm alligator lead has ≈ 150 nH and resonates at ≈ 130 MHz. On a fast edge it shows tens to hundreds of volts of ringing that do not exist at the device: 625 V measured versus 481 V true in the model.</p>
<p>Good practice:</p>
<ul><li>a spring-tip ground or a probe-tip adapter soldered at the device (&lt; 5 mm loop);</li><li>optically isolated probes for high-side v<sub>GS</sub>, because a differential probe's CMRR collapses at 100 V/ns;</li><li>bandwidth ≥ 3–5 × 0.35/t<sub>r</sub>;</li><li>de-skewed voltage and current probes before computing switching energy;</li><li>never floating the scope ground — use isolated channels.</li></ul>"""

NOTES['s-clinic'] = """<p>Six faults, each produced by changing one parameter in the same switching model (except the bootstrap case). Ask the class first, then reveal.</p>
<ol>
<li><b>Gate oscillates.</b> The driver is 6 cm away and R<sub>G</sub> was removed. L<sub>G</sub> ≈ 60 nH with ≈ 3 Ω gives ζ ≈ 0.3. Fix: move the driver to the device, stack the gate and return traces (≈ 8 nH), and use about 5 Ω.</li>
<li><b>Slow turn-on, hot switch.</b> The gate return goes through the power-ground plane, adding 12 nH of common-source inductance. Fix: a Kelvin-source connection.</li>
<li><b>Low side heats up at no load.</b> dv/dt-induced turn-on at 100 V/ns with a hot V<sub>TH</sub> of 2 V and a 10 Ω pull-down. Fix: −4 V off-rail plus an active Miller clamp; check the low-side gate during the high-side turn-on.</li>
<li><b>MOSFET dies at turn-off.</b> The DC-link capacitor moved 5 cm away (80 nH loop) and R<sub>off</sub> was cut to 1 Ω, so the overshoot exceeds 650 V and the device avalanches. Fix: ceramic decoupling directly across the leg and a moderate R<sub>off</sub>.</li>
<li><b>100 MHz ringing everywhere.</b> A probe ground-lead artefact.</li>
<li><b>High side drops out at low speed.</b> Bootstrap droop during long on-times hits the high-side UVLO. Fix: a larger C<sub>boot</sub>, a refresh pulse, or an isolated supply.</li></ol>"""

NOTES['s-dbg'] = """<p>A systematic order finds most gate faults quickly.</p>
<p><b>Static checks:</b></p>
<ul><li>bias rails measured at the pins, including V<sub>EE</sub> and HB–HS;</li><li>UVLO, ready and fault states;</li><li>R<sub>G</sub> values, steering-diode polarity and R<sub>GS</sub>;</li><li>the device's gate–source resistance (a damaged gate often reads low).</li></ul>
<p><b>Low voltage, then the double-pulse test:</b></p>
<ul><li>clean gate edges with no bus voltage;</li><li>a double-pulse test from 10 % to 100 % of bus voltage;</li><li>the measured plateau compared with V<sub>TH</sub> + √(I/K);</li><li>always the <i>off</i> device's gate during the other device's edge.</li></ul>
<p><b>Under load:</b></p>
<ul><li>dead time versus delay mismatch;</li><li>temperature, since V<sub>TH</sub> falls by about 5–7 mV/K [2];</li><li>fault-pin noise;</li><li>a thermal camera on R<sub>G</sub> and the driver.</li></ul>
<p>Fuji's dead-time test [22]: with the inverter outputs open, apply normal PWM and watch the DC-link current. Small pulses of about 5 % of rated current (C<sub>GC</sub>·dv/dt) are normal. Larger pulses mean the dead time is too short; repeat the test hot.</p>
<p>Nuisance DESAT trips at light load are often common-mode noise and are fixed by layout [24].</p>"""

NOTES['s-pcb'] = """<p>Layout reduces to two loops and one node.</p>
<ul>
<li><b>Gate loop</b> (driver output → R<sub>G</sub> → gate → Kelvin source → driver return). Place the driver at the device and route the gate trace and its return as a pair on adjacent layers. This cuts L<sub>G</sub> from tens of nanohenries to a few.</li>
<li><b>Power commutation loop</b> (DC link → high side → low side → DC link). Put ceramic decoupling directly across the leg and route the return on the layer below. The loop shrinks from about 80 nH to 5–8 nH, which shrinks the overshoot and ringing in proportion.</li>
<li><b>Switch node.</b> Keep its copper area small and away from the driver's input side; its capacitance times dv/dt is injected current.</li></ul>
<p>Finally, give each driver a dedicated Kelvin-source return rather than sharing the power source path [5].</p><p>The figure is an EDA-style top view of a TO-247-4 SiC half-bridge with isolated SOIC-8 drivers (red = top copper, blue = second layer, yellow = silkscreen). Each click highlights one item on both boards with its current path animated: ① gate loop (≈ 60 nH vs ≈ 5 nH), ② power loop (≈ 80 nH vs ≈ 6 nH, MLCCs right at the leg with the DC− plane under DC+), ③ switch-node copper (large and next to/under the drivers vs small and away), ④ Kelvin source (K pin unused and the gate return tapped on the power path vs a dedicated return from each K pin).</p>"""

NOTES['s-iso'] = """<p><b>Why stacking reduces inductance.</b> The inductance of a loop is set by the area it encloses: its length times the gap between the current and its return. In L = µN²A/l for a coil, A is the area inside the turn, not the copper cross-section. Two opposite currents close together cancel each other's magnetic field. For a 20 mm, 1 mm wide trace pair: side by side with a 3 mm gap, L ≈ (µ<sub>0</sub>l/π)·ln(s/r) ≈ 20 nH; stacked on adjacent layers 0.2 mm apart, L ≈ µ<sub>0</sub>·l·h/w ≈ 5 nH.</p>
<p><b>Ten rules.</b></p><ol>
<li>Place the driver next to the switch (≤ 10–20 mm) with R<sub>G</sub> at the gate pin.</li>
<li>Route gate and return as a pair: the return directly under the gate trace on the next layer, never by a different path.</li>
<li>Return the driver to the Kelvin-source pin, never to the power source or a shared ground plane.</li>
<li>Put 100 nF + 1 µF at the driver's V<sub>DD</sub> and V<sub>EE</sub> pins, returned to the same Kelvin point.</li>
<li>Place DC-link ceramics right across the half-bridge, with plus and minus on adjacent layers: power loop ≲ 10–15 nH.</li>
<li>Keep the switch node small: every pF of copper to it injects C·dv/dt.</li>
<li>No ground pour under the high-side gate circuit: it moves with the switch node.</li>
<li>No copper under the isolator on any layer; keep the creepage (≈ 4 mm basic at 400 V, reinforced twice that, IEC 60664-1) and slot the board if needed.</li>
<li>Keep PWM and sense traces away from the switch node and power loop; cross at 90° with a ground plane between if unavoidable.</li>
<li>Leave a gate–Kelvin probe point for a tip-and-barrel or optically isolated probe.</li></ol>"""

NOTES['s-sic'] = """<p>The chart compares the absolute-maximum V<sub>GS</sub> range, the recommended on/off levels and the threshold range for each technology (typical class values; always use the specific datasheet).</p>
<p>What is different about SiC MOSFETs:</p>
<ul>
<li><b>High on-voltage.</b> SiC needs +15 to +20 V because its transconductance is low; R<sub>DS(on)</sub> is still falling at 15 V and there is no flat plateau.</li>
<li><b>Negative off-voltage</b> (−3 to −5 V), needed because V<sub>TH</sub> is low (≈ 1.8 V hot) while dv/dt is high. The allowed negative range is small (−8 to −10 V), and bipolar gate stress causes threshold drift, so stay inside the vendor's window.</li>
<li><b>High R<sub>G,I</sub></b> (2–10 Ω), which makes Miller clamps less effective.</li>
<li><b>Short-circuit withstand of only 2–3 µs.</b></li>
<li><b>Required:</b> CMTI ≥ 100 V/ns, a Kelvin source, a low-C<sub>iso</sub> bias supply, and UVLO ≥ 12–15 V [7].</li></ul>
<p>The crosstalk spike scales with C<sub>rss</sub>/C<sub>iss</sub>, which spans 0.0015–0.0039 across vendors. A −3 V off-rail cut the measured spike from 2.49 V to 0.97 V in a 2 kW LLC [21].</p>"""


NOTES['s-supplytopo'] = """<p>The four isolated supply options, drawn.</p>
<ul>
<li><b>(a) Isolated DC/DC module.</b> A sealed, certified converter (MGJ, R-series): 24 V in, bipolar rails such as +15/−4 V out, barrier capacitance 3–10 pF. It is the simplest option for a floating supply, at the price of cost and size.</li>
<li><b>(b) Flyback, multi-output.</b> One controller and switch, one core, a secondary winding with diode and capacitor per driver. Only the output that is fed back is regulated; the others follow through the turns ratio and drift with load. All windings sit on one core, so their coupling capacitances are shared and the dv/dt of one phase couples into the others.</li>
<li><b>(c) Integrated bias (UCC14240-Q1).</b> An isolated converter in one package: full-bridge inverter, a small integrated transformer switched at 10–16 MHz, a full-bridge rectifier and closed-loop regulation of both VDD–VEE (18–25 V) and COM–VEE. COM connects to the Kelvin source, so the positive and negative gate rails come out directly. Output power is about 2 W, and MHz switching costs efficiency.</li>
<li><b>(d) Negative rail from one supply.</b> The supply fixes only the 22 V difference. R biases a 4.7 V Zener from the bottom rail; the Zener node is tied to the Kelvin source (driver COM). Relative to the source, the rails are +17.3 V and −4.7 V. C<sub>1</sub> and C<sub>2</sub> at the driver deliver the turn-on and turn-off current pulses; R and the Zener only hold the midpoint on average. The split is not regulated: a drift of the 22 V lands on the positive rail.</li></ul>"""
Q['s-supplytopo'] = ("Why does a flyback with six secondaries couple noise between the phases, while separate isolated modules do not?", "All windings share one core, so their winding capacitances are coupled: the dv/dt of one phase drives common-mode current into the others. Separate modules each have their own barrier capacitance to the primary only.")

NOTES['s-bootpit'] = """<p>The bootstrap capacitor only refills while SW is low, so each pitfall is a way of breaking that refill or of over-filling it. The slide animates five cases (48 V bus, V<sub>DD</sub> = 12 V, C<sub>boot</sub> = 68 nF, Q<sub>G</sub> = 40 nC, UVLO 8 V, 100 kHz).</p>
<ul>
<li><b>Normal:</b> each Q<sub>H</sub> turn-on draws Q<sub>G</sub>, a droop of Q<sub>G</sub>/C<sub>boot</sub> ≈ 0.6 V; the next Q<sub>L</sub> interval refills it through D<sub>boot</sub>.</li>
<li><b>Start-up:</b> C<sub>boot</sub> is empty, so the high-side UVLO blocks the first Q<sub>H</sub> pulses. The first refill is an inrush of ≈ (V<sub>DD</sub> − V<sub>F</sub>)/R<sub>boot</sub>; pre-charge with low-side pulses and size R<sub>boot</sub> to limit it.</li>
<li><b>100 % duty:</b> SW stays at V<sub>bus</sub>, D<sub>boot</sub> never conducts, and the quiescent plus leakage current (≈ 150 µA) drains C<sub>boot</sub> at ≈ 2.2 V/ms until UVLO switches Q<sub>H</sub> off by itself, after ≈ 1.5 ms here. Use forced refresh pulses, a charge pump or an isolated supply.</li>
<li><b>Negative SW undershoot:</b> at Q<sub>H</sub> turn-off the low-side loop inductance pulls SW to about −15 V for tens of ns. HS goes below COM (latch-up risk in junction-isolated HVICs) and D<sub>boot</sub> charges C<sub>boot</sub> towards V<sub>DD</sub> + 15 V, edge after edge, towards the gate rating. Tight low-side layout and a larger R<sub>boot</sub> limit it.</li>
<li><b>Slow D<sub>boot</sub>:</b> a PN diode's recovery charge (≈ 50 nC) is pulled from C<sub>boot</sub> each time SW jumps up, with a current spike into V<sub>DD</sub>; the voltage settles lower. Use a fast, SiC Schottky or integrated diode rated for V<sub>bus</sub>.</li></ul>
<p>Two sizing rules complete the picture: τ = R<sub>boot</sub>C<sub>boot</sub> must fit about three times into the shortest low-side on-time, and C<sub>VDD</sub> ≥ 10·C<sub>boot</sub>, because every refill is drawn from it.</p>"""
Q['s-bootpit'] = ("Q<sub>H</sub> is held on continuously; C<sub>boot</sub> = 100 nF starts at 11.3 V, I<sub>QBS</sub> + I<sub>lk</sub> = 200 µA, UVLO = 8 V. How long before the high side drops out?", "ΔV = 3.3 V, dV/dt = 200 µA / 100 nF = 2 V/ms, so ≈ 1.65 ms.")

NOTES['s-supply'] = """<p>The floating driver side needs its own supply. The options:</p>
<ul>
<li><b>Bootstrap</b>: two parts, duty-cycle limited, not galvanically isolated.</li>
<li><b>Isolated DC/DC modules</b> (e.g. Murata MGJ, RECOM R-series): bipolar rails and certified isolation with C<sub>iso</sub> of 3–10 pF, at higher cost.</li>
<li><b>One multi-output flyback</b> for six drivers: shares C<sub>iso</sub> and couples the phases.</li>
<li><b>Integrated isolated bias</b> (UCC14240-Q1): very small, limited to 1–2 W.</li></ul>
<p>A negative rail can be made from a single supply with a Zener split referenced to the Kelvin source [7].</p>
<p>Sizing: gate power plus quiescent power, with 2× margin. For 45 nC, 22 V, 100 kHz and 3 mA: 99 + 66 mW, so specify ≥ 330 mW per channel.</p>
<p>Why C<sub>iso</sub> matters: the common-mode current through it is C<sub>iso</sub>·dv/dt. At 10 pF and 100 V/ns that is 1 A at every edge, injected into the controller ground.</p>"""

NOTES['s-thermal'] = """<p>The gate-drive power P<sub>G</sub> = Q<sub>G</sub>ΔV f<sub>sw</sub> is dissipated in three places, in proportion to their resistances: the driver output stage, the external R<sub>G</sub> and R<sub>G,I</sub> inside the switch. At high frequency with large gate charge the driver package becomes the hot spot. Example: 100 nC at 22 V and 200 kHz gives 0.44 W per switch, of which ≈ 0.25 W is in the driver IC.</p>
<p>The slide solves the steady-state 2-D heat-spreading problem of an 80 × 50 mm two-layer board (copper sheet conductance plus FR-4, convection on both faces) by finite differences, with the driver footprint and R<sub>G</sub> as heat sources. The junction temperature then follows from θ<sub>JB</sub>.</p>
<p>For a full 3-D check, export the layout to ANSYS Icepak (ECAD import with per-layer copper maps). Model the driver as a two-resistor package and assign the computed losses. Validate with a thermal camera; <code>thermal/README.md</code> lists the steps.</p>"""

NOTES['s-simexp'] = """<p>Every key figure has an LTspice netlist in <code>simulations/ltspice/</code>:</p>
<ul><li>double-pulse test with <code>.meas</code> of E<sub>on</sub>/E<sub>off</sub>;</li><li>parameter sweeps of R<sub>G</sub>, L<sub>G</sub>, L<sub>S</sub> and L<sub>loop</sub>;</li><li>crosstalk with and without Miller clamp;</li><li>bootstrap droop and UVLO dropout;</li><li>SiC Zener-split negative bias;</li><li>DESAT with blanking and soft turn-off.</li></ul>
<p>The models are generic VDMOS cards with voltage-dependent C<sub>GD</sub>. Use vendor models for a real design.</p>
<p>The double-pulse-test plan:</p>
<ol><li>The first pulse builds I<sub>L</sub> = V·t<sub>1</sub>/L.</li><li>Turn-off is measured at t<sub>1</sub>.</li><li>Turn-on is measured at the start of the second pulse.</li><li>Repeat for several R<sub>G</sub> and V<sub>off</sub> values and compare with the model.</li></ol>
<p>Capture the low-side gate during the high-side turn-on to measure crosstalk. Measured waveforms placed in <code>lab-demo/</code> appear on this slide automatically.</p>"""

NOTES['s-app'] = """<p>The Gate Driver Design Studio (<code>app/index.html</code>) implements the design flow.</p>
<ul>
<li><b>Inputs:</b> the converter (13 topologies, bus voltage, power, frequency) and the switch (library of typical Si, SiC, GaN and IGBT devices, or your own datasheet values).</li>
<li><b>Hard filter:</b> it removes drivers that cannot meet voltage, isolation, output range, UVLO, peak current, CMTI or required features.</li>
<li><b>Ranking:</b> the rest are ranked by weighted price, performance, efficiency (estimated switching loss), size and robustness, with a Pareto view of cost against technical score.</li>
<li><b>Outputs for the selected driver:</b> R<sub>G</sub> values, bootstrap or bias supply, a schematic, simulated double-pulse waveforms with the fitted device model, a crosstalk check, a PCB checklist with creepage, a thermal estimate and a BOM with CSV export.</li></ul>
<p>Library values and prices are typical and indicative; verify them before ordering.</p>"""

NOTES['s-products'] = """<p>(Optional slide.) The course asks for examples of commercial products. Evaluation boards let you measure a real gate drive quickly:</p>
<ul><li>driver EVMs (TI UCC21520, UCC21750; Infineon 1ED3124; ADI ADuM4135);</li><li>plug-and-play module drivers (Power Integrations SCALE-2, Wolfspeed SiC module drivers);</li><li>double-pulse kits (Wolfspeed KIT-CRD-3DD12P, TI LMG342x EVMs).</li></ul>"""

NOTES['s-sum'] = """<ol>
<li>Switching loss is made during the current rise and the Miller plateau. I<sub>G</sub> = (V<sub>on</sub> − V<sub>pl</sub>)/R<sub>G</sub> sets dv/dt.</li>
<li>P<sub>G</sub> = Q<sub>G</sub>ΔV f<sub>sw</sub>; R<sub>G</sub> only decides where it burns.</li>
<li>L<sub>G</sub> causes ringing, L<sub>S</sub> slows the edges, and C<sub>GD</sub>·dv/dt can turn on the other switch. The answers are a Kelvin source, short loops, negative bias and a Miller clamp.</li>
<li>Choose the driver type from voltage, dv/dt and safety, then size R<sub>G</sub>, bias and bootstrap with numbers.</li>
<li>Protection must beat the device: SiC allows only 2–3 µs.</li>
<li>Debug the measurement first, then change one thing at a time against a model.</li>
<li>SiC needs a wide, asymmetric gate window; GaN needs a narrow, clean one.</li></ol>"""
NOTES['s-end'] = """<p>The quiz has four questions, closed book with a one-page cheat sheet:</p>
<ol><li>a numerical R<sub>G</sub> design;</li><li>the physics of the plateau;</li><li>a simulation what-if on L<sub>S</sub>;</li><li>a critique of a flawed SiC design.</li></ol>
<p>The answer key, three proposed final-exam questions and the cheat sheet are in <code>quiz/</code>.</p>"""

Q['s-plateau'] = ("If I<sub>L</sub> doubles, what happens to V<sub>pl</sub> and to the plateau duration?", "V<sub>pl</sub> − V<sub>TH</sub> grows by √2 (5.08 → 5.74 V here). The duration grows a little because V<sub>on</sub> − V<sub>pl</sub>, and therefore I<sub>G</sub>, shrinks.")
Q['s-ton'] = ("In which intervals is switching energy dissipated, and why not in the others?", "In intervals 2 and 3 only, where v<sub>DS</sub> and i<sub>D</sub> are both non-zero. In interval 1 there is no current; in interval 4 there is (almost) no voltage.")
Q['s-role'] = ("A driver with R<sub>OH</sub> = 2 Ω drives R<sub>ext</sub> = 3 Ω and R<sub>G,I</sub> = 5 Ω. What fraction of P<sub>G</sub> heats the driver?", "2/(2 + 3 + 5) = 20 % (turn-on side; repeat with R<sub>OL</sub> for turn-off).")
Q['s-boot'] = ("Why does a bootstrap supply struggle at low f<sub>sw</sub> and high duty cycle?", "The on-time grows, so the leakage and quiescent charge (I·D/f) dominates and the capacitor droops below UVLO. Meanwhile the low-side on-time available for recharging shrinks.")
Q['s-lg'] = ("L<sub>G</sub> = 20 nH and C<sub>iss</sub> = 2 nF. What R<sub>G,tot</sub> gives ζ = 1?", "2√(20 nH/2 nF) = 6.3 Ω.")
Q['s-ls'] = ("Why does a Kelvin-source pin not remove the common-source inductance from the power loop?", "It only takes L<sub>S</sub> out of the <i>gate</i> loop. The power current still flows through it, so it still adds to the power-loop inductance and the overshoot.")
Q['s-xtalk'] = ("Why can an active Miller clamp fail to prevent crosstalk in a SiC MOSFET with R<sub>G,I</sub> = 5 Ω?", "The clamp shorts the gate <i>pin</i>. The displacement current still flows through R<sub>G,I</sub> (and L<sub>G</sub>) inside the package, so the die's v<sub>GS</sub> rises by R<sub>G,I</sub>·C<sub>GD</sub>·dv/dt.")
Q['s-desat'] = ("Blanking time 1 µs, C<sub>blk</sub> = 100 pF, I<sub>chg</sub> = 500 µA, threshold 9 V, on-state 2.5 V. Is this fast enough for a 3 µs SiC device?", "1 + 100 pF × 6.5 V/500 µA + filter ≈ 1 + 1.3 + 0.2 = 2.5 µs. It is marginal, and with soft turn-off added it is too slow — reduce C<sub>blk</sub> and the blanking time.")
Q['s-probe'] = ("A 10 pF probe with a 50 mm ground lead: estimate the artefact frequency.", "L ≈ 50 nH, so f = 1/(2π√(50 nH × 10 pF)) ≈ 225 MHz.")
Q['s-supply'] = ("Six SiC switches at 40 kHz, Q<sub>G</sub> = 160 nC, ΔV = 22 V: total gate-drive power?", "0.14 W per switch, ≈ 0.84 W in total (before quiescent power and margin).")
Q['s-sic'] = ("Why is −3 V off better than 0 V for a SiC leg, and why not −10 V?", "It adds 3 V of margin against crosstalk with a low hot V<sub>TH</sub>. Larger negative bias exceeds V<sub>GS,min</sub> and accelerates threshold drift.")
Q['s-gan'] = ("Why does a negative off-voltage increase dead-time loss in GaN?", "GaN conducts in reverse with a drop of about V<sub>TH</sub> + |V<sub>off</sub>|, so a more negative V<sub>off</sub> raises that drop and the loss during dead time.")

GLOSSARY = [
 ('C<sub>iss</sub>, C<sub>oss</sub>, C<sub>rss</sub>', 'input, output and reverse-transfer capacitance (datasheet)'),
 ('C<sub>GS</sub>, C<sub>GD</sub>, C<sub>DS</sub>', 'gate–source, gate–drain (Miller) and drain–source capacitance'),
 ('Q<sub>G</sub>, Q<sub>GD</sub>', 'total gate charge for a given swing; Miller (plateau) charge'),
 ('V<sub>TH</sub>, V<sub>pl</sub>', 'threshold voltage; Miller-plateau voltage'),
 ('R<sub>G,I</sub>, R<sub>G,ext</sub>, R<sub>OH</sub>/R<sub>OL</sub>', 'internal gate resistance; external gate resistor; driver pull-up/pull-down resistance'),
 ('L<sub>G</sub>, L<sub>S</sub>, L<sub>loop</sub>', 'gate-loop, common-source and power-commutation-loop inductance'),
 ('CMTI', 'common-mode transient immunity of an isolated driver (V/ns)'),
 ('UVLO', 'under-voltage lockout'),
 ('DESAT', 'desaturation (short-circuit) detection through the on-state voltage'),
 ('DPT', 'double-pulse test'),
 ('HVIC / SOI', 'high-voltage (junction-isolated) gate-driver IC / silicon-on-insulator driver IC'),
 ('V<sub>IORM</sub>, V<sub>IOTM</sub>', 'maximum repetitive and transient isolation voltage'),
 ('t<sub>sc</sub>', 'short-circuit withstand time'),
 ('AGD', 'active gate driver'),
]

# ============================================================================ v3 (30 Nov 2026): new and revised slides
NOTES.pop('s-discrete', None)
NOTES['s-obj'] = """<p>The objectives are practical: after the module you should be able to put numbers on a gate drive, not only describe it. Timing (≈ 46 min plus questions): switching physics and parasitics 10 min; driver fundamentals and isolation 8 min; design flow and worked example 6 min; protection 6 min; debugging 6 min; layout 2 min; SiC/GaN and bias supply 3 min; tools and wrap-up 3 min. All results are from simulation (the browser model and the LTspice files); there is no laboratory part.</p>"""
NOTES['s-why'] = """<p><b>What is plotted.</b> The circuit is kept fixed — a MOSFET switching a 10 A inductive load on a 400 V bus (the cell of the next slides) — and only the external gate resistor R<sub>G</sub> is changed, from 1 Ω to 47 Ω. Every dot is one complete simulated turn-on plus turn-off. The red curve is the energy lost in the switch per switching cycle, E<sub>on</sub> + E<sub>off</sub>; multiplied by f<sub>sw</sub> it is the switching loss power (50 µJ × 100 kHz = 5 W). The blue curve is the steepest drain-voltage slope dv/dt reached in that cycle.</p>
<p><b>How to read it.</b> A small R<sub>G</sub> lets a large gate current flow, so the gate charge is delivered quickly, the voltage and current transitions are short and the loss is low — but dv/dt reaches 30–60 V/ns. A large dv/dt means EMI, voltage overshoot L<sub>loop</sub>·di/dt, current injected into the other switch's gate (crosstalk) and stress on the isolation barrier. A large R<sub>G</sub> gives quiet edges and a hot switch. The designer chooses a point on this curve (or uses an active gate driver, which changes R<sub>G</sub> during the edge).</p>
<p>The three jobs of the driver summarise the rest of the module: move charge quickly where it matters (the Miller plateau), hold the gate firmly off when the other switch moves, and survive and report faults.</p>"""
NOTES['s-full'] = """<p>Every later slide uses one circuit: the clamped inductive switching cell. The DC-link capacitor C<sub>dc</sub> supplies the bus; the load inductor carries a constant current I<sub>L</sub>; when the MOSFET is off, I<sub>L</sub> free-wheels through the diode D. Around this ideal circuit sit the parasitics that make gate drive difficult:</p>
<ul><li><b>R<sub>G,on</sub>, R<sub>G,off</sub></b>: the resistors placed at the driver outputs — the designer's main knob.</li>
<li><b>R<sub>OH</sub>, R<sub>OL</sub></b>: the on-resistance of the driver's pull-up and pull-down transistors.</li>
<li><b>V<sub>on</sub>, V<sub>off</sub></b>: the driver supply rails; V<sub>off</sub> may be negative.</li>
<li><b>L<sub>G</sub></b>: the inductance of the gate trace and its return — set by the loop area on the PCB.</li>
<li><b>R<sub>G,I</sub></b>: the resistance of the gate electrode inside the die, in series with everything else and out of reach of the driver.</li>
<li><b>C<sub>GS</sub>, C<sub>GD</sub>, C<sub>DS</sub></b>: the device capacitances of the previous slide.</li>
<li><b>L<sub>S</sub></b>: the source lead and bond wires. It carries the drain current <i>and</i> the gate-return current, so L<sub>S</sub>·di<sub>D</sub>/dt appears in the gate loop.</li>
<li><b>L<sub>loop</sub></b>: the commutation loop C<sub>dc</sub> → diode → switch → back to C<sub>dc</sub>; it causes the turn-off overshoot.</li>
<li><b>I<sub>rr</sub></b>: reverse-recovery current of the free-wheeling diode (zero for SiC Schottky and GaN).</li></ul>
<p>The four clicks highlight the gate loop, the power loop, the shared L<sub>S</sub>, and the Kelvin-source pin that takes L<sub>S</sub> out of the gate loop.</p>"""
NOTES['s-typical'] = """<p>Orders of magnitude for real devices (datasheet typical values at 25 °C). Comparable parts: 650 V MOSFETs around 50–75 mΩ and a 1200 V / 40 A IGBT.</p>
<ul><li><b>Gate charge</b> falls from ≈ 185 nC (IGBT) to 65–68 nC (superjunction), ≈ 46–71 nC (SiC) and ≈ 6 nC (GaN). Driver power and peak current scale with it.</li>
<li><b>Internal gate resistance</b> is large in SiC (3–12 Ω). An external clamp acts in series with it, so SiC still needs a negative off-voltage.</li>
<li><b>Threshold</b>: low in SiC (≈ 2.5 V, ≈ 1.8 V hot) and GaN (≈ 1.3 V) — little margin against dv/dt-induced turn-on.</li>
<li><b>Generations</b>: Wolfspeed's 1200 V ≈ 80 mΩ step from C2M (gen 2) to C3M (gen 3) cut Q<sub>G</sub> from 71 to 54 nC and raised C<sub>iss</sub>/C<sub>rss</sub> from 151 to 695 — less Miller coupling — but R<sub>G,int</sub> rose from 3.9 to 9 Ω, so the external R<sub>G</sub> must be reduced when parts are swapped.</li>
<li><b>Inductances</b>: a TO-247-3 source lead is ≈ 13 nH measured 5 mm from the case; Kelvin-source packages take it out of the gate loop; QFN/LGA packages are below 1 nH; a PCB trace is ≈ 0.6–1 nH/mm, a stacked gate/return pair ≈ 0.1–0.2 nH/mm.</li></ul>"""
NOTES['s-play'] = """<p>The playground runs the full model of the switching cell. Every slider is one element of the small circuit next to it, which is the same circuit as the “whole picture” slide: R<sub>G,on</sub>/R<sub>G,off</sub> at the driver outputs, V<sub>off</sub> the negative rail, L<sub>G</sub> the gate trace, L<sub>S</sub> the common source, L<sub>loop</sub> the power loop, I<sub>L</sub> and V<sub>bus</sub> the operating point, I<sub>rr</sub> the diode recovery. Two experiments are worth doing in class: raise L<sub>S</sub> from 0 to 8 nH and watch E<sub>on</sub> roughly double; set R<sub>G,on</sub> = 1 Ω with L<sub>G</sub> = 40 nH and watch the gate ring.</p>"""
NOTES['s-isotech'] = """<p>When the switch source floats (high side, bridges, safety isolation), the gate signal must cross a barrier. Three technologies dominate integrated isolated gate drivers:</p>
<ul><li><b>Optocoupler</b>: an LED shines through a transparent insulator onto a photodiode. <i>For:</i> mature and cheap, a long record in industrial IGBT drives, and many parts with DESAT, Miller clamp and soft turn-off built in. <i>Against:</i> the slowest (100–500 ns) with large part-to-part skew, so longer dead times; the lowest CMTI (25–100 V/ns), marginal for SiC and GaN; and the LED's current-transfer ratio falls with time, temperature and drive current, so the design needs margin.</li>
<li><b>Capacitive</b> (TI, Skyworks): the signal is on–off keyed onto a carrier and passed differentially through series SiO<sub>2</sub> capacitors. <i>For:</i> the fastest (20–90 ns) with channel matching of a few ns, the highest CMTI (100–300 V/ns), and SiO<sub>2</sub>, the strongest dielectric, gives reinforced ratings and a long insulation life at very low power. <i>Against:</i> signal only, no power across the barrier, and the RF carrier needs an emissions check.</li>
<li><b>Magnetic / coreless transformer</b> (Infineon EiceDRIVER, ADI iCoupler): pulses through an on-chip planar transformer. <i>For:</i> CMTI and delay close to capacitive, and the same coils can also carry power, so an isolated bias supply can sit in the package. <i>Against:</i> the polymer (polyimide) insulation must be qualified for lifetime under high voltage, passing power costs efficiency and adds EMI, and it is slightly slower than capacitive.</li></ul>
<p>Rule of thumb: optocoupler for cost-driven IGBT drives, capacitive for the fastest and tightest timing (SiC, GaN), magnetic when power should cross as well.</p>
<p>The bootstrap HVIC is <i>not</i> galvanic isolation: its level shifter is junction- or SOI-isolated and works up to about 600 V and 50 V/ns. Isolated parts are compared on V<sub>IOTM</sub>/V<sub>IORM</sub> (basic vs reinforced), CMTI, delay and mismatch, barrier capacitance (≈ 1 pF) and lifetime.</p>"""
NOTES['s-types'] = """<p>The driver type follows from four questions:</p>
<ol><li>Is the switch ground-referenced?</li><li>How high is the floating voltage?</li><li>How fast are the edges?</li><li>Is safety isolation required?</li></ol>
<p>The options, from simplest to most capable:</p>
<ul>
<li><b>Low-side drivers</b> serve boost, flyback and PFC switches.</li>
<li><b>Bootstrap half-bridge HVICs</b> (junction-isolated or SOI, 100–1200 V) are the cheapest high-side solution. They provide <i>no galvanic isolation</i>, need periodic refresh of the bootstrap capacitor, and typically tolerate about 50 V/ns.</li>
<li><b>Pulse transformers</b> remain in rugged and resonant designs.</li>
<li><b>Optocoupler drivers</b> are slower and age with LED degradation.</li>
<li><b>Digital-isolator drivers</b> (capacitive or magnetic coupling, 2.5–5.7 kV<sub>rms</sub>, CMTI 100–300 V/ns) are the default for SiC, GaN and fast IGBTs.</li>
<li><b>“Smart” drivers</b> add configurability, diagnostics and functional-safety features.</li></ul>
<p>TI's quantitative comparison for one half-bridge [20]:</p>
<ul><li>pulse transformer + low-side driver: ≈ 20 ns delay, C<sub>IO</sub> ≥ 10 pF, ≈ 451 mm²;</li><li>digital isolator + HVIC: ≈ 100 ns, C<sub>IO</sub> &lt; 1 pF, ≈ 215 mm²;</li><li>dual isolated driver: 19 ns, CMTI &gt; 100 V/ns, ≈ 110 mm².</li></ul>
<p>Rule of thumb: above roughly 600 V, above 20 V/ns, for wide-bandgap devices, or when safety isolation is needed, use an isolated driver.</p>"""

NOTES['s-boot'] = """<p>When the low-side switch is on, the switch node is near 0 V and V<sub>DD</sub> charges C<sub>boot</sub> through D<sub>boot</sub> and R<sub>boot</sub>. When the high side turns on, the switch node rises to V<sub>bus</sub>, D<sub>boot</sub> blocks, and C<sub>boot</sub> alone supplies the high-side gate charge plus the driver's quiescent current I<sub>Q</sub>, which flows for the whole on-time. The capacitor must keep the high-side supply above the lowest gate voltage you accept for the longest on-time [9]:</p>
<div class="eq">C<sub>boot</sub> ≥ [Q<sub>G</sub> + I<sub>Q</sub>·D<sub>max</sub>/f<sub>sw</sub>] / (V<sub>DD</sub> − V<sub>F</sub> − V<sub>GS,min</sub> − margin)</div>
<p>Default values on the slide: Q<sub>G</sub> = 40 nC, 100 kHz, D<sub>max</sub> = 0.9, 150 µA. These give 41.4 nC per cycle and an allowed droop of 2.3 V, so C<sub>min</sub> = 18 nF, and 68 nF is chosen (≥ 3× the minimum and ≥ 10 C<sub>G</sub>).</p>
<p>Moving f<sub>sw</sub> to a few kHz with D close to 1 makes the quiescent-current term dominate. This is why low-speed motor drives need a refresh pulse or an isolated supply.</p>
<p>Other pitfalls:</p>
<ul><li>start-up with an empty C<sub>boot</sub>;</li><li>negative V<sub>S</sub> transients below COM [16];</li><li>reverse recovery of D<sub>boot</sub> (use fast or Schottky diodes);</li><li>the first-charge inrush current (limited by R<sub>boot</sub>);</li><li>C<sub>VDD</sub>, which should be ≥ 10 C<sub>boot</sub>.</li></ul>
<p>SOI drivers remove the parasitic bipolar paths that cause latch-up on negative V<sub>S</sub> spikes, lower the level-shift loss and integrate the bootstrap diode (R<sub>BS</sub> ≤ 40 Ω) [19].</p>"""

NOTES['s-crit'] = """<p>The driver datasheet parameters that matter, and how to use them:</p>
<ul>
<li><b>Peak source and sink current.</b> These must exceed ΔV/R<sub>G,tot</sub>. Sink is usually rated higher because turn-off has the smaller plateau current.</li>
<li><b>Split outputs.</b> These allow independent R<sub>G,on</sub>/R<sub>G,off</sub> without a steering diode.</li>
<li><b>Output voltage range.</b> It must cover V<sub>on</sub> − V<sub>off</sub> (SiC 20–25 V, IGBT up to 30 V).</li>
<li><b>Propagation delay and mismatch.</b> The mismatch adds directly to the required dead time.</li>
<li><b>CMTI.</b> Keep at least 2× the maximum switch-node dv/dt.</li>
<li><b>UVLO.</b> It must prevent operation where R<sub>DS(on)</sub> or V<sub>CE(sat)</sub> is still high; SiC needs 12–15 V.</li>
<li><b>Isolation ratings.</b> V<sub>IORM</sub> must cover the working voltage; V<sub>IOTM</sub> and surge ratings matter too, and reinforced isolation is required if users can touch the low-voltage side.</li>
<li><b>Package creepage.</b> About 4 mm for narrow SOIC, 8 mm for wide-body.</li></ul>
<p>R<sub>G</sub> must satisfy three constraints:</p>
<ol><li>speed, from the plateau-time relation;</li><li>gate-loop damping;</li><li>stress: overshoot, diode recovery and EMI.</li></ol>
<p>Datasheet traps:</p>
<ul><li>the “peak current” is often quoted at 18 V into a short;</li><li>R<sub>OH</sub> rises 30–50 % when hot;</li><li>Q<sub>G</sub> is quoted for one specific gate swing and must be rescaled to yours.</li></ul>"""

NOTES['s-lg'] = """<p>The gate driver output, the gate trace, C<sub>iss</sub> and the return path form a series RLC circuit with resonant frequency f<sub>0</sub> = 1/(2π√(L<sub>G</sub>C<sub>iss</sub>)) and damping ratio</p>
<div class="eq">ζ = R<sub>G,tot</sub>/(2√(L<sub>G</sub>/C<sub>iss</sub>))</div>
<p>Below ζ ≈ 0.5 the gate overshoots. This can exceed V<sub>GS,max</sub>, which is critical for GaN at +7 V. The undershoot can briefly re-open a switch that should be off, or close one that should be on.</p>
<p>With the default 50 nH and 0 Ω external resistance, ζ ≈ 0.38 and the gate rings at ≈ 15 MHz from −4 V to +15 V. A 1 cm loop is roughly 6–10 nH.</p>
<p>The fixes, in order of preference:</p>
<ol><li>Put the driver next to the switch, with the gate trace and its return on adjacent layers so their fields cancel [5].</li><li>Add a few ohms.</li><li>Use a ferrite bead only as a last resort; it adds loss and temperature dependence.</li></ol>"""

NOTES['s-ls'] = """<p>Common-source inductance L<sub>S</sub> is the part of the source connection shared by the gate loop and the power loop. During turn-on the drain current rises, and the voltage L<sub>S</sub>·di<sub>D</sub>/dt appears in series with the gate loop, <i>opposing</i> the driver. The gate current drops exactly when it is needed, the current rise slows and the switching loss increases. At turn-off the sign reverses but the effect again slows the edge.</p>
<p>In the model, E<sub>on</sub> is 32, 45 and 64 µJ for L<sub>S</sub> = 0.2, 3 and 8 nH. A TO-247-3 source leg alone contributes 5–8 nH.</p>
<p>The cure is a <b>Kelvin source</b>: a separate pin or trace that returns the gate current from the die's source, above the shared inductance. Four-pin packages (TO-247-4, D2PAK-7) and power modules provide it. Wolfspeed recommends always using it for the gate return [5].</p>"""

NOTES['s-xtalk'] = """<p>When one switch of a half-bridge turns on, the other switch (which is off) sees a positive dv/dt across its drain-source. The displacement current C<sub>GD</sub>·dv/dt flows through its gate resistance and the driver's pull-down, and raises its gate voltage. If v<sub>GS</sub> exceeds V<sub>TH</sub>, both switches conduct briefly: a partial shoot-through that adds loss and stress.</p>
<p>Two simple estimates bound the effect [2]:</p>
<div class="eq">ΔV<sub>GS</sub> ≈ R<sub>off,tot</sub>·C<sub>GD</sub>·dv/dt &nbsp;and&nbsp; ΔV<sub>GS</sub> ≤ V<sub>DS</sub>·C<sub>GD</sub>/C<sub>iss</sub></div>
<p>The second is the capacitive-divider limit. The ratio C<sub>rss</sub>/C<sub>iss</sub> varies between vendors by more than 2× for SiC (0.0015–0.0039) [21]. In the SLUP170 example (IRFP450) there is no dv/dt turn-on below V<sub>DS</sub> = 26.8 V, and R<sub>G,I</sub> alone limits the immune dv/dt to 6.4 kV/µs [2].</p>
<p>In the model at 50 V/ns the off-state gate reaches 2.6 V, a margin of 0.9 V to V<sub>TH</sub> = 3.5 V. Lowering V<sub>TH</sub> to its hot value or raising dv/dt shows the shoot-through current. The remedies are:</p>
<ul><li>an <b>active Miller clamp</b>, a low-impedance switch from the gate pin to source;</li><li>a <b>negative V<sub>off</sub></b>;</li><li>extra C<sub>GS</sub>, which slows the device;</li><li>lower dv/dt.</li></ul>
<p>The clamp acts at the pin, so it cannot remove R<sub>G,I</sub> or the gate-loop inductance. For SiC, with R<sub>G,I</sub> of several ohms, a negative rail is still needed [10]. Measured on a 2 kW SiC LLC, the spike was 2.49 V with 0 V off and 0.97 V with −3 V off [21]. Wang and Chung [12] show that L<sub>S</sub>·di/dt adds to this spike in synchronous bucks.</p>"""

NOTES['s-flow'] = """<p>The design proceeds in nine steps. The design app follows the same order.</p>
<ol>
<li><b>Converter specification</b>: topology, bus voltage, peak current, f<sub>sw</sub>, environment, standard.</li>
<li><b>Device data</b>: Q<sub>G</sub> at <i>your</i> gate swing, Q<sub>GD</sub>, C<sub>iss</sub>, R<sub>G,I</sub>, V<sub>TH</sub> at maximum T<sub>j</sub>, and the allowed V<sub>GS</sub> window.</li>
<li><b>Gate voltages</b> and UVLO.</li>
<li><b>Driver type</b>: low-side, bootstrap or isolated, plus the CMTI requirement.</li>
<li><b>R<sub>G,on</sub>/R<sub>G,off</sub></b> from the dv/dt target, then checked for damping and stress.</li>
<li><b>Driver IC</b>: peak currents, output range, delay matching, features, cost.</li>
<li><b>Bias supply</b>: power with margin, isolation capacitance.</li>
<li><b>Protection</b>: detection time must be shorter than the withstand time.</li>
<li><b>Layout and double-pulse test</b>, whose results feed back into step 5.</li></ol>
<p>Ben Ghorbal and Naouar formalise a similar systematic procedure for MOSFET drivers [8].</p>"""


NOTES['s-comp'] = """<p>The passive parts around the driver decide whether the design works.</p>
<ul>
<li><b>Gate resistors.</b> The pulse rating matters more than the average power: use anti-surge thick-film 0805/1206 parts, two or three in parallel to spread heat and lower ESL.</li>
<li><b>Steering Schottky.</b> Needed only for single-output drivers.</li>
<li><b>Bypass capacitors</b> on <i>every</i> rail, including V<sub>EE</sub>. Size them as C ≥ Q<sub>G</sub>/ΔV<sub>ripple</sub> and then use 10× that, placed at the pins [2].</li>
<li><b>R<sub>GS</sub></b> of 10–47 kΩ keeps the gate off when the driver is unpowered [19].</li>
<li><b>Gate clamp.</b> Back-to-back Zeners or a TVS at ≤ 80 % of V<sub>GS,max</sub>. These are often unnecessary with modern driver ICs and can even cause oscillation, so keep them for pulse-transformer drives and GaN [19].</li>
<li><b>Bootstrap parts</b>, sized as on the bootstrap slide.</li>
<li><b>DESAT network:</b> fast high-voltage diodes with low junction capacitance and a C0G blanking capacitor.</li>
<li><b>Isolated bias supply:</b> at least 2× the computed power, with C<sub>iso</sub> &lt; 10 pF.</li></ul>"""

NOTES['s-prot'] = """<p>Protection features map onto three classes of fault:</p>
<ul>
<li><b>Supply faults.</b> UVLO on both sides so the switch is never driven in its resistive region, a ready/power-good signal, and an active pull-down when unpowered.</li>
<li><b>Switching faults.</b> Interlock and dead time against logic errors, an active Miller clamp against dv/dt turn-on, input glitch filters against common-mode events, and a gate clamp.</li>
<li><b>Load and device faults.</b> DESAT or shunt over-current detection, soft or two-level turn-off to limit the L·di/dt overvoltage when interrupting a fault current, active clamping, over-temperature sensing, and a latched fault output reported across the barrier.</li></ul>
<p>A protection feature is only useful if the controller firmware reads and handles the fault line. Many “mysterious” lab trips are an unread FLT pin.</p>"""

NOTES['s-desat'] = """<p>In a short circuit the switch leaves saturation (IGBT) or the ohmic region (MOSFET): the current rises until the device limits it, and v<sub>CE</sub>/v<sub>DS</sub> rises to the bus voltage. The DESAT pin watches the on-state voltage through a high-voltage diode. While the device is on and healthy, the pin is clamped low; when the voltage rises, an internal current source charges the blanking capacitor until the threshold (typically 9 V) is crossed:</p>
<div class="eq">t<sub>detect</sub> = t<sub>blank,int</sub> + C<sub>blk</sub>(V<sub>DESAT</sub> − V<sub>on</sub>)/I<sub>chg</sub> + t<sub>filter</sub></div>
<p>The default IGBT case gives 1 µs + 100 pF × 6.5 V/500 µA + 0.2 µs ≈ 2.5 µs, well inside a 10 µs withstand time. With the same settings a SiC MOSFET (2–3 µs withstand) fails; shrinking C<sub>blk</sub> and the internal blanking makes it pass. Blanking as short as about 200 ns is used for SiC [7].</p>
<p>After detection the driver must <b>not</b> switch off hard. Interrupting several times the rated current at full speed would create a destructive L·di/dt spike, so soft or two-level turn-off is used.</p>
<p>SiC desaturates gradually, without a sharp knee, so a lower DESAT threshold or a shunt/Rogowski sensor is often preferred [4]. The IIT Madras thesis builds a discrete DESAT circuit (1–3 µs blanking) that tripped after 2.8 µs in a short-circuit test [24].</p>"""

NOTES['s-smart'] = """<p>A fixed R<sub>G</sub> is a compromise for the whole transition. An active gate driver changes the drive strength <i>within</i> the transition, so each sub-interval gets what it needs.</p>
<p>The model shows the simplest version at turn-off: strong drive (2 Ω) while v<sub>DS</sub> rises, which keeps the plateau short, then weak drive (30 Ω) once v<sub>DS</sub> passes 85 % of V<sub>bus</sub>. The weak phase slows di/dt only during the current fall, where the overshoot is made. Results:</p>
<ul><li>fixed 2 Ω: 124 V overshoot, 9.7 µJ;</li><li>fixed 30 Ω: 13 V, 80 µJ;</li><li>two-stage: 92 V, 12.4 µJ — about 25 % less overshoot for a small energy increase.</li></ul>
<p>Products already do this:</p>
<ul><li>TI UCC5880-Q1 changes the drive strength in real time over SPI;</li><li>Infineon's X3 digital drivers configure DESAT, soft-off and two-level turn-off over I²C;</li><li>Power Integrations SCALE-iDriver adds advanced active clamping.</li></ul>
<p>Research directions include closed-loop slew-rate control for SiC [11], auxiliary circuits for crosstalk suppression [10] and on-line monitoring of V<sub>TH</sub> and R<sub>DS(on)</sub> for health estimation.</p>"""

NOTES['s-probe'] = """<p>Before debugging the circuit, debug the measurement. A passive probe's ground lead (about 1 nH/mm) forms an LC resonator with the probe-tip capacitance (about 10 pF). A 15 cm alligator lead has ≈ 150 nH and resonates at ≈ 130 MHz. On a fast edge it shows tens to hundreds of volts of ringing that do not exist at the device: 625 V measured versus 481 V true in the model.</p>
<p>Good practice:</p>
<ul><li>a spring-tip ground or a probe-tip adapter soldered at the device (&lt; 5 mm loop);</li><li>optically isolated probes for high-side v<sub>GS</sub>, because a differential probe's CMRR collapses at 100 V/ns;</li><li>bandwidth ≥ 3–5 × 0.35/t<sub>r</sub>;</li><li>de-skewed voltage and current probes before computing switching energy;</li><li>never floating the scope ground — use isolated channels.</li></ul>"""

NOTES['s-clinic'] = """<p>Six faults, each produced by changing one parameter in the same switching model (except the bootstrap case). Ask the class first, then reveal.</p>
<ol>
<li><b>Gate oscillates.</b> The driver is 6 cm away and R<sub>G</sub> was removed. L<sub>G</sub> ≈ 60 nH with ≈ 3 Ω gives ζ ≈ 0.3. Fix: move the driver to the device, stack the gate and return traces (≈ 8 nH), and use about 5 Ω.</li>
<li><b>Slow turn-on, hot switch.</b> The gate return goes through the power-ground plane, adding 12 nH of common-source inductance. Fix: a Kelvin-source connection.</li>
<li><b>Low side heats up at no load.</b> dv/dt-induced turn-on at 100 V/ns with a hot V<sub>TH</sub> of 2 V and a 10 Ω pull-down. Fix: −4 V off-rail plus an active Miller clamp; check the low-side gate during the high-side turn-on.</li>
<li><b>MOSFET dies at turn-off.</b> The DC-link capacitor moved 5 cm away (80 nH loop) and R<sub>off</sub> was cut to 1 Ω, so the overshoot exceeds 650 V and the device avalanches. Fix: ceramic decoupling directly across the leg and a moderate R<sub>off</sub>.</li>
<li><b>100 MHz ringing everywhere.</b> A probe ground-lead artefact.</li>
<li><b>High side drops out at low speed.</b> Bootstrap droop during long on-times hits the high-side UVLO. Fix: a larger C<sub>boot</sub>, a refresh pulse, or an isolated supply.</li></ol>"""

NOTES['s-dbg'] = """<p>A systematic order finds most gate faults quickly.</p>
<p><b>Static checks:</b></p>
<ul><li>bias rails measured at the pins, including V<sub>EE</sub> and HB–HS;</li><li>UVLO, ready and fault states;</li><li>R<sub>G</sub> values, steering-diode polarity and R<sub>GS</sub>;</li><li>the device's gate–source resistance (a damaged gate often reads low).</li></ul>
<p><b>Low voltage, then the double-pulse test:</b></p>
<ul><li>clean gate edges with no bus voltage;</li><li>a double-pulse test from 10 % to 100 % of bus voltage;</li><li>the measured plateau compared with V<sub>TH</sub> + √(I/K);</li><li>always the <i>off</i> device's gate during the other device's edge.</li></ul>
<p><b>Under load:</b></p>
<ul><li>dead time versus delay mismatch;</li><li>temperature, since V<sub>TH</sub> falls by about 5–7 mV/K [2];</li><li>fault-pin noise;</li><li>a thermal camera on R<sub>G</sub> and the driver.</li></ul>
<p>Fuji's dead-time test [22]: with the inverter outputs open, apply normal PWM and watch the DC-link current. Small pulses of about 5 % of rated current (C<sub>GC</sub>·dv/dt) are normal. Larger pulses mean the dead time is too short; repeat the test hot.</p>
<p>Nuisance DESAT trips at light load are often common-mode noise and are fixed by layout [24].</p>"""

NOTES['s-pcb'] = """<p>Layout reduces to two loops and one node.</p>
<ul>
<li><b>Gate loop</b> (driver output → R<sub>G</sub> → gate → Kelvin source → driver return). Place the driver at the device and route the gate trace and its return as a pair on adjacent layers. This cuts L<sub>G</sub> from tens of nanohenries to a few.</li>
<li><b>Power commutation loop</b> (DC link → high side → low side → DC link). Put ceramic decoupling directly across the leg and route the return on the layer below. The loop shrinks from about 80 nH to 5–8 nH, which shrinks the overshoot and ringing in proportion.</li>
<li><b>Switch node.</b> Keep its copper area small and away from the driver's input side; its capacitance times dv/dt is injected current.</li></ul>
<p>Finally, give each driver a dedicated Kelvin-source return rather than sharing the power source path [5].</p><p>The figure is an EDA-style top view of a TO-247-4 SiC half-bridge with isolated SOIC-8 drivers (red = top copper, blue = second layer, yellow = silkscreen). Each click highlights one item on both boards with its current path animated: ① gate loop (≈ 60 nH vs ≈ 5 nH), ② power loop (≈ 80 nH vs ≈ 6 nH, MLCCs right at the leg with the DC− plane under DC+), ③ switch-node copper (large and next to/under the drivers vs small and away), ④ Kelvin source (K pin unused and the gate return tapped on the power path vs a dedicated return from each K pin).</p>"""

NOTES['s-iso'] = """<p>For isolated drivers the barrier must also be respected in copper:</p>
<ul><li>no copper under the isolator body on any layer, with a slot if creepage is short;</li><li>creepage per IEC 60664-1 [18] for the working voltage, pollution degree and material group (reinforced = 2 × basic);</li><li>gate and Kelvin-source on adjacent layers, the Kelvin layer shielding the gate from the power planes [5];</li><li>output-side copper kept small, because it is at switch-node potential;</li><li>a bias supply with low isolation capacitance.</li></ul>
<p>The table gives approximate basic creepage values for pollution degree 2 and material group III: about 4 mm at 400 V and 8 mm at 800 V. Always check the end-product standard, for example IEC 61800-5-1 or IEC 62368-1.</p>"""

NOTES['s-sic'] = """<p>The chart compares the absolute-maximum V<sub>GS</sub> range, the recommended on/off levels and the threshold range for each technology (typical class values; always use the specific datasheet).</p>
<p>What is different about SiC MOSFETs:</p>
<ul>
<li><b>High on-voltage.</b> SiC needs +15 to +20 V because its transconductance is low; R<sub>DS(on)</sub> is still falling at 15 V and there is no flat plateau.</li>
<li><b>Negative off-voltage</b> (−3 to −5 V), needed because V<sub>TH</sub> is low (≈ 1.8 V hot) while dv/dt is high. The allowed negative range is small (−8 to −10 V), and bipolar gate stress causes threshold drift, so stay inside the vendor's window.</li>
<li><b>High R<sub>G,I</sub></b> (2–10 Ω), which makes Miller clamps less effective.</li>
<li><b>Short-circuit withstand of only 2–3 µs.</b></li>
<li><b>Required:</b> CMTI ≥ 100 V/ns, a Kelvin source, a low-C<sub>iso</sub> bias supply, and UVLO ≥ 12–15 V [7].</li></ul>
<p>The crosstalk spike scales with C<sub>rss</sub>/C<sub>iss</sub>, which spans 0.0015–0.0039 across vendors. A −3 V off-rail cut the measured spike from 2.49 V to 0.97 V in a 2 kW LLC [21].</p>"""


NOTES['s-supplytopo'] = """<p>The four isolated supply options, drawn.</p>
<ul>
<li><b>(a) Isolated DC/DC module.</b> A sealed, certified converter (MGJ, R-series): 24 V in, bipolar rails such as +15/−4 V out, barrier capacitance 3–10 pF. It is the simplest option for a floating supply, at the price of cost and size.</li>
<li><b>(b) Flyback, multi-output.</b> One controller and switch, one core, a secondary winding with diode and capacitor per driver. Only the output that is fed back is regulated; the others follow through the turns ratio and drift with load. All windings sit on one core, so their coupling capacitances are shared and the dv/dt of one phase couples into the others.</li>
<li><b>(c) Integrated bias (UCC14240-Q1).</b> An isolated converter in one package: full-bridge inverter, a small integrated transformer switched at 10–16 MHz, a full-bridge rectifier and closed-loop regulation of both VDD–VEE (18–25 V) and COM–VEE. COM connects to the Kelvin source, so the positive and negative gate rails come out directly. Output power is about 2 W, and MHz switching costs efficiency.</li>
<li><b>(d) Negative rail from one supply.</b> The supply fixes only the 22 V difference. R biases a 4.7 V Zener from the bottom rail; the Zener node is tied to the Kelvin source (driver COM). Relative to the source, the rails are +17.3 V and −4.7 V. C<sub>1</sub> and C<sub>2</sub> at the driver deliver the turn-on and turn-off current pulses; R and the Zener only hold the midpoint on average. The split is not regulated: a drift of the 22 V lands on the positive rail.</li></ul>"""
Q['s-supplytopo'] = ("Why does a flyback with six secondaries couple noise between the phases, while separate isolated modules do not?", "All windings share one core, so their winding capacitances are coupled: the dv/dt of one phase drives common-mode current into the others. Separate modules each have their own barrier capacitance to the primary only.")

NOTES['s-bootpit'] = """<p>The bootstrap capacitor only refills while SW is low, so each pitfall is a way of breaking that refill or of over-filling it. The slide animates five cases (48 V bus, V<sub>DD</sub> = 12 V, C<sub>boot</sub> = 68 nF, Q<sub>G</sub> = 40 nC, UVLO 8 V, 100 kHz).</p>
<ul>
<li><b>Normal:</b> each Q<sub>H</sub> turn-on draws Q<sub>G</sub>, a droop of Q<sub>G</sub>/C<sub>boot</sub> ≈ 0.6 V; the next Q<sub>L</sub> interval refills it through D<sub>boot</sub>.</li>
<li><b>Start-up:</b> C<sub>boot</sub> is empty, so the high-side UVLO blocks the first Q<sub>H</sub> pulses. The first refill is an inrush of ≈ (V<sub>DD</sub> − V<sub>F</sub>)/R<sub>boot</sub>; pre-charge with low-side pulses and size R<sub>boot</sub> to limit it.</li>
<li><b>100 % duty:</b> SW stays at V<sub>bus</sub>, D<sub>boot</sub> never conducts, and the quiescent plus leakage current (≈ 150 µA) drains C<sub>boot</sub> at ≈ 2.2 V/ms until UVLO switches Q<sub>H</sub> off by itself, after ≈ 1.5 ms here. Use forced refresh pulses, a charge pump or an isolated supply.</li>
<li><b>Negative SW undershoot:</b> at Q<sub>H</sub> turn-off the low-side loop inductance pulls SW to about −15 V for tens of ns. HS goes below COM (latch-up risk in junction-isolated HVICs) and D<sub>boot</sub> charges C<sub>boot</sub> towards V<sub>DD</sub> + 15 V, edge after edge, towards the gate rating. Tight low-side layout and a larger R<sub>boot</sub> limit it.</li>
<li><b>Slow D<sub>boot</sub>:</b> a PN diode's recovery charge (≈ 50 nC) is pulled from C<sub>boot</sub> each time SW jumps up, with a current spike into V<sub>DD</sub>; the voltage settles lower. Use a fast, SiC Schottky or integrated diode rated for V<sub>bus</sub>.</li></ul>
<p>Two sizing rules complete the picture: τ = R<sub>boot</sub>C<sub>boot</sub> must fit about three times into the shortest low-side on-time, and C<sub>VDD</sub> ≥ 10·C<sub>boot</sub>, because every refill is drawn from it.</p>"""
Q['s-bootpit'] = ("Q<sub>H</sub> is held on continuously; C<sub>boot</sub> = 100 nF starts at 11.3 V, I<sub>QBS</sub> + I<sub>lk</sub> = 200 µA, UVLO = 8 V. How long before the high side drops out?", "ΔV = 3.3 V, dV/dt = 200 µA / 100 nF = 2 V/ms, so ≈ 1.65 ms.")

NOTES['s-supply'] = """<p>The floating driver side needs its own supply. The options:</p>
<ul>
<li><b>Bootstrap</b>: two parts, duty-cycle limited, not galvanically isolated.</li>
<li><b>Isolated DC/DC modules</b> (e.g. Murata MGJ, RECOM R-series): bipolar rails and certified isolation with C<sub>iso</sub> of 3–10 pF, at higher cost.</li>
<li><b>One multi-output flyback</b> for six drivers: shares C<sub>iso</sub> and couples the phases.</li>
<li><b>Integrated isolated bias</b> (UCC14240-Q1): very small, limited to 1–2 W.</li></ul>
<p>A negative rail can be made from a single supply with a Zener split referenced to the Kelvin source [7].</p>
<p>Sizing: gate power plus quiescent power, with 2× margin. For 45 nC, 22 V, 100 kHz and 3 mA: 99 + 66 mW, so specify ≥ 330 mW per channel.</p>
<p>Why C<sub>iso</sub> matters: the common-mode current through it is C<sub>iso</sub>·dv/dt. At 10 pF and 100 V/ns that is 1 A at every edge, injected into the controller ground.</p>"""

NOTES['s-thermal'] = """<p>The gate-drive power P<sub>G</sub> = Q<sub>G</sub>ΔV f<sub>sw</sub> is dissipated in three places, in proportion to their resistances: the driver output stage, the external R<sub>G</sub> and R<sub>G,I</sub> inside the switch. At high frequency with large gate charge the driver package becomes the hot spot. Example: 100 nC at 22 V and 200 kHz gives 0.44 W per switch, of which ≈ 0.25 W is in the driver IC.</p>
<p>The slide solves the steady-state 2-D heat-spreading problem of an 80 × 50 mm two-layer board (copper sheet conductance plus FR-4, convection on both faces) by finite differences, with the driver footprint and R<sub>G</sub> as heat sources. The junction temperature then follows from θ<sub>JB</sub>.</p>
<p>For a full 3-D check, export the layout to ANSYS Icepak (ECAD import with per-layer copper maps). Model the driver as a two-resistor package and assign the computed losses. Validate with a thermal camera; <code>thermal/README.md</code> lists the steps.</p>"""

NOTES['s-simexp'] = """<p>Every key figure has an LTspice netlist in <code>simulations/ltspice/</code>:</p>
<ul><li>double-pulse test with <code>.meas</code> of E<sub>on</sub>/E<sub>off</sub>;</li><li>parameter sweeps of R<sub>G</sub>, L<sub>G</sub>, L<sub>S</sub> and L<sub>loop</sub>;</li><li>crosstalk with and without Miller clamp;</li><li>bootstrap droop and UVLO dropout;</li><li>SiC Zener-split negative bias;</li><li>DESAT with blanking and soft turn-off.</li></ul>
<p>The models are generic VDMOS cards with voltage-dependent C<sub>GD</sub>. Use vendor models for a real design.</p>
<p>The double-pulse-test plan:</p>
<ol><li>The first pulse builds I<sub>L</sub> = V·t<sub>1</sub>/L.</li><li>Turn-off is measured at t<sub>1</sub>.</li><li>Turn-on is measured at the start of the second pulse.</li><li>Repeat for several R<sub>G</sub> and V<sub>off</sub> values and compare with the model.</li></ol>
<p>Capture the low-side gate during the high-side turn-on to measure crosstalk. Measured waveforms placed in <code>lab-demo/</code> appear on this slide automatically.</p>"""

NOTES['s-app'] = """<p>The Gate Driver Design Studio (<code>app/index.html</code>) implements the design flow.</p>
<ul>
<li><b>Inputs:</b> the converter (13 topologies, bus voltage, power, frequency) and the switch (library of typical Si, SiC, GaN and IGBT devices, or your own datasheet values).</li>
<li><b>Hard filter:</b> it removes drivers that cannot meet voltage, isolation, output range, UVLO, peak current, CMTI or required features.</li>
<li><b>Ranking:</b> the rest are ranked by weighted price, performance, efficiency (estimated switching loss), size and robustness, with a Pareto view of cost against technical score.</li>
<li><b>Outputs for the selected driver:</b> R<sub>G</sub> values, bootstrap or bias supply, a schematic, simulated double-pulse waveforms with the fitted device model, a crosstalk check, a PCB checklist with creepage, a thermal estimate and a BOM with CSV export.</li></ul>
<p>Library values and prices are typical and indicative; verify them before ordering.</p>"""

NOTES['s-products'] = """<p>(Optional slide.) The course asks for examples of commercial products. Evaluation boards let you measure a real gate drive quickly:</p>
<ul><li>driver EVMs (TI UCC21520, UCC21750; Infineon 1ED3124; ADI ADuM4135);</li><li>plug-and-play module drivers (Power Integrations SCALE-2, Wolfspeed SiC module drivers);</li><li>double-pulse kits (Wolfspeed KIT-CRD-3DD12P, TI LMG342x EVMs).</li></ul>"""

NOTES['s-sum'] = """<ol>
<li>Switching loss is made during the current rise and the Miller plateau. I<sub>G</sub> = (V<sub>on</sub> − V<sub>pl</sub>)/R<sub>G</sub> sets dv/dt.</li>
<li>P<sub>G</sub> = Q<sub>G</sub>ΔV f<sub>sw</sub>; R<sub>G</sub> only decides where it burns.</li>
<li>L<sub>G</sub> causes ringing, L<sub>S</sub> slows the edges, and C<sub>GD</sub>·dv/dt can turn on the other switch. The answers are a Kelvin source, short loops, negative bias and a Miller clamp.</li>
<li>Choose the driver type from voltage, dv/dt and safety, then size R<sub>G</sub>, bias and bootstrap with numbers.</li>
<li>Protection must beat the device: SiC allows only 2–3 µs.</li>
<li>Debug the measurement first, then change one thing at a time against a model.</li>
<li>SiC needs a wide, asymmetric gate window; GaN needs a narrow, clean one.</li></ol>"""
NOTES['s-end'] = """<p>The quiz has four questions, closed book with a one-page cheat sheet:</p>
<ol><li>a numerical R<sub>G</sub> design;</li><li>the physics of the plateau;</li><li>a simulation what-if on L<sub>S</sub>;</li><li>a critique of a flawed SiC design.</li></ol>
<p>The answer key, three proposed final-exam questions and the cheat sheet are in <code>quiz/</code>.</p>"""

Q['s-plateau'] = ("If I<sub>L</sub> doubles, what happens to V<sub>pl</sub> and to the plateau duration?", "V<sub>pl</sub> − V<sub>TH</sub> grows by √2 (5.08 → 5.74 V here). The duration grows a little because V<sub>on</sub> − V<sub>pl</sub>, and therefore I<sub>G</sub>, shrinks.")
Q['s-ton'] = ("In which intervals is switching energy dissipated, and why not in the others?", "In intervals 2 and 3 only, where v<sub>DS</sub> and i<sub>D</sub> are both non-zero. In interval 1 there is no current; in interval 4 there is (almost) no voltage.")
Q['s-role'] = ("A driver with R<sub>OH</sub> = 2 Ω drives R<sub>ext</sub> = 3 Ω and R<sub>G,I</sub> = 5 Ω. What fraction of P<sub>G</sub> heats the driver?", "2/(2 + 3 + 5) = 20 % (turn-on side; repeat with R<sub>OL</sub> for turn-off).")
Q['s-boot'] = ("Why does a bootstrap supply struggle at low f<sub>sw</sub> and high duty cycle?", "The on-time grows, so the leakage and quiescent charge (I·D/f) dominates and the capacitor droops below UVLO. Meanwhile the low-side on-time available for recharging shrinks.")
Q['s-lg'] = ("L<sub>G</sub> = 20 nH and C<sub>iss</sub> = 2 nF. What R<sub>G,tot</sub> gives ζ = 1?", "2√(20 nH/2 nF) = 6.3 Ω.")
Q['s-ls'] = ("Why does a Kelvin-source pin not remove the common-source inductance from the power loop?", "It only takes L<sub>S</sub> out of the <i>gate</i> loop. The power current still flows through it, so it still adds to the power-loop inductance and the overshoot.")
Q['s-xtalk'] = ("Why can an active Miller clamp fail to prevent crosstalk in a SiC MOSFET with R<sub>G,I</sub> = 5 Ω?", "The clamp shorts the gate <i>pin</i>. The displacement current still flows through R<sub>G,I</sub> (and L<sub>G</sub>) inside the package, so the die's v<sub>GS</sub> rises by R<sub>G,I</sub>·C<sub>GD</sub>·dv/dt.")
Q['s-desat'] = ("Blanking time 1 µs, C<sub>blk</sub> = 100 pF, I<sub>chg</sub> = 500 µA, threshold 9 V, on-state 2.5 V. Is this fast enough for a 3 µs SiC device?", "1 + 100 pF × 6.5 V/500 µA + filter ≈ 1 + 1.3 + 0.2 = 2.5 µs. It is marginal, and with soft turn-off added it is too slow — reduce C<sub>blk</sub> and the blanking time.")
Q['s-probe'] = ("A 10 pF probe with a 50 mm ground lead: estimate the artefact frequency.", "L ≈ 50 nH, so f = 1/(2π√(50 nH × 10 pF)) ≈ 225 MHz.")
Q['s-supply'] = ("Six SiC switches at 40 kHz, Q<sub>G</sub> = 160 nC, ΔV = 22 V: total gate-drive power?", "0.14 W per switch, ≈ 0.84 W in total (before quiescent power and margin).")
Q['s-sic'] = ("Why is −3 V off better than 0 V for a SiC leg, and why not −10 V?", "It adds 3 V of margin against crosstalk with a low hot V<sub>TH</sub>. Larger negative bias exceeds V<sub>GS,min</sub> and accelerates threshold drift.")
Q['s-gan'] = ("Why does a negative off-voltage increase dead-time loss in GaN?", "GaN conducts in reverse with a drop of about V<sub>TH</sub> + |V<sub>off</sub>|, so a more negative V<sub>off</sub> raises that drop and the loss during dead time.")

GLOSSARY = [
 ('C<sub>iss</sub>, C<sub>oss</sub>, C<sub>rss</sub>', 'input, output and reverse-transfer capacitance (datasheet)'),
 ('C<sub>GS</sub>, C<sub>GD</sub>, C<sub>DS</sub>', 'gate–source, gate–drain (Miller) and drain–source capacitance'),
 ('Q<sub>G</sub>, Q<sub>GD</sub>', 'total gate charge for a given swing; Miller (plateau) charge'),
 ('V<sub>TH</sub>, V<sub>pl</sub>', 'threshold voltage; Miller-plateau voltage'),
 ('R<sub>G,I</sub>, R<sub>G,ext</sub>, R<sub>OH</sub>/R<sub>OL</sub>', 'internal gate resistance; external gate resistor; driver pull-up/pull-down resistance'),
 ('L<sub>G</sub>, L<sub>S</sub>, L<sub>loop</sub>', 'gate-loop, common-source and power-commutation-loop inductance'),
 ('CMTI', 'common-mode transient immunity of an isolated driver (V/ns)'),
 ('UVLO', 'under-voltage lockout'),
 ('DESAT', 'desaturation (short-circuit) detection through the on-state voltage'),
 ('DPT', 'double-pulse test'),
 ('HVIC / SOI', 'high-voltage (junction-isolated) gate-driver IC / silicon-on-insulator driver IC'),
 ('V<sub>IORM</sub>, V<sub>IOTM</sub>', 'maximum repetitive and transient isolation voltage'),
 ('t<sub>sc</sub>', 'short-circuit withstand time'),
 ('AGD', 'active gate driver'),
]

# ============================================================================ v3 (30 Nov 2026): new and revised slides
NOTES.pop('s-discrete', None)
NOTES['s-obj'] = """<p>The objectives are practical: after the module you should be able to put numbers on a gate drive, not only describe it. Timing (≈ 46 min plus questions): switching physics and parasitics 10 min; driver fundamentals and isolation 8 min; design flow and worked example 6 min; protection 6 min; debugging 6 min; layout 2 min; SiC/GaN and bias supply 3 min; tools and wrap-up 3 min. All results are from simulation (the browser model and the LTspice files); there is no laboratory part.</p>"""
NOTES['s-why'] = """<p><b>What is plotted.</b> The circuit is kept fixed — a MOSFET switching a 10 A inductive load on a 400 V bus (the cell of the next slides) — and only the external gate resistor R<sub>G</sub> is changed, from 1 Ω to 47 Ω. Every dot is one complete simulated turn-on plus turn-off. The red curve is the energy lost in the switch per switching cycle, E<sub>on</sub> + E<sub>off</sub>; multiplied by f<sub>sw</sub> it is the switching loss power (50 µJ × 100 kHz = 5 W). The blue curve is the steepest drain-voltage slope dv/dt reached in that cycle.</p>
<p><b>How to read it.</b> A small R<sub>G</sub> lets a large gate current flow, so the gate charge is delivered quickly, the voltage and current transitions are short and the loss is low — but dv/dt reaches 30–60 V/ns. A large dv/dt means EMI, voltage overshoot L<sub>loop</sub>·di/dt, current injected into the other switch's gate (crosstalk) and stress on the isolation barrier. A large R<sub>G</sub> gives quiet edges and a hot switch. The designer chooses a point on this curve (or uses an active gate driver, which changes R<sub>G</sub> during the edge).</p>
<p>The three jobs of the driver summarise the rest of the module: move charge quickly where it matters (the Miller plateau), hold the gate firmly off when the other switch moves, and survive and report faults.</p>"""
NOTES['s-full'] = """<p>Every later slide uses one circuit: the clamped inductive switching cell. The DC-link capacitor C<sub>dc</sub> supplies the bus; the load inductor carries a constant current I<sub>L</sub>; when the MOSFET is off, I<sub>L</sub> free-wheels through the diode D. Around this ideal circuit sit the parasitics that make gate drive difficult:</p>
<ul><li><b>R<sub>G,on</sub>, R<sub>G,off</sub></b>: the resistors placed at the driver outputs — the designer's main knob.</li>
<li><b>R<sub>OH</sub>, R<sub>OL</sub></b>: the on-resistance of the driver's pull-up and pull-down transistors.</li>
<li><b>V<sub>on</sub>, V<sub>off</sub></b>: the driver supply rails; V<sub>off</sub> may be negative.</li>
<li><b>L<sub>G</sub></b>: the inductance of the gate trace and its return — set by the loop area on the PCB.</li>
<li><b>R<sub>G,I</sub></b>: the resistance of the gate electrode inside the die, in series with everything else and out of reach of the driver.</li>
<li><b>C<sub>GS</sub>, C<sub>GD</sub>, C<sub>DS</sub></b>: the device capacitances of the previous slide.</li>
<li><b>L<sub>S</sub></b>: the source lead and bond wires. It carries the drain current <i>and</i> the gate-return current, so L<sub>S</sub>·di<sub>D</sub>/dt appears in the gate loop.</li>
<li><b>L<sub>loop</sub></b>: the commutation loop C<sub>dc</sub> → diode → switch → back to C<sub>dc</sub>; it causes the turn-off overshoot.</li>
<li><b>I<sub>rr</sub></b>: reverse-recovery current of the free-wheeling diode (zero for SiC Schottky and GaN).</li></ul>
<p>The four clicks highlight the gate loop, the power loop, the shared L<sub>S</sub>, and the Kelvin-source pin that takes L<sub>S</sub> out of the gate loop.</p>"""
NOTES['s-typical'] = """<p>Orders of magnitude for real devices (datasheet typical values at 25 °C). Comparable parts: 650 V MOSFETs around 50–75 mΩ and a 1200 V / 40 A IGBT.</p>
<ul><li><b>Gate charge</b> falls from ≈ 185 nC (IGBT) to 65–68 nC (superjunction), ≈ 46–71 nC (SiC) and ≈ 6 nC (GaN). Driver power and peak current scale with it.</li>
<li><b>Internal gate resistance</b> is large in SiC (3–12 Ω). An external clamp acts in series with it, so SiC still needs a negative off-voltage.</li>
<li><b>Threshold</b>: low in SiC (≈ 2.5 V, ≈ 1.8 V hot) and GaN (≈ 1.3 V) — little margin against dv/dt-induced turn-on.</li>
<li><b>Generations</b>: Wolfspeed's 1200 V ≈ 80 mΩ step from C2M (gen 2) to C3M (gen 3) cut Q<sub>G</sub> from 71 to 54 nC and raised C<sub>iss</sub>/C<sub>rss</sub> from 151 to 695 — less Miller coupling — but R<sub>G,int</sub> rose from 3.9 to 9 Ω, so the external R<sub>G</sub> must be reduced when parts are swapped.</li>
<li><b>Inductances</b>: a TO-247-3 source lead is ≈ 13 nH measured 5 mm from the case; Kelvin-source packages take it out of the gate loop; QFN/LGA packages are below 1 nH; a PCB trace is ≈ 0.6–1 nH/mm, a stacked gate/return pair ≈ 0.1–0.2 nH/mm.</li></ul>"""
NOTES['s-play'] = """<p>The playground runs the full model of the switching cell. Every slider is one element of the small circuit next to it, which is the same circuit as the “whole picture” slide: R<sub>G,on</sub>/R<sub>G,off</sub> at the driver outputs, V<sub>off</sub> the negative rail, L<sub>G</sub> the gate trace, L<sub>S</sub> the common source, L<sub>loop</sub> the power loop, I<sub>L</sub> and V<sub>bus</sub> the operating point, I<sub>rr</sub> the diode recovery. Two experiments are worth doing in class: raise L<sub>S</sub> from 0 to 8 nH and watch E<sub>on</sub> roughly double; set R<sub>G,on</sub> = 1 Ω with L<sub>G</sub> = 40 nH and watch the gate ring.</p>"""
NOTES['s-isotech'] = """<p>When the switch source floats (high side, bridges, safety isolation), the gate signal must cross a barrier. Four technologies are used:</p>
<ul><li><b>Optocoupler</b>: an LED shines through a transparent insulator onto a photodiode. Simple and robust, but slower (100–500 ns), with modest CMTI (25–100 V/ns), and the LED's current-transfer ratio degrades with time and temperature.</li>
<li><b>Capacitive</b> (TI, Skyworks): the signal is on–off keyed onto a carrier and passed through series SiO<sub>2</sub> capacitors, differentially. Fast (20–90 ns), CMTI 100–300 V/ns, very high insulation lifetime, reinforced ratings.</li>
<li><b>Magnetic / coreless transformer</b> (Infineon EiceDRIVER, ADI iCoupler): pulses through an on-chip planar transformer; similar speed and CMTI, and the same principle can carry a little power.</li>
<li><b>Pulse transformer</b>: a discrete ferrite transformer carries both the signal and the gate energy, so no secondary supply is needed; it is AC-coupled, so the gate level depends on duty cycle and needs a DC-restore circuit.</li></ul>
<p>The bootstrap HVIC is <i>not</i> galvanic isolation: its level shifter is junction- or SOI-isolated and works up to about 600 V and 50 V/ns. Isolated parts are compared on V<sub>IOTM</sub>/V<sub>IORM</sub> (basic vs reinforced), CMTI, delay and mismatch, barrier capacitance (≈ 1 pF) and lifetime.</p>"""
NOTES['s-types'] = """<p>This table summarises the driver types introduced on the previous slides: low-side, bootstrap half-bridge (HVIC/SOI), charge pump, pulse transformer, optocoupler, digital isolator (capacitive or magnetic) and smart drivers. The choice follows from four questions: is the source floating? how high is the bus voltage and dv/dt? is safety isolation needed? is a negative rail or 100 % duty needed? Rule of thumb: above ≈ 600 V, above ≈ 20 V/ns, with SiC/GaN or with a safety requirement, use an isolated driver; below that a bootstrap HVIC is usually the cheapest correct answer. TI's comparison for one half-bridge: pulse transformer + low-side driver ≈ 20 ns and ≈ 451 mm²; digital isolator + HVIC ≈ 100 ns and ≈ 215 mm²; dual isolated driver 19 ns, CMTI &gt; 100 V/ns, ≈ 110 mm² [20].</p>"""
NOTES['s-lg'] = """<p>The drawing shows the physical gate loop: driver output, R<sub>G,ext</sub>, the gate trace, R<sub>G,I</sub> and C<sub>iss</sub>, and the return trace back to the driver. Its <b>area</b> sets the inductance L<sub>G</sub> (≈ µ<sub>0</sub>·length·separation/width for a trace pair). Seen from the driver's voltage step, the loop is a series RLC: R<sub>G,tot</sub>, L<sub>G</sub>, C<sub>iss</sub>, with resonance f<sub>0</sub> = 1/(2π√(L<sub>G</sub>C<sub>iss</sub>)) and damping ζ = R<sub>G,tot</sub>/(2√(L<sub>G</sub>/C<sub>iss</sub>)). Below ζ ≈ 0.5 the gate overshoots: the gate oxide can be overstressed (GaN: +7 V absolute maximum) and the undershoot can briefly turn the switch off or on. Fixes, in order: shrink the loop (driver next to the switch, gate and return stacked on adjacent layers so their fields cancel), add a few ohms, and only as a last resort a ferrite bead.</p>"""
NOTES['s-flow'] = """<p>The design proceeds in nine steps in four phases — the same steps as the worked example and the design app:</p>
<ol><li><b>Specify</b> the converter: topology, V<sub>bus</sub>, current, f<sub>sw</sub>, ambient, standard.</li>
<li>Read the <b>device data</b>: Q<sub>G</sub> at your gate swing, Q<sub>GD</sub>, C<sub>iss</sub>, R<sub>G,I</sub>, V<sub>TH</sub> at maximum T<sub>j</sub>, the V<sub>GS</sub> window, the Kelvin pin.</li>
<li>Choose the <b>gate voltages</b> and the UVLO level.</li>
<li>Choose the <b>driver type</b>: low-side, bootstrap HVIC, or isolated (possibly bootstrap-supplied).</li>
<li>Size <b>R<sub>G,on</sub>/R<sub>G,off</sub></b> from the dv/dt target, the gate-loop damping and the crosstalk margin.</li>
<li>Select the <b>driver IC</b>: peak currents, supply range, CMTI, delay, features, price.</li>
<li>Size the <b>bias supply</b> or the bootstrap.</li>
<li>Set the <b>protection</b>: UVLO, clamp, DESAT/OCP, soft-off, fault reporting.</li>
<li><b>Layout and verification</b>: loops, Kelvin source, creepage; re-simulate with the layout inductances and iterate R<sub>G</sub> (the dashed loop back to step 5).</li></ol>"""
NOTES['s-bom'] = """<p>The bill of materials of the worked example costs about €9 per half-bridge without the SiC switches — similar to one switch. The check list on the right repeats one check per flow step, so every number on the earlier slide is either a requirement or a margin.</p>"""
NOTES['s-prot'] = """<p>Protection features map onto three classes of fault: supply faults (UVLO, power-good, gate pull-down when unpowered), switching faults (interlock and dead time, active Miller clamp, input glitch filters) and load/device faults (DESAT or shunt over-current, soft or two-level turn-off, active clamping, over-temperature, fault latch and report). The next five slides go through them. A protection is useless if the controller ignores the fault line — a classic finding when debugging.</p>"""
NOTES['s-clamp'] = """<p>The active Miller clamp solves the conflict between turn-off speed and off-state stiffness. R<sub>G,off</sub> is chosen for turn-off di/dt and overshoot, but during the off state a low impedance is wanted, so that the C<sub>GD</sub>·dv/dt current from the other switch's turn-on does not lift the gate.</p>
<ol><li>Turn-off runs through R<sub>G,off</sub>.</li><li>When the CLAMP pin, connected straight to the gate, sees v<sub>GS</sub> below about 2 V (relative to V<sub>EE</sub>) while the input is low, a transistor inside the driver shorts gate to V<sub>EE</sub>.</li><li>When the other switch turns on, the Miller current flows through the clamp (green path) instead of R<sub>G,off</sub> (red path).</li></ol>
<p>The plot compares R<sub>G,off</sub> = 10 Ω without clamp (crosses V<sub>TH</sub>, causing partial shoot-through), with the clamp, and with the clamp plus −4 V. The clamp acts at the package pin: the internal gate resistance and the clamp trace inductance stay in series. With a long trace or a large R<sub>G,I</sub> (SiC: 3–12 Ω) the clamp loses its effect — hence negative bias for fast SiC. An external clamp (small PNP or N-MOSFET at the device pins) is used for large modules. Parts with an internal clamp: UCC5350MC, 1ED3124MC12H, UCC21750, STGAP2.</p>"""
NOTES['s-desat'] = """<p>In a short circuit the switch leaves saturation (IGBT) or its linear region (MOSFET) and its voltage rises towards the bus voltage while it carries several times the rated current. The DESAT circuit watches the on-state voltage through a high-voltage diode: during normal conduction the DESAT pin is clamped at V<sub>CE(on)</sub> + V<sub>F</sub>; in a short the diode blocks and an internal current source (≈ 0.5 mA) charges the blanking capacitor until the pin passes the threshold (≈ 9 V). The detection time is t<sub>blank,int</sub> + C<sub>blk</sub>(V<sub>DESAT</sub> − V<sub>CE,on</sub>)/I<sub>chg</sub> + t<sub>filter</sub>, and it must be shorter than the withstand time: ≈ 10 µs for IGBTs, only 2–3 µs for SiC. The live plot shows that IGBT settings are too slow for SiC; shrinking C<sub>blk</sub> and the internal blanking brings detection back inside the window [7]. Because SiC has no sharp desaturation knee, a lower threshold or a shunt/Rogowski current sensor is often preferred [4].</p>"""
NOTES['s-softoff'] = """<p>Once the fault is detected, it must be switched off without destroying the device. A short-circuit current is 3–10 × nominal, so a normal-speed turn-off produces ΔV = L<sub>loop</sub>·di/dt that can exceed V<sub>DSS</sub>. The live model (450 V bus, 80 nH loop, 650 V device) compares three answers:</p>
<ul><li><b>Normal turn-off</b> (1 Ω): fast, and the peak passes 650 V at 50 A.</li>
<li><b>Soft turn-off</b>: after a fault the driver uses a weak sink (here 22 Ω), so di/dt and the overshoot fall; the extra energy is acceptable for a rare event.</li>
<li><b>Active clamping</b>: a TVS chain from drain to gate starts conducting at ≈ 0.8 V<sub>DSS</sub> and lifts the gate just enough to slow the current fall; normal switching stays fast.</li></ul>
<p><b>Two-level turn-off</b> first lowers the gate to ≈ 9 V for about a microsecond, reducing the saturation current before the full turn-off. Infineon's X3 drivers and Power Integrations' SCALE drivers implement these functions.</p>"""
NOTES['s-probe'] = """<p>Before debugging the circuit, debug the measurement. A passive probe's ground lead is an inductor (≈ 1 nH/mm) that resonates with the probe-tip capacitance (≈ 10 pF). With the usual 15 cm clip lead the resonance is near 130 MHz, and every fast edge excites it: the screen shows ringing that does not exist at the device. The black trace is the true die voltage from the model; the red trace is what the probe shows. Shorten the lead to a spring tip at the device (&lt; 5 mm) and the artefact disappears. Bandwidth should be 3–5 × 0.35/t<sub>r</sub>; for high-side gates use an optically isolated probe, because a differential probe's common-mode rejection collapses at 100 V/ns. The next slide shows the probes.</p>"""
NOTES['s-probes'] = """<p>The probing toolkit, from worst to best for gate-drive work:</p>
<ul><li><b>Passive probe with a 15 cm ground clip</b>: fine for logic, misleading on fast power edges (≈ 150 nH lead).</li>
<li><b>Passive probe with a spring tip or a soldered tip adapter</b>: loop &lt; 5 mm; the right tool for low-side v<sub>GS</sub> and v<sub>DS</sub>.</li>
<li><b>High-voltage differential probe</b>: for floating signals at moderate speed; its CMRR falls from ≈ 80 dB at DC to ≈ 30 dB at tens of MHz, so a high-side v<sub>GS</sub> at 100 V/ns can be wrong by volts.</li>
<li><b>Optically isolated probe</b> (IsoVu class): the tip is powered and read over fibre, CMRR &gt; 100 dB at 100 MHz — the tool for high-side gates of SiC/GaN.</li>
<li><b>Rogowski coil</b>: flexible, fits around a TO-247 leg, AC only, no saturation, 20–50 MHz.</li>
<li><b>Coaxial shunt / current transformer</b>: the shunt reaches several hundred MHz but adds inductance to the loop; the current transformer is isolated but needs a lead through it. Deskew current against voltage before computing E<sub>on</sub>.</li></ul>"""
NOTES['s-clinic'] = """<p>Six faults, each produced by changing one element of the model; the small circuit for each case shows where CH1 and CH2 are connected and marks the faulty part with a dashed red box.</p>
<ol><li><b>Gate oscillates</b>: driver 6 cm away and R<sub>G</sub> removed → L<sub>G</sub> ≈ 60 nH with ≈ 3 Ω, ζ ≈ 0.3. Fix: driver at the device, stacked gate/return, R<sub>G</sub> back to 5 Ω.</li>
<li><b>Slow turn-on, hot switch</b>: the gate return connected to the power ground below a 12 nH source lead. Fix: Kelvin-source connection.</li>
<li><b>Low-side heats at no load</b>: dv/dt-induced turn-on of the OFF switch (V<sub>off</sub> = 0, R<sub>off</sub> = 10 Ω, hot V<sub>TH</sub> 2 V). Fix: −4 V and an active Miller clamp; measure the low-side gate during the high-side turn-on.</li>
<li><b>MOSFET dies at turn-off</b>: DC-link capacitor moved 5 cm away (80 nH loop) and R<sub>off</sub> reduced → overshoot above 650 V. Fix: ceramic capacitors across the leg, moderate R<sub>off</sub>.</li>
<li><b>100 MHz ringing everywhere</b>: the probe ground lead. Fix: spring tip or optical probe.</li>
<li><b>High side drops out at low speed</b>: bootstrap capacitor discharged by I<sub>QBS</sub> + leakage during long on-times until UVLO. Fix: larger C<sub>boot</sub>, refresh pulses, or an isolated supply.</li></ol>"""
NOTES['s-dbg'] = """<p>A systematic order finds most gate faults quickly:</p>
<p><b>Static:</b></p><ul><li>bias rails measured at the driver pins (V<sub>DD</sub>, V<sub>EE</sub>, HB–HS), with their ripple while switching;</li><li>the states of UVLO, ready and fault pins, and the enable logic;</li><li>the R<sub>G</sub> values, the steering-diode polarity, R<sub>GS</sub> present;</li><li>the device's own gate–source resistance (a shorted gate?).</li></ul>
<p><b>Low voltage first:</b></p><ul><li>clean gate edges with no bus voltage;</li><li>a pulse test at 10 % bus voltage, then step up to 100 %;</li><li>compare the measured plateau with V<sub>TH</sub> + √(I/K);</li><li>look at the OFF device's gate during the other switch's edge.</li></ul>
<p><b>Under load:</b></p><ul><li>dead time against propagation-delay mismatch;</li><li>temperature: V<sub>TH</sub> falls ≈ 5–7 mV/K;</li><li>noise on the fault pin causing false trips;</li><li>a thermal camera on R<sub>G</sub> and the driver;</li><li>the dead-time test with open outputs [22];</li><li>nuisance DESAT trips at light load are often common-mode noise fixed by layout [24].</li></ul>
<p>Change one thing at a time and compare with the model.</p>"""
NOTES['s-simexp'] = """<p>Every key figure of the module has an LTspice netlist in <code>simulations/ltspice/</code>:</p>
<ul><li>clamped-inductive switching with <code>.meas</code> of E<sub>on</sub>/E<sub>off</sub> and the Miller plateau;</li><li>parameter sweeps of R<sub>G</sub>, L<sub>G</sub> and L<sub>S</sub>;</li><li>half-bridge crosstalk with and without a Miller clamp;</li><li>bootstrap charge and droop at low f<sub>sw</sub>;</li><li>a SiC leg with a Zener-split +18/−4 V supply;</li><li>short-circuit detection with DESAT blanking and soft turn-off.</li></ul>
<p>The thermal model is extended to 3-D in Ansys Icepak: <code>thermal/README.md</code> gives the step-by-step procedure (board as an orthotropic block, k<sub>xy</sub> ≈ 8.8 W/m·K and k<sub>z</sub> ≈ 0.31 W/m·K for two 35 µm layers at 50 % fill; driver, resistors and DC/DC as power blocks; free openings; gravity; laminar natural convection with radiation) and <code>thermal/icepak_gate_driver.py</code> builds it with PyAEDT. The reference results from the 2-D model are tabulated so that the two can be compared.</p>"""
NOTES['s-app'] = """<p>The Gate Driver Design Studio (<code>app/index.html</code>) implements the design flow. Inputs: converter (topology, V<sub>bus</sub>, power, f<sub>sw</sub>), switch (library or datasheet values), gate targets, required features and three weights. It filters about 500 drivers (60 curated with datasheet values, about 450 from a Mouser catalogue with some specifications inferred from the part family) with hard constraints, then ranks the feasible ones by price, efficiency (estimated switching plus driver loss) and size. The trade-off chart can be clicked to select any driver; the weights change the colours, ranking and selection, not the positions. Outputs: R<sub>G</sub>, bootstrap or bias supply, a schematic, simulated waveforms, a layout checklist, a thermal estimate and a BOM. A manual is built in (Help tab).</p>"""
NOTES['s-products'] = """<p>(Optional slide.) Commercial evaluation hardware: driver EVMs (TI UCC21520, UCC21750; Infineon 1ED3124; ADI ADuM4135), plug-and-play module drivers (Power Integrations SCALE-2, Wolfspeed SiC module drivers) and half-bridge evaluation boards with Kelvin-source TO-247-4 devices.</p>"""
Q['s-clamp'] = ("Why not simply make R<sub>G,off</sub> very small instead of using a Miller clamp?", "A very small R<sub>G,off</sub> makes turn-off fast, raising di/dt, overshoot and EMI. The clamp gives a low off-state impedance only after the gate is already below ≈ 2 V, so turn-off speed and off-state stiffness are set independently.")
Q['s-softoff'] = ("Why is a slow (soft) turn-off acceptable after a short circuit even though it increases the turn-off energy?", "A short circuit is rare; one extra millijoule is harmless, while a normal-speed turn-off of 3–10 × the rated current would drive V<sub>DS</sub> above its rating through L<sub>loop</sub>·di/dt.")
Q['s-full'] = ("Which parasitic appears in both the gate loop and the power loop, and what does it do at turn-on?", "The common-source inductance L<sub>S</sub>. At turn-on di<sub>D</sub>/dt &gt; 0 induces L<sub>S</sub>·di/dt that subtracts from the driver voltage, slowing the current rise and raising E<sub>on</sub>.")


# ---- v5 order (Dec 2): split turn-off / negative bias, new asymmetry and gate-circuit slides
NOTES['s-obj'] = """<p>The objectives are practical: after the module you should be able to put numbers on a gate drive, not only describe it. Timing (≈ 48 min plus questions): switching physics 7 min; gate resistance and bias 6 min; supplies and driver architecture 6 min; parasitics 3.5 min; design flow, worked example and components 5.5 min; protection 6 min; debugging 6 min; PCB layout 2 min; SiC and GaN 2 min; wrap-up and tools 2.5 min. All results are from simulation (the browser model and the LTspice files); there is no laboratory part.</p>"""
NOTES['s-toff'] = """<p>Turn-off runs the turn-on intervals in reverse:</p>
<ol><li>Delay while C<sub>iss</sub> discharges from V<sub>on</sub> to the plateau.</li><li>The plateau, while v<sub>DS</sub> rises to V<sub>bus</sub> and the gate current discharges C<sub>GD</sub>.</li><li>The current fall, as v<sub>GS</sub> drops from V<sub>pl</sub> to V<sub>TH</sub> and the current commutates to the diode.</li><li>Off: the gate settles at V<sub>off</sub>.</li></ol>
<p>The voltage overshoot at the end of the current fall is L<sub>loop</sub>·di/dt, followed by ringing between the loop inductance and C<sub>oss</sub>.</p>
<p>The plateau gate current is (V<sub>pl</sub> − V<sub>off</sub>)/R<sub>G,off,tot</sub>, against (V<sub>DD</sub> − V<sub>pl</sub>)/R<sub>G,on,tot</sub> at turn-on. With a 0 V off level and the same 10 Ω for both edges the model gives 0.51 A at turn-on and only 0.41 A at turn-off, so turn-off is naturally the slower edge [3]. The next section uses this observation: the off path is usually given a <i>smaller</i> resistance or a negative rail.</p>"""
Q['s-toff'] = ("V<sub>DD</sub> = 12 V, V<sub>pl</sub> = 5 V, V<sub>off</sub> = 0 V, one 10 Ω path. Compare the plateau gate currents.", "Turn-on 0.7 A, turn-off 0.5 A: turn-off is slower with a single resistor.")
NOTES['s-negbias'] = """<p>A negative off-voltage does two things. First, the plateau gate current at turn-off becomes (V<sub>pl</sub> − V<sub>off</sub>)/R<sub>G,off,tot</sub>; moving V<sub>off</sub> from 0 to −5 V roughly doubles it, which shortens the plateau and lowers E<sub>off</sub>, at the cost of a faster di/dt and a slightly larger overshoot. Click the three buttons to see this.</p>
<p>Second, and usually more important, the gate of an OFF switch must now be lifted by V<sub>TH</sub> + |V<sub>off</sub>| before it conducts, which is margin against dv/dt-induced turn-on from the neighbour (crosstalk slide). Typical values: IGBTs −5 to −15 V [6], SiC MOSFETs −3 to −5 V [5]; silicon MOSFETs with a comfortable V<sub>TH</sub> are often driven to 0 V.</p>
<p>The costs: a second supply rail, more gate charge per cycle (Q<sub>G</sub> is measured over the full swing), the V<sub>GS,min</sub> rating, and for SiC and GaN a larger reverse-conduction voltage during the dead time, because the channel conducts in reverse only above V<sub>TH</sub> + |V<sub>off</sub>|.</p>"""
Q['s-negbias'] = ("Give two reasons for driving a SiC MOSFET to −4 V when off, and one cost.", "Faster turn-off (larger plateau current) and margin against dv/dt-induced turn-on; cost: extra rail / higher reverse-conduction drop / more gate charge.")
NOTES['s-asym'] = """<p>Why do designers turn off hard but turn on gently? Because the two edges are not mirror images for the <i>circuit</i>.</p>
<p>When our switch turns on, the load current moves from the neighbouring diode into our switch. The diode holds stored charge Q<sub>rr</sub>; removing it makes a reverse current I<sub>rr</sub> that adds to our drain current. For a roughly triangular recovery, I<sub>rr</sub> ≈ √(Q<sub>rr</sub>·di/dt): the faster we turn on, the higher di/dt and the larger I<sub>rr</sub>. The recovery charge is taken out at full bus voltage, so E<sub>on</sub> grows by about Q<sub>rr</sub>·V<sub>bus</sub>, and a snappy diode produces L<sub>σ</sub>·di<sub>rr</sub>/dt across itself plus EMI [3], [6].</p>
<p>At turn-off there is no recovery event: the current moves into a diode that starts conducting. The stress is the overshoot L<sub>loop</sub>·di/dt across our own switch. And, as the previous section showed, a single resistor already makes turn-off the slower edge.</p>
<p>Hence the standard practice: a larger R<sub>G,on</sub> (limit di/dt, I<sub>rr</sub>, EMI) and a smaller R<sub>G,off</sub> (lower E<sub>off</sub>, stronger hold-off) [3], [5]. The demo assumes Q<sub>rr</sub> = 60 nC: going from 22 Ω to 2.5 Ω raises di/dt and I<sub>rr</sub> markedly. With SiC Schottky diodes or GaN (Q<sub>rr</sub> ≈ 0), turn-on can be faster and is limited instead by dv/dt, overshoot and EMI.</p>"""
Q['s-asym'] = ("Q<sub>rr</sub> = 100 nC, di/dt = 1 A/ns, V<sub>bus</sub> = 400 V. Estimate I<sub>rr</sub> and the extra turn-on energy.", "I<sub>rr</sub> ≈ √(100 nC × 1 A/ns) = 10 A; ΔE<sub>on</sub> ≈ 100 nC × 400 V = 40 µJ.")
NOTES['s-rgcirc'] = """<p>Four common ways to give turn-on and turn-off different resistances [1], [3], [5]:</p>
<ol><li><b>One resistor</b>: simplest; both edges share R<sub>G</sub>, so turn-off is slower than turn-on.</li>
<li><b>Split driver outputs</b> (OUT<sub>H</sub>/OUT<sub>L</sub>): two resistors, no diode, independent tuning. Most modern isolated drivers offer this.</li>
<li><b>Steering diode</b>: R<sub>G,on</sub> always in the path, a diode adds R<sub>G,off</sub> in parallel during turn-off, so the off resistance is R<sub>G,on</sub> ∥ R<sub>G,off</sub>. The diode drop (≈ 0.3–0.7 V) limits how far the gate is pulled down, and the diode's own inductance and speed matter [5].</li>
<li><b>PNP pull-down at the gate</b>: the turn-off current flows in a tiny local loop next to the switch, so the turn-off is fast and the loop inductance small. The PNP's V<sub>BE</sub> leaves about 0.7 V on the gate, and the series diode costs 0.7 V of on-voltage [3].</li></ol>
<p>Sizing. R<sub>G,on</sub> follows from the largest turn-on dv/dt the design accepts (EMI, motor insulation, diode recovery): dv/dt<sub>on</sub> = (V<sub>DD</sub> − V<sub>pl</sub>)/[(R<sub>OH</sub> + R<sub>G,I</sub> + R<sub>G,on</sub>)·C<sub>GD</sub>]. R<sub>G,off</sub> must be small enough that the circuit's dv/dt cannot lift the gate to threshold: dv/dt<sub>limit</sub> = (V<sub>TH</sub> + |V<sub>off</sub>|)/[(R<sub>OL</sub> + R<sub>G,I</sub> + R<sub>G,off</sub>)·C<sub>GD</sub>] [2]. Then check the turn-off overshoot L<sub>loop</sub>·di/dt against the voltage rating and the gate-loop damping (ζ ≥ 0.7 with L<sub>G</sub>). The datasheet route [5]: read dv/dt against R<sub>G</sub> from the curves; with a 25 V/ns limit, 3 Ω on and 1.3 Ω off cut E<sub>off</sub> by 37 % compared with a single 3 Ω resistor.</p>"""
Q['s-rgcirc'] = ("V<sub>DD</sub> = 15 V, V<sub>pl</sub> = 5 V, C<sub>GD</sub> = 20 pF, R<sub>OH</sub> + R<sub>G,I</sub> = 3 Ω, allowed dv/dt = 50 V/ns. Find R<sub>G,on</sub>.", "(15 − 5)/(20 pF × 50 V/ns) = 10 Ω total → R<sub>G,on</sub> ≈ 7 Ω.")

NOTES['s-plecs1'] = """<p>Backup, PLECS P1 (400 V → 200 V buck, 100 kHz, 2 kW, Wolfspeed C3M0045065K with its thermal model). Raising the external gate resistance from 2.5 Ω to 20 Ω raises the high-side switching loss from 5.0 W to 20.9 W (×4.2), the high-side junction temperature from 58.8 °C to 93.2 °C and lowers the efficiency from 99.45 % to 98.63 %. A smaller R<sub>G</sub> is cooler but switches faster, so dv/dt, overshoot and EMI grow; the choice is a trade-off.</p>"""
NOTES['s-plecs2'] = """<p>Backup, PLECS P2 (half-bridge, 600 V, 20 kHz sine PWM, m = 0.8). For dead times of 100 ns, 500 ns and 2 µs the output-voltage error is 1.2, 6.0 and 24.1 V, matching t<sub>d</sub>·f<sub>sw</sub>·V<sub>dc</sub>; the load-current THD is 1.9, 2.3 and 5.8 % and the diode conduction loss 0.10, 0.49 and 1.71 W. Dead time should cover the turn-off delay with margin and no more.</p>"""
NOTES['s-plecs3'] = """<p>Backup, PLECS P3 (three-phase inverter, 300 V, 10 kHz, Q<sub>G</sub> 60 nC, driver quiescent current 150 µA). At m = 0.9 both 100 nF and 1 µF bootstrap capacitors stay above 10 V. With over-modulation (m = 1.15) the high side is not refreshed for about 3.3 ms per cycle: 100 nF droops at 1.5 V/ms, the driver blanks the high side for 1.83 ms in every 60 ms and the phase current collapses at its peak; 1 µF holds. At start-up with an empty capacitor the first high-side pulse is lost, so the low sides should be turned on first to pre-charge.</p>"""
NOTES['s-plecs4'] = """<p>Backup, PLECS P4 (650 V SiC MOSFET switched into a short, 400 V, 30 nH loop). Blanking times of 0.5, 1, 2 and 5 µs give short-circuit energies of 70, 110, 180 and 350 mJ and peak junction temperatures of 149, 191, 265 and 440 °C. Turning 194 A off hard at 10 A/ns drives v<sub>DS</sub> to 800 V (avalanche) while a soft 2 A/ns turn-off stays at 481 V. Driving at 18 V instead of 15 V raises the current at the trip to 273 A and the energy to 162 mJ. SiC survives only a few µs, so blanking plus response must stay within about 1–2 µs.</p>"""
NOTES['s-plecs5'] = """<p>Backup, PLECS P5 (open-loop transformer bias supply, +18/−4 V from one winding with a Zener split). At +10 % input the positive rail reaches 20.3 V, so check V<sub>GS,max</sub>. At low line with a 1.5 µC module and the Zener on the positive rail, the negative rail collapses to −0.8 V and the Miller margin is gone. With only 0.47 µF rail capacitors each edge dips the rail by about Q<sub>G</sub>/C = 3 V. A 10 pF barrier capacitance at 50 V/ns pushes 0.49 A of common-mode current through the supply. Regulate the negative rail, size the rail capacitors generously and choose a low-capacitance supply.</p>"""
NOTES['s-plecs6'] = """<p>Backup, PLECS P6 (three-level NPC inverter, 800 V, 10 kHz, m = 0.9). 2 nF per phase to ground leaves the load current unchanged but sends 12.3 A common-mode spikes at about 2.5 MHz through the current sensors. A small, mismatched DC link gives 217 V of neutral-point ripple and 4.8 % THD. If one outer switch's driver never turns on, the fundamental drops from 35.3 A to 19.5 A, a −9.7 A DC component appears, THD rises to 14.4 % and the neutral point drifts by −144 V: a dead driver looks like a control problem.</p>"""
