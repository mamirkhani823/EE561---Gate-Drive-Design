"""Build the Mouser gate-driver catalogue for the app.

Input : app/data/raw/*.txt  (rows captured from mouser.com.tr gate-driver listings, Nov 2026;
        p*.txt = long format, c*.txt = compact format, see README in app/data)
Output: app/data/mouser_gate_drivers.csv  (normalised, with inferred fields marked)
        app/src/catalog.js                (CATALOG array used by the app)

Mouser listings give: part, maker, 1-pc price, product class, type, channels, output current,
supply range, package. Isolation, CMTI, delay, offset voltage and UVLO are NOT listed: they are
inferred from the part family (rules below) and flagged as such in the app.
"""
import csv, glob, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MFR = {'Texas Instruments': 'TI', 'Infineon Technologies': 'INF', 'onsemi': 'ON', 'STMicroelectronics': 'ST', 'Microchip Technology': 'MCHP',
       'Analog Devices / Maxim Integrated': 'ADI', 'Analog Devices': 'ADI', 'IXYS Integrated Circuits': 'IXYS', 'Renesas / Intersil': 'REN',
       'Renesas / Dialog': 'REN', 'ROHM Semiconductor': 'ROHM', 'Toshiba': 'TOSH', 'Skyworks Solutions, Inc.': 'SKY', 'Allegro MicroSystems': 'ALG',
       'Diodes Incorporated': 'DIO', 'Power Integrations': 'PI', 'NXP Semiconductors': 'NXP', 'Vishay': 'VIS', 'Monolithic Power Systems (MPS)': 'MPS',
       'Nisshinbo': 'Nisshinbo', 'MACOM': 'MACOM'}
NAME = {'TI': 'TI', 'INF': 'Infineon', 'ON': 'onsemi', 'ST': 'ST', 'MCHP': 'Microchip', 'ADI': 'ADI', 'IXYS': 'IXYS', 'REN': 'Renesas', 'ROHM': 'ROHM',
        'TOSH': 'Toshiba', 'SKY': 'Skyworks', 'ALG': 'Allegro', 'DIO': 'Diodes', 'PI': 'Power Integrations', 'NXP': 'NXP', 'VIS': 'Vishay', 'MPS': 'MPS',
        'EPC': 'EPC', 'NAV': 'Navitas'}

def pcode(prod):
    p = prod.lower()
    if 'isolated' in p: return 'I'
    if 'half-bridge' in p: return 'H'
    if 'gate driver' in p: return 'G'
    return 'X'

def tcode(t):
    t = t.lower()
    if '3-phase' in t or 'three' in t: return '3P'
    if 'full-bridge' in t: return 'FB'
    if 'half-bridge' in t: return 'HB'
    if 'high-side' in t and 'low-side' in t: return 'HL'
    if 'high-side' in t: return 'HS'
    if 'low-side' in t: return 'LS'
    return '-'

def num(s):
    s = str(s).strip().replace(',', '.')
    m = re.match(r'^[-+]?\d*\.?\d+', s)
    if not m: return None
    v = float(m.group(0))
    if 'mA' in s: v /= 1000
    elif 'uA' in s or 'µA' in s: v /= 1e6
    elif 'mV' in s: v /= 1000
    return v

rows = []
for f in sorted(glob.glob(os.path.join(ROOT, 'data', 'raw', '*.txt'))):
    longfmt = os.path.basename(f).startswith('p')
    for line in open(f, encoding='utf-8'):
        c = [x.strip() for x in line.strip().split(';')]
        if len(c) < 10 or c[0] in ('MPN', ''): continue
        if longfmt:
            pn, mk, price, prod, typ, n, iout, vmin, vmax, conf, pkg = (c + ['-'])[:11]
            rows.append(dict(pn=pn, mk=MFR.get(mk, mk.split()[0]), price=num(price), P=pcode(prod), T=tcode(typ), n=num(n), I=num(iout), vmin=num(vmin), vmax=num(vmax), pkg=pkg))
        else:
            pn, mk, price, P, T, n, iout, vmin, vmax, pkg = c[:10]
            rows.append(dict(pn=pn, mk=mk, price=num(price), P=P, T=T, n=num(n), I=num(iout), vmin=num(vmin), vmax=num(vmax), pkg=pkg))

# ---------------------------------------------------------------- exclusion of non-gate-driver products
EXCL = re.compile(r'^(VN|BTS|ISO[12]H|TBD62|TPL[79]|MIC298|RE46|MADR|CSD9|FDMF|NCP30|NCP40|SIC6|SIC7|TPIC|SN7537|LMG3\d|LMG2\d|EPC21|MAX1325|MAX253|TCK4|SLG55|TPS1[12]|TPS48|LM9061|HT0|MD18|MD12|HV99|NJW|L93|L97|L9369|EMB|DRV59|TLC696|RVP0|RVP6|MC33816|NCV7520|NCV7755|NCV841|ND1130|BD2270|LTC700|MIC506|SN753|RRW|RRP|A4955|A4956|A89506|A4989|MP8040|MCP14T|LCS70|TPSI|FDA217|2CG01|LTC4449|TPS2829|SI82[A-D]\d\d.*KIT|MD1820|NCP4307|UCC24610|UCC2463|L6571|L6227|ISL55111|UCC57108|FAD3171)', re.I)
keep, dropped = [], []
seen = set()
for r in rows:
    key = r['pn'].upper()
    if key in seen: continue
    seen.add(key)
    if r['P'] == 'X' or EXCL.match(r['pn']): dropped.append(r); continue
    keep.append(r)

# ---------------------------------------------------------------- family rules (inferred fields)
ISO_FAM = re.compile(r'^(UCC21[2-9]\d\d|UCC213|UCC5[3-9]\d\d|ISO5[48]5|ADUM4|ADUM3|SI82|SI826|SI827|SI823|1ED3|1EDI|1EDC|1EDB|2EDB|2EDF|2EDS|1EDS|NCD5709|NCV5709|NCV5708|NCP517|NCV517|NCV511|NCP515|STGAP|ACPL|HCPL|TLP|FOD|MGD3|SID11|1SP|2SP|2SC|BM61|BD2320)', re.I)
OPTO = re.compile(r'^(ACPL|HCPL|TLP|FOD)', re.I)
HV1200 = re.compile(r'^(IR2213|2ED1322|2ED1321|6ED2231S12|BM6021|IRS2113|2ED21?2?3?\d\dS12)', re.I)
HV600 = re.compile(r'^(IR2|IRS2|AUIRS2|AUIR2|2ED2|2EDL0|6ED|6EDL|L638|L639|L649|L657|FAN73|FAN71|FAN70|FAN738|NCP51|NCV51|NCP5106|NCP5111|NCV5104|LF2|DGD0|DGD2|MASTERGAN|STDRIVEG6|PWD5F|UCC27712|UCC2771|BM602|IRS23|IR25|FAD71|FAD62|2EDL2582|STDRIVE6)', re.I)
HV100 = re.compile(r'^(UCC2720|UCC2721|UCC2728|LM510|LM2510|LM2104|LM2005|ISL2111|HIP210|HIP408|ISL8320|ISL7843|MIC4103|MIC460|LTC4444|MAX5064|UCC24610|NCP5153|NCP5151|NGD43|MP19|MPQ19|STDRIVEG21|2EDL60|RT96|TPS2822|EL745|ISL89)', re.I)
MOT = re.compile(r'^(DRV83|DRV87|A49|A89|TLE9|STDRIVE1|HIP4086|IR2233|IR2135|IRS2136|IRS2336|DGD2136|FAN7388|6ED|6EDL)', re.I)
GAN_HB = re.compile(r'^(LMG12|LM5113|NCP5182|STDRIVEG|2EDL6014|MP1918|MPQ1918|PE29)', re.I)
GAN_LS = re.compile(r'^(LMG10|UCC2761|NCP5170|LMG1025)', re.I)

PKG = [(r'SOT-?143', 6, 220), (r'SOT|TSOP|SC-?70|SCT', 9, 200), (r'WCSP|WLCSP|Die', 3, 150), (r'WSON-6|DFN-6|TDFN-6|SON-6', 4, 90),
       (r'(WSON|VSON|DFN|TDFN|MLF|MLP|SON|DFNW)-?(8|10)|MLF', 9, 60), (r'(QFN|VQFN|WQFN|TQFN|MLPQ|VFQFPN|FCQFN|LP)-?(\d+)?', 25, 45), (r'MSOP|VSSOP|HVSSOP|MSOP-E', 15, 150),
       (r'TSSOP-8', 20, 150), (r'HTSSOP|TSSOP|SSOP|QSOP|PSOP|HTSOP', 40, 100), (r'SOIC-16|SOIC-14|SO-14|SOP-14|DSO-16|SOIC-Wide|SOIC-W|DSO-14|SOIC-1[46]', 60, 90),
       (r'SOIC-2|DSO-2|SO-28|SOIC-28|SOIC-24|DSO-24|SOIC-20', 120, 70), (r'SOIC|SOP-8|SO-PowerPad|HSO|DSO-8|SO-8|SOIC-8', 30, 120), (r'PDIP|DIP', 95, 100),
       (r'TO-?220|TO-?263', 160, 60), (r'PLCC', 160, 70), (r'LQFP|HTQFP|HLQFP', 150, 50), (r'eSIP|eSOP|SO-MOD|SSO-8|SDIP', 80, 90)]

def pkg_area(p):
    for rx, a, th in PKG:
        if re.search(rx, p or '', re.I): return a, th
    return 30, 120

out = []
for r in keep:
    pn, P, T = r['pn'], r['P'], r['T']
    n = int(r['n']) if r['n'] else (2 if T in ('HB', 'HL') else 1)
    inf = []
    iso = ISO_FAM.match(pn) is not None or P == 'I'
    if iso:
        cat = 'ISO2' if n >= 2 else 'ISO1'
        isolv = 'basic'; inf.append('isolation class')
        viso = 3.75 if OPTO.match(pn) else 5.0
        vwork = 1700 if re.match(r'^(1SP|2SP|2SC)', pn) else (1200 if re.match(r'^(1ED3|1EDI|UCC217|UCC5|ISO585|STGAP|NCD5709|NCV5709|MGD3|SID11|BM61)', pn, re.I) else 700)
        inf.append('working voltage'); cmti = 35 if OPTO.match(pn) else 100; inf.append('CMTI')
        vddmax = r['vmax'] if (r['vmax'] or 0) >= 15 else 25; vddmin = 13 if re.match(r'^(1SP|2SP|2SC)', pn) else 6
        if (r['vmax'] or 0) < 15: inf.append('output supply range')
        uvlo = 12 if re.match(r'^(1SP|2SP|2SC|NCD57|NCV57|UCC217|1ED3|1EDI|SID|MGD3)', pn, re.I) else 8; inf.append('UVLO')
        tpd = 200 if OPTO.match(pn) else 60; inf.append('delay')
    else:
        isolv, viso, cmti = 'none', 0, 0
        if GAN_HB.match(pn): cat = 'GHB'
        elif GAN_LS.match(pn): cat = 'GLS'
        elif T == '3P' or (MOT.match(pn) and n >= 3) or n >= 6: cat = '3PH'
        elif T in ('HB', 'HL', 'FB') or HV600.match(pn) or HV100.match(pn) or HV1200.match(pn) or MOT.match(pn): cat = 'HB'
        elif T == 'HS': cat = 'HS'
        else: cat = 'LS'
        if cat in ('HB', '3PH', 'GHB'):
            if HV1200.match(pn): vwork = 1200
            elif HV600.match(pn): vwork = 600
            elif HV100.match(pn) or GAN_HB.match(pn): vwork = 100 if not re.match(r'^(STDRIVEG6|NCP5182|LMG1210)', pn, re.I) else (650 if not pn.upper().startswith('LMG1210') else 200)
            elif MOT.match(pn): vwork = int(r['vmax'] or 60)
            else: vwork = 100
            inf.append('offset voltage')
        else: vwork = 0
        vddmax = r['vmax'] or 18; vddmin = r['vmin'] if (r['vmin'] or 0) > 0 else 4.5
        uvlo = round(max(3.5, (vddmin or 4.5) * 0.9), 1); inf.append('UVLO ≈ V_min')
        tpd = {'LS': 25, 'GLS': 10, 'HS': 60, 'HB': 120, '3PH': 300, 'GHB': 30}.get(cat, 60); inf.append('delay')
    I = r['I'] if r['I'] and r['I'] >= 0.01 else None
    if I is None: I = 0.5; inf.append('output current')
    area, tja = pkg_area(r['pkg'])
    aec = 1 if re.search(r'Q1|F085|-F085|VAO|^AU|^NCV', pn) else 0
    price = r['price'] or 0
    out.append(dict(pn=pn, mk=NAME.get(r['mk'], r['mk']), cat=cat, ch=n, iso=isolv, viso=viso, vwork=vwork, vddmax=vddmax, vddmin=vddmin,
                    isrc=round(I, 3), isnk=round(I, 3), tpd=tpd, cmti=cmti, feats='', pkg=r['pkg'], area=area, tja=tja, price=price, aec=aec, uvlo=uvlo,
                    inferred='; '.join(inf)))

# ---------------------------------------------------------------- write
os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
with open(os.path.join(ROOT, 'data', 'mouser_gate_drivers.csv'), 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)
cols = ['pn', 'mk', 'cat', 'ch', 'iso', 'viso', 'vwork', 'vddmax', 'vddmin', 'isrc', 'isnk', 'tpd', 'cmti', 'feats', 'pkg', 'area', 'tja', 'price', 'aec', 'uvlo', 'inferred']
js = '/* catalog.js — generated by tools/build_catalog.py from Mouser TR gate-driver listings (Nov 2026). Do not edit by hand.\n' \
     ' * Fields as in DRIVERS (db.js) + "inferred": which values come from family rules, not from the listing. */\n'
js += 'const CATALOG_COLS = ' + json.dumps(cols) + ';\n'
js += 'const CATALOG = [\n' + ',\n'.join(json.dumps([o[c] for c in cols], ensure_ascii=False) for o in out) + '];\n'
js += 'const CATALOG_INFO = ' + json.dumps({'source': 'mouser.com.tr gate-driver category, 27 listing pages', 'captured': '2026-11-30', 'rows_raw': len(rows), 'unique': len(seen), 'kept': len(out), 'excluded': len(dropped)}) + ';\n'
open(os.path.join(ROOT, 'src', 'catalog.js'), 'w', encoding='utf-8').write(js)
from collections import Counter
print('raw', len(rows), 'unique', len(seen), 'kept', len(out), 'dropped', len(dropped))
print(Counter(o['cat'] for o in out))
