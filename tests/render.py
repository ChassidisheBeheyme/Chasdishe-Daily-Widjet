# Dessine l'arbre du widget (sortie de harness.mjs) en HTML, mesure les textes coupés, fait une capture.
import json, subprocess, html, os, sys
import os as _os
TESTS = _os.path.dirname(_os.path.abspath(__file__)); REPO = _os.path.dirname(TESTS)
FONTS = f'''@font-face{{font-family:FRL;font-weight:400;src:url(file://{REPO}/polices/FrankRuhlLibre-Regular.ttf)}}
@font-face{{font-family:FRL;font-weight:700;src:url(file://{REPO}/polices/FrankRuhlLibre-Bold.ttf)}}
@font-face{{font-family:HEI;src:url(file://{REPO}/polices-locales/OT%20Heilig.otf)}}'''
SYS = "-apple-system,'SF Pro Text','Inter','Noto Sans Hebrew','DejaVu Sans',Arial,sans-serif"
MONO = "'SF Mono',ui-monospace,'DejaVu Sans Mono',monospace"
def col(c):
    if not c: return None
    h = c['h'].lstrip('#'); r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return f"rgba({r},{g},{b},{c.get('a',1)})"
def grad(g):
    cs = [col(c) for c in g.get('colors', [])]; sp, ep = g.get('startPoint', {'x':0,'y':0}), g.get('endPoint', {'x':0,'y':1})
    import math; ang = math.degrees(math.atan2(ep['x']-sp['x'], -(ep['y']-sp['y'])))
    return f"linear-gradient({ang:.0f}deg,{','.join(cs)})"
def font(f):
    nm = f.get('name') or ''
    fam = 'FRL,serif' if 'FrankRuhl' in nm else ('HEI,serif' if 'Heilig' in nm else (MONO if f.get('mono') else SYS))
    w = 700 if 'Bold' in nm else (400 if 'Heilig' in nm else f.get('w', 400))
    lh = 1.3 if fam.startswith('FRL') else (1.11 if fam.startswith('HEI') else 1.2)
    return f"font:{w} {f['size']}px/{lh} {fam}"
def node(n, parent_dir):
    k = n['kind']
    if k == 'spacer':
        if n['len'] is None: return '<div style="flex:1 1 0;min-width:0;min-height:0"></div>'
        d = 'width' if parent_dir == 'h' else 'height'
        return f'<div style="flex:0 0 {n["len"]}px;{d}:{n["len"]}px"></div>'
    if k == 'text':
        st = [font(n['font']), f"color:{col(n.get('textColor')) or '#111'}", f"text-align:{n['align']}", 'white-space:pre-wrap', 'min-width:0', 'unicode-bidi:plaintext', 'overflow-wrap:anywhere']
        ll = n.get('lineLimit') or 0
        if ll == 1: st += ['white-space:nowrap', 'overflow:hidden', 'text-overflow:ellipsis']
        elif ll > 1: st += ['display:-webkit-box', f'-webkit-line-clamp:{ll}', '-webkit-box-orient:vertical', 'overflow:hidden']
        st.append('flex:0 1 auto')
        return f'<div class="t" data-ll="{ll}" data-min="{n.get("minimumScaleFactor",1)}" dir="auto" style="{";".join(st)}">{html.escape(n["t"])}</div>'
    if k == 'image':
        sz = n.get('imageSize') or n.get('size') or {'width': 10, 'height': 10}
        src = n.get('src') or ''
        if src.startswith('sf:'): return f'<div style="flex:none;width:{sz["width"]}px;height:{sz["height"]}px;border-radius:50%;background:#2F6DB0"></div>'
        return f'<img src="file://{src}" style="flex:none;width:{sz["width"]}px;height:{sz["height"]}px;border-radius:{n.get("cornerRadius",0)}px;object-fit:fill">'
    d = n.get('dir', 'h')
    st = ['display:flex', 'flex-direction:' + ('row' if d == 'h' else 'column'), 'min-width:0', 'min-height:0', 'flex:0 1 auto']
    al = {'center': 'center', 'top': 'flex-start', 'bottom': 'flex-end'}[n.get('align', 'center')]
    st.append(f'align-items:{al}')
    if n.get('spacing'): st.append(f"gap:{n['spacing']}px")
    if n.get('pad'): t, l, b, r = n['pad']; st.append(f'padding:{t}px {r}px {b}px {l}px')
    sz = n.get('size'); fixed = False
    if sz:
        if sz['width']: st += [f"width:{sz['width']}px", 'flex-shrink:0']; fixed = True
        if sz['height']: st += [f"height:{sz['height']}px", 'flex-shrink:0']; fixed = True
    if fixed: st += ['overflow:hidden', 'justify-content:center']   # comme SwiftUI : contenu centré dans un cadre fixe
    if n.get('backgroundColor'): st.append(f"background:{col(n['backgroundColor'])}")
    if n.get('backgroundGradient'): st.append(f"background:{grad(n['backgroundGradient'])}")
    if n.get('cornerRadius'): st.append(f"border-radius:{n['cornerRadius']}px")
    st.append('box-sizing:border-box')
    inner = ''.join(node(c, d) for c in n['kids'])
    cls = ' class="fx"' if fixed else ''
    return f'<div{cls} style="{";".join(st)}">{inner}</div>'
def widget_html(data, ws, wh, label=''):
    w = data['tree']; t, l, b, r = w.get('pad') or [16, 16, 16, 16]
    inner = ''.join(node(c, 'v') for c in w['kids'])
    return (f'<div class="case"><div class="lab">{html.escape(label)}</div><div class="w" style="width:{ws}px;height:{wh}px;padding:{t}px {r}px {b}px {l}px;'
            f'box-sizing:border-box;background:#fff;border-radius:22px;display:flex;flex-direction:column;justify-content:center;align-items:center;overflow:hidden;'
            f'box-shadow:0 6px 24px rgba(0,0,0,.28)">{inner}</div><div class="rep"></div></div>')
CHECK = '''() => {
  // Réduit les textes qui débordent, comme minimumScaleFactor, puis liste ce qui reste coupé.
  for (const t of document.querySelectorAll('.t')) {
    const min = +t.dataset.min; const base = parseFloat(getComputedStyle(t).fontSize); let s = base;
    const over = () => t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1;
    while (min < 1 && over() && s > base * min + 0.01) { s = Math.max(base * min, s - base * 0.02); t.style.fontSize = s + 'px'; }
  }
  return [...document.querySelectorAll('.case')].map(c => {
    const out = [];
    // Texte sur une ligne : on mesure sa largeur réelle (Range), pour attraper un « Vaye… ».
    c.querySelectorAll('.t[data-ll="1"]').forEach(t => { const r = document.createRange(); r.selectNodeContents(t);
      if (r.getBoundingClientRect().width > t.clientWidth + 1 || t.scrollWidth > t.clientWidth + 1) out.push('ligne coupée : ' + t.textContent.slice(0, 30)); });
    const suite = [...c.querySelectorAll('.t')].some(t => t.textContent.startsWith('La suite'));
    c.querySelectorAll('.t').forEach(t => { if (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1) {
      if (+t.dataset.ll > 1) c.dataset.info = 'coupé exprès (« … »), le toucher ouvre tout'; else out.push('texte coupé : ' + t.textContent.slice(0, 40)); } });
    c.querySelectorAll('.fx').forEach(f => { if (f.scrollHeight > f.clientHeight + 1 || f.scrollWidth > f.clientWidth + 1) out.push('bloc trop plein (' + (f.scrollHeight - f.clientHeight) + ' pt) : ' + f.textContent.slice(0, 40)); });
    const w = c.querySelector('.w'); if (w.scrollHeight > w.clientHeight + 1) out.push('widget trop plein : ' + (w.scrollHeight - w.clientHeight) + ' pt');
    c.querySelector('.rep').textContent = out.length ? '⚠ ' + out.length + ' problème(s)' : (c.dataset.info ? '✓ ' + c.dataset.info : '✓ rien de coupé');
    c.querySelector('.rep').className = 'rep ' + (out.length ? 'ko' : 'ok');
    return out;
  });
}'''
def page(cases, cols, title):
    body = ''.join(cases)
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{FONTS}
body{{margin:0;padding:28px;background:linear-gradient(160deg,#5a0012,#d40018 30%,#ff8a00 60%,#b13cff);font-family:{SYS};width:max-content}}
h2{{color:#fff;font-size:20px;margin:0 0 18px}}.g{{display:grid;grid-template-columns:repeat({cols},max-content);gap:26px 26px;align-items:start}}
.lab{{color:#fff;font-size:14px;margin-bottom:8px;font-weight:600;max-width:360px}}.rep{{font-size:13px;margin-top:8px;color:#fff}}
.rep.ok{{color:#d6ffd9}}.rep.ko{{color:#ffe14d;font-weight:700}}</style></head><body><h2>{html.escape(title)}</h2><div class="g">{body}</div></body></html>'''
