#!/bin/sh
# Build a single self-contained app/index.html (inlines the shared physics model and plotting kit from ../deck/js)
cd "$(dirname "$0")"
python3 - <<'PY'
src = open('src/app.html', encoding='utf-8').read()
parts = []
for f in ['../deck/js/gdsim.js', '../deck/js/kit.js', 'src/db.js', 'src/app.js']:
    parts.append('<script>\n/* ---- %s ---- */\n%s\n</script>' % (f.split('/')[-1], open(f, encoding='utf-8').read()))
open('index.html', 'w', encoding='utf-8').write(src.replace('<!--SCRIPTS-->', '\n'.join(parts)))
print('built app/index.html')
PY
