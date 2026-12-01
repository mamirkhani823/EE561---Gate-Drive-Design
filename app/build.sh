#!/bin/sh
# Build a single self-contained app/index.html (inlines the shared physics model and plotting kit from ../deck/js)
cd "$(dirname "$0")"
python3 - <<'PY'
src = open('src/app.html', encoding='utf-8').read()
parts = []
for f in ['../deck/js/gdsim.js', '../deck/js/kit.js', '../deck/js/sch.js', 'src/db.js', 'src/catalog.js', 'src/app.js']:
    parts.append('<script>\n/* ---- %s ---- */\n%s\n</script>' % (f.split('/')[-1], open(f, encoding='utf-8').read()))
import subprocess
help_html = subprocess.run(['pandoc', '-f', 'gfm', '-t', 'html', '../docs/APP_MANUAL.md'], capture_output=True, text=True).stdout
src = src.replace('<!--HELP-->', help_html)
open('index.html', 'w', encoding='utf-8').write(src.replace('<!--SCRIPTS-->', '\n'.join(parts)))
print('built app/index.html')
PY
