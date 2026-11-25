# Gate Drive Design for Power Switches — interactive deck

Open `index.html` in Chrome or Edge. It runs offline; every waveform is computed live in the browser by the
same physics model (`js/gdsim.js`) that the design app uses.

## Presenter keys

| Key | Action |
|---|---|
| `→` `Space` `PgDn` / click | next build step or slide |
| `←` `PgUp` | back |
| `N` | speaker notes with slide timer, total clock and planned time |
| `I` or ☰ (bottom-left) | index panel grouped by part (click to jump), link to the lecture notes |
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
| 5 | Contents | Opening | 0.5 |
| 6 | Learning objectives | Opening | 0.5 |
| 7 | Why the gate drive matters | ① Switching physics | 1 |
| 8 | MOSFET capacitances | ① Switching physics | 1.5 |
| 9 | Turn-on, step by step | ① Switching physics | 3 |
| 10 | Why the plateau is flat | ① Switching physics | 2 |
| 11 | Turn-off and gate bias | ① Switching physics | 1.5 |
| 12 | Switching playground | ① Switching physics | 1.5 |
| 13 | IGBT differences (optional) | ① Switching physics | 0 |
| 14 | What a gate driver does | ② Driver fundamentals | 1 |
| 15 | Discrete drivers (optional) | ② Driver fundamentals | 0 |
| 16 | Types of gate drivers | ② Driver fundamentals | 1.5 |
| 17 | Bootstrap supply | ② Driver fundamentals | 1.5 |
| 18 | Design criteria | ② Driver fundamentals | 1.5 |
| 19 | Parasitics 1: gate loop | ② Driver fundamentals | 1.5 |
| 20 | Parasitics 2: common-source inductance | ② Driver fundamentals | 1.5 |
| 21 | Parasitics 3: dv/dt-induced turn-on | ② Driver fundamentals | 2 |
| 22 | Design flow, step by step | ③ Design & components | 1.5 |
| 23 | Worked example | ③ Design & components | 2 |
| 24 | Component selection guide | ③ Design & components | 1.5 |
| 25 | Protection map | ④ Protection | 1 |
| 26 | DESAT and soft turn-off | ④ Protection | 1.5 |
| 27 | Intelligent gate drivers | ④ Protection | 1.5 |
| 28 | Measure first | ⑤ Debugging | 1.5 |
| 29 | Debug clinic | ⑤ Debugging | 4 |
| 30 | Debugging checklist | ⑤ Debugging | 1 |
| 31 | PCB layout | ⑥ PCB layout | 2 |
| 32 | Isolation, creepage, stack-up | ⑥ PCB layout | 1 |
| 33 | SiC gate drive | ⑦ SiC, GaN, supply | 1.5 |
| 34 | GaN gate drive | ⑦ SiC, GaN, supply | 1.5 |
| 35 | Isolated gate-drive supply | ⑦ SiC, GaN, supply | 1.5 |
| 36 | Thermal analysis | ⑧ Tools | 0.5 |
| 37 | Simulation and experiment | ⑧ Tools | 1 |
| 38 | Gate Driver Design Studio | ⑧ Tools | 1 |
| 39 | Commercial products (optional) | ⑧ Tools | 0 |
| 40 | Summary | Wrap-up | 0.5 |
| 41 | Quiz and questions | Wrap-up | 0.5 |

Total planned: **49.5 min** (optional slides have 0 min).

## Editing
- Slide sources are in `src/p1.html … p4.html`; run `./build.sh` to assemble `index.html`.
- Interactive figures are registered in `js/sims.js` with `Deck.hook('<slide id>', {enter, step})`.
- Video titles on the “Further reading” slide: define `window.VIDEO_TITLES = { 'cU115_OuZjY': 'Title', … }` before `sims.js`.
- Lab photos: put `lab-demo/dpt_capture.png` in the repository root; the “Simulation and experiment” slide shows it.
