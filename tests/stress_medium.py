# Widget moyen : les 550 pages, sur les 5 tailles d'iPhone (une partie à la fois, celle de l'heure).
import json, subprocess, sys, os
import os as _os
TESTS = _os.path.dirname(_os.path.abspath(__file__)); REPO = _os.path.dirname(TESTS)
sys.path.insert(0, TESTS); from render import widget_html, page, CHECK
from playwright.sync_api import sync_playwright
data = json.load(open(_os.path.join(REPO, 'calendrier/pitgamim-texte.json')))
pages = [int(k) for k in data]
SCREENS = [('320', [320, 568], 292, 141), ('375', [375, 667], 329, 155), ('390', [390, 844], 338, 158), ('414', [414, 896], 360, 169), ('430', [430, 932], 364, 170)]
fails, total = 0, 0
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1700, 'height': 900})
    for sn, scr, ww, wh in SCREENS:
        opts = [{'page': n, 'screen': scr, 'family': 'medium'} for n in pages]
        r = subprocess.run(['node', _os.path.join(TESTS, 'harness_batch.mjs'), json.dumps(opts)], capture_output=True, text=True, env=dict(os.environ, TZ='Europe/Paris'))
        if r.returncode: print(r.stderr[-1500:]); sys.exit(1)
        trees = [json.loads(l) for l in r.stdout.strip().split('\n')]
        for st in range(0, len(trees), 60):
            open(_os.path.join(TESTS, 'sm.html'), 'w').write(page([widget_html(t, ww, wh, str(n)) for t, n in zip(trees[st:st + 60], pages[st:st + 60])], 6, sn))
            pg.goto('file://' + _os.path.join(TESTS, 'sm.html')); pg.wait_for_timeout(200)
            bad = [x for x in pg.evaluate(CHECK) if x]; total += len(trees[st:st + 60])
            if bad: fails += len(bad); print(sn, str(bad)[:300])
    b.close()
print(total, 'widgets moyens testés, problèmes :', fails)
