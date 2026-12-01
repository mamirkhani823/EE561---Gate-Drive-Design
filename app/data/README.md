# Mouser gate-driver catalogue

* `raw/` — rows captured from the gate-driver category of mouser.com.tr on 30 Nov 2026 (27 listing pages).
  `p*.txt`: `MPN;Manufacturer;price;Product;Type;Drivers;Output current;Vmin;Vmax;Configuration;Package`;
  `c*.txt`: compact form `MPN;MFR;price;P;T;N;IOUT;VMIN;VMAX;PKG` (P: G gate driver, I isolated, H half-bridge, X other;
  T: LS, HS, HL high+low side, HB, FB, 3P).
* `mouser_gate_drivers.csv` — normalised output of `../tools/build_catalog.py` (671 rows → 451 gate drivers after
  removing load switches, power stages, relay/display drivers and duplicates). Column `inferred` lists the fields that
  are not in the listing and come from part-family rules (isolation, CMTI, delay, offset voltage, UVLO).
* Mouser refused automated access past listing page ≈ 50 and some pages returned server errors; add more rows to `raw/`
  in either format and run `python3 app/tools/build_catalog.py && sh app/build.sh`.
