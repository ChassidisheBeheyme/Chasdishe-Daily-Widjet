# Chaque jour du 20/12/2026 au 31/12/2028, à 19 h, sur les 5 tailles d'iPhone : vraie date hébraïque, vraie paracha
# (semaines doubles, fêtes sans paracha), vrai jour Chabad, vraie page du jour (texte ou image).
import json, subprocess, sys, os, datetime
import os as _os
TESTS = _os.path.dirname(_os.path.abspath(__file__)); REPO = _os.path.dirname(TESTS)
sys.path.insert(0, TESTS); from render import widget_html, page, CHECK
from playwright.sync_api import sync_playwright
SC = [('320', [320, 568], 292, 311), ('375', [375, 667], 329, 345), ('390', [390, 844], 338, 354), ('414', [414, 896], 360, 379), ('430', [430, 932], 364, 382)]
days = [(datetime.date(2026, 12, 20) + datetime.timedelta(days=i)).isoformat() for i in range(743)]
fails = []; n = 0; modes = {}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 2100, 'height': 900})
    for sn, scr, ws, wh in SC:
        opts = [{'now': d + 'T19:00:00', 'screen': scr} for d in days]
        r = subprocess.run(['node', _os.path.join(TESTS, 'harness_year.mjs'), json.dumps(opts)], capture_output=True, text=True, env=dict(os.environ, TZ='Europe/Paris'))
        if r.returncode: print(r.stderr[-2000:]); sys.exit(1)
        trees = [json.loads(l) for l in r.stdout.strip().split('\n')]
        for st in range(0, len(trees), 60):
            ch = trees[st:st + 60]; lab = days[st:st + 60]
            open(_os.path.join(TESTS, 'sy.html'), 'w').write(page([widget_html(t, ws, wh, d) for t, d in zip(ch, lab)], 6, sn))
            pg.goto('file://' + _os.path.join(TESTS, 'sy.html')); pg.wait_for_timeout(250)
            for d, rr, t in zip(lab, pg.evaluate(CHECK), ch):
                n += 1; s = json.dumps(t, ensure_ascii=False)
                m = 'divisé' if '"t": "א."' in s else ('texte' if ('FrankRuhl' in s or 'Heilig' in s) else 'image')
                modes[m] = modes.get(m, 0) + 1
                if rr: fails.append((sn, d, rr[:2]))
    b.close()
print(n, 'widgets testés (743 jours × 5 iPhone) — problèmes :', len(fails), '— modes :', modes)
import collections, re
c = collections.Counter((f[0], re.sub(r" :.*", "", x)) for f in fails for x in f[2]); print(sorted(c.items()))
for f in fails[:15]: print(f)
k = collections.Counter(re.sub(r'\d+ pt', 'N pt', x)[:60] for f in fails if f[0] in ('390', '414', '430', '375') for x in f[2])
for a, b in k.most_common(25): print(b, a)
