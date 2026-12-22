// Zmanim Paris — widget pour l'app Scriptable (iPhone), lançable aussi depuis Raccourcis.
// Affiche : date hébraïque, paracha de la semaine, Paris, les prochains zmanim (chabad.org, liste par défaut)
// le prochain jour Chabad (berel.me/ourdays, « All Chabad days ») et la page de pitgamim du jour
// (au hasard parmi 550, sans répétition). Toucher la page l'ouvre en grand.

// ---------- Réglages ----------
const CITY = "Paris";
const LOCATION_ID = 394;                 // Paris sur chabad.org
const PAGE_COUNT = 550;
const PAGES_URL = "https://cdn.jsdelivr.net/gh/ChassidisheBeheyme/Chasdishe-Daily-Widjet@9e621e0b9164e56456228e3600b3084fa1c5b42a/hebreu/";  // pages recadrées au plus près du texte
const START = Date.UTC(2026, 11, 21) / 86400000;   // 21 décembre 2026

// ---------- Jours Chabad (berel.me/ourdays, « All Chabad days », relevé le 12 Tevet 5787) ----------
// Date civile, date hébraïque, nom du jour. Le jour commence la veille au soir, à la chkia.
const CHABAD_DAYS = [
  ["2026-12-29", "19 Tevet", "Affaire des livres : l'appel final est rejeté"],
  ["2027-01-03", "24 Tevet", "Hilloula de l'Admour Hazaken"],
  ["2027-01-07", "28 Tevet", "Anniversaire de la Rabbanit 'Hanna"],
  ["2027-01-08", "29 Tevet", "Fin du cycle du Rambam (3 chapitres par jour)"],
  ["2027-01-18", "10 Shevat", "Hilloula du Rabbi précédent et début de la direction du Rabbi"],
  ["2027-01-30", "22 Shevat", "Hilloula de la Rabbanit 'Haya Mouchka"],
  ["2027-01-31", "23 Shevat", "Congrès des Chlou'hot, autour du 22 Chevat"],
  ["2027-04-03", "25 Adar", "Anniversaire de la Rabbanit 'Haya Mouchka"],
  ["2027-04-09", "2 Nissan", "Hilloula du Rabbi Rachab"],
  ["2027-04-18", "11 Nissan", "Anniversaire du Rabbi"],
  ["2027-04-20", "13 Nissan", "Hilloula du Tséma'h Tsédek"],
  ["2027-04-25", "18 Nissan", "Brit mila du Rabbi et anniversaire de Rabbi Lévi Its'hak"],
  ["2027-05-09", "2 Iyar", "Anniversaire du Rabbi Maharach — « Lekhat'hila Ariber »"],
  ["2027-05-20", "13 Iyar", "Hilloula de Rabbi Israël Arié Leib"],
  ["2027-05-25", "18 Iyar", "« On attendait Lag Baomer toute l'année » — Hayom Yom"],
  ["2027-07-03", "28 Sivan", "Arrivée du Rabbi et de la Rabbanit aux États-Unis"],
  ["2027-07-08", "3 Tamuz", "Libération du Rabbi précédent et Guimel Tamouz"],
  ["2027-07-17", "12 Tamuz", "Libération et anniversaire du Rabbi précédent"],
  ["2027-07-18", "13 Tamuz", "Fin de la libération"],
  ["2027-08-23", "20 Av", "Hilloula de Rabbi Lévi Its'hak et fin du 9e Séfer Torah des enfants"],
  ["2027-09-13", "11 Elul", "Anniversaire de mariage du Rabbi Rachab"],
  ["2027-09-15", "13 Elul", "Anniversaire de mariage du Rabbi précédent"],
  ["2027-09-17", "15 Elul", "Anniversaire de la yéchiva Tom'hei Temimim de Loubavitch"],
  ["2027-09-20", "18 Elul", "Anniversaire du Baal Chem Tov et de l'Admour Hazaken"],
  ["2027-10-01", "29 Elul", "Anniversaire du Tséma'h Tsédek"],
  ["2027-10-07", "6 Tishrei", "Hilloula de la Rabbanit 'Hanna"],
  ["2027-10-14", "13 Tishrei", "Hilloula du Rabbi Maharach"],
  ["2027-11-20", "20 Cheshvan", "Anniversaire du Rabbi Rachab"],
  ["2027-11-25", "25 Cheshvan", "Affaire des livres : l'appel est rejeté"],
  ["2027-11-28", "28 Cheshvan", "Congrès mondial des Chlou'him, autour du Chabbat Mevar'him Kislev"],
  ["2027-12-01", "1 Kislev", "Le Rabbi rentre chez lui après sa crise cardiaque"],
  ["2027-12-02", "2 Kislev", "Affaire des livres : les livres reviennent au 770"],
  ["2027-12-09", "9 Kislev", "Anniversaire et hilloula de l'Admour Haemtsahi"],
  ["2027-12-10", "10 Kislev", "Libération de l'Admour Haemtsahi"],
  ["2027-12-12", "12 Kislev", "Rechima spéciale : le Rabbi, « la lumière » de la maison du Rabbi précédent"],
  ["2027-12-13", "13 Kislev", "Affaire des livres : le Rabbi est dispensé de témoigner"],
  ["2027-12-14", "14 Kislev", "Anniversaire de mariage du Rabbi et de la Rabbanit"],
  ["2027-12-19", "19 Kislev", "Roch Hachana de la 'Hassidout"],
  ["2027-12-20", "20 Kislev", "Deuxième jour de la Délivrance"],
  ["2028-01-04", "5 Tevet", "Didan Notsa'h — 40 ans"],
  ["2029-09-10", "1 Tishrei", "Prochaine année Hakhel — commence à Roch Hachana"],
];

// ---------- Couleurs ----------
const BG = Color.dynamic(new Color("#FFFFFF"), new Color("#1C1C1E"));
const INK = Color.dynamic(new Color("#111111"), new Color("#F2F2F2"));
const GRAY = Color.dynamic(new Color("#111111", 0.7), new Color("#F2F2F2", 0.7));
const BLUE = Color.dynamic(new Color("#2F6DB0"), new Color("#6AAEF2"));
const CARD = Color.dynamic(new Color("#F2F2F7"), new Color("#2C2C2E"));   // fond des shiourim

// ---------- Noms des zmanim ----------
const NAMES = [
  [/Dawn/, "Alot Hashachar", "Alot"], [/Misheyakir/, "Misheyakir", "Talit"], [/Sunrise/, "Hanetz Hachamah", "Hanetz"],
  [/Shema/, "Sof Zman Shema", "Shema"], [/Shacharit/, "Sof Zman Tefillah", "Tefillah"], [/Midday/, "Chatzot Hayom", "Chatzot"],
  [/Gedol/, "Mincha Gedolah", "Mincha G."], [/Ketan/, "Mincha Ketanah", "Mincha K."], [/Plag/, "Plag Hamincha", "Plag"],
  [/Sunset/, "Shkiah", "Shkiah"], [/Nightfall/, "Tzeit Hakochavim", "Tzeit"], [/Midnight/, "Chatzot HaLailah", "Chatzot L."],
];

// ---------- Outils ----------
const pad = n => String(n).padStart(2, "0");
const dayNumber = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const hm = d => pad(d.getHours()) + ":" + pad(d.getMinutes());

// Ordre mélangé des 550 pages, propre à chaque iPhone : chaque page revient une seule fois par cycle de 550 jours.
function pageOrder() {
  // Graine propre à chaque iPhone : tirée au hasard au premier lancement, puis gardée dans le trousseau.
  // Chacun a donc son propre ordre de pages, toujours sans répétition.
  const KEY = "zmanim-paris-pitgam-seed";
  let seed = Keychain.contains(KEY) ? Number(Keychain.get(KEY)) : NaN;
  if (!Number.isFinite(seed)) { seed = Math.floor(Math.random() * 2147483647); Keychain.set(KEY, String(seed)); }
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = Array.from({ length: PAGE_COUNT }, (_, i) => i + 1);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function pageNumberFor(date) {
  const i = ((dayNumber(date) - START) % PAGE_COUNT + PAGE_COUNT) % PAGE_COUNT;
  return pageOrder()[i];
}
function pageUrlFor(date) {
  return PAGES_URL + String(pageNumberFor(date)).padStart(3, "0") + ".png";
}

// Zmanim et date hébraïque d'un jour, depuis le flux RSS de chabad.org.
async function zmanimFor(date) {
  const url = `https://www.chabad.org/tools/rss/zmanim.xml?locationId=${LOCATION_ID}&locationType=1&tdate=${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
  const xml = await new Request(url).loadString();
  const zm = [];
  const re = /<title>([^<]+?) - (\d{1,2}):(\d{2}) (AM|PM) -- /g;
  let m;
  while ((m = re.exec(xml))) {
    const name = NAMES.find(x => x[0].test(m[1]));
    if (!name) continue;
    const h = +m[2] % 12 + (m[4] === "PM" ? 12 : 0);
    let at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, +m[3]);
    if (/Midnight/.test(m[1]) && h < 12) at = new Date(at.getTime() + 86400000);
    zm.push({ n: name[1], s: name[2], at });
  }
  const hd = /<hebrew_date>\s*([^<,]+?) (\d+), (\d+)\s*<\/hebrew_date>/.exec(xml);
  return { zm, heb: hd ? `${hd[2]} ${hd[1]} ${hd[3]}` : "", hMonth: hd ? hd[1].trim() : "", hDay: hd ? +hd[2] : 0, hYear: hd ? +hd[3] : 0 };
}

// Paracha de la semaine, depuis hebcal.com (le mot après « Parashat »).
async function parashaFor(date) {
  const url = `https://www.hebcal.com/converter?cfg=json&date=${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}&g2h=1&strict=1`;
  const j = await new Request(url).loadJSON();
  const ev = (j.events || []).find(e => /^Parashat /.test(e));
  return ev ? ev.replace(/^Parashat /, "") : "";
}

// Shiourim du Hayom Yom (חומש, תהלים, תניא) du jour, depuis le dossier calendrier/ du dépôt.
// Le fichier est gardé sur l'iPhone et relu au plus une fois par semaine : le widget marche aussi hors ligne.
const SHIURIM_URL = "https://raw.githubusercontent.com/ChassidisheBeheyme/Chasdishe-Daily-Widjet/main/calendrier/hayom-yom-shiourim.json";
const MONTH_KEYS = [
  [/^tish/, "Tishrei"], [/^(mar)?ch?eshvan|^heshvan/, "Cheshvan"], [/^kislev/, "Kislev"], [/^teve[ts]/, "Tevet"],
  [/^sh'?vat|^shevat/, "Shevat"], [/^adar (i|1)$/, "Adar I"], [/^adar( ii| 2)?$/, "Adar II"], [/^nis+an/, "Nissan"],
  [/^iy+ar/, "Iyar"], [/^sivan/, "Sivan"], [/^tam+uz/, "Tammuz"], [/^(menachem )?av$/, "Av"], [/^elul/, "Elul"],
];
async function shiurimFor(month, day) {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), "hayom-yom-shiourim.json");
  let data = null;
  const fresh = fm.fileExists(path) && (Date.now() - fm.modificationDate(path).getTime()) < 7 * 86400000;
  if (fresh) { try { data = JSON.parse(fm.readString(path)); } catch (e) {} }
  if (!data) {
    try { data = await new Request(SHIURIM_URL).loadJSON(); fm.writeString(path, JSON.stringify(data)); }
    catch (e) { if (fm.fileExists(path)) { try { data = JSON.parse(fm.readString(path)); } catch (e2) {} } }
  }
  if (!data || !month) return null;
  const m = (MONTH_KEYS.find(([re]) => re.test(month.toLowerCase())) || [])[1];
  if (!m) return null;
  return data[`${m} ${day}`] || (m === "Cheshvan" && day === 30 ? data["Cheshvan 29"] : null);
}

// Texte des pages de pitgamim (calendrier/pitgamim-texte.json : « 001 » → [{ l: lettre, t: texte, s: source }]).
// Quand la page du jour a son texte, le widget l'écrit en vrai texte, à la taille qui remplit la place ;
// sinon il montre l'image de la page, comme avant. Gardé sur l'iPhone, relu au plus une fois par semaine.
const TEXT_URL = "https://raw.githubusercontent.com/ChassidisheBeheyme/Chasdishe-Daily-Widjet/main/calendrier/pitgamim-texte.json";
async function pageTextFor(n) {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), "pitgamim-texte.json");
  let data = null;
  const fresh = fm.fileExists(path) && (Date.now() - fm.modificationDate(path).getTime()) < 7 * 86400000;
  if (fresh) { try { data = JSON.parse(fm.readString(path)); } catch (e) {} }
  if (!data) {
    try { data = await new Request(TEXT_URL).loadJSON(); fm.writeString(path, JSON.stringify(data)); }
    catch (e) { if (fm.fileExists(path)) { try { data = JSON.parse(fm.readString(path)); } catch (e2) {} } }
  }
  const items = data && data[String(n).padStart(3, "0")];
  return Array.isArray(items) && items.length ? items : null;
}

// Paracha en hébreu (comme dans le Hayom Yom) et montée du jour : le חומש est calculé pour l'année en cours,
// parce que les PDF du Hayom Yom suivent le calendrier d'une ancienne année (tav-shin-gimel).
const PARASHA_HE = {
  "Bereshit": "בראשית", "Noach": "נח", "Lech-Lecha": "לך לך", "Vayera": "וירא", "Chayei Sara": "חיי שרה", "Toldot": "תולדות",
  "Vayetzei": "ויצא", "Vayishlach": "וישלח", "Vayeshev": "וישב", "Miketz": "מקץ", "Vayigash": "ויגש", "Vayechi": "ויחי",
  "Shemot": "שמות", "Vaera": "וארא", "Bo": "בא", "Beshalach": "בשלח", "Yitro": "יתרו", "Mishpatim": "משפטים",
  "Terumah": "תרומה", "Tetzaveh": "תצוה", "Ki Tisa": "תשא", "Vayakhel": "ויקהל", "Pekudei": "פקודי",
  "Vayikra": "ויקרא", "Tzav": "צו", "Shmini": "שמיני", "Tazria": "תזריע", "Metzora": "מצורע", "Achrei Mot": "אחרי מות",
  "Kedoshim": "קדושים", "Emor": "אמור", "Behar": "בהר", "Bechukotai": "בחוקותי",
  "Bamidbar": "במדבר", "Nasso": "נשא", "Beha'alotcha": "בהעלותך", "Sh'lach": "שלח", "Korach": "קרח", "Chukat": "חוקת",
  "Balak": "בלק", "Pinchas": "פנחס", "Matot": "מטות", "Masei": "מסעי",
  "Devarim": "דברים", "Vaetchanan": "ואתחנן", "Eikev": "עקב", "Re'eh": "ראה", "Shoftim": "שופטים", "Ki Teitzei": "תצא",
  "Ki Tavo": "תבוא", "Nitzavim": "נצבים", "Vayeilech": "וילך", "Ha'azinu": "האזינו", "Vezot Haberakhah": "ברכה",
};
const COMBINED = ["Vayakhel-Pekudei", "Tazria-Metzora", "Achrei Mot-Kedoshim", "Behar-Bechukotai", "Chukat-Balak", "Matot-Masei", "Nitzavim-Vayeilech"];
// Dimanche → פרשה ראשונה, lundi → שני … Chabbat → שביעי.
const ALIYAH = ["פרשה ראשונה", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי"];
function parashaHe(name) {
  if (!name) return "";
  name = name.replace(/[’‘`]/g, "'");               // hebcal écrit Beha’alotcha avec une apostrophe courbe
  if (PARASHA_HE[name]) return PARASHA_HE[name];
  if (COMBINED.includes(name)) return name.split("-").map(n => PARASHA_HE[n] || n).join("-");
  return "";
}
function chumashFor(name, weekday) {
  const he = parashaHe(name);
  return he ? `${he}, ${ALIYAH[weekday]} עם פירש"י.` : "";
}

// Date hébraïque en lettres : « יום רביעי, י״ג טבת ה׳תשפ״ז ».
const HEB_MONTH = { "Tishrei": "תשרי", "Cheshvan": "חשון", "Kislev": "כסלו", "Tevet": "טבת", "Shevat": "שבט", "Adar I": "אדר א׳",
  "Adar II": "אדר ב׳", "Nissan": "ניסן", "Iyar": "אייר", "Sivan": "סיון", "Tammuz": "תמוז", "Av": "אב", "Elul": "אלול" };
const WEEKDAY_HE = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "שבת קודש"];
function gematria(n) {
  const L = [[400, "ת"], [300, "ש"], [200, "ר"], [100, "ק"], [90, "צ"], [80, "פ"], [70, "ע"], [60, "ס"], [50, "נ"], [40, "מ"],
    [30, "ל"], [20, "כ"], [10, "י"], [9, "ט"], [8, "ח"], [7, "ז"], [6, "ו"], [5, "ה"], [4, "ד"], [3, "ג"], [2, "ב"], [1, "א"]];
  let s = "";
  while (n >= 400) { s += "ת"; n -= 400; }
  if (n === 15) s += "טו"; else if (n === 16) s += "טז";
  else for (const [v, l] of L) while (n >= v) { s += l; n -= v; }
  return s.length === 1 ? s + "׳" : s.slice(0, -1) + "״" + s.slice(-1);
}
function hebDateLetters(month, day, year, weekday) {
  const m = (MONTH_KEYS.find(([re]) => re.test((month || "").toLowerCase())) || [])[1];
  const mon = m === "Adar II" && /^adar$/i.test(month) ? "אדר" : HEB_MONTH[m];
  if (!mon || !day) return "";
  const y = year ? `${gematria(Math.floor(year / 1000))}${gematria(year % 1000)}` : "";
  return `${WEEKDAY_HE[weekday]}, ${gematria(day)} ${mon}${y ? " " + y : ""}`;
}

// ---------- Données ----------
const now = new Date();
const [d0, d1] = await Promise.all([zmanimFor(now), zmanimFor(addDays(now, 1))]);
const sunset = d0.zm.find(z => z.n === "Shkiah");
// Après la chkia, on est déjà dans le jour hébreu suivant : mardi soir, c'est déjà mercredi (יום רביעי).
const afterShkia = !!(sunset && now >= sunset.at);
const effDate = afterShkia ? addDays(now, 1) : now;
const parasha = await parashaFor(effDate);
const hebDay = afterShkia ? d1 : d0;
const hebDate = hebDay.heb;
const hebDateHe = hebDateLetters(hebDay.hMonth, hebDay.hDay, hebDay.hYear, effDate.getDay());
let shiurim = null;
try { shiurim = await shiurimFor(hebDay.hMonth, hebDay.hDay); } catch (e) {}
// Le חומש du jour : paracha de la semaine et montée du jour de la semaine (s'il n'y a pas de paracha cette
// semaine, par exemple pendant une fête, on garde le texte du Hayom Yom).
if (shiurim) { const c = chumashFor(parasha, effDate.getDay()); if (c) shiurim = { ...shiurim, chumash: c }; }
const upcoming = [...d0.zm, ...d1.zm].sort((a, b) => a.at - b.at).filter(z => z.at > now);
// Prochain jour Chabad : après la chkia, le jour hébreu de demain a déjà commencé.
const today = dayNumber(sunset && now >= sunset.at ? addDays(now, 1) : now);
const nextDay = CHABAD_DAYS.map(([iso, heb, name]) => {
  const [y, m, d] = iso.split("-").map(Number);
  return { heb, name, left: Date.UTC(y, m - 1, d) / 86400000 - today };
}).find(e => e.left >= 0);
const whenText = e => e.left === 0 ? "Aujourd'hui" : e.left === 1 ? "Demain" : `J-${e.left}`;
const pageNum = pageNumberFor(now);
const pageUrl = pageUrlFor(now);
let pageText = null;
try { pageText = await pageTextFor(pageNum); } catch (e) {}
// Partie affichée : celle que l'on a touchée (gardée 6 heures, pour la même page), sinon celle de l'heure.
const PART_KEY = "zmanim-paris-part";
const params = (typeof args !== "undefined" && args.queryParameters) || {};
if (params.part) Keychain.set(PART_KEY, JSON.stringify({ page: Number(params.page || pageNum), part: Number(params.part), at: Date.now() }));
let ACTIVE = 1;
if (pageText) {
  const n = pageText.length;
  ACTIVE = Math.min(n, Math.floor(now.getHours() * n / 24) + 1);
  try {
    const c = Keychain.contains(PART_KEY) ? JSON.parse(Keychain.get(PART_KEY)) : null;
    if (c && c.page === pageNum && Date.now() - c.at < 6 * 3600000 && c.part >= 1 && c.part <= n) ACTIVE = c.part;
  } catch (e) {}
}
const partUrl = i => `scriptable:///run/${encodeURIComponent(Script.name())}?page=${pageNum}&part=${i}`;
// Ouvert en touchant un bouton ou le pitgam : on montre tous les pitgamim de la page, en grand, celui choisi en premier.
if (params.part && pageText && !config.runsInWidget) {
  const esc = x => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const order = pageText.map((it, i) => ({ ...it, i: i + 1 }));
  const html = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{font:20px/1.5 -apple-system,sans-serif;margin:0;padding:24px 20px 40px;background:#fff;color:#111}
@media(prefers-color-scheme:dark){body{background:#1c1c1e;color:#f2f2f2}.p{background:#2c2c2e}}
h1{font-size:15px;color:#2F6DB0;margin:0 0 16px;font-weight:600}.p{background:#F2F2F7;border-radius:14px;padding:16px 18px;margin-bottom:14px}
.on{outline:2px solid #2F6DB0}.l{color:#2F6DB0;font-weight:700}.s{color:#888;font-size:15px;margin-top:8px}
a{display:block;text-align:center;color:#2F6DB0;font-size:16px;margin-top:20px;text-decoration:none}</style></head><body>
<h1>פתגמים · עמוד ${pageNum}</h1>${order.map(it => `<div class="p${it.i === Number(params.part) ? " on" : ""}" id="p${it.i}"><span class="l">${esc(it.l)}.</span> ${esc(it.t).replace(/\n/g, "<br>")}${it.s ? `<div class="s">${esc(it.s)}</div>` : ""}</div>`).join("")}
<a href="${pageUrl}">Voir la page du livre</a>
<script>document.getElementById("p${Number(params.part)}").scrollIntoView({block:"center"})</script></body></html>`;
  const wv = new WebView(); await wv.loadHTML(html); await wv.present(true);
  Script.complete();
  return;
}
// Le titre « פרשת … » écrit en Ksav Chabad (police de Levi Chyrek, OTZAR Fonts) : une image par paracha dans
// le dossier paracha-ksav/ (la police elle-même n'est pas publiée). Gardée sur l'iPhone après le 1er chargement.
async function parashaKsav(name) {
  if (!name) return null;
  const slug = name.replace(/[’‘`]/g, "'").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const fm = FileManager.local(), path = fm.joinPath(fm.documentsDirectory(), `zmanim-ksav-${slug}.png`);
  try { if (fm.fileExists(path)) return fm.readImage(path); } catch (e) {}
  try {
    const img = await new Request(`https://raw.githubusercontent.com/ChassidisheBeheyme/Chasdishe-Daily-Widjet/main/paracha-ksav/${slug}.png`).loadImage();
    try { fm.writeImage(path, img); } catch (e) {}
    return img;
  } catch (e) { return null; }
}
const ksavImg = await parashaKsav(parasha);
let pageImg = null;
try { pageImg = await new Request(pageUrl).loadImage(); } catch (e) {}

// ---------- Widget ----------
const family = config.widgetFamily || "large";
// Taille réelle du widget selon l'iPhone (en points), pour donner à la page toute la place qui reste.
function widgetSize(fam) {
  const sw = Math.round(Math.min(Device.screenSize().width, Device.screenSize().height));
  const t = sw >= 428 ? [170, 364, 382] : sw >= 414 ? [169, 360, 379] : sw >= 390 ? [158, 338, 354] : sw >= 375 ? [155, 329, 345] : [141, 292, 311];
  return fam === "medium" ? new Size(t[1], t[0]) : fam === "small" ? new Size(t[0], t[0]) : new Size(t[1], t[2]);
}
const WS = widgetSize(family);
const PAD = 12;
const w = new ListWidget();
w.backgroundColor = BG;
w.setPadding(PAD, PAD + 4, PAD, PAD);

function text(stack, s, size, weight = "regular", color = INK) {
  const t = stack.addText(s);
  t.font = weight === "medium" ? Font.mediumSystemFont(size) : weight === "semibold" ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  t.textColor = color; t.lineLimit = 1; t.minimumScaleFactor = 0.6;
  return t;
}
// Prochain jour Chabad, en haut à gauche : pastille bleue « J-10 · 24 Tevet », puis le nom du jour
// (à côté de la pastille, ou en dessous si nameBelow).
function chabadBadge(stack, size, nameBelow, nameLines = 1) {
  if (!nextDay) return;
  const box = stack.addStack(); box.layoutVertically(); box.spacing = 2;
  const r = box.addStack(); r.centerAlignContent();
  const pill = r.addStack(); pill.cornerRadius = 7; pill.setPadding(3, 8, 3, 8);
  const g = new LinearGradient(); g.colors = [new Color("#2F6DB0"), new Color("#6A4FD1")]; g.locations = [0, 1];
  g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); pill.backgroundGradient = g;
  text(pill, `${whenText(nextDay)} · ${nextDay.heb}`, size, "semibold", Color.white());
  const line = nameBelow ? box.addStack() : r;
  if (!nameBelow) line.addSpacer(6);
  const t = text(line, nextDay.name, size, "regular", GRAY); t.minimumScaleFactor = nameLines > 1 ? 0.8 : 0.5;
  t.lineLimit = nameLines;
}
// Shiourim du jour, en hébreu, sous la paracha, sur toute la largeur : le texte est écrit en entier
// (2 lignes si besoin, jamais coupé). Juste une info, rien à toucher.
const shiurimLines = () => shiurim ? [["חומש", shiurim.chumash], ["תהלים", shiurim.tehilim], ["תניא", shiurim.tanya]]
  .filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`) : [];
// Nombre de lignes à l'écran : environ 0,5 × la taille de la police par lettre.
const linesNeeded = (str, size, width) => Math.min(2, Math.ceil(str.length * size * 0.5 / width));
const shiurimParts = () => shiurim ? [["חומש", shiurim.chumash], ["תהלים", shiurim.tehilim], ["תניא", shiurim.tanya]]
  .filter(([, v]) => v) : [];
// Shiourim, alignés à droite comme l'hébreu : le nom en bleu (חומש, תהלים, תניא), puis le texte en entier à sa
// gauche (jusqu'à 3 lignes). Le nom prend sa largeur naturelle : il n'est jamais coupé.
const LABEL_W = size => Math.ceil(size * 0.62 * 5);  // largeur de la colonne des noms
function shiurimRows(stack, size, width) {
  const L = shiurimParts(); if (!L.length) return;
  const box = stack.addStack(); box.layoutVertically(); box.spacing = 3; box.size = new Size(width, 0);
  L.forEach(([k, v]) => {
    const r = box.addStack(); r.topAlignContent(); r.addSpacer();
    const t = r.addText(v); t.font = Font.systemFont(size); t.textColor = GRAY;
    t.lineLimit = 3; t.minimumScaleFactor = 0.9; t.rightAlignText();
    r.addSpacer(5);
    // Le nom (חומש, תהלים, תניא) a sa propre colonne, assez large : il n'est jamais coupé.
    const lb = r.addStack(); lb.size = new Size(Math.ceil(size * 0.62 * 5), 0); lb.addSpacer();
    const l = lb.addText(k); l.font = Font.semiboldSystemFont(size); l.textColor = BLUE; l.lineLimit = 1;
  });
}
function shiurimHeight(size, width) {
  const L = shiurimParts(); if (!L.length) return 0;
  const tw = width - LABEL_W(size) - 5;
  return L.reduce((h, [, v]) => h + Math.min(3, Math.ceil(v.length * size * 0.5 / tw)) * size * 1.25, 0) + (L.length - 1) * 3;
}
function zmanRow(stack, z, first, short, nameWidth, size = 15, timeWidth = 0) {
  const r = stack.addStack(); r.centerAlignContent();
  const n = r.addStack(); if (nameWidth) n.size = new Size(nameWidth, 0);
  const nt = text(n, short ? z.s : z.n, size, "regular", GRAY); nt.minimumScaleFactor = 0.75; n.addSpacer();
  r.addSpacer(timeWidth ? 4 : 6);
  // L'heure a sa propre colonne de largeur fixe : elle n'est jamais coupée (« 00:… »).
  const c = timeWidth ? r.addStack() : r; if (timeWidth) { c.size = new Size(timeWidth, 0); c.addSpacer(); }
  const t = c.addText(hm(z.at)); t.textColor = INK; t.lineLimit = 1; t.minimumScaleFactor = 0.7;
  t.font = first ? Font.semiboldMonospacedSystemFont(size) : Font.regularMonospacedSystemFont(size);
}
// Taille de l'image : exactement la forme de la page, la plus grande qui tient dans la place.
function fitSize(img, maxW, maxH) {
  const a = img.size.width / img.size.height;
  const wd = Math.min(maxW, maxH * a);
  return new Size(Math.floor(wd), Math.floor(wd / a));
}
function addPage(stack, maxW, maxH, stretchMax = 1) {
  if (!pageImg) return;
  let sz = fitSize(pageImg, maxW, maxH), src = pageImg;
  // Page haute : elle est limitée par la hauteur et laisserait de grands côtés vides. On l'élargit un peu
  // (25 % au plus, le texte reste lisible) pour mieux remplir la largeur.
  const k = Math.min(stretchMax, maxW / sz.width);
  if (k > 1.02) {
    const nw = Math.floor(sz.width * k), sc = Device.screenScale();
    const c = new DrawContext(); c.size = new Size(Math.round(nw * sc), Math.round(sz.height * sc));
    c.opaque = false; c.respectScreenScale = false;
    c.drawImageInRect(pageImg, new Rect(0, 0, c.size.width, c.size.height));
    src = c.getImage(); sz = new Size(nw, sz.height);
  }
  const img = stack.addImage(src); img.imageSize = sz; img.cornerRadius = 5;
}

if (family === "small") {
  const col = w.addStack(); col.layoutVertically();
  chabadBadge(col, 10, true); col.addSpacer(3);
  text(col, hebDate, 13); text(col, parasha || "—", 26, "medium"); text(col, CITY, 13, "regular", BLUE);
  col.addSpacer();
  upcoming.slice(0, 2).forEach((z, i) => zmanRow(col, z, i === 0, true, 70, 13));
} else if (family === "large" || family === "extraLarge") {
  // Tout est calculé d'après la taille du widget sur cet iPhone : polices, colonnes, page.
  // K = 1 sur un grand iPhone (widget de 364 points de large), plus petit sur les petits écrans.
  const K = WS.width / 364, F = n => Math.round(n * K * 2) / 2;
  const W = WS.width - 2 * PAD - 12;               // marge de sécurité : rien ne touche le bord droit
  const ZS = F(14), TIME_W = Math.ceil(ZS * 3.3), RIGHT_W = Math.round(W * 0.55), LEFT_W = W - RIGHT_W - 6;
  // En-tête : 1re ligne sur toute la largeur (date, date en hébreu avec le jour, la ville à droite),
  // puis la paracha à gauche et les 3 zmanim à droite.
  const ROW1 = Math.ceil(F(13) * 1.35), GAP = 5, AVAIL = WS.height - 2 * PAD;
  // Guide Apple des widgets : texte de 11 points au moins, coins intérieurs accordés à ceux du widget.
  const MIN = 11, R = Math.round(11 * K);
  const S = n => Math.max(MIN, F(n));
  // La page garde sa forme. Elle est posée sur un fond gris arrondi ; la place qui reste va aux infos.
  const MAT = Math.round(6 * K);
  const pageNat = pageImg ? (W - 2 * MAT) * pageImg.size.height / pageImg.size.width + 2 * MAT : 0;
  const ZSP = Math.round(3 * K), ZROW = ZS * 1.3;
  const pHe = parashaHe(parasha);
  // Carte grise : à gauche le prochain jour Chabad (sous la paracha), à droite les shiourim (sous les zmanim).
  const CP = Math.round(9 * K), CL = LEFT_W - CP, CR = W - 2 * CP - CL - 6;
  const plan = (nZ, ss, bs) => {
    const zH = nZ * ZROW + (nZ - 1) * ZSP;
    const HE = S(15);
    const leftMin = F(28) * 1.2 + (pHe ? HE * 2.4 : 0);
    const PS = Math.max(F(28), Math.min(F(36), Math.floor((zH - (pHe ? HE * 2.4 : 0)) / 1.2)));
    const block = Math.ceil(Math.max(zH, PS * 1.2 + (pHe ? HE * 2.4 : 0), leftMin)) + 2;
    const nl = nextDay ? Math.min(3, Math.ceil(nextDay.name.length * bs * 0.5 / CL)) : 0;
    const dayH = nextDay ? Math.round(20 * K) + 3 + nl * bs * 1.25 : 0;
    const shi = shiurimHeight(ss, CR);
    const card = (shi || dayH) ? Math.ceil(Math.max(shi, dayH)) + 2 * CP : 0;
    const info = ROW1 + GAP + block + (card ? GAP + card : 0);
    return { nZ, ss, bs, HE, PS, block, nl, card, info };
  };
  const plans = [];
  [4, 3].forEach(nZ => [15, 14, 13.5, 13, 12.5, 12].forEach(n => plans.push(plan(nZ, S(n), S(n - 0.5)))));
  plans.push(plan(3, MIN, MIN));
  // Page en texte : pour chaque mise en page de l'en-tête et chaque taille (16 à 11 points), on compte combien
  // de pitgamim entiers tiennent. On garde le plus de pitgamim, puis la plus grande taille, puis l'en-tête le plus riche.
  const SP = Math.round(8 * K);                      // marge intérieure de la feuille
  const PIT_MIN = 11;                                // plus petite taille du texte des pitgamim
  const TW = W - 2 * MAT - 2 * SP;                   // largeur du texte
  // Nombre de lignes : on place les mots un à un (environ 0,48 × la taille par lettre, espace compris).
  const textLines = (str, size, width) => String(str).split("\n").reduce((n, para) => {
    let lines = 1, x = 0; const cw = size * 0.48;
    for (const word of para.split(" ")) { const ww = (word.length + 1) * cw; if (x && x + ww > width) { lines++; x = 0; } x += ww; }
    return n + lines;
  }, 0);
  const LH = 1.22;                                    // hauteur d'une ligne, en fois la taille
  const pitH = (it, ts) => {
    const ss = Math.max(Math.min(MIN, ts), ts - 2), lw = Math.ceil(ts * 1.4);
    return textLines(it.t, ts, TW - lw - 4) * ts * LH + (it.s ? textLines(it.s, ss, TW) * ss * LH : 0);
  };
  let L = null, TXT = null, items = null;
  const SEG = pageText && pageText.length > 1 ? Math.round(20 * K) + Math.round(6 * K) : 0;   // rangée des boutons א ב ג
  if (pageText) {
    // Un seul pitgam à la fois : celui que l'on a touché (bouton א, ב, ג), sinon celui de l'heure.
    items = [pageText[ACTIVE - 1]];
    let best = null;
    plans.forEach((p, pi) => {
      const box = AVAIL - p.info - GAP - 2 * MAT - 2 * SP - SEG - 4;   // 4 points de marge de sécurité
      for (let ts = S(17); ts >= PIT_MIN; ts -= 0.5) {
        const k = pitH(items[0], ts) <= box ? 1 : 0;
        const key = [k, ts, -pi];
        if (!best || key[0] > best.key[0] || (key[0] === best.key[0] && (key[1] > best.key[1] || (key[1] === best.key[1] && key[2] > best.key[2]))))
          best = { key, p, ts, k, box };
        if (k) break;                             // il tient : inutile d'essayer plus petit pour cet en-tête
      }
    });
    // Même en 11 points il ne tient pas : en-tête le plus compact, et toucher le pitgam l'ouvre en entier.
    if (!best.key[0]) { const p = plans[plans.length - 1]; best = { key: [0, PIT_MIN, 0], p, ts: PIT_MIN, k: 0, box: AVAIL - p.info - GAP - 2 * MAT - 2 * SP - SEG }; }
    L = best.p; TXT = best;
  }
  if (!L) L = plans.find(p => p.info + GAP + pageNat <= AVAIL) || plans[plans.length - 1];
  const pageH = TXT ? AVAIL - L.info - GAP : Math.max(40, Math.min(pageNat || AVAIL, AVAIL - L.info - GAP));
  // Ce qui reste (quelques points) est réparti entre les blocs, pas autour de la page.
  const extra = Math.max(0, Math.floor((AVAIL - L.info - GAP - pageH) / 3));

  const r1 = w.addStack(); r1.size = new Size(W, ROW1); r1.centerAlignContent();
  text(r1, hebDate, F(13), "medium"); r1.addSpacer(8);
  if (hebDateHe) { const he = text(r1, hebDateHe, S(12.5), "regular", GRAY); he.minimumScaleFactor = 0.85; }
  r1.addSpacer();
  const pin = r1.addImage(SFSymbol.named("mappin.circle.fill").image); pin.imageSize = new Size(F(12), F(12)); pin.tintColor = BLUE;
  r1.addSpacer(3); text(r1, CITY, S(12.5), "semibold", BLUE);
  w.addSpacer(GAP + extra);
  // Paracha (en lettres latines, puis en hébreu) à gauche, centrée en hauteur ; les zmanim à droite.
  const top = w.addStack(); top.size = new Size(W, L.block); top.centerAlignContent();
  const left = top.addStack(); left.layoutVertically(); left.size = new Size(LEFT_W, L.block);
  left.addSpacer();
  const l2 = left.addStack(); const pt = text(l2, parasha || "—", L.PS, "semibold"); pt.minimumScaleFactor = 0.55; l2.addSpacer();
  if (pHe) {
    const l3 = left.addStack(); l3.size = new Size(LEFT_W, 0);
    if (ksavImg) {
      // Titre en Ksav Chabad : les images sont dessinées à 150 px par corps de police, donc toutes les paracha
      // ont la même taille de lettres (un peu plus petites si le nom est trop long pour la colonne).
      let sc = L.HE * 1.75 / 150;
      sc = Math.min(sc, LEFT_W / ksavImg.size.width);
      const ki = l3.addImage(ksavImg); ki.imageSize = new Size(Math.floor(ksavImg.size.width * sc), Math.floor(ksavImg.size.height * sc));
      ki.tintColor = BLUE;
    } else { const h = text(l3, `פרשת ${pHe}`, L.HE, "semibold", BLUE); h.minimumScaleFactor = 0.7; }
    l3.addSpacer();
  }
  left.addSpacer();
  top.addSpacer(6);
  const right = top.addStack(); right.layoutVertically(); right.size = new Size(RIGHT_W, L.block);
  right.addSpacer();
  const zb = right.addStack(); zb.layoutVertically(); zb.spacing = ZSP;
  upcoming.slice(0, L.nZ).forEach((z, i) => zmanRow(zb, z, i === 0, false, RIGHT_W - TIME_W - 4, ZS, TIME_W));
  right.addSpacer();
  if (L.card) {
    w.addSpacer(GAP + extra);
    const card = w.addStack(); card.size = new Size(W, L.card); card.centerAlignContent();
    card.backgroundColor = CARD; card.cornerRadius = R; card.setPadding(CP, CP, CP, CP);
    const cl = card.addStack(); cl.layoutVertically(); cl.size = new Size(CL, 0);
    if (nextDay) chabadBadge(cl, L.bs, true, L.nl);
    card.addSpacer(3);
    const sep = card.addStack(); sep.size = new Size(1, L.card - 2 * CP - 4); sep.backgroundColor = Color.dynamic(new Color("#000000", 0.08), new Color("#FFFFFF", 0.12));
    card.addSpacer(2);
    shiurimRows(card, L.ss, CR);
  }
  w.addSpacer(GAP + extra);
  const row = w.addStack(); row.size = new Size(W, pageH); row.centerAlignContent();
  if (pageImg) {
    // Fond de la page : un dégradé doux bleu-violet, aux couleurs de la pastille du jour Chabad.
    const g = new LinearGradient(); g.locations = [0, 1];
    g.colors = [Color.dynamic(new Color("#E6EEF9"), new Color("#1D2633")), Color.dynamic(new Color("#EEE7FA"), new Color("#261F35"))];
    g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1);
    row.backgroundGradient = g; row.cornerRadius = R;
  }
  if (TXT) {
    // La page en vrai texte, sur une feuille blanche posée sur le même fond que l'image.
    if (!pageImg) { const g = new LinearGradient(); g.locations = [0, 1];
      g.colors = [Color.dynamic(new Color("#E6EEF9"), new Color("#1D2633")), Color.dynamic(new Color("#EEE7FA"), new Color("#261F35"))];
      g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); row.backgroundGradient = g; row.cornerRadius = R; }
    row.setPadding(MAT, MAT, MAT, MAT);
    const sheet = row.addStack(); sheet.layoutVertically(); sheet.size = new Size(W - 2 * MAT, pageH - 2 * MAT);
    sheet.backgroundColor = BG; sheet.cornerRadius = 5; sheet.setPadding(SP, SP, SP, SP);
    // Boutons des parties de la page (autant que la page en a) : toucher א, ב ou ג ouvre ce pitgam en entier
    // dans Scriptable et le garde affiché dans le widget.
    if (SEG) {
      const seg = sheet.addStack(); seg.size = new Size(TW, Math.round(20 * K)); seg.centerAlignContent();
      const hint = seg.addText(`${ACTIVE} / ${pageText.length}`); hint.font = Font.mediumSystemFont(MIN); hint.textColor = GRAY;
      seg.addSpacer();
      pageText.map((it, i) => i).reverse().forEach((i, j) => {   // de droite à gauche : א à droite
        if (j) seg.addSpacer(Math.round(6 * K));
        const on = i + 1 === ACTIVE;
        const b = seg.addStack(); b.size = new Size(Math.round(30 * K), Math.round(20 * K)); b.centerAlignContent(); b.cornerRadius = Math.round(10 * K);
        b.backgroundColor = on ? BLUE : CARD; b.url = partUrl(i + 1);
        const bt = b.addText(pageText[i].l || String(i + 1)); bt.font = Font.boldSystemFont(S(13)); bt.textColor = on ? Color.white() : BLUE;
      });
      sheet.addSpacer(Math.round(6 * K));
    }
    sheet.addSpacer();
    const ts = TXT.ts, ss = Math.max(Math.min(MIN, ts), ts - 2), lw = Math.ceil(ts * 1.4);
    const it = items[0];
    const body = sheet.addStack(); body.layoutVertically(); body.url = partUrl(ACTIVE);
    const r = body.addStack(); r.topAlignContent(); r.size = new Size(TW, 0);
    r.addSpacer();
    const t = r.addText(it.t); t.font = Font.systemFont(ts); t.textColor = INK; t.rightAlignText();
    t.minimumScaleFactor = 0.9;
    // Trop long pour la place : on écrit ce qui tient ; toucher le pitgam l'ouvre en entier.
    t.lineLimit = TXT.k ? 0 : Math.max(2, Math.floor((TXT.box - MIN * 1.6) / (ts * LH)));
    r.addSpacer(4);
    const lb = r.addStack(); lb.size = new Size(lw, 0); lb.addSpacer();
    const l = lb.addText(it.l ? it.l + "." : ""); l.font = Font.boldSystemFont(ts); l.textColor = BLUE; l.lineLimit = 1;
    if (TXT.k && it.s) {
      const sr = body.addStack(); sr.size = new Size(TW, 0); sr.addSpacer();
      const st = sr.addText(it.s); st.font = Font.systemFont(ss); st.textColor = GRAY; st.rightAlignText(); st.minimumScaleFactor = 0.9;
    }
    if (!TXT.k) {
      body.addSpacer(Math.round(4 * K));
      const fr = body.addStack(); fr.size = new Size(TW, 0);
      const ft = fr.addText("La suite : toucher le pitgam"); ft.font = Font.mediumSystemFont(MIN); ft.textColor = BLUE; ft.lineLimit = 1;
      fr.addSpacer();
    }
    sheet.addSpacer();
  } else { row.addSpacer(); addPage(row, W - 2 * MAT, pageH - 2 * MAT, 1.25); row.addSpacer(); }
} else {
  // Medium : infos à gauche, la page à droite sur toute la hauteur.
  const row = w.addStack(); row.centerAlignContent();
  const left = row.addStack(); left.layoutVertically();
  chabadBadge(left, 11, true); left.addSpacer(4);
  const l1 = left.addStack(); l1.centerAlignContent(); text(l1, hebDate, 15); l1.addSpacer(10); text(l1, CITY, 15, "regular", BLUE);
  text(left, parasha || "—", 30, "medium");
  left.addSpacer();
  upcoming.slice(0, 2).forEach((z, i) => zmanRow(left, z, i === 0, false, 128));
  row.addSpacer(8);
  addPage(row, 150, WS.height - 2 * PAD);
}

// Toucher le widget ouvre la page du jour, seule, en grand (on peut zoomer).
w.url = pageUrl;
// Nouvelle mise à jour au prochain zman (ou dans 1 h au plus).
w.refreshAfterDate = upcoming[0] ? new Date(Math.min(upcoming[0].at.getTime() + 60000, now.getTime() + 3600000)) : new Date(now.getTime() + 3600000);

if (config.runsInWidget) Script.setWidget(w);
else if (family === "medium") await w.presentMedium();
else await w.presentLarge();
Script.complete();
