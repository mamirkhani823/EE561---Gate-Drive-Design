---
title: "Gate Drive Design — One-page cheat sheet"
---
<div class="small">

| Topic | Formula / rule |
|---|---|
| Datasheet → circuit | C<sub>GS</sub> = C<sub>iss</sub> − C<sub>rss</sub>, C<sub>GD</sub> = C<sub>rss</sub>, C<sub>DS</sub> = C<sub>oss</sub> − C<sub>rss</sub> |
| Plateau | V<sub>pl</sub> = V<sub>TH</sub> + √(I<sub>L</sub>/K); I<sub>G,on</sub> = (V<sub>on</sub> − V<sub>pl</sub>)/R<sub>tot</sub>; I<sub>G,off</sub> = (V<sub>pl</sub> − V<sub>off</sub>)/R<sub>tot</sub> |
| Edge | dv/dt = I<sub>G</sub>/C<sub>GD</sub>; t<sub>pl</sub> = Q<sub>GD</sub>/I<sub>G</sub>; R<sub>tot</sub> = R<sub>drv</sub> + R<sub>G,ext</sub> + R<sub>G,int</sub> |
| Switching energy | E ≈ ½ V I (t<sub>ri</sub> + t<sub>fv</sub>) per edge (hard switching) |
| Gate power | P<sub>G</sub> = Q<sub>G</sub> ΔV f<sub>sw</sub>, split by resistance ratio between driver, R<sub>ext</sub>, R<sub>G,int</sub> |
| Peak current | I<sub>pk</sub> = (V<sub>on</sub> − V<sub>off</sub>)/R<sub>tot</sub> |
| Gate-loop damping | R<sub>crit</sub> = 2√(L<sub>G</sub>/C<sub>iss</sub>); ζ = R<sub>tot</sub>/R<sub>crit</sub> ≥ 0.5–1 |
| Common-source L | v<sub>LS</sub> = L<sub>S</sub> di<sub>D</sub>/dt opposes the drive → use Kelvin source |
| Crosstalk | ΔV<sub>GS</sub> ≈ R<sub>off</sub>C<sub>GD</sub>dv/dt (1 − e<sup>−t<sub>r</sub>/τ</sup>), τ = R(C<sub>GS</sub>+C<sub>GD</sub>); bound V<sub>DS</sub>C<sub>GD</sub>/C<sub>iss</sub> |
| No dv/dt turn-on below | V<sub>DS</sub> &lt; V<sub>TH</sub>(C<sub>GS</sub>+C<sub>GD</sub>)/C<sub>GD</sub> |
| Bootstrap | C<sub>boot</sub> ≥ (Q<sub>G</sub> + Q<sub>LS</sub> + (I<sub>QBS</sub>+I<sub>lk</sub>)D/f)/(V<sub>DD</sub> − V<sub>F</sub> − V<sub>UVLO</sub> − margin); ≥ 10 C<sub>G</sub> |
| Driver bypass | C<sub>DD</sub> ≥ Q<sub>G</sub>/ΔV<sub>ripple</sub>, use ≥ 10× |
| DESAT | t<sub>det</sub> = t<sub>blank</sub> + C<sub>blk</sub>(V<sub>DESAT</sub> − V<sub>on</sub>)/I<sub>chg</sub> + t<sub>filter</sub> &lt; t<sub>sc</sub> (IGBT ≈ 10 µs, SiC ≈ 2–3 µs) |
| Isolated bias | P ≥ 2(Q<sub>G</sub>ΔV f + I<sub>Q</sub>ΔV); i<sub>CM</sub> = C<sub>iso</sub> dv/dt; CMTI ≥ 2 × dv/dt |
| Probe ring | f = 1/(2π√(L<sub>lead</sub>C<sub>probe</sub>)), L ≈ 1 nH/mm |
| Gate windows | Si 10–12/0 V · IGBT +15/−8 V · SiC +15…18/−3…−5 V · GaN +5…6/0…−3 V (abs. max ≈ +7 V) |
| V<sub>TH</sub>(T) | ≈ −5…−7 mV/K (Si) |
| Creepage (PD2, MG III, basic) | ≈ 4 mm @ 400 V, 8 mm @ 800 V; reinforced 2× |

</div>
