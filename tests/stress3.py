# Toutes les paracha (noms courts et longs) × 5 tailles, sur des pages qui forcent l'en-tête compact.
import json, subprocess, sys, os, re
import os as _os
TESTS = _os.path.dirname(_os.path.abspath(__file__)); REPO = _os.path.dirname(TESTS)
sys.path.insert(0, TESTS); from render import widget_html, page, CHECK
from playwright.sync_api import sync_playwright
src = open(_os.path.join(REPO, 'scriptable/Zmanim-Paris.js')).read()
names = re.findall(r'"([^"]+)":\s*"[^"]+"', re.search(r'const PARASHA_HE = \{(.*?)\};', src, re.S).group(1))
names += json.loads(re.search(r'const COMBINED = (\[.*?\]);', src).group(1))
SC = [('320', [320, 568], 292, 311), ('375', [375, 667], 329, 345), ('390', [390, 844], 338, 354), ('414', [414, 896], 360, 379), ('430', [430, 932], 364, 382)]
fails = []; n = 0
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 2100, 'height': 900})
    for sn, scr, ws, wh in SC:
        opts = [{'page': pgn, 'screen': scr, 'parasha': nm} for nm in names for pgn in (3, 40, 183)]
        r = subprocess.run(['node', _os.path.join(TESTS, 'harness_batch.mjs'), json.dumps(opts)], capture_output=True, text=True, env=dict(os.environ, TZ='Europe/Paris'))
        if r.returncode: print(r.stderr[-1500:]); sys.exit(1)
        trees = [json.loads(l) for l in r.stdout.strip().split('\n')]
        for st in range(0, len(trees), 60):
            ch = trees[st:st + 60]; lab = opts[st:st + 60]
            open(_os.path.join(TESTS, 's3.html'), 'w').write(page([widget_html(t, ws, wh, o['parasha']) for t, o in zip(ch, lab)], 6, sn))
            pg.goto('file://' + _os.path.join(TESTS, 's3.html')); pg.wait_for_timeout(300)
            for o, rr in zip(lab, pg.evaluate(CHECK)):
                n += 1
                if rr: fails.append((sn, o['parasha'], o['page'], rr[:2]))
    b.close()
print(n, 'widgets testés (', len(names), 'paracha ), problèmes :', len(fails))
for f in fails[:12]: print(f)
