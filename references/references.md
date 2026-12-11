# References and recommended reading — Gate Drive Design (EE561)

Numbers [1]–[18] match the references slide at the start of the deck.

## Application notes and books (cited in the slides)
1. **★ Key reference.** L. Balogh, *Fundamentals of MOSFET and IGBT Gate Driver Circuits*, Texas Instruments SLUA618A, 2017 (rev. 2018). <https://www.ti.com/lit/pdf/slua618>
2. Texas Instruments, *Estimating MOSFET Parameters from the Data Sheet*, Power Supply Design Seminar SEM1400, Topic 2, Appendix A (SLUP170).
3. Nexperia, *Power MOSFET gate driver fundamentals*, AN90059 rev. 1, April 2025.
4. **★ Key reference.** Texas Instruments, *IGBT & SiC Gate Driver Fundamentals*, e-book SLYY169, 2021. <https://www.ti.com/lit/pdf/slyy169>
5. Wolfspeed, *Gate Driver Design for SiC Power Modules*, application note PRD-09301 rev. 1, May 2025.
6. Fuji Electric, *IGBT Module Application Manual*, Chapter 7 “Gate drive circuit design”, REH984b.
7. X. Zhang, G. Sheh, S. Banerjee, “Gate driving circuit design and gate driver power supply structure for SiC MOSFETs,” *PCIM Europe 2019*, Nuremberg.
8. **★ Key reference.** M. Jebali Ben Ghorbal, M. W. Naouar, “A systematic design methodology for power MOSFET gate drivers,” *IEEE CISTEM 2022*, doi:[10.1109/CISTEM55808.2022.10044019](https://doi.org/10.1109/CISTEM55808.2022.10044019).
9. M. Diallo, *Bootstrap Circuitry Selection for Half-Bridge Configurations*, Texas Instruments SLUA887A, 2018 (rev. 2023). <https://www.ti.com/lit/pdf/slua887>

## Research papers (recent developments)
10. Z. Zhang, F. Wang, L. M. Tolbert, B. J. Blalock, “Active gate driver for crosstalk suppression of SiC devices in a phase-leg configuration,” *IEEE Trans. Power Electron.*, vol. 29, no. 4, pp. 1986–1997, 2014.
11. S. Zhao, X. Zhao, Y. Wei, Y. Zhao, H. A. Mantooth, “A review of switching slew rate control for silicon carbide devices using active gate drivers,” *IEEE J. Emerg. Sel. Topics Power Electron.*, 2021, doi:[10.1109/JESTPE.2020.3008344](https://doi.org/10.1109/JESTPE.2020.3008344).
12. J. Wang, H. S.-H. Chung, “Impact of parasitic elements on the spurious triggering pulse in synchronous buck converter,” *IEEE Trans. Power Electron.*, 2014.

## Books and standards
13. A. Lidow, M. de Rooij, J. Strydom, D. Reusch, J. Glaser, *GaN Transistors for Efficient Power Conversion*, 3rd ed., Wiley, 2019.
14. A. Volke, M. Hornkamp, *IGBT Modules: Technologies, Driver and Application*, 2nd ed., Infineon Technologies, 2012.
15. B. J. Baliga, *Fundamentals of Power Semiconductor Devices*, 2nd ed., Springer, 2019.
16. Infineon (International Rectifier), *HV Floating MOS-Gate Driver ICs*, application note AN-978.
17. GaN Systems (now Infineon), *How to Drive GaN Enhancement-Mode HEMT*, application note GN001.
18. IEC 60664-1:2020, *Insulation coordination for equipment within low-voltage supply systems — Part 1*.

## Added sources (second batch) — numbers [19]–[28] match the second references slide
19. **★ Key reference.** P. B. Green, L. Zheng, *Gate drive for power MOSFETs in switching applications*, Infineon application note v1.0, April 2022.
20. W. Zhang, *Gate Driver Design – from Basics to Details*, Texas Instruments seminar (driver architecture comparison, isolation classes, C<sub>OSS</sub> effects).
21. D. Chen, *How to Design Gate Drive Circuits and Turn-Off Control for Diodes’ SiC MOSFETs*, Diodes Inc. AN1201 rev. 2, July 2026 (C<sub>rss</sub>/C<sub>iss</sub> ratios, measured LLC spikes at 0 V vs −3 V off).
22. **★ Key reference.** Fuji Electric, *IGBT Module Application Manual*, Ch. 7 “Gate drive circuit design”, REH984e (dead-time setting and the no-load DC-line current test).
23. A. Das, *Gate driver circuits*, lecture notes, IIT Delhi (IGBT gate-current estimate, bootstrap design example).
24. N. Rameshbabu, *Design of Gate Drive Circuit for IGBT with Short Circuit Protection*, M.Tech thesis, IIT Madras, 2013 (discrete DESAT circuit, 2.8 µs trip, nuisance trips from common-mode noise).
25. A. Kumar, R. K. Mandal, R. Raushan, P. Gauri, “Design and analysis of the gate driver circuit for power semiconductor switches,” IEEE conference, 2020 (TLP250 isolated driver, +12/−4 V, five-level inverter).
26. S. Sathyan, *Gate drive design*, lecture slides, NIT Tiruchirappalli: <https://www.slideshare.net/slideshow/gate-drive-designpptx/257682781>
27. M. Sufyan, “Gate driver design for modern power electronics,” Wevolver, April 2026: <https://www.wevolver.com/article/gate-driver-design-for-modern-power-electronics>
28. Monolithic Power Systems, “Introduction to gate drivers,” MPScholar: <https://www.monolithicpower.com/en/learning/mpscholar/isolation-solutions/isolated-gate-drivers/introduction-to-gate-drivers>
- Flywing Tech, “Gate drivers: design, selection, applications” (<https://www.flywing-tech.com/blog/gate-drivers-design-selection-applications/>) — page could not be retrieved; not used.

## Distributor catalogue used for the design app
- Mouser Türkiye, gate-driver ICs (≈ 5,465 parts listed, Nov 2026): <https://www.mouser.com.tr/en/c/semiconductors/integrated-circuits-ics/power-management-ics/gate-drivers/>

## Video library (course list)
1. <https://www.youtube.com/watch?v=cU115_OuZjY>
2. <https://www.youtube.com/watch?v=QrGXjLTDD5Q>
3. <https://www.youtube.com/watch?v=Bgfn4jgKMK4>
4. <https://www.youtube.com/watch?v=k64HUqze6ww&list=PLbGlpmZLQWJceSkQv96j-L4YyuxS-E0Wm&index=11>
5. <https://www.youtube.com/watch?v=wY6eGoBea9Y&list=PLbGlpmZLQWJceSkQv96j-L4YyuxS-E0Wm&index=2>
6. <https://www.youtube.com/watch?v=BJBy1YIQeSg>
7. <https://www.youtube.com/watch?v=bH-NQgmU0EE>
8. <https://www.youtube.com/watch?v=tB7Q1brQrdE>
9. <https://www.youtube.com/watch?v=L93ookZsh6s>
10. <https://www.youtube.com/watch?v=Aq1Iw6ByXAw>
11. <https://www.youtube.com/watch?v=-LfzGFiNSk0>
12. <https://www.youtube.com/watch?v=BsAN09tsi2U>
13. <https://www.youtube.com/watch?v=cr59OJMROxI>
14. <https://www.youtube.com/watch?v=2LlT0-S9KvI>
15. <https://youtu.be/f1yt0s3gpcE?si=LayOnz1NLqfYoJc4>
16. <https://www.youtube.com/watch?v=E8tU8tSK_Xo>
17. <https://www.youtube.com/watch?v=ZgBgqtdH3lQ>
18. <https://www.youtube.com/watch?v=_r0xtaYMjYQ>
19. <https://www.youtube.com/watch?v=PNpehH_OIWw>
20. <https://www.youtube.com/watch?v=fsgKpAq2gd0>
21. <https://youtu.be/AaeU4sRrcjw?si=Cw0UEWThW2H6Lxz1>
22. <https://youtu.be/87b-Srcrqlw?si=-x6jXGFHQToeIASJ>
23. <https://youtu.be/AJCFgRbRbEo?si=S0FNxFkHRgK8yg1A>
24. <https://youtu.be/BsAN09tsi2U?si=yVToKbDIO_OqD7y->
25. <https://youtu.be/XC7_5QpNAM4?si=obQ2LP--JGYmZOAi>
26. <https://youtu.be/YHgvPq6rnII?si=HIdXfD8oMcO6b4rZ>
27. <https://youtu.be/o46voSdDWZo?si=dE6WZIPRDooJ05KD>
28. <https://youtu.be/K4DuspmBQfA?si=AR82oyb3i0yIt15F>
29. <https://youtube.com/playlist?list=PLbGlpmZLQWJceSkQv96j-L4YyuxS-E0Wm&si=cxhHQ0ME_AWXHQf->
30. <https://youtu.be/t2_XpSC9YBU?si=YOvmOdIpUS72OjFI>
31. <https://youtu.be/em5BuCFSuBw>
32. <https://youtu.be/TtItFQTNMA4?si=plpopt4Wy-jm1Kkc>
33. <https://youtu.be/j1sL_PaZpck?si=8ktYPr8DAsFAoaWJ>
34. <https://youtu.be/of_v2N5f788?si=4lxyiS-X1tdpgWFp>
35. <https://youtu.be/tLRPCG8-Bi8?si=mNBet8z9G1yeZ8WV>
36. <https://youtu.be/SnIPFf85qy0?si=hUsjFPwG-ER9eOt6>
37. <https://youtu.be/up0lIpZP8cI?si=LII6pM2chpH6bPM->
38. <https://youtu.be/_4wDyvoK5C0?si=65zAwKb-_8zr4e-T>
39. <https://youtu.be/T9JnEOTCP_A?si=DBtqM9LFki5hD5Sd>
40. <https://youtu.be/qJuiuIGfKxU?si=syrwLhtVhJq3oLxr>
41. <https://youtu.be/xcg95m_z4L8?si=EzKBFLQa51pFmwdK>
42. <https://youtu.be/TtItFQTNMA4>

## Additional links from the course list
- <https://share.google/bfUwQZXxAWca6Jr8A>
- <https://share.google/UEnJFOjvgV3lRAiVO>
- <https://share.google/QSIPKuFQITJxXbX0U>
- <https://share.google/UfFaF0fTdNIUxThL1>
- <https://share.google/x9iaZIV1D2Ma7Qn9S>
- <https://share.google/pLb7Wr6HoQzCXMGVc>
- <https://share.google/LHc1o8CQQ4GSP6Gio>
- <https://share.google/mIQtSd6E76El49Dgn>
- <https://share.google/Q1RQgPTtCr7fJKIht>
- <https://share.google/pAKeYpLI7G9kR3Roo>
- <https://share.google/KV2QgfXOUDH9ndeNm>
- <https://share.google/dM2eq8DdmV6ipXx5W>
- <https://share.google/wJCuRqN4328RUBLyC>
- <https://share.google/xBVnU4nMTU36U0OM8>

## Data sheets used for typical values and the worked example
29. Wolfspeed, C3M0060065K and C2M0080120D data sheets; *C2M0080120D Transition Guide*, 2024.
30. Infineon, IPW65R075CFD7A, IPL60R065C7, IKW40N120H3 and IMW65R107M1H data sheets.
31. GaN Systems (Infineon), GS66508B/T data sheet, rev. 200402; Texas Instruments, UCC21530 data sheet / product page.

## Parts catalogue
- Mouser Electronics TR, gate-driver category listing (captured 30 Nov 2026) — `app/data/`.

## Simulation tools
- LTspice (Analog Devices) — netlists in `simulations/ltspice/`.
- PLECS (Plexim) — the switching-cell model in `deck/js/gdsim.js` can be ported to a PLECS C-Script block.
- ANSYS Icepak / Mechanical — thermal workflow in `thermal/README.md`.
