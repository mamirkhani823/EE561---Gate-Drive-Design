# -*- coding: utf-8 -*-
"""Build lecture-notes/index.html from the deck's slide order and notes_content.py.
Usage: python3 build_notes.py   (run shoot_thumbs.js first to refresh img/)"""
import re, html, os, sys
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
from notes_content import NOTES, Q, GLOSSARY

deck = open(os.path.join(here, '..', 'deck', 'index.html'), encoding='utf-8').read()
slides = []
for m in re.finditer(r'<section class="slide[^"]*"([^>]*)>(.*?)</section>', deck, re.S):
    a, body = m.group(1), m.group(2)
    g = lambda k: (re.search(k + r'="([^"]*)"', a) or [None, ''])[1]
    cites = re.findall(r'class="cite">([^<]*)<', body)
    slides.append(dict(id=g('id'), title=html.unescape(g('data-title')), sec=html.unescape(g('data-section')) or 'Opening', mins=float(g('data-min') or 0), cites=' '.join(cites)))

refs = re.search(r'id="s-refs".*?<ol class="refs">(.*?)</ol>', deck, re.S).group(1)
refs2 = re.search(r'id="s-refs2".*?<ol class="refs" start="19">(.*?)</ol>', deck, re.S).group(1)

parts, order = {}, []
for i, s in enumerate(slides, 1):
    s['n'] = i
    if s['sec'] not in parts: parts[s['sec']] = []; order.append(s['sec'])
    parts[s['sec']].append(s)

def anchor(s): return 'n' + str(s['n'])
toc = ''.join(f'<li><b>{html.escape(sec)}</b><ul>' + ''.join(f'<li><a href="#{anchor(s)}">{s["n"]}. {html.escape(s["title"])}</a></li>' for s in parts[sec]) + '</ul></li>' for sec in order)

body = ''
for sec in order:
    body += f'<h2 class="part">{html.escape(sec)}</h2>'
    for s in parts[sec]:
        if s['id'] in ('s-refs', 's-refs2'):
            continue
        note = NOTES.get(s['id'], '<p class="muted">(No notes for this slide.)</p>')
        q = Q.get(s['id'])
        qhtml = f'<div class="q"><b>Check yourself.</b> {q[0]}<details class="ans"><summary>Answer</summary>{q[1]}</details></div>' if q else ''
        meta = f'{s["mins"]:g} min' if s['mins'] else 'optional / not timed'
        cite = f' · sources {html.escape(s["cites"])}' if s['cites'] else ''
        body += f'''<section class="sl" id="{anchor(s)}"><div class="slh"><span class="num">{s["n"]}</span><h3>{html.escape(s["title"])}</h3><span class="meta">{meta}{cite} · <a href="../deck/index.html#{s["n"]}">open slide ↗</a></span></div>
<div class="grid"><a class="thumb" href="../deck/index.html#{s["n"]}"><img src="img/s{s["n"]:02d}.jpg" alt="Slide {s["n"]}: {html.escape(s["title"])}" loading="lazy"></a><div class="txt">{note}{qhtml}</div></div></section>'''

gloss = ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in GLOSSARY)
total = sum(s['mins'] for s in slides)

page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lecture notes — Gate Drive Design for Power Switches (EE561)</title>
<style>
:root{{--ink:#15181f;--muted:#5d6470;--line:#dde0e6;--accent:#c8102e;--accent2:#1f4e9c;--soft:#f1f3f6}}
@font-face{{font-family:"IBM Plex Sans";src:url(../deck/fonts/PlexSans.woff) format("woff");font-weight:100 700;font-style:normal}}@font-face{{font-family:"IBM Plex Sans";src:url(../deck/fonts/PlexSans-Italic.woff) format("woff");font-weight:100 700;font-style:italic}}@font-face{{font-family:"Source Serif 4";src:url(../deck/fonts/SourceSerif4.woff) format("woff");font-weight:200 900;font-style:normal}}@font-face{{font-family:"Source Serif 4";src:url(../deck/fonts/SourceSerif4-Italic.woff) format("woff");font-weight:200 900;font-style:italic}}
*{{box-sizing:border-box}} body{{margin:0;font-family:"IBM Plex Sans","Segoe UI",system-ui,Arial,sans-serif;color:var(--ink);font-size:16px;line-height:1.58;background:#fff}}
.wrap{{max-width:1100px;margin:auto;padding:28px 28px 80px}}
header.cover{{border-bottom:4px solid var(--accent);padding-bottom:18px;margin-bottom:24px}}
.k{{color:var(--accent);font-weight:800;letter-spacing:.18em;font-size:13px}} h1{{font-family:"Source Serif 4",Georgia,serif;font-weight:650;font-size:40px;line-height:1.1;margin:8px 0}} h2{{font-family:"Source Serif 4",Georgia,serif;font-weight:650}} i.v{{font-family:"Source Serif 4",Georgia,serif;font-style:italic}} sub{{font-family:"Source Serif 4",Georgia,serif}} .sub{{color:var(--muted);font-size:18px}}
h2.part{{font-size:24px;color:var(--accent);border-bottom:2px solid var(--line);padding-bottom:6px;margin:42px 0 12px;page-break-before:always}}
.toc{{columns:2;column-gap:32px;font-size:14.5px}} .toc>li{{break-inside:avoid;margin-bottom:10px;list-style:none}} .toc ul{{padding-left:16px;margin:2px 0}} .toc a{{color:var(--ink);text-decoration:none}} .toc a:hover{{color:var(--accent)}} .toc{{padding-left:0}}
section.sl{{padding:16px 0 18px;border-bottom:1px solid var(--line);break-inside:avoid}}
.slh{{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}} .slh h3{{margin:0;font-size:20px}} .num{{background:var(--accent);color:#fff;border-radius:6px;padding:0 8px;font-weight:700;font-size:14px}}
.meta{{color:var(--muted);font-size:13px;margin-left:auto}} .meta a{{color:var(--accent2)}}
.grid{{display:grid;grid-template-columns:400px 1fr;gap:22px;margin-top:10px;align-items:start}}
.thumb img{{width:100%;border:1px solid var(--line);border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.06)}}
.txt p{{margin:0 0 9px}} .txt ul,.txt ol{{margin:0 0 9px;padding-left:22px}} .txt li{{margin:2px 0}}
.eq{{font-family:"Source Serif 4",Georgia,serif;background:var(--soft);border-radius:8px;padding:6px 12px;margin:6px 0 10px;font-size:17px}}
.q{{background:#f3faf6;border-left:4px solid #1d8a4e;padding:8px 12px;border-radius:6px;font-size:15px;margin-top:6px}} details summary{{cursor:pointer;color:#1d8a4e;font-weight:600}}
code{{background:var(--soft);padding:0 4px;border-radius:4px;font-size:.9em}} .muted{{color:var(--muted)}}
table{{border-collapse:collapse;width:100%;font-size:14.5px}} td,th{{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}}
.refs li{{font-size:14px;margin-bottom:4px}} .refs li.key{{background:#fbeaec;border-left:4px solid #c8102e;padding:3px 8px;font-weight:600}} .refs li.key::after{{content:' ★ key reference';color:#c8102e;font-weight:700;font-size:.85em}} .how{{background:var(--soft);border-radius:10px;padding:12px 16px;font-size:15px}}
@media (max-width:820px){{.grid{{grid-template-columns:1fr}} .toc{{columns:1}}}}
@media print{{body{{font-size:10.5pt}} .wrap{{padding:0;max-width:none}} .grid{{grid-template-columns:62mm 1fr;gap:6mm}} section.sl{{break-inside:auto}} .slh,.thumb{{break-inside:avoid}} .q{{break-inside:avoid}} .meta a{{display:none}} a{{color:inherit;text-decoration:none}} h2.part{{margin-top:0}} @page{{size:A4;margin:14mm}}}}
</style></head><body><div class="wrap">
<header class="cover"><div class="k">EE561 · ADVANCED STATIC POWER CONVERSION · METU · FALL 2026</div>
<h1>Gate Drive Design for Power Switches — Lecture Notes</h1>
<div class="sub">Mohammad Amirkhani · student-led module, 9 December 2026 · companion to the interactive slides ({len(slides)} slides, ≈ {total:g} min)</div></header>
<div class="how"><b>How to use these notes.</b> Each section reproduces one slide (click the thumbnail to open it in the live deck), explains it in full sentences, and ends with a short self-check where useful. Numbers quoted here are those produced by the deck’s live model with its default settings. Reference numbers [n] refer to the list at the end.</div>
<h2 style="font-size:22px;margin-top:28px">Contents</h2><ul class="toc">{toc}<li><b>Back matter</b><ul><li><a href="#gloss">Symbols and abbreviations</a></li><li><a href="#refs">References</a></li></ul></li></ul>
{body}
<h2 class="part" id="gloss">Symbols and abbreviations</h2><table>{gloss}</table>
<h2 class="part" id="refs">References</h2><ol class="refs">{refs}</ol><ol class="refs" start="19">{refs2}</ol>
<p class="muted" style="margin-top:30px">Generated from the deck sources by <code>lecture-notes/build_notes.py</code>. Engineering estimates; verify against datasheets, simulation and measurement.</p>
</div><script src="../deck/js/math.js"></script></body></html>'''
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(page)
print('slides', len(slides), 'with notes', sum(1 for s in slides if s['id'] in NOTES), 'missing', [s['id'] for s in slides if s['id'] not in NOTES])
