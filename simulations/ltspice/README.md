# LTspice files — Gate Drive Design (EE561)

| File | What it shows | Deck slide |
|---|---|---|
| `models.lib` | Generic VDMOS models (600 V Si, 1200 V SiC) with nonlinear C<sub>GD</sub>, diodes | — |
| `01_dpt_miller.cir` | Double-pulse test: four switching intervals, Miller plateau, `.meas` E<sub>on</sub>/E<sub>off</sub>, V<sub>DS</sub> peak | Turn-on step by step, Playground |
| `02_parasitics_sweep.cir` | `.step` over R<sub>G</sub>, L<sub>G</sub>, L<sub>S</sub>, L<sub>loop</sub> | Why the gate drive matters, Parasitics 1–2 |
| `03_crosstalk_miller_clamp.cir` | Low-side v<sub>GS</sub> during high-side turn-on, clamp on/off, V<sub>off</sub> 0/−4 V | Crosstalk |
| `04_bootstrap.cir` | Bootstrap charge and droop, high-side UVLO dropout at low speed | Bootstrap, Debug clinic case 6 |
| `05_sic_negative_bias.cir` | SiC leg, +18/−4 V from one 22 V supply via Zener split | SiC, isolated supply |
| `06_desat.cir` | Short circuit, DESAT blanking, latch and soft turn-off | DESAT |

How to run: LTspice → File → Open → set file type to *Netlists (\*.cir)* → Run. Keep `models.lib` in the same folder.

Notes
- The netlists were written for LTspice XVII / 24 syntax (VDMOS, `.step`, `.meas`, B-sources, `SW`). They were **not run in the environment where they were written** — if a line errors, check the SPICE Error Log; the usual fixes are a missing `models.lib` path or a time step (`.tran … 20p`) that is too coarse for your PC.
- The device models are generic; numbers will differ from the browser model (GDSim) by tens of percent. Trends are what matter.
- To use a vendor model (e.g. Wolfspeed C3M, Infineon CoolSiC), `.include` the vendor `.lib` and replace the `Mxxx` lines with the vendor subcircuit (`Xxxx d g s [ks] PART`).
