# Gate Driver Design Studio — manual of operation

The Studio turns a converter specification and a power switch into a complete gate-drive design: driver
architecture, ranked driver ICs, gate resistors, bias supply or bootstrap, protection settings, a schematic,
simulated switching waveforms, a layout checklist, a thermal estimate and a bill of materials. It runs offline in
any browser (`app/index.html`, one file). It follows the nine-step design flow of the lecture (slide “Design flow,
step by step”).

## 1. Quick start (2 minutes)

1. **Converter** (left panel, section 1): pick the topology, enter the DC-bus voltage, power and switching frequency.
   Leave *Switch peak current* empty to use the automatic estimate shown under the field.
2. **Power switch** (section 2): pick the technology and a device from the library. The data-sheet values fill in
   automatically; edit any of them, or choose *Custom* and type your own part’s values.
3. **Gate drive targets** (section 3): check the on/off gate voltages, the target dv/dt and how good your gate-loop
   layout will be.
4. **Required features** (section 4): say whether you need short-circuit protection (DESAT/OCP), an active Miller
   clamp, soft turn-off, a fault output or an automotive part. *auto* lets the Studio decide from the topology.
5. **Weights** (section 5): set how much you care about price, efficiency and size. Read the result in the
   **Overview** tab, click a point on the chart to try another driver, then go through the other tabs.

Everything recalculates as you type. *Report* prints all tabs; *BOM (CSV)* downloads the bill of materials.

## 2. Inputs in detail

| Field | Meaning | Notes |
|---|---|---|
| Topology | buck, boost, flyback, half-bridge, full-bridge, 3-phase inverter, LLC, DAB, totem-pole PFC, Vienna … | sets the number of switches, how many are floating (high side), duty-cycle limits and whether turn-on is soft (ZVS) |
| DC bus / blocking voltage | voltage the switch blocks | used for isolation, creepage, dv/dt and loss |
| Output power, f<sub>sw</sub> | operating point | gate power ∝ f<sub>sw</sub> |
| Switch peak current | current at the switching instant | empty = k·P/V<sub>bus</sub> estimate (per phase for 3-phase) |
| Safety isolation | *auto* uses functional isolation for bridges and basic isolation above 600 V or for SiC/GaN | choose *reinforced* for user-accessible controllers |
| Driver architecture | *auto* (recommended), low-side, bootstrap half-bridge, isolated | auto rules in section 3 |
| Q<sub>G</sub>, Q<sub>GD</sub>, C<sub>iss</sub>, C<sub>rss</sub>, C<sub>oss</sub>, R<sub>G,int</sub> | from the data sheet | Q<sub>G</sub> is rescaled to your gate swing |
| V<sub>TH</sub> typ / min hot | “3.5 / 2.0” format | the hot minimum drives the crosstalk check |
| V<sub>pl</sub> | Miller plateau voltage at your current | sets the plateau gate current |
| V<sub>GS</sub> abs max + / − | e.g. “19 / −8” | V<sub>on</sub>/V<sub>off</sub> outside this window is an error |
| Kelvin source pin | yes / no | no → common-source inductance ≈ 4 nH in the simulation |
| V<sub>on</sub> / V<sub>off</sub> | gate rails, e.g. “18 / −4” | the technology default is filled in |
| Target dv/dt | your EMI / overshoot budget | sets R<sub>G</sub> (section 3) |
| Gate-loop layout | excellent 5 nH … poor 40 nH | sets L<sub>G</sub> for damping and the waveforms |

## 3. How the design is computed

* **Architecture (auto):** no floating switch → *low-side*. Bridge with V<sub>bus</sub> ≤ 600 V, dv/dt ≤ 50 V/ns,
  Si MOSFET, unipolar 0 V off and no safety isolation → *bootstrap half-bridge*. Everything else (SiC, IGBT, negative
  rail, > 600 V, > 50 V/ns, safety) → *isolated*. GaN half-bridges ≤ 650 V use dedicated GaN half-bridge drivers.
* **Gate resistors:** plateau time t<sub>pl</sub> = V<sub>bus</sub>/(dv/dt); plateau current I<sub>G</sub> = Q<sub>GD</sub>/t<sub>pl</sub>;
  R<sub>G,tot,on</sub> = (V<sub>on</sub> − V<sub>pl</sub>)/I<sub>G</sub>, R<sub>G,tot,off</sub> = (V<sub>pl</sub> − V<sub>off</sub>)/I<sub>G</sub>.
  The external resistor is R<sub>G,tot</sub> − R<sub>G,int</sub> − R<sub>driver</sub>, rounded to E24. If this would make the gate
  loop under-damped (R<sub>G,tot</sub> &lt; 0.8·2√(L<sub>G</sub>/C<sub>iss</sub>)) R<sub>G</sub> is raised and a note tells you to
  improve the layout instead.
* **Crosstalk:** the off-state gate of the complementary switch is simulated for the target dv/dt with the hot
  V<sub>TH</sub>, with and without an active Miller clamp. If the margin is &lt; 1 V a clamp is required (auto) and the
  alerts propose a more negative V<sub>off</sub>.
* **Bias:** isolated designs get the cheapest library DC/DC that delivers 2 × (Q<sub>G</sub>ΔV f<sub>sw</sub> + I<sub>Q</sub>ΔV)
  with the right rails; bootstrap designs get C<sub>boot</sub> from the charge budget (TI SLUA887) and a bootstrap diode
  rated for the bus.
* **Protection:** DESAT blanking ≈ 0.3 × short-circuit withstand time, C<sub>blk</sub> = I<sub>chg</sub>·t/V<sub>DESAT</sub>.

## 4. Part selection, weights and the chart

**Step 1 — hard filters.** A driver is excluded (and listed at the bottom of *Driver ranking* with the reason) if
its category does not match the architecture, its offset/working voltage is below the bus, its isolation is too low,
its output supply range is smaller than V<sub>on</sub> − V<sub>off</sub>, its UVLO is too high for your gate voltage, its
peak current is far below what the R<sub>G</sub> design needs, its CMTI is too low, or it lacks a feature you marked as
*required*.

**Step 2 — three criteria** for every feasible driver, each normalised to the best candidate (best = 1):

| Criterion | What is computed | Normalised |
|---|---|---|
| **Price** | driver IC per switch + its share of the bias supply / bootstrap parts + extra parts (Zener split, discrete clamp) | cheapest / this |
| **Efficiency** | estimated switching loss with this driver’s current capability (a weak driver lengthens the plateau) + driver quiescent loss, whole converter | lowest / this |
| **Size** | board area of the driver package + its share of the bias supply + passives | smallest / this |

**Step 3 — score** = (w<sub>price</sub>·price + w<sub>eff</sub>·efficiency + w<sub>size</sub>·size) / (w<sub>price</sub> + w<sub>eff</sub> + w<sub>size</sub>).
The list is sorted by score and the first one is selected.

**The chart.** Each dot is one feasible driver at its (price, loss) position — or any other pair you choose with the
*x* and *y* selectors. Dot **colour** is the weighted score (blue = low, red = high), dot **size** is board area, a
**green ring** marks Pareto-optimal parts (no other part is better in all of price, loss and size at once), the
**★** is the selected driver. **Click any dot** to select it: KPIs, schematic, calculations, waveforms, layout, thermal
and BOM all follow.

> **Why don’t the dots move when I change the weights?** Price, loss and size are properties of each part — they do
> not depend on what you care about. The weights decide which part *wins*: the colours, the ranking, the ★ and the
> selected design change. Choose *score* on one axis to see the weights move the dots.

## 5. The tabs

| Tab | What you get |
|---|---|
| Overview | design summary and the trade-off chart |
| Driver ranking | all feasible drivers with scores and features (click a row to select); excluded parts with the reason |
| Schematic | the circuit of one switch position with the calculated values: isolated driver with bias rails, Kelvin return, R<sub>GS</sub>, clamp and DESAT network — or the bootstrap half-bridge — or the low-side driver |
| Calculations | every intermediate number: R<sub>G</sub>, damping, bias/bootstrap, crosstalk check, protection settings |
| Waveforms | simulated turn-on and turn-off with the chosen parts (same physics model as the lecture deck) |
| PCB layout | a checklist for this design (gate loop, power loop, creepage from IEC 60664-1, stack-up) |
| Thermal | gate-drive power split between driver, R<sub>G</sub> and the die, driver T<sub>j</sub>, a 2-D board temperature map |
| BOM | parts list for the whole converter with indicative prices; CSV export |

## 6. Parts libraries

* **Curated drivers (60):** data-sheet values for isolation class, working voltage, output supply range, source/sink
  current, delay, CMTI, features (DESAT, OCP, Miller clamp, soft-off, fault, bipolar supply) and package.
* **Mouser catalogue (≈ 450 usable parts):** captured from the gate-driver category of mouser.com.tr on 30 Nov 2026
  (27 listing pages, 671 rows; load switches, power stages, relay and display drivers removed). Mouser lists price,
  channels, output current, supply range and package. **Isolation class, CMTI, propagation delay, offset voltage and
  UVLO are not listed and are inferred from the part family**; features are unknown, so these parts are excluded when
  you mark a feature as required. Hover the *catalogue* badge to see which values were inferred, and always open the
  data sheet (↗ link) before you commit. Untick *include the Mouser catalogue* to use the curated parts only.
* Rebuild the catalogue after adding rows to `app/data/raw/`: `python3 app/tools/build_catalog.py && sh app/build.sh`.

## 7. Worked example (the lecture’s)

400 V SiC half-bridge, 3 kW, 100 kHz → topology *half-bridge*, technology *SiC*, a 650 V / 60 mΩ device, V<sub>on</sub>/V<sub>off</sub>
18 / −4 V, dv/dt 50 V/ns, layout *good*. The Studio selects an isolated architecture (SiC, negative rail), sizes
R<sub>G,on</sub> ≈ 2 Ω, checks crosstalk at the hot V<sub>TH</sub> and ranks the dual and single isolated drivers. Raise the price
weight and the cheapest dual isolated driver wins; raise efficiency and the higher-current drivers move to the top.

## 8. Limitations

All numbers are engineering estimates: the switching model is a lumped clamped-inductive cell, prices are indicative
1-piece prices, catalogue specs are partly inferred. Use the result as a starting point, then confirm with the
data sheets, the LTspice files in `simulations/ltspice/` and, when hardware exists, a double-pulse test.
