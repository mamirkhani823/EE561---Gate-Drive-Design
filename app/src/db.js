/* db.js — component libraries for Gate Driver Design Studio.
 * Values are typical figures from public datasheets, rounded; prices are indicative 1-piece EUR list prices
 * (Mouser TR, Nov 2026, several from the Mouser gate-driver listing). ALWAYS verify against the current
 * datasheet and distributor before committing a design. Add parts by appending rows.
 *
 * Driver row: [part, maker, cat, ch, iso, VisoKVrms, Vwork, VddMax, VddMin, Isrc, Isnk, tpd_ns, CMTI_Vns, feats, pkg, area_mm2, thetaJA, price_EUR, aec, uvloOut_V]
 *  cat: LS low-side · HB bootstrap half-bridge (HVIC/SOI) · HS high-side · ISO1 isolated single · ISO2 isolated dual
 *       GLS GaN low-side · GHB GaN half-bridge · 3PH three-phase HVIC
 *  iso: none · func · basic · reinf      Vwork: HVIC offset voltage or isolation working voltage (V DC)
 *  feats: D DESAT · O shunt OCP · C active Miller clamp · S soft turn-off · T two-level turn-off · F fault output
 *         P split outputs · N bipolar output supply · B integrated bootstrap diode · I interlock/dead time
 *         A digital config (SPI/I2C) · X differential/true-differential input · G GaN-optimised · R ready/power-good
 */
window.DRIVERS = [
  // ---------- low-side, non-isolated
  ['UCC27517A', 'TI', 'LS', 1, 'none', 0, 0, 18, 4.5, 4, 4, 13, 0, '', 'SOT-23-5', 9, 220, 0.85, 0, 4],
  ['UCC27511A', 'TI', 'LS', 1, 'none', 0, 0, 18, 4.5, 4, 8, 13, 0, 'P', 'SOT-23-6', 9, 200, 0.95, 1, 4],
  ['UCC27624', 'TI', 'LS', 2, 'none', 0, 0, 26, 4.5, 5, 5, 17, 0, '', 'SOIC-8', 30, 120, 1.40, 1, 4],
  ['1EDN8511B', 'Infineon', 'LS', 1, 'none', 0, 0, 20, 4.5, 4, 8, 19, 0, 'P', 'SOT-23-6', 9, 200, 0.80, 0, 8],
  ['1EDN7550B', 'Infineon', 'LS', 1, 'none', 0, 0, 20, 4.5, 4, 8, 45, 0, 'PXG', 'SOT-23-6', 9, 200, 0.90, 0, 4],
  ['2EDN7524F', 'Infineon', 'LS', 2, 'none', 0, 0, 20, 4.5, 5, 5, 19, 0, '', 'DSO-8', 30, 120, 1.10, 0, 4],
  ['MCP1416', 'Microchip', 'LS', 1, 'none', 0, 0, 18, 4.5, 1.5, 1.5, 46, 0, '', 'SOT-23-5', 9, 220, 0.51, 0, 0],
  ['IX4427N', 'IXYS', 'LS', 2, 'none', 0, 0, 30, 4.5, 1.5, 1.5, 40, 0, '', 'SOIC-8', 30, 120, 1.22, 0, 0],
  ['IXDN609SI', 'IXYS', 'LS', 1, 'none', 0, 0, 35, 4.5, 9, 9, 40, 0, '', 'SOIC-8', 30, 110, 2.50, 0, 0],
  ['NCV81071A', 'onsemi', 'LS', 2, 'none', 0, 0, 20, 4.5, 5, 5, 20, 0, '', 'MSOP-8', 15, 160, 1.62, 1, 4],
  ['NCP51705', 'onsemi', 'LS', 1, 'none', 0, 0, 28, 10, 6, 6, 25, 0, 'DNFU', 'QFN-24', 16, 50, 3.55, 0, 13],
  ['UCC27611', 'TI', 'GLS', 1, 'none', 0, 0, 18, 4, 4, 6, 14, 0, 'PG', 'WSON-6', 4, 70, 1.30, 0, 4],
  ['LMG1020', 'TI', 'GLS', 1, 'none', 0, 0, 5.4, 4.75, 7, 5, 2.5, 0, 'PG', 'WCSP-6', 1, 100, 1.80, 0, 4],
  // ---------- bootstrap half-bridge HVIC / SOI
  ['IRS2005S', 'Infineon', 'HB', 2, 'none', 0, 200, 20, 10, 0.29, 0.6, 160, 50, 'I', 'SOIC-8', 30, 120, 0.84, 0, 8.9],
  ['UCC27211A', 'TI', 'HB', 2, 'none', 0, 120, 17, 8, 4, 4, 18, 50, 'B', 'SOIC-8', 30, 100, 1.60, 1, 7],
  ['IR2110S', 'Infineon', 'HB', 2, 'none', 0, 500, 20, 10, 2, 2, 120, 50, '', 'SOIC-16W', 105, 90, 3.50, 0, 8.6],
  ['IR2184S', 'Infineon', 'HB', 2, 'none', 0, 600, 20, 10, 1.9, 2.3, 680, 50, 'I', 'SOIC-8', 30, 120, 2.60, 0, 8.9],
  ['AUIRS21811S', 'Infineon', 'HB', 2, 'none', 0, 600, 20, 10, 1.9, 2.3, 160, 50, '', 'SOIC-8', 30, 120, 2.56, 1, 8.6],
  ['UCC27712', 'TI', 'HB', 2, 'none', 0, 620, 20, 10, 1.8, 2.8, 100, 50, 'I', 'SOIC-8', 30, 115, 1.30, 1, 8.5],
  ['2ED2304S06F', 'Infineon', 'HB', 2, 'none', 0, 650, 20, 10, 0.36, 0.7, 300, 50, 'BI', 'DSO-8', 30, 120, 0.90, 0, 8.6],
  ['L6491D', 'ST', 'HB', 2, 'none', 0, 600, 20, 10, 4, 4, 75, 50, 'IOF', 'SOIC-14', 52, 100, 1.92, 0, 9],
  ['L6385ED', 'ST', 'HB', 2, 'none', 0, 600, 17, 10, 0.4, 0.65, 110, 50, '', 'SOIC-8', 30, 120, 2.70, 0, 9.5],
  ['LM5113', 'TI', 'GHB', 2, 'none', 0, 100, 5.5, 4.5, 1.2, 5, 28, 50, 'PGB', 'WSON-10', 16, 60, 3.50, 0, 3.8],
  ['LMG1210', 'TI', 'GHB', 2, 'none', 0, 200, 5.5, 4.5, 1.5, 3, 10, 300, 'PGBI', 'WQFN-19', 12, 60, 4.50, 0, 4],
  ['NCP51820', 'onsemi', 'GHB', 2, 'none', 0, 650, 5.5, 4.5, 1, 2, 25, 200, 'PG', 'QFN-15', 16, 60, 2.90, 0, 4],
  ['IRS21364S', 'Infineon', '3PH', 6, 'none', 0, 600, 20, 10, 0.165, 0.375, 530, 50, 'IOF', 'DSO-28', 190, 70, 2.11, 0, 8.9],
  ['6ED2231S12T', 'Infineon', '3PH', 6, 'none', 0, 1200, 20, 13, 0.35, 0.65, 400, 50, 'BIOF', 'DSO-24', 150, 70, 8.84, 0, 11],
  // ---------- isolated single-channel
  ['UCC5350MC', 'TI', 'ISO1', 1, 'reinf', 5.0, 1060, 33, 13.2, 5, 5, 65, 100, 'CN', 'SOIC-8W', 60, 120, 2.00, 1, 12],
  ['UCC5350SB', 'TI', 'ISO1', 1, 'basic', 3.0, 700, 33, 13.2, 5, 5, 65, 100, 'PN', 'SOIC-8', 30, 120, 1.80, 1, 12],
  ['UCC5390SC', 'TI', 'ISO1', 1, 'reinf', 5.0, 1060, 33, 13.2, 10, 10, 70, 100, 'PN', 'SOIC-8W', 60, 120, 2.20, 1, 12],
  ['UCC21710-Q1', 'TI', 'ISO1', 1, 'reinf', 5.7, 1500, 33, 13, 10, 10, 90, 150, 'OCSFNR', 'SOIC-16W', 105, 75, 4.50, 1, 12],
  ['UCC21750', 'TI', 'ISO1', 1, 'reinf', 5.7, 1500, 33, 13, 10, 10, 90, 150, 'DCSFNR', 'SOIC-16W', 105, 75, 4.50, 1, 12],
  ['UCC21732', 'TI', 'ISO1', 1, 'reinf', 5.7, 1500, 33, 13, 10, 10, 90, 150, 'OCTFNR', 'SOIC-16W', 105, 75, 4.40, 1, 12],
  ['UCC5880-Q1', 'TI', 'ISO1', 1, 'reinf', 5.7, 1500, 33, 13, 20, 20, 150, 100, 'DOCSTFNRA', 'SSOP-32', 110, 60, 12.0, 1, 12],
  ['ISO5852S', 'TI', 'ISO1', 1, 'reinf', 5.7, 1500, 30, 15, 2.5, 5, 76, 100, 'DCSFNR', 'SOIC-16W', 105, 80, 4.20, 0, 12],
  ['1EDC20I12AH', 'Infineon', 'ISO1', 1, 'func', 0, 1200, 35, 13, 2, 2, 300, 100, 'PN', 'DSO-8W', 60, 120, 2.00, 0, 12],
  ['1EDC20I12MH', 'Infineon', 'ISO1', 1, 'func', 0, 1200, 35, 13, 2, 2, 300, 100, 'CN', 'DSO-8W', 60, 120, 2.10, 0, 12],
  ['1ED3124MU12H', 'Infineon', 'ISO1', 1, 'basic', 5.7, 1200, 35, 12, 14, 14, 90, 200, 'CN', 'DSO-8W', 60, 120, 2.80, 0, 12],
  ['1ED3491MU12M', 'Infineon', 'ISO1', 1, 'reinf', 5.7, 1500, 35, 12, 9, 9, 120, 200, 'DCSTFNA', 'DSO-16W', 105, 80, 5.50, 0, 12],
  ['1ED020I12-F2', 'Infineon', 'ISO1', 1, 'func', 0, 1200, 28, 12, 2, 2, 170, 100, 'DCFNR', 'DSO-16W', 105, 90, 4.50, 0, 12],
  ['ADuM4135', 'ADI', 'ISO1', 1, 'reinf', 5.0, 1100, 35, 12, 4, 4, 55, 100, 'DCFNR', 'SOIC-16W', 105, 70, 8.00, 1, 11],
  ['ADuM4120', 'ADI', 'ISO1', 1, 'reinf', 5.0, 1100, 35, 4.5, 2.3, 2.3, 79, 150, 'N', 'SOIC-6W', 60, 120, 2.60, 1, 4.5],
  ['ADuM4146', 'ADI', 'ISO1', 1, 'reinf', 5.0, 1100, 35, 15, 11, 11, 55, 150, 'DCSFNR', 'SOIC-16W', 105, 70, 9.00, 1, 15],
  ['Si8271', 'Skyworks', 'ISO1', 1, 'basic', 2.5, 560, 30, 4.2, 4, 4, 60, 200, 'PG', 'SOIC-8', 30, 120, 2.40, 0, 4],
  ['Si8281', 'Skyworks', 'ISO1', 1, 'reinf', 5.0, 1200, 30, 9, 4, 4, 50, 125, 'DCSFNR', 'SOIC-16W', 105, 80, 5.00, 1, 9],
  ['NCD57090A', 'onsemi', 'ISO1', 1, 'reinf', 5.0, 1200, 30, 12, 6.5, 6.5, 60, 100, 'PN', 'SOIC-8W', 60, 120, 2.33, 1, 12],
  ['NCD57001', 'onsemi', 'ISO1', 1, 'reinf', 5.0, 1200, 30, 12, 4, 6, 70, 100, 'DCFNR', 'SOIC-16W', 105, 80, 4.80, 0, 12],
  ['STGAP2SiCS', 'ST', 'ISO1', 1, 'basic', 6.0, 1200, 26, 15, 4, 4, 75, 100, 'CN', 'SO-8W', 60, 120, 2.60, 0, 15.5],
  ['STGAP1BS', 'ST', 'ISO1', 1, 'basic', 4.0, 1500, 36, 12, 5, 5, 100, 50, 'DCSTFNA', 'SO-24W', 160, 70, 7.00, 1, 12],
  ['SID1182K', 'Power Integrations', 'ISO1', 1, 'reinf', 5.0, 1200, 25, 15, 8, 8, 260, 75, 'DSFN', 'eSOP-R16B', 130, 70, 6.50, 0, 15],
  ['ACPL-332J', 'Broadcom', 'ISO1', 1, 'reinf', 3.75, 1140, 30, 15, 2.5, 2.5, 250, 25, 'DCSFN', 'SO-16', 105, 90, 6.00, 0, 12],
  ['ACPL-W346', 'Broadcom', 'ISO1', 1, 'reinf', 5.0, 1140, 30, 15, 2.5, 2.5, 120, 100, 'N', 'SSO-6', 40, 150, 4.00, 0, 12],
  ['TLP5214', 'Toshiba', 'ISO1', 1, 'reinf', 5.0, 1140, 30, 15, 4, 4, 150, 25, 'DCSFN', 'SO-16L', 105, 90, 3.50, 0, 12],
  ['BM61S41RFV-C', 'Rohm', 'ISO1', 1, 'basic', 3.75, 1200, 24, 4.5, 4, 4, 65, 100, 'CN', 'SSOP-B10W', 35, 140, 2.50, 1, 4.5],
  // ---------- isolated dual-channel
  ['UCC21520', 'TI', 'ISO2', 2, 'reinf', 5.7, 1500, 25, 9.2, 4, 6, 19, 100, 'IN', 'SOIC-16W', 105, 70, 2.80, 1, 8],
  ['UCC21540', 'TI', 'ISO2', 2, 'reinf', 5.0, 1200, 25, 9.2, 4, 6, 33, 125, 'IN', 'SOIC-14W', 95, 70, 2.40, 1, 8],
  ['UCC21530', 'TI', 'ISO2', 2, 'reinf', 5.7, 1500, 25, 13.5, 4, 6, 33, 125, 'IN', 'SOIC-14W', 95, 70, 2.90, 1, 12.5],
  ['UCC21222', 'TI', 'ISO2', 2, 'basic', 3.0, 990, 18, 5.5, 4, 6, 28, 125, 'IN', 'SOIC-16', 60, 90, 1.90, 1, 5],
  ['2EDF7275F', 'Infineon', 'ISO2', 2, 'func', 1.5, 510, 20, 4.5, 4, 8, 37, 150, 'PIG', 'DSO-16', 60, 90, 1.90, 0, 4],
  ['2EDS8265H', 'Infineon', 'ISO2', 2, 'reinf', 5.7, 1420, 20, 4.5, 1, 2, 37, 150, 'PI', 'DSO-16W', 105, 80, 2.30, 0, 4],
  ['1EDF5673K', 'Infineon', 'ISO1', 1, 'func', 1.5, 510, 20, 4.5, 1.5, 1.5, 37, 150, 'PNG', 'LGA-13', 25, 90, 2.50, 0, 4],
  ['ADuM4221', 'ADI', 'ISO2', 2, 'reinf', 5.7, 1500, 35, 7.5, 4, 4, 62, 150, 'IN', 'SOIC-16W', 105, 70, 4.50, 1, 7.5],
  ['Si823H', 'Skyworks', 'ISO2', 2, 'reinf', 5.0, 1200, 30, 4.5, 4, 4, 30, 125, 'IG', 'SOIC-16W', 105, 80, 2.60, 1, 4],
  ['NCP51561', 'onsemi', 'ISO2', 2, 'reinf', 5.0, 1500, 30, 9, 4.5, 9, 36, 200, 'IN', 'SOIC-16W', 105, 70, 3.20, 1, 8],
  ['STGAP2HD', 'ST', 'ISO2', 2, 'func', 1.7, 1200, 26, 4.5, 4, 4, 80, 100, 'ICN', 'SO-36W', 180, 60, 3.80, 0, 4],
];

/* Switch library: typical values. tech: si-lv · si-sj · igbt · igbt-mod · sic · sic-mod · gan · gan-casc · gan-git
 * Qg is for the recommended swing (Von→Voff). Ciss at the datasheet point; Crss and Coss as estimated AT the bus voltage
 * (datasheet tables often quote 25 V — scale down with the C–V curves). tsc = short-circuit withstand (s), 0 = not rated. */
window.SWITCHES = [
  { pn: 'BSC070N10NS5', mk: 'Infineon', tech: 'si-lv', V: 100, Qg: 40e-9, Qgd: 9e-9, Ciss: 3.0e-9, Crss: 20e-12, Coss: 500e-12, Rgi: 1.2, Vth: 3.0, VthMin: 2.2, Vpl: 4.7, Von: 10, Voff: 0, VgsMax: 20, VgsMin: -20, kelvin: 0, tsc: 0, pkg: 'SuperSO8' },
  { pn: 'CSD19536KCS', mk: 'TI', tech: 'si-lv', V: 100, Qg: 118e-9, Qgd: 17e-9, Ciss: 9.2e-9, Crss: 35e-12, Coss: 1.3e-9, Rgi: 1.4, Vth: 2.7, VthMin: 2.2, Vpl: 4.4, Von: 10, Voff: 0, VgsMax: 20, VgsMin: -20, kelvin: 0, tsc: 0, pkg: 'TO-220' },
  { pn: 'IRFP450', mk: 'Vishay', tech: 'si-sj', V: 500, Qg: 150e-9, Qgd: 80e-9, Ciss: 2.6e-9, Crss: 30e-12, Coss: 180e-12, Rgi: 1.6, Vth: 3.2, VthMin: 2.0, Vpl: 4.8, Von: 12, Voff: 0, VgsMax: 20, VgsMin: -20, kelvin: 0, tsc: 0, pkg: 'TO-247 (slup170 example)' },
  { pn: 'IPW60R070CFD7', mk: 'Infineon', tech: 'si-sj', V: 600, Qg: 67e-9, Qgd: 20e-9, Ciss: 2.9e-9, Crss: 6e-12, Coss: 55e-12, Rgi: 1.0, Vth: 4.0, VthMin: 3.5, Vpl: 5.5, Von: 12, Voff: 0, VgsMax: 20, VgsMin: -20, kelvin: 0, tsc: 0, pkg: 'TO-247' },
  { pn: 'IKW40N120T2', mk: 'Infineon', tech: 'igbt', V: 1200, Qg: 200e-9, Qgd: 95e-9, Ciss: 2.5e-9, Crss: 35e-12, Coss: 100e-12, Rgi: 0, Vth: 5.8, VthMin: 5.0, Vpl: 9.5, Von: 15, Voff: -8, VgsMax: 20, VgsMin: -20, kelvin: 0, tsc: 10e-6, pkg: 'TO-247' },
  { pn: 'FF450R12ME4', mk: 'Infineon', tech: 'igbt-mod', V: 1200, Qg: 3.4e-6, Qgd: 1.4e-6, Ciss: 28e-9, Crss: 0.3e-9, Coss: 1.2e-9, Rgi: 1.9, Vth: 5.8, VthMin: 5.2, Vpl: 9.5, Von: 15, Voff: -8, VgsMax: 20, VgsMin: -20, kelvin: 1, tsc: 10e-6, pkg: 'EconoDUAL 3' },
  { pn: 'C3M0065090D', mk: 'Wolfspeed', tech: 'sic', V: 900, Qg: 30e-9, Qgd: 12e-9, Ciss: 660e-12, Crss: 3e-12, Coss: 60e-12, Rgi: 4.7, Vth: 2.1, VthMin: 1.8, Vpl: 6.5, Von: 15, Voff: -4, VgsMax: 19, VgsMin: -8, kelvin: 0, tsc: 2.5e-6, pkg: 'TO-247-3' },
  { pn: 'C3M0032120K', mk: 'Wolfspeed', tech: 'sic', V: 1200, Qg: 118e-9, Qgd: 45e-9, Ciss: 3.35e-9, Crss: 6e-12, Coss: 150e-12, Rgi: 2.6, Vth: 2.5, VthMin: 1.8, Vpl: 7.0, Von: 15, Voff: -4, VgsMax: 19, VgsMin: -8, kelvin: 1, tsc: 2.5e-6, pkg: 'TO-247-4' },
  { pn: 'IMZA120R040M1H', mk: 'Infineon', tech: 'sic', V: 1200, Qg: 39e-9, Qgd: 13e-9, Ciss: 1.6e-9, Crss: 8e-12, Coss: 70e-12, Rgi: 6.5, Vth: 4.5, VthMin: 3.5, Vpl: 9.0, Von: 18, Voff: -3, VgsMax: 23, VgsMin: -10, kelvin: 1, tsc: 2e-6, pkg: 'TO-247-4' },
  { pn: 'SCT4036KR', mk: 'Rohm', tech: 'sic', V: 1200, Qg: 110e-9, Qgd: 40e-9, Ciss: 2.3e-9, Crss: 8e-12, Coss: 100e-12, Rgi: 3.0, Vth: 3.6, VthMin: 2.8, Vpl: 8.5, Von: 18, Voff: -4, VgsMax: 21, VgsMin: -4, kelvin: 1, tsc: 3e-6, pkg: 'TO-247-4L' },
  { pn: 'NTH4L040N120M3S', mk: 'onsemi', tech: 'sic', V: 1200, Qg: 75e-9, Qgd: 25e-9, Ciss: 2.2e-9, Crss: 9e-12, Coss: 110e-12, Rgi: 3.5, Vth: 2.7, VthMin: 2.0, Vpl: 7.5, Von: 18, Voff: -3, VgsMax: 22, VgsMin: -8, kelvin: 1, tsc: 2.5e-6, pkg: 'TO-247-4' },
  { pn: 'CAB011M12FM3', mk: 'Wolfspeed', tech: 'sic-mod', V: 1200, Qg: 400e-9, Qgd: 120e-9, Ciss: 13e-9, Crss: 40e-12, Coss: 550e-12, Rgi: 0.9, Vth: 2.5, VthMin: 1.8, Vpl: 7.0, Von: 15, Voff: -4, VgsMax: 19, VgsMin: -8, kelvin: 1, tsc: 2.5e-6, pkg: 'FM3 half-bridge' },
  { pn: 'GS66508T', mk: 'Infineon (GaN Systems)', tech: 'gan', V: 650, Qg: 6.1e-9, Qgd: 1.8e-9, Ciss: 260e-12, Crss: 2e-12, Coss: 65e-12, Rgi: 1.1, Vth: 1.7, VthMin: 1.1, Vpl: 2.8, Von: 6, Voff: -3, VgsMax: 7, VgsMin: -10, kelvin: 1, tsc: 0, pkg: 'GaNPX' },
  { pn: 'EPC2045', mk: 'EPC', tech: 'gan', V: 100, Qg: 5.2e-9, Qgd: 0.8e-9, Ciss: 570e-12, Crss: 3e-12, Coss: 300e-12, Rgi: 0.6, Vth: 1.4, VthMin: 0.8, Vpl: 2.3, Von: 5, Voff: 0, VgsMax: 6, VgsMin: -4, kelvin: 0, tsc: 0, pkg: 'LGA' },
  { pn: 'TP65H050WS', mk: 'Transphorm (Renesas)', tech: 'gan-casc', V: 650, Qg: 16e-9, Qgd: 5e-9, Ciss: 1.0e-9, Crss: 4e-12, Coss: 130e-12, Rgi: 1.5, Vth: 4.0, VthMin: 3.3, Vpl: 5.5, Von: 12, Voff: 0, VgsMax: 20, VgsMin: -20, kelvin: 0, tsc: 0, pkg: 'TO-247' },
];

window.TECH = {
  'si-lv':   { name: 'Si MOSFET (≤ 200 V)', Von: 10, Voff: 0, dvdt: 10, desat: 0, note: 'Logic/standard-level gate, fast and forgiving.' },
  'si-sj':   { name: 'Si HV / superjunction MOSFET', Von: 12, Voff: 0, dvdt: 30, desat: 0, note: 'Very nonlinear C_oss/C_rss; watch dv/dt at light load.' },
  'igbt':    { name: 'IGBT (discrete)', Von: 15, Voff: -8, dvdt: 8, desat: 1, note: '+15/−8 V typical; DESAT with ~10 µs withstand.' },
  'igbt-mod':{ name: 'IGBT module', Von: 15, Voff: -8, dvdt: 6, desat: 1, note: 'Large Q_G (µC): booster stage, active clamping.' },
  'sic':     { name: 'SiC MOSFET (discrete)', Von: 18, Voff: -4, dvdt: 50, desat: 1, note: 'High V_on, negative off, fast DESAT, CMTI ≥ 100 V/ns.' },
  'sic-mod': { name: 'SiC MOSFET module', Von: 15, Voff: -4, dvdt: 30, desat: 1, note: 'Kelvin source, large Q_G, low-C_iso bias, 2–3 µs SC.' },
  'gan':     { name: 'GaN e-mode HEMT', Von: 6, Voff: 0, dvdt: 100, desat: 0, note: 'V_GS,max ≈ 7 V: regulated supply, L_G < 2 nH.' },
  'gan-casc':{ name: 'GaN cascode', Von: 12, Voff: 0, dvdt: 80, desat: 0, note: 'Driven like a Si MOSFET.' },
};

/* Topologies: n switches, positions, soft-switched?, Ipk factor k (Ipk ≈ k·P/Vbus), bootstrap-friendly, D max */
window.TOPO = {
  'buck':     { name: 'Synchronous buck', n: 2, hs: 1, ls: 1, soft: 0, k: 2.0, boot: 1, Dmax: 0.9, bridge: 1 },
  'boost':    { name: 'Boost (sync or diode)', n: 1, hs: 0, ls: 1, soft: 0, k: 2.5, boot: 0, Dmax: 0.9, bridge: 0 },
  'flyback':  { name: 'Flyback', n: 1, hs: 0, ls: 1, soft: 0, k: 4.0, boot: 0, Dmax: 0.6, bridge: 0 },
  'forward':  { name: 'Two-switch forward', n: 2, hs: 1, ls: 1, soft: 0, k: 2.5, boot: 1, Dmax: 0.5, bridge: 0 },
  'tppfc':    { name: 'Totem-pole PFC', n: 4, hs: 2, ls: 2, soft: 0, k: 3.0, boot: 0, Dmax: 0.98, bridge: 1 },
  'hb':       { name: 'Half-bridge (hard-switched)', n: 2, hs: 1, ls: 1, soft: 0, k: 2.2, boot: 1, Dmax: 0.5, bridge: 1 },
  'fb':       { name: 'Full-bridge / H-bridge', n: 4, hs: 2, ls: 2, soft: 0, k: 1.6, boot: 1, Dmax: 0.5, bridge: 1 },
  'psfb':     { name: 'Phase-shifted full-bridge', n: 4, hs: 2, ls: 2, soft: 1, k: 1.4, boot: 1, Dmax: 0.5, bridge: 1 },
  'llc':      { name: 'LLC resonant (half-bridge)', n: 2, hs: 1, ls: 1, soft: 1, k: 2.0, boot: 1, Dmax: 0.5, bridge: 1 },
  'dab':      { name: 'Dual active bridge', n: 8, hs: 4, ls: 4, soft: 1, k: 1.5, boot: 0, Dmax: 0.5, bridge: 1 },
  'inv3':     { name: '3-phase 2-level inverter', n: 6, hs: 3, ls: 3, soft: 0, k: 1.6, boot: 1, Dmax: 0.98, bridge: 1 },
  'npc':      { name: '3-level NPC / T-type (per phase ×3)', n: 12, hs: 6, ls: 6, soft: 0, k: 1.6, boot: 0, Dmax: 0.98, bridge: 1 },
  'vienna':   { name: 'Vienna rectifier', n: 6, hs: 0, ls: 6, soft: 0, k: 1.8, boot: 0, Dmax: 0.98, bridge: 0 },
};

/* Isolated bias supplies: [part, maker, P_W, rails, Ciso_pF, Viso_kV, price, area_mm2, note] */
window.BIAS = [
  ['MGJ2D121505SC', 'Murata', 2, '+15/−5 V', 3, 5.2, 9.5, 230, 'SiC (+15/−5) / IGBT'],
  ['MGJ2D122005SC', 'Murata', 2, '+20/−5 V', 3, 5.2, 9.5, 230, 'SiC +20/−5'],
  ['MGJ2D121509SC', 'Murata', 2, '+15/−9 V', 3, 5.2, 9.5, 230, 'IGBT'],
  ['MGJ6 series', 'Murata', 6, '+15/−9, +20/−5 V', 15, 5.2, 28, 900, 'modules, large Q_G'],
  ['R12P22005D', 'RECOM', 2, '+20/−5 V', 10, 6.4, 6.8, 230, 'SiC'],
  ['R12P21509D', 'RECOM', 2, '+15/−9 V', 10, 6.4, 6.8, 230, 'IGBT'],
  ['UCC14240-Q1', 'TI', 1.5, 'adjustable ±', 3.5, 5.0, 6.0, 110, 'integrated transformer, regulated'],
  ['SN6505B + transformer', 'TI + Würth', 1.0, 'any (ratio)', 10, 5.0, 3.5, 250, 'open-loop push-pull, add LDO/Zener'],
];
