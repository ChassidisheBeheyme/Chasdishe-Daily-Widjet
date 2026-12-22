import json, subprocess, sys, os
import os as _os
TESTS = _os.path.dirname(_os.path.abspath(__file__)); REPO = _os.path.dirname(TESTS)
sys.path.insert(0, TESTS); from render import widget_html, page, CHECK
from playwright.sync_api import sync_playwright
SCREENS = [('iPhone SE 1 (320)', [320, 568], 292, 311), ('iPhone SE / 8 (375)', [375, 667], 329, 345), ('iPhone 12 à 16 (390)', [390, 844], 338, 354), ('iPhone 11 / XR (414)', [414, 896], 360, 379), ('Pro Max / Plus (430)', [430, 932], 364, 382)]
CASES = json.loads(sys.argv[1]); out = sys.argv[2]; title = sys.argv[3]
cells = []
for c in CASES:
    for sn, scr, ws, wh in SCREENS:
        opt = dict(c['opt'], screen=scr)
        r = subprocess.run(['node', _os.path.join(TESTS, 'harness.mjs'), json.dumps(opt)], capture_output=True, text=True, env=dict(os.environ, TZ='Europe/Paris'))
        if r.returncode: print(r.stderr[-800:]); sys.exit(1)
        cells.append(widget_html(json.loads(r.stdout), ws, wh, f"{c['name']} — {sn}"))
open(_os.path.join(TESTS, 'out.html'), 'w').write(page(cells, 5, title))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 2100, 'height': 900}, device_scale_factor=2)
    pg.goto('file://' + _os.path.join(TESTS, 'out.html')); pg.wait_for_timeout(800)
    rep = pg.evaluate(CHECK); pg.wait_for_timeout(200)
    pg.screenshot(path=out, full_page=True); b.close()
for i, r in enumerate(rep):
    c = CASES[i // 5]['name']; s = SCREENS[i % 5][0]
    print(('OK ' if not r else 'KO ') + c + ' / ' + s, *(['   - ' + x for x in r]), sep='\n')
