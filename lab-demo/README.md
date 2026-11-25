# Double-pulse test (DPT) — lab plan

Goal: measure the Miller plateau, E<sub>on</sub>/E<sub>off</sub> vs R<sub>G</sub>, and the OFF-device gate during the other switch’s turn-on (crosstalk), and compare with the deck model and `simulations/ltspice/01_dpt_miller.cir`.

## Set-up
- Half-bridge board with Kelvin-source devices (e.g. a SiC TO-247-4 eval board) or a Si MOSFET board for lower voltage.
- Load inductor 100–500 µH, air-core or low-capacitance; film + ceramic DC link at the leg.
- Pulse generator / MCU: pulse 1 length t<sub>1</sub> = L·I/V, gap 2 µs, pulse 2 = 1 µs.
- Probes: v<sub>GS</sub> low side with a spring-tip passive probe at the device pins; v<sub>GS</sub> high side with an isolated probe (or skip); v<sub>DS</sub> HV passive/differential; current: coaxial shunt or Rogowski. **Deskew** V and I before computing energy.

## Procedure
1. No bus voltage: check gate waveforms (clean edges, rails, no ringing).
2. Bus 50 V → 100 V → … → target (≤ 65 % of V<sub>DSS</sub>), one step at a time.
3. R<sub>G,on</sub>/R<sub>G,off</sub> = 2, 5, 10, 22 Ω; V<sub>off</sub> = 0 and −4 V.
4. Record: plateau level and duration, dv/dt, di/dt, V<sub>DS</sub> overshoot, E<sub>on</sub>, E<sub>off</sub>, OFF-device v<sub>GS</sub> peak.
5. Export captures (CSV) and a screenshot `dpt_capture.png` into this folder — the deck’s “Simulation and experiment” slide picks the PNG up automatically.

## Safety
High voltage and stored energy: discharge resistor on the DC link, interlocked enclosure or shield, one hand rule, supervisor present, isolated scope channels (never float the scope ground).
