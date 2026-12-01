import sys; sys.path.insert(0, '.')
from asclib import Sheet, check
D = '/home/claude/repo/simulations/ltspice/'
PWL = 'PWL(0 {Voff} 10n {Voff} 11n {Von} {t1} {Von} {t1+1n} {Voff} {t1+toff} {Voff} {t1+toff+1n} {Von} {t1+toff+t2} {Von} {t1+toff+t2+1n} {Voff})'
def build(step):
    s = Sheet(1800, 1100)
    # ---------------- power stage
    s.part('voltage', 0, 32, 'R0', 'Vbus', '{Vbus}')            # + (0,48)  - (0,128)
    s.wire((0, 48), (0, 0)); s.flag(0, 128, '0')
    s.part('cap', 144, 48, 'R0', 'Cdc', '20u', 'Rser=2m Lser=1n')  # (160,48)-(160,112)
    s.wire((160, 0), (160, 48)); s.flag(160, 112, '0')
    s.part('nmos', 352, 0, 'R0', 'Mhs', 'SI600')                # D(400,0) G(352,80) S(400,96)
    s.part('ind', 512, -16, 'R0', 'Lload', '{Lload}')           # (528,0)-(528,80)
    s.wire((0, 0), (160, 0), (400, 0), (528, 0)); s.flag(160, 0, 'bus')
    s.part('res', 272, 64, 'R0', 'Rghs', '10')                  # (288,80)-(288,160)
    s.wire((352, 80), (288, 80)); s.flag(320, 80, 'ghs')
    s.wire((400, 96), (400, 192)); s.wire((528, 80), (528, 144), (400, 144)); s.wire((288, 160), (400, 160))
    s.flag(400, 192, 'sw')
    s.part('ind', 384, 176, 'R0', 'Ldrain', '{Lloop}')          # (400,192)-(400,272)
    s.wire((400, 272), (400, 320)); s.flag(400, 320, 'd')
    s.part('nmos', 352, 320, 'R0', 'Mdut', 'SI600')             # D(400,320) G(352,400) S(400,416)
    s.flag(400, 416, 's')
    s.part('ind', 384, 400, 'R0', 'Ls', '{Lsrc}')               # (400,416)-(400,496)
    s.flag(400, 496, '0')
    # ---------------- gate driver
    s.part('ind', 368, 384, 'R90', 'Lg', '{Lgate}')             # (352,400)-(272,400)
    s.flag(352, 400, 'gp')
    s.part('voltage', -64, 384, 'R0', 'Vg', PWL)                # + (-64,400)  - (-64,480)
    s.flag(-64, 480, '0'); s.flag(-64, 400, 'drv0')
    s.part('res', 32, 384, 'R90', 'Rdrv', '{Rdrv}')             # (16,400)-(-64,400)
    s.wire((16, 336), (16, 464)); s.flag(16, 464, 'drv')
    s.part('res', 112, 320, 'R90', 'Rgon', '{Rgon}')            # (96,336)-(16,336)
    s.part('schottky', 176, 352, 'R270', 'Don', 'DSCH')         # A(176,336) K(240,336)
    s.wire((96, 336), (176, 336)); s.flag(128, 336, 'a'); s.wire((240, 336), (272, 336))
    s.wire((272, 336), (272, 464)); s.flag(272, 368, 'g')
    s.part('res', 288, 448, 'R90', 'Rgoff', '{Rgoff}')          # (272,464)-(192,464)
    s.part('schottky', 176, 448, 'R90', 'Doff', 'DSCH')         # A(176,464) K(112,464)
    s.wire((192, 464), (176, 464)); s.flag(184, 464, 'b'); s.wire((112, 464), (16, 464))
    # ---------------- annotations
    s.text(-80, -96, 'EE561 - Double-pulse test of the low-side switch (Miller plateau, Eon/Eoff)', size=3)
    s.text(-80, 560, 'gate driver: ideal source + output resistance, separate on/off paths (steering Schottkys)')
    s.text(-80, 592, 'Vg is referenced to ground, i.e. AFTER Ls: Ls is common-source inductance (connect Vg- to node s for a Kelvin source)')
    s.text(448, 40, 'upper switch held off; its body diode free-wheels the load current')
    s.text(448, 432, 'device under test')
    t = ['.include models.lib',
         '.param Vbus=400 IL=10 Lload=200u Von=12 Voff=0 Rgon=10 Rgoff=5 Rdrv=2 Lgate=10n Lsrc=2n Lloop=15n',
         '.param t1={Lload*IL/Vbus} toff=2u t2=1u']
    if step: t.append('.step param Rgon list 2 5 10 22 47')
    t += ['.meas TRAN Eoff INTEG V(d,s)*I(Ldrain) FROM={t1} TO={t1+400n}',
          '.meas TRAN Eon INTEG V(d,s)*I(Ldrain) FROM={t1+toff} TO={t1+toff+400n}',
          '.meas TRAN VdsPk MAX V(d,s) FROM={t1} TO={t1+400n}']
    t += ['.meas TRAN VgsPk MAX V(gp,s) FROM={t1+toff} TO={t1+toff+400n}'] if step else ['.meas TRAN Iturnoff FIND I(Ldrain) AT={t1}']
    t += ['.tran 0 {t1+toff+t2+0.5u} 0 50p', '.options plotwinsize=0']
    for i, l in enumerate(t): s.text(720, -32 + 32 * i, l, directive=True)
    s.text(720, -32 + 32 * len(t) + 16, 'plot: V(gp,s)  V(d,s)  I(Ldrain)  -  Ctrl+L shows the .meas results')
    return s
for step, name in [(0, '01_dpt_miller'), (1, '02_parasitics_sweep')]:
    s = build(step); check(s, D + name + '.cir'); s.write(D + name + '.asc')
