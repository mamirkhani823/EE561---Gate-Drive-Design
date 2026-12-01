# What makes this module distinct (and what else could be added)

Already in the repository
- Every waveform is a **live physics simulation** (not screenshots): Miller plateau, gate-charge curve, R<sub>G</sub> sweep, L<sub>G</sub> ringing, L<sub>S</sub> feedback, crosstalk with clamp/negative bias, active gate driving, DESAT race, probe artefacts.
- **Debug clinic**: six scope captures produced by the same model with one fault each; the class diagnoses, then “Apply fix”.
- **Gate Driver Design Studio**: topology-aware design app with optimisation and BOM — classmates can use it in their own projects.
- **Design flow diagram** that the app follows step by step; worked numerical example.
- **Thermal analysis** (2-D board model) plus an Icepak workflow.
- LTspice netlists for every key slide; quiz, answer key, final questions and cheat sheet.

Additions that would earn the most extra credit
1. **Ansys Icepak result** next to the 2-D model: run `thermal/icepak_gate_driver.py` (or the GUI steps) on a licensed PC and put the temperature map on the thermal slide.
2. **Live LTspice run** during the talk (bonus for simulation): open `01_dpt_miller.cir`, step R<sub>G</sub>.
3. **A failure exhibit**: a cracked 0402 R<sub>G</sub> or a MOSFET with a gate-oxide failure (X-ray/decap photo from the lab, if available).
4. **Thermal camera image** of a driver at high f<sub>sw</sub>, compared with the 2-D model.
5. **Mentimeter/Kahoot poll** before revealing each debug-clinic answer.
6. **PLECS port** of the switching cell (C-Script) for classmates who prefer PLECS.
