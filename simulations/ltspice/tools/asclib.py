"""Tiny LTspice .asc writer with a connectivity checker (wires, T-junctions, pins on wires, net labels)."""
import collections
# pin offsets of LTspice built-in symbols at R0, in pin order of the SPICE line
PINS = {'res': [(16, 16), (16, 96)], 'ind': [(16, 16), (16, 96)], 'cap': [(16, 0), (16, 64)],
        'diode': [(16, 0), (16, 64)], 'zener': [(16, 0), (16, 64)], 'schottky': [(16, 0), (16, 64)],
        'voltage': [(0, 16), (0, 96)], 'current': [(0, 0), (0, 80)], 'bv': [(0, 16), (0, 96)], 'bi': [(0, 0), (0, 80)],
        'nmos': [(48, 0), (0, 80), (48, 96)], 'sw': [(0, 16), (0, 96), (-48, 32), (-48, 80)]}
def rot(p, r):
    x, y = p
    return {'R0': (x, y), 'R90': (-y, x), 'R180': (-x, -y), 'R270': (y, -x),
            'M0': (-x, y), 'M90': (-y, -x), 'M180': (x, -y), 'M270': (y, x)}[r]
class Sheet:
    def __init__(s, w=1600, h=1000):
        s.w, s.h, s.parts, s.wires, s.flags, s.texts = w, h, [], [], [], []
    def part(s, sym, x, y, r, name, value, spiceline=None, value2=None):
        s.parts.append(dict(sym=sym, x=x, y=y, r=r, name=name, value=value, sl=spiceline, v2=value2))
        return [(x + rot(p, r)[0], y + rot(p, r)[1]) for p in PINS[sym]]
    def pin(s, name, i):
        p = next(q for q in s.parts if q['name'] == name)
        o = rot(PINS[p['sym']][i], p['r']); return (p['x'] + o[0], p['y'] + o[1])
    def wire(s, *pts):
        for a, b in zip(pts, pts[1:]):
            assert a[0] == b[0] or a[1] == b[1], ('diagonal wire', a, b)
            s.wires.append((a, b))
    def flag(s, x, y, net): s.flags.append((x, y, net))
    def text(s, x, y, t, directive=False, size=2): s.texts.append((x, y, ('!' if directive else ';') + t, size))
    def write(s, path):
        L = ['Version 4', f'SHEET 1 {s.w} {s.h}']
        for a, b in s.wires: L.append(f'WIRE {a[0]} {a[1]} {b[0]} {b[1]}')
        for x, y, n in s.flags: L.append(f'FLAG {x} {y} {n}')
        for p in s.parts:
            L.append(f"SYMBOL {p['sym']} {p['x']} {p['y']} {p['r']}")
            L.append(f"SYMATTR InstName {p['name']}")
            L.append(f"SYMATTR Value {p['value']}")
            if p['v2']: L.append(f"SYMATTR Value2 {p['v2']}")
            if p['sl']: L.append(f"SYMATTR SpiceLine {p['sl']}")
        for x, y, t, z in s.texts:
            L.append(f'TEXT {x} {y} Left {z} {t}'.replace('\n', '\\n'))
        open(path, 'w', newline='\r\n').write('\n'.join(L) + '\n')
    # ---- connectivity: returns {part: [net, ...]}
    def nets(s):
        P = {}
        def f(a):
            P.setdefault(a, a)
            while P[a] != a: P[a] = P[P[a]]; a = P[a]
            return a
        def u(a, b): P[f(a)] = f(b)
        pts = set()
        for a, b in s.wires: pts |= {a, b}
        pins = [pp for p in s.parts for pp in s.part_pins(p)]
        pts |= set(pins) | {(x, y) for x, y, _ in s.flags}
        def on(p, a, b): return (a[0] == b[0] == p[0] and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])) or (a[1] == b[1] == p[1] and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]))
        for a, b in s.wires:
            u(a, b)
            for p in pts:
                if on(p, a, b): u(p, a)
        lab = collections.defaultdict(list)
        for x, y, n in s.flags: lab[n].append((x, y))
        for n, ps in lab.items():
            for p in ps[1:]: u(p, ps[0])
        name = {}
        for n, ps in lab.items(): name[f(ps[0])] = n
        out = {}
        k = 0
        for p in s.parts:
            row = []
            for pp in s.part_pins(p):
                r = f(pp)
                if r not in name: k += 1; name[r] = f'N{k:02d}'
                row.append(name[r])
            out[p['name']] = row
        return out
    def part_pins(s, p): return [(p['x'] + rot(o, p['r'])[0], p['y'] + rot(o, p['r'])[1]) for o in PINS[p['sym']]]
def check(sheet, cir):
    """compare against the .cir element lines (first tokens: name nodes...)"""
    got = sheet.nets(); bad = 0
    for line in open(cir):
        t = line.split()
        if not t or t[0][0] in '*.;+' : continue
        nm = t[0]
        if nm not in got: print('  missing in asc:', nm); bad += 1; continue
        want = t[1:1 + len(got[nm])]
        sym = next(q['sym'] for q in sheet.parts if q['name'] == nm)
        norm = (lambda v: sorted(v)) if sym in ('res', 'ind', 'cap') else (lambda v: v)
        if norm([w.lower() for w in want]) != norm([g.lower() for g in got[nm]]): print('  MISMATCH', nm, 'want', want, 'got', got[nm]); bad += 1
    extra = set(got) - {l.split()[0] for l in open(cir) if l.split() and l.split()[0][0] not in '*.;+'}
    if extra: print('  extra in asc:', extra)
    print(cir, 'OK' if not bad else f'{bad} problems'); return bad
