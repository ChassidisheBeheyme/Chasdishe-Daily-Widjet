import json, subprocess, sys, os
import os as _os
TESTS = _os.path.dirname(_os.path.abspath(__file__)); REPO = _os.path.dirname(TESTS)
sys.path.insert(0, TESTS); from render import widget_html, page, CHECK
from playwright.sync_api import sync_playwright
data = json.load(open(_os.path.join(REPO, 'calendrier/pitgamim-texte.json')))
SCREENS = [('414', [414, 896], 360, 379), ('320', [320, 568], 292, 311), ('375', [375, 667], 329, 345), ('390', [390, 844], 338, 354), ('430', [430, 932], 364, 382)]
cases = [(int(k), i + 1) for k, v in sorted(data.items()) for i in (range(len(v)) if len(v) > 4 or len(v) == 1 else [0])]
fails, total, cut, sizes = [], 0, 0, []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1700, 'height': 900})
    for sn, scr, ws, wh in SCREENS:
        opts = [{'page': n, 'part': k, 'screen': scr} for n, k in cases]
        r = subprocess.run(['node', _os.path.join(TESTS, 'harness_batch.mjs'), json.dumps(opts)], capture_output=True, text=True, env=dict(os.environ, TZ='Europe/Paris'))
        if r.returncode: print(r.stderr[-1500:]); sys.exit(1)
        trees = [json.loads(l) for l in r.stdout.strip().split('\n')]
        for start in range(0, len(trees), 60):
            chunk = trees[start:start + 60]; labs = cases[start:start + 60]
            html = page([widget_html(t, ws, wh, f'{n}:{k}') for t, (n, k) in zip(chunk, labs)], 6, sn)
            open(_os.path.join(TESTS, 'stress.html'), 'w').write(html); pg.goto('file://' + _os.path.join(TESTS, 'stress.html')); pg.wait_for_timeout(300)
            rep = pg.evaluate(CHECK)
            info = pg.evaluate("[...document.querySelectorAll('.case')].map(c=>[!!c.dataset.info, Math.max(...[...c.querySelectorAll('.t')].filter(t=>t.style.fontFamily.includes('FRL')||getComputedStyle(t).fontFamily.includes('HEI')||getComputedStyle(t).fontFamily.includes('FRL')).map(t=>parseFloat(getComputedStyle(t).fontSize)), 0)])")
            for (n, k), rr, (ct, fs) in zip(labs, rep, info):
                total += 1; cut += ct; sizes.append(fs)
                if rr: fails.append((sn, n, k, rr))
    b.close()
print(f'{total} widgets testés, {len(fails)} avec un problème, {cut} textes longs coupés exprès (« La suite ›»)')
import statistics; print('taille du texte des pitgamim : min', min(sizes), 'médiane', statistics.median(sizes), 'max', max(sizes))
for f in fails[:15]: print(f)
