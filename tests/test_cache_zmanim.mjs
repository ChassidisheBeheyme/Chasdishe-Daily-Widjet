// Test du pré-téléchargement : un rafraîchissement du widget, puis « Tous les horaires › ». Lancer : node tests/test_cache_zmanim.mjs '{"twoRuns":1}'
// Fait tourner le vrai script Scriptable avec de fausses API qui enregistrent l'arbre du widget.
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
const TESTS = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(TESTS, '..');
const SIZES = JSON.parse(fs.readFileSync(TESTS + '/sizes.json', 'utf8'));
const opt = JSON.parse(process.argv[2] || '{}');   // {screen, page, part, now, family, part_open}
const hex = c => c;
class Col { constructor(h, a = 1) { this.h = h; this.a = a } static dynamic(l, d) { return l } static white() { return new Col('#FFFFFF') } static black() { return new Col('#000000') } }
globalThis.Color = Col;
class F { constructor(name, size, w = 400, mono = false) { this.name = name; this.size = size; this.w = w; this.mono = mono } }
F.systemFont = s => new F(null, s); F.mediumSystemFont = s => new F(null, s, 500); F.semiboldSystemFont = s => new F(null, s, 600);
F.boldSystemFont = s => new F(null, s, 700); F.semiboldMonospacedSystemFont = s => new F(null, s, 600, true); F.regularMonospacedSystemFont = s => new F(null, s, 400, true);
globalThis.Font = F;
class Node { constructor(kind) { this.kind = kind; this.kids = []; this.dir = 'h'; this.align = 'center'; this.spacing = 0; this.pad = null; this.size = null }
  addStack() { const s = new Node('stack'); this.kids.push(s); return s }
  addText(t) { const o = { kind: 'text', t: String(t), lineLimit: 0, minimumScaleFactor: 1, align: 'left', font: new F(null, 17), textColor: null,
    rightAlignText() { this.align = 'right' }, leftAlignText() { this.align = 'left' }, centerAlignText() { this.align = 'center' } }; this.kids.push(o); return o }
  addSpacer(n) { this.kids.push({ kind: 'spacer', len: n == null ? null : n }) }
  addImage(img) { const o = { kind: 'image', src: img && img.src, size: img && img.size, imageSize: null, cornerRadius: 0, tintColor: null, applyFittingContentMode() {}, applyFillingContentMode() {} }; this.kids.push(o); return o }
  layoutVertically() { this.dir = 'v' } layoutHorizontally() { this.dir = 'h' }
  centerAlignContent() { this.align = 'center' } topAlignContent() { this.align = 'top' } bottomAlignContent() { this.align = 'bottom' }
  setPadding(t, l, b, r) { this.pad = [t, l, b, r] } }
class ListWidget extends Node { constructor() { super('widget'); this.dir = 'v' } async presentLarge() {} async presentMedium() {} }
globalThis.ListWidget = ListWidget;
globalThis.LinearGradient = class { }; globalThis.Point = class { constructor(x, y) { this.x = x; this.y = y } };
globalThis.Size = class { constructor(w, h) { this.width = w; this.height = h } };
globalThis.Rect = class { constructor(x, y, w, h) { Object.assign(this, { x, y, w, h }) } };
globalThis.SFSymbol = { named: n => ({ image: { src: 'sf:' + n, size: { width: 1, height: 1 } } }) };
const [sw, sh] = opt.screen || [390, 844];
globalThis.Device = { screenSize: () => ({ width: sw, height: sh }), screenScale: () => 3 };
globalThis.DrawContext = class { constructor() { this.size = null } drawImageInRect(img) { this.img = img } getImage() { return { src: this.img.src, size: this.size, stretched: true } } };
// Date fixe : mardi 22 décembre 2026 à 19 h (après la chkia : on est déjà mercredi 13 Tevet).
const NOW = new Date(opt.now || '2026-12-22T19:00:00');
const RD = Date;
globalThis.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(NOW.getTime()) } static now() { return NOW.getTime() } };
const ZM = [['Dawn (Alot Hashachar)', '6:52 AM'], ['Earliest Tallit and Tefillin (Misheyakir)', '7:37 AM'], ['Sunrise (Hanetz Hachamah)', '8:42 AM'],
  ['Latest Shema', '10:52 AM'], ['Latest Shacharit', '11:39 AM'], ['Midday (Chatzot Hayom)', '12:56 PM'], ['Earliest Mincha (Mincha Gedolah)', '1:23 PM'],
  ['Mincha Ketanah ("Small Mincha")', '3:01 PM'], ['Plag Hamincha', '3:42 PM'], ['Sunset (Shkiah)', '4:58 PM'], ['Nightfall (Tzeit Hakochavim)', '5:42 PM'], ['Midnight (Chatzot HaLailah)', '12:49 AM']];
const rss = u => { const d = /tdate=(\d+)\/(\d+)\/(\d+)/.exec(u); const day = +d[2]; const hd = day === 22 ? 12 : day === 23 ? 13 : 14;
  return `<hebrew_date>Tevet ${hd}, 5787</hebrew_date>` + '<title>Zmanim - Halachic Times for Paris, France</title>' + ZM.map(([n, t]) => `<item><title>${n.replace(/"/g, '&quot;')} - ${t} -- (x)</title></item>`).join('') + '<item><title>Shaah Zmanit (proportional hour) - 42:14 min. -- (x)</title></item>' };
globalThis.__ALL = []; globalThis.Request = class { constructor(u) { this.u = u; __ALL.push(u) } async loadString() { return rss(this.u) }
  async loadJSON() { if (this.u.includes('pitgamim-texte')) return JSON.parse(fs.readFileSync(REPO + '/calendrier/pitgamim-texte.json', 'utf8'));
    if (this.u.includes('shiourim')) return JSON.parse(fs.readFileSync(REPO + '/calendrier/hayom-yom-shiourim.json', 'utf8'));
    return { events: ['Parashat ' + (opt.parasha || 'Vayechi')] } }
  async loadImage() { const f = this.u.split('/').pop(); const dir = this.u.includes('paracha-ksav') ? 'paracha-ksav' : 'hebreu'; const s = SIZES[f];
    if (!s) throw new Error('no image ' + f); return { src: `${REPO}/${dir}/${f}`, size: { width: s[0], height: s[1] } } }
  async load() { const f = this.u.split('/').pop(); return { bytes: fs.readFileSync(REPO + '/polices/' + f) } } };
const files = { '/docs/OT Heilig.otf': { bytes: fs.readFileSync(REPO + '/polices-locales/OT Heilig.otf') } };
const FMX = () => ({ joinPath: (a, b) => a + '/' + b, isDirectory: () => true, createDirectory() {}, listContents: () => Object.keys(files).filter(k => k.startsWith('/docs/zmanim-cache/')).map(k => k.split('/').pop()), remove(p) { delete files[p] }, documentsDirectory: () => '/docs', fileExists: p => p in files,
  writeString(p, s) { files[p] = s }, readString: p => files[p], modificationDate: () => new RD(NOW.getTime()), readImage: p => files[p], writeImage(p, i) { files[p] = i },
  write(p, d) { files[p] = d }, read: p => ({ toBase64String: () => files[p].bytes.toString('base64') }) });
globalThis.FileManager = { local: FMX, iCloud: FMX };
const KC = { 'zmanim-paris-pitgam-seed': '12345' };
if (opt.part) KC['zmanim-paris-part'] = JSON.stringify({ page: opt.page, part: opt.part, at: NOW.getTime() });
globalThis.Keychain = { contains: k => k in KC, get: k => KC[k], set: (k, v) => { KC[k] = v }, remove: k => { delete KC[k] } };
if (opt.keychain) Object.assign(KC, opt.keychain);   // ex. un lieu enregistré
let HTML = null;
globalThis.Timer = { schedule: (ms, rep, fn) => setTimeout(fn, ms) };
globalThis.WebView = class { async loadHTML(h) { HTML = h } async present() {} async evaluateJavaScript() { return new Promise(() => {}) } };
globalThis.Script = { setWidget(w) { globalThis.__W = w }, complete() {}, name: () => 'Zmanim Paris' };
globalThis.args = { queryParameters: opt.zmanim ? { zmanim: '1' } : opt.open ? { page: String(opt.page), part: String(opt.open) } : {} };
globalThis.config = { widgetFamily: opt.family || 'large', runsInWidget: !opt.open && !opt.zmanim };
let src = fs.readFileSync(REPO + '/scriptable/Zmanim-Paris.js', 'utf8');
src = src.replace('const pageNum = pageNumberFor(now, TEXT_POOL);', `const pageNum = ${opt.page || 0} || pageNumberFor(now, TEXT_POOL);`);
await (new Function('return (async()=>{' + src + '})()'))();
const ser = n => { if (!n || typeof n !== 'object') return n; const o = {}; for (const k of Object.keys(n)) { const v = n[k]; if (typeof v === 'function') continue;
  o[k] = k === 'kids' ? v.map(ser) : (v && v.constructor && v.constructor.name === 'Node') ? ser(v) : v } return o };
const w = globalThis.__W;
if (opt.twoRuns) {
  const first = __ALL.length;
  globalThis.config = { widgetFamily: 'large', runsInWidget: false };
  globalThis.args = { queryParameters: { zmanim: '1' } };
  __ALL.length = 0; HTML = null;
  await (new Function('return (async()=>{' + src + '})()'))();
  if (opt.out) fs.writeFileSync(opt.out, HTML || '');
  console.log(JSON.stringify({ widgetLoads: first, listLoads: __ALL.length, days: (HTML.match(/"rows":\[/g) || []).length, card: /<h1>Zmanim<\/h1>/.test(HTML || ''), cached: Object.keys(files).filter(k => k.includes('zmanim-cache')).length }));
  process.exit(0);
}
console.log(JSON.stringify(opt.open || opt.zmanim ? { html: HTML } : { tree: ser(w), bg: w.backgroundColor, pad: w.pad, url: w.url }));
