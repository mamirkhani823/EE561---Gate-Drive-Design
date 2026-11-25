# Thermal analysis of the gate-drive circuit

## 1 · What dissipates
P<sub>G</sub> = Q<sub>G</sub>·ΔV·f<sub>sw</sub> per switch, split by resistance: driver (R<sub>OH</sub>/R<sub>OL</sub>), external R<sub>G</sub>, and R<sub>G,int</sub> (inside the switch), plus driver quiescent power I<sub>Q</sub>·V<sub>DD</sub>. Example: SiC module Q<sub>G</sub> = 1 µC, 22 V, 50 kHz → 1.1 W per switch — the driver package becomes the hot spot.

## 2 · Quick models (in this repository)
- **Deck, “Thermal analysis” slide** and **app, Thermal tab**: steady-state 2-D finite-difference model of an 80 × 50 mm two-layer board (copper sheet conductance + FR-4, convection h on both faces), sources = driver IC footprint and R<sub>G</sub>. Driver T<sub>j</sub> = T<sub>a</sub> + θ<sub>JA</sub>·P (JEDEC θ<sub>JA</sub>) as a cross-check.

## 3 · ANSYS Icepak workflow (for a full 3-D check)
1. Export the board from Altium as ODB++/IPC-2581 (or IDF + per-layer copper images).
2. Icepak → *ECAD import*: board with trace maps (orthotropic conductivity per layer), vias.
3. Components: driver IC as a two-resistor (θ<sub>JC</sub>/θ<sub>JB</sub>) block or detailed package; R<sub>G</sub> as 0805/1206 blocks; isolated DC/DC as a block with its loss.
4. Power: driver share, R<sub>G</sub> share (from the app), DC/DC loss (1 − η)·P<sub>out</sub>.
5. Boundary: natural convection in the enclosure, or forced air; radiation on.
6. Mesh: refine around the driver pins and R<sub>G</sub>; solve steady state; report T<sub>j</sub> of the driver and R<sub>G</sub> surface temperature.
7. Validate with a thermal camera during the DPT/continuous run (black tape for emissivity).

## 4 · Alternatives without ANSYS
COMSOL Heat Transfer (shell model of the PCB), Elmer FEM or FreeCAD FEM (open source), or PLECS thermal networks for the switch junction.
