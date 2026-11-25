# Gate Drive Design for Power Switches — interactive deck

Open `index.html` in Chrome or Edge. It runs offline; every waveform is computed live in the browser by the
same physics model (`js/gdsim.js`) that the design app uses.

## Presenter keys

| Key | Action |
|---|---|
| `→` `Space` `PgDn` / click | next build step or slide |
| `←` `PgUp` | back |
| `N` | speaker notes with slide timer, total clock and planned time |
| `O` | slide overview (click to jump) |
| `F` | full screen · `D` dark/light theme · `B` black screen |
| `P` / `R` | play / reset (slides with animations) |
| number + `Enter` | jump to slide |
| double-click a figure with class `zoomable` | enlarge |

## Outline (≈ 49 min)

| # | Slide | Part | min |
|---:|---|---|---:|
| 1 | Title |  | 0.5 |
| 2 | References | Opening | 0.5 |
| 3 | References (2/2) | Opening | 0 |
| 4 | Further reading: videos | Opening | 0 |
| 5 | Learning objectives | Opening | 0.5 |
| 6 | Why the gate drive matters | ① Switching physics | 1 |
| 7 | MOSFET capacitances | ① Switching physics | 1.5 |
| 8 | Turn-on, step by step | ① Switching physics | 3 |
| 9 | Why the plateau is flat | ① Switching physics | 2 |
| 10 | Turn-off and gate bias | ① Switching physics | 1.5 |
| 11 | Switching playground | ① Switching physics | 1.5 |
| 12 | IGBT differences (optional) | ① Switching physics | 0 |
| 13 | What a gate driver does | ② Driver fundamentals | 1 |
| 14 | Discrete drivers (optional) | ② Driver fundamentals | 0 |
| 15 | Types of gate drivers | ② Driver fundamentals | 1.5 |
| 16 | Bootstrap supply | ② Driver fundamentals | 1.5 |
| 17 | Design criteria | ② Driver fundamentals | 1.5 |
| 18 | Parasitics 1: gate loop | ② Driver fundamentals | 1.5 |
| 19 | Parasitics 2: common-source inductance | ② Driver fundamentals | 1.5 |
| 20 | Parasitics 3: dv/dt-induced turn-on | ② Driver fundamentals | 2 |
| 21 | Design flow, step by step | ③ Design & components | 1.5 |
| 22 | Worked example | ③ Design & components | 2 |
| 23 | Component selection guide | ③ Design & components | 1.5 |
| 24 | Protection map | ④ Protection | 1 |
| 25 | DESAT and soft turn-off | ④ Protection | 1.5 |
| 26 | Intelligent gate drivers | ④ Protection | 1.5 |
| 27 | Measure first | ⑤ Debugging | 1.5 |
| 28 | Debug clinic | ⑤ Debugging | 4 |
| 29 | Debugging checklist | ⑤ Debugging | 1 |
| 30 | PCB layout | ⑥ PCB layout | 2 |
| 31 | Isolation, creepage, stack-up | ⑥ PCB layout | 1 |
| 32 | SiC gate drive | ⑦ SiC, GaN, supply | 1.5 |
| 33 | GaN gate drive | ⑦ SiC, GaN, supply | 1.5 |
| 34 | Isolated gate-drive supply | ⑦ SiC, GaN, supply | 1.5 |
| 35 | Thermal analysis | ⑧ Tools | 0.5 |
| 36 | Simulation and experiment | ⑧ Tools | 1 |
| 37 | Gate Driver Design Studio | ⑧ Tools | 1 |
| 38 | Commercial products (optional) | ⑧ Tools | 0 |
| 39 | Summary | Wrap-up | 0.5 |
| 40 | Quiz and questions | Wrap-up | 0.5 |

Total planned: **49 min** (optional slides have 0 min).

## Editing
- Slide sources are in `src/p1.html … p4.html`; run `./build.sh` to assemble `index.html`.
- Interactive figures are registered in `js/sims.js` with `Deck.hook('<slide id>', {enter, step})`.
- Video titles on the “Further reading” slide: define `window.VIDEO_TITLES = { 'cU115_OuZjY': 'Title', … }` before `sims.js`.
- Lab photos: put `lab-demo/dpt_capture.png` in the repository root; the “Simulation and experiment” slide shows it.
