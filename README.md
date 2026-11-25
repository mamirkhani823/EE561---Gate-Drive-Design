# EE561 – Gate Drive Design for Power Switches (Student-Led Module)

METU EE561 *Advanced Static Power Conversion*, Fall 2026 · presented by **Mohammad Amirkhani** · 9 December 2026

| | What | Open |
|---|---|---|
| 🎞️ | **Interactive deck** — 41 slides, ≈ 49 min, live simulations of the switching transient, parasitics, crosstalk, DESAT, probing artefacts, a 6-case debug clinic and a 2-D board thermal model | [`deck/index.html`](deck/index.html) |
| 📖 | **Lecture notes** — full written explanation of every slide with thumbnails, equations, self-check questions, glossary (HTML + 31-page PDF) | [`lecture-notes/index.html`](lecture-notes/index.html) |
| 🛠️ | **Gate Driver Design Studio** — topology-aware app: device library, 60 gate-driver ICs, weighted optimisation (price · performance · efficiency · size · robustness) with Pareto view, R<sub>G</sub>/bootstrap/bias sizing, schematic, simulated DPT waveforms, PCB-layout checklist, thermal estimate, BOM export | [`app/index.html`](app/index.html) |
| 📈 | **LTspice decks** — double-pulse test, parasitic sweeps, crosstalk + Miller clamp, bootstrap UVLO, SiC Zener-split negative bias, DESAT | [`simulations/ltspice/`](simulations/ltspice/) |
| 📝 | **Quiz** (4 questions, 50 pts), **answer key**, **3 potential final-exam questions** with solutions, **cheat sheet** | [`quiz/`](quiz/) |
| 📚 | References and recommended reading | [`references/references.md`](references/references.md) |
| 🔬 | Double-pulse-test lab plan and thermal-analysis workflow (ANSYS Icepak) | [`lab-demo/`](lab-demo/), [`thermal/`](thermal/) |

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
simulations/ltspice/  .cir netlists + models.lib
quiz/              quiz, answer key, final-exam questions, cheat sheet (PDF + sources)
references/        references.md
lab-demo/          double-pulse test plan (drop measured captures here)
thermal/           thermal-analysis notes (2-D model in deck/app, ANSYS Icepak workflow)
notes/             outline with timings, deliverables checklist, ideas for distinction
```

## Model and data caveats
The browser model is a lumped switching-cell model (nonlinear C<sub>GD</sub>/C<sub>DS</sub>, square-law channel, gate/source/power-loop inductances). It reproduces trends and orders of magnitude, not a specific datasheet. Device and driver libraries use typical public datasheet values and indicative 1-piece prices (Nov 2026); verify before ordering.
