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
| 7 | Why the gate drive matters | ① Switching physics | 0.75 |
| 8 | MOSFET capacitances | ① Switching physics | 1 |
| 9 | The whole picture: every parasitic | ① Switching physics | 1.25 |
| 10 | Typical values by technology | ① Switching physics | 1 |
| 11 | Turn-on, step by step | ① Switching physics | 2.5 |
| 12 | Why the plateau is flat | ① Switching physics | 1.5 |
| 13 | Turn-off and gate bias | ① Switching physics | 1 |
| 14 | Switching playground | ① Switching physics | 1 |
| 15 | IGBT differences (optional) | ① Switching physics | 0 |
| 16 | What a gate driver does | ② Driver fundamentals | 0.75 |
| 17 | Bootstrap supply | ② Driver fundamentals | 1.25 |
| 18 | Crossing the isolation barrier | ② Driver fundamentals | 1 |
| 19 | Types of gate drivers: summary | ② Driver fundamentals | 0.75 |
| 20 | Design criteria | ② Driver fundamentals | 1 |
| 21 | Parasitics 1: gate loop | ② Driver fundamentals | 1 |
| 22 | Parasitics 2: common-source inductance | ② Driver fundamentals | 1 |
| 23 | Parasitics 3: dv/dt-induced turn-on | ② Driver fundamentals | 1.5 |
| 24 | Design flow, step by step | ③ Design & components | 1 |
| 25 | Worked example: the 9 steps | ③ Design & components | 3.5 |
| 26 | Worked example: BOM and checks | ③ Design & components | 0.5 |
| 27 | Component selection guide | ③ Design & components | 1 |
| 28 | Protection map | ④ Protection | 0.5 |
| 29 | UVLO, interlock, dead time | ④ Protection | 1 |
| 30 | Active Miller clamp | ④ Protection | 1.5 |
| 31 | DESAT short-circuit protection | ④ Protection | 1.25 |
| 32 | Soft turn-off and active clamping | ④ Protection | 1 |
| 33 | Intelligent gate drivers | ④ Protection | 0.75 |
| 34 | Measure first | ⑤ Debugging | 1 |
| 35 | Probing toolkit | ⑤ Debugging | 0.75 |
| 36 | Debug clinic | ⑤ Debugging | 3.5 |
| 37 | Debugging checklist | ⑤ Debugging | 0.75 |
| 38 | PCB layout | ⑥ PCB layout | 1.5 |
| 39 | Isolation, creepage, stack-up | ⑥ PCB layout | 0.75 |
| 40 | SiC gate drive | ⑦ SiC, GaN, supply | 1 |
| 41 | GaN gate drive | ⑦ SiC, GaN, supply | 1 |
| 42 | Isolated gate-drive supply | ⑦ SiC, GaN, supply | 1 |
| 43 | Thermal analysis | ⑧ Tools | 0.5 |
| 44 | Simulation files and Ansys thermal | ⑧ Tools | 0.5 |
| 45 | Gate Driver Design Studio | ⑧ Tools | 0.75 |
| 46 | Commercial products (optional) | ⑧ Tools | 0 |
| 47 | Summary | Wrap-up | 0.5 |
| 48 | Quiz and questions | Wrap-up | 0.25 |
| | **Total** | | **46** |
Total planned: **46 min** plus questions (optional slides have 0 min).

## Editing
- Slide sources are in `src/p1.html … p4.html`; run `./build.sh` to assemble `index.html`.
- Interactive figures are registered in `js/sims.js` with `Deck.hook('<slide id>', {enter, step})`.
- Video titles on the “Further reading” slide: define `window.VIDEO_TITLES = { 'cU115_OuZjY': 'Title', … }` before `sims.js`.
