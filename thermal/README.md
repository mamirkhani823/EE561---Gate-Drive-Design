# Thermal analysis of the gate-drive circuit — Ansys Icepak guide

This folder gives you three levels of thermal check for the gate-drive section of a converter, from a one-line hand
calculation to a full 3-D conjugate heat-transfer model in **Ansys Icepak** (AEDT). Use the same numbers in all three
so that you can compare them; the comparison is itself a nice slide.

| Level | Tool | Time | What it answers |
|---|---|---|---|
| 1 | hand calculation | 1 min | T<sub>j</sub> = T<sub>a</sub> + θ<sub>JA</sub>·P — is the driver anywhere near its limit? |
| 2 | 2-D board model (deck slide “Thermal analysis”, app *Thermal* tab) | live | how far the heat spreads in the copper; R<sub>G</sub> hot spots |
| 3 | Ansys Icepak (this guide + `icepak_gate_driver.py`) | 30–60 min | 3-D conduction + natural convection + radiation; component temperatures you can report |

## 1 · What dissipates (inputs for every level)

Gate power per switch P<sub>G</sub> = Q<sub>G</sub>·ΔV·f<sub>sw</sub> splits in proportion to resistance:

* driver IC: P<sub>G</sub>·R<sub>OH/OL</sub>/R<sub>tot</sub> on each edge **plus** quiescent I<sub>Q</sub>·ΔV (often the larger part);
* external R<sub>G,on</sub> and R<sub>G,off</sub>: P<sub>G</sub>·R<sub>ext</sub>/R<sub>tot</sub> (half the energy on each edge);
* R<sub>G,int</sub>: inside the switch (adds to the device loss, not to the board);
* isolated DC/DC: (1 − η)·P<sub>out</sub>, e.g. 0.31 W out at η = 75 % → 0.1 W.

The app’s *Thermal* tab prints these numbers for your design. Three reference cases used below:

| Case | Design | P<sub>driver</sub> | P<sub>R,on</sub> + P<sub>R,off</sub> | 2-D model ΔT<sub>driver</sub> / ΔT<sub>R</sub> | T<sub>j</sub> (θ<sub>JB</sub> 45 K/W, 25 °C) |
|---|---|---|---|---|---|
| A | worked example (UCC21530, 46 nC, 22 V, 100 kHz) | 0.14 W | 0.02 W | +5 K / +3 K | ≈ 37 °C |
| B | deck slide default (100 nC, 22 V, 200 kHz) | 0.25 W | 0.18 W | +12 K / +13 K | ≈ 48 °C |
| C | same at 500 kHz | 0.55 W | 0.44 W | +27 K / +31 K | ≈ 77 °C |
| C′ | case C, copper fill 25 % instead of 50 % | 0.55 W | 0.44 W | +40 K / +49 K | ≈ 90 °C |

(2-D model: 80 × 50 mm, 2 × 35 µm Cu, h = 12 W/m²K on both faces; values from `../deck/js/sims.js` `boardThermal`.)

## 2 · Board material (needed for a quick Icepak model)

If you do not import the real layout, model the board as one block with an **orthotropic effective conductivity**
(two 35 µm layers, 50 % copper fill, 1.53 mm FR-4):

* in-plane k<sub>xy</sub> = (Σ t<sub>Cu</sub>·fill·k<sub>Cu</sub> + t<sub>FR4</sub>·k<sub>FR4</sub>) / t = (2·0.035·0.5·390 + 1.53·0.3)/1.6 ≈ **8.8 W/m·K**
* through-plane k<sub>z</sub> = t / (Σ t<sub>Cu</sub>/k<sub>Cu</sub> + t<sub>FR4</sub>/k<sub>FR4</sub>) ≈ **0.31 W/m·K**
* density ≈ 1900 kg/m³, c<sub>p</sub> ≈ 1100 J/kg·K (only needed for transients)

For a four-layer board with two inner planes use 4 × 35 µm and the real fill of each layer.

## 3 · Icepak step by step (AEDT 2023 R2 – 2025 R1, GUI)

1. **Project → Insert Icepak Design.** *Icepak → Solution Type → Steady state, Temperature and Flow.* Modeler units: mm.
2. **Board.** *Draw → Box*: position (0, 0, 0), size 80 × 50 × 1.6 mm, name `PCB`.
   *Materials → Add material* `PCB_2L_eff`: thermal conductivity **anisotropic** 8.8 / 8.8 / 0.31 W/m·K (X/Y/Z).
   Better: *Icepak → Import → ECAD* (ODB++ / IPC-2581 from Altium) and let Icepak build the trace maps per layer.
3. **Components** (on top of the board, z = 1.6 mm):
   * `U1_driver` 10.3 × 7.5 × 2.65 mm (SOIC-14 WB) at (30, 21) — *Assign Thermal → Block* with the driver power;
     or, better, *Network → Two-resistor* with θ<sub>JC</sub> and θ<sub>JB</sub> from the data sheet’s *Thermal Information* table.
   * `R_on` and `R_off`, 0805 (2.0 × 1.25 × 0.5 mm) at (44, 23) and (44, 26) — *Block* with their power.
   * `PS1_dcdc` (isolated DC/DC module, e.g. 11.5 × 6 × 10 mm SIP) at (10, 20) — *Block* with its loss.
   * Material of the blocks: *Ceramic_material* or *Epoxy (mold compound)*; the power is what matters.
4. **Air region.** *Draw → Region*: padding +50 % in ±X, ±Y and −Z, **+300 % in +Z** (room for the plume).
5. **Boundaries.** Select all six region faces → *Assign Boundary → Opening → Free* (ambient 25 °C, 0 Pa gauge).
6. **Gravity and ambient.** *Icepak → Design Settings*: gravity **−Z** for a horizontal board (−Y if the board stands
   vertically), ambient 25 °C. Enable **radiation** (*Discrete Ordinates*, or surface-to-surface) and give the
   board and parts emissivity 0.9 (solder mask, plastic).
7. **Mesh.** *Mesh → Global mesh settings → Mesh level 3*. Add a *Mesh Region* around the driver and resistors with
   a maximum element size of 0.5 mm in X/Y and 0.2 mm in Z. Run *Generate Mesh* and check that the 0805 parts have at
   least 3 cells across.
8. **Setup.** *Analysis → Add Solution Setup*: flow regime **laminar** (natural convection at these powers),
   convergence 10⁻³ for flow and 10⁻⁷ for energy, 300 iterations.
9. **Monitors.** *Icepak → Monitor → Point*: centre of `U1_driver` (junction), `R_on`, `R_off`, board centre.
10. **Solve** (*Analyze All*) and check that the monitors flatten and the residuals converge.
11. **Results.** *Fields → Temperature → Surface* on PCB + parts (this is the slide picture); *Velocity → Vector* on
    the YZ plane through the driver shows the plume. *Results → Create Monitor Report* for the numbers.
12. **Compare** with the table in section 1. Icepak should land within ≈ 20–30 % of the 2-D model (it adds radiation
    and a real convection coefficient, which is usually higher than the 12 W/m²K assumed in 2-D near hot parts).
13. **Sensitivity** (one line each on a slide): f<sub>sw</sub> 100 → 500 kHz, copper fill 25 → 75 %, 1 m/s forced air,
    R<sub>G</sub> as two 0805 in parallel.

## 4 · Scripted version (PyAEDT)

`icepak_gate_driver.py` builds steps 1–11 automatically from the numbers at the top of the file (case A by default):

```
pip install pyaedt            # or: pip install ansys-aedt-core  (PyAEDT ≥ 0.9)
python icepak_gate_driver.py  # opens AEDT, builds the model, solves, prints the monitor temperatures
```

PyAEDT method names changed between releases; the script tries the current name first and falls back to the older
one, and prints a clear message if neither exists. It was **not run here** (no Ansys licence in this environment):
expect to fix one or two calls for your AEDT/PyAEDT version — the GUI procedure above is the reference.

## 5 · Alternatives without Icepak

* **Ansys Mechanical (Steady-State Thermal):** same geometry, convection film coefficient 10–15 W/m²K on all faces
  instead of the air region — 10 minutes, no CFD.
* COMSOL Heat Transfer (shell model of the PCB), Elmer FEM or FreeCAD FEM (open source), or a PLECS thermal network
  for the switch junction.
* Validation on hardware later: thermal camera with black tape on the parts (emissivity ≈ 0.95).
