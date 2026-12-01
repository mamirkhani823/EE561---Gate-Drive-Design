# PLECS results (EE561 Gate Drive Design)

Scope traces exported from PLECS 5.0.6 (scope *File → Export → as CSV*) on 1 Dec 2026. Re-create them by running the models in `../`.

| File | Model, case | Columns |
|---|---|---|
| `P1_Rg2p5_thermal.csv` | P1, R<sub>G</sub> = 2.5 Ω (downsampled to 1 ms) | T<sub>j</sub> high, T<sub>j</sub> low, heat sink |
| `P2_td{100ns,500ns,2us}_deadtime.csv` | P2, three dead times (5 µs sampling) | i<sub>L</sub>, avg v<sub>AN</sub>, avg reference, error |
| `P2_td{100ns,500ns,2us}_switching.csv` | P2, full-resolution switching detail | gate H, gate L, v<sub>AN</sub>, i<sub>L</sub> |
| `P3_{a_m0p9,b_m1p15,c_startup}_{100nF,1uF}.csv` | P3, three cases × two C<sub>boot</sub> | v<sub>boot</sub>, UVLO on/off levels, PWM command, actual gate, i<sub>a</sub>, v<sub>A</sub> |
| `P4_tblk{0p5us,1us,2us,5us}_soft.csv`, `P4_tblk1us_hard.csv`, `P4_tblk1us_VGS18.csv` | P4, blanking-time sweep, hard turn-off, V<sub>GS</sub> 18 V | i<sub>D</sub>, v<sub>DS</sub>, T<sub>j</sub>, E<sub>sc</sub> (mJ), gate command, DESAT fault |
| `P5_a_nominal.csv`, `P5_e_highline.csv`, `P5_d_smallcaps_module.csv` | P5, 0.6 ms runs (gate switching from 0.25 ms) | V<sub>+</sub>, V<sub>−</sub>, v<sub>GS</sub>, Zener currents + / − (mA), CM current through C<sub>ps</sub>, primary ground bounce |
| `P5_b_split1_lowline_module.csv`, `P5_c_split2_lowline_module.csv` | P5, 30 ms low-line runs (gate switching from 3 ms, CM source off) | same columns |
| `P6_{a_ideal,b_cpg,c_smalldc,d_dropout}.csv` | P6, four cases, 80 ms | i<sub>a</sub>, i<sub>b</sub>, i<sub>c</sub>, CM current, v<sub>NP</sub> − V<sub>dc</sub>/2, phase-a pole voltage to NP |

Steady-state numbers for every case are in `../README.md`.
