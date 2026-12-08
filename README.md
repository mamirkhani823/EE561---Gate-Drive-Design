# EE561 – Gate Drive Design for Power Switches (Student-Led Module)

METU EE561 *Advanced Static Power Conversion*, Fall 2026 · presented by **Mohammad Amirkhani** · 9 December 2026

**▶ Live version (slides, lecture notes, design app, quiz and exam PDFs):** <https://claude.ai/artifact/T1aMELig3V7DHjzda6JfZf>

| | What | Open |
|---|---|---|
| 🎞️ | **Interactive deck** — 39 slides + 20 backup, ≈ 44 min + questions, live simulations of the switching transient, parasitics (with typical values per technology), crosstalk, UVLO/dead time, active Miller clamp, DESAT, soft-off/active clamping, probing artefacts, a 6-case debug clinic with probe-point circuits, an evolving worked example and a 2-D board thermal model | [`deck/index.html`](deck/index.html) |
| 📖 | **Lecture notes** — full written explanation of every slide with thumbnails, equations, self-check questions, glossary (HTML + 38-page PDF) | [`lecture-notes/index.html`](lecture-notes/index.html) |
| 🛠️ | **Gate Driver Design Studio** — topology-aware app: 60 curated + ≈ 450 Mouser-catalogue gate drivers, hard filters then weighted ranking by price · efficiency · size with a clickable trade-off chart, R<sub>G</sub>/bootstrap/bias sizing, schematic, simulated switching waveforms, PCB-layout checklist, thermal estimate, BOM export, built-in manual ([`docs/APP_MANUAL.md`](docs/APP_MANUAL.md)) | [`app/index.html`](app/index.html) |
| 📈 | **LTspice decks** — clamped-inductive switching (double-pulse) cell, parasitic sweeps, crosstalk + Miller clamp, bootstrap UVLO, SiC Zener-split negative bias, DESAT | [`simulations/ltspice/`](simulations/ltspice/) |
| ⚡ | **PLECS models P1–P6** (PLECS 5.0) — R<sub>G</sub> → losses and T<sub>j</sub>, dead time, bootstrap/UVLO in a 3-phase inverter, short circuit and DESAT timing, isolated bias supply, 3-level NPC with a failed driver; results as CSV and figures | [`simulations/plecs/`](simulations/plecs/) |
| 🧑‍🏫 | **Board cheat sheet** for teaching (not part of the slides): a 9-step progressive drawing from a bare switch to the gate driver, Kelvin source, bootstrap and isolated supplies, protection and the neighbouring diode's reverse recovery | [`docs/teaching/`](docs/teaching/Board%20Cheat%20Sheet%20-%20Gate%20Drive.pdf) |
| 📝 | **Quiz** (4 conceptual questions, no calculations) and its **answer key**; **3 potential final-exam questions** and a separate **solutions** file; **cheat sheet** | [`quiz/`](quiz/) |
| 📚 | References and recommended reading | [`references/references.md`](references/references.md) |
| 🌡️ | Thermal analysis: hand calculation, 2-D board model and an **Ansys Icepak** step-by-step guide + PyAEDT script | [`thermal/`](thermal/) |

Everything runs offline in Chrome or Edge — no installation. With GitHub Pages enabled (Settings → Pages → `main` / root) the landing page is `index.html`.

## Topics covered (course brief)
1. Turn-on / turn-off pattern of switching devices and the Miller plateau
2. Fundamentals of gate drivers
3. Types of gate drivers, design criteria, impact of parasitics
4. Component selection guide
5. Protections and intelligent gate drivers
6. Gate-drive disoperation and debugging (debug clinic)
7. PCB layout considerations
8. SiC and GaN switches and their gate drivers
9. Power supply for isolated gate drive

## Repository layout
```
deck/              interactive slides (contents slide + I-key index)
lecture-notes/     written notes per slide (index.html, PDF, img/ thumbnails, build_notes.py)
#                   (index.html, src/, js/gdsim.js physics, js/sims.js figures)
app/               Gate Driver Design Studio (single-file build: index.html; sources in src/)
simulations/ltspice/  .cir netlists + .asc schematics + models.lib
simulations/plecs/    P1–P6 .plecs models, results/ (CSV), make_figures.py
quiz/              quiz, answer key, final-exam questions, cheat sheet (PDF + sources)
docs/teaching/     board cheat sheet (PDF + the HTML that generates it), not linked from the slides
references/        references.md
thermal/           Icepak guide (README.md) + PyAEDT model builder (icepak_gate_driver.py)
docs/              APP_MANUAL.md (manual of the design app)
app/data/          Mouser catalogue: raw captures, normalised CSV; app/tools/build_catalog.py
notes/             outline with timings, deliverables checklist, ideas for distinction
```

## Model and data caveats
The browser model is a lumped switching-cell model (nonlinear C<sub>GD</sub>/C<sub>DS</sub>, square-law channel, gate/source/power-loop inductances). It reproduces trends and orders of magnitude, not a specific datasheet. Device and curated driver libraries use typical public datasheet values and indicative 1-piece prices (Nov 2026). The Mouser catalogue lists price, channels, current, supply range and package; isolation class, CMTI, delay, offset voltage and UVLO of those parts are inferred from the part family and flagged in the app. Verify before ordering. All results are simulations; there is no laboratory part.
