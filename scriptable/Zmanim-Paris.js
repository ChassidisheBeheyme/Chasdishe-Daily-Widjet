// Zmanim Paris — widget pour l'app Scriptable (iPhone), lançable aussi depuis Raccourcis.
// Affiche : date hébraïque, paracha de la semaine, le lieu (Paris, ou ta position : touche « 📍 »), les prochains zmanim (chabad.org)
// le prochain jour Chabad (berel.me/ourdays, « All Chabad days ») et la page de pitgamim du jour
// (au hasard parmi 550, sans répétition). Toucher la page l'ouvre en grand.

// ---------- Réglages ----------
// Lieu des zmanim : Paris par défaut (ville n° 394 de chabad.org), ou la position enregistrée avec le bouton
// « 📍 Utiliser ma position » (lancer le script dans l'app Scriptable pour ouvrir le menu).
const LIEU_KEY = "zmanim-lieu";
const PARIS = { type: 1, id: 394, name: "Paris" };
let LIEU = PARIS;
try { if (Keychain.contains(LIEU_KEY)) LIEU = { ...PARIS, ...JSON.parse(Keychain.get(LIEU_KEY)) }; } catch (e) {}
// Adresse du flux des zmanim de chabad.org pour un lieu : une ville (type 1), ou des coordonnées (type 3,
// comme « Use Coordinates » sur le site : latitude, longitude, fuseau horaire et nom).
const zmanimURL = (lieu, date) => {
  const d = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
  if (lieu.type === 3) return `https://www.chabad.org/tools/rss/zmanim.xml?locationId=394&locationType=3&coords=${lieu.lat.toFixed(4)}%2C${lieu.lng.toFixed(4)}&tzname=${encodeURIComponent(lieu.tz)}&n=${encodeURIComponent(lieu.name)}&tdate=${d}`;
  return `https://www.chabad.org/tools/rss/zmanim.xml?locationId=${lieu.id}&locationType=${lieu.type}&tdate=${d}`;
};
// Menu dans l'app Scriptable (pas dans le widget, ni quand on ouvre un pitgam) : changer de lieu.
const QP = (typeof args !== "undefined" && args.queryParameters) || {};
const inApp = !config.runsInWidget && !QP.page && !QP.zmanim;
let QUIT = false, SHOW_ZMANIM = false;
if (inApp) await lieuMenu();
const CITY = LIEU.name;
// La position de l'iPhone (latitude, longitude, ville, fuseau horaire), vérifiée auprès de chabad.org, puis gardée.
async function lieuFromGPS() {
  // Une précision d'environ 1 km suffit pour les zmanim, et l'iPhone la donne vite. Jamais d'attente sans fin :
  // passé 20 secondes, on explique quoi faire (le plus souvent, l'accès à la position est coupé pour Scriptable).
  const within = (p, ms, why) => Promise.race([p, new Promise((_, ko) => Timer.schedule(ms, false, () => ko(new Error(why))))]);
  const NOPOS = "l'iPhone n'a pas donné ta position. Va dans Réglages › Scriptable › Position, choisis « Lorsque l'app est active » et active « Position exacte », puis réessaie.";
  try { Location.setAccuracyToKilometer(); } catch (e) { Location.setAccuracyToHundredMeters(); }
  const pos = await within(Location.current(), 20000, NOPOS);
  if (!pos || typeof pos.latitude !== "number") throw new Error(NOPOS);
  let name = "Ma position", tz = "";
  try {
    const g = (await within(Location.reverseGeocode(pos.latitude, pos.longitude, "fr"), 8000, "nom de ville"))[0] || {};
    name = g.locality || g.subAdministrativeArea || g.administrativeArea || g.name || name;
    tz = g.timeZone && (g.timeZone.identifier || g.timeZone) || "";
  } catch (e) {}
  if (typeof tz !== "string" || !/^[A-Za-z_]+\/[A-Za-z_\/-]+$/.test(tz)) tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Paris";
  const lieu = { type: 3, lat: pos.latitude, lng: pos.longitude, tz, name };
  const rq = new Request(zmanimURL(lieu, new Date())); rq.timeoutInterval = 15;
  const xml = await rq.loadString();
  if (!/Custom:/.test(xml) || !/<item>/.test(xml)) throw new Error("chabad.org n'a pas renvoyé d'horaires pour ce lieu.");
  Keychain.set(LIEU_KEY, JSON.stringify(lieu)); LIEU = lieu;
  return lieu;
}
function lieuParis() { try { Keychain.remove(LIEU_KEY); } catch (e) {} LIEU = PARIS; }
async function lieuMenu() {
  const a = new Alert();
  a.title = `Zmanim — ${LIEU.name}`;
  a.message = LIEU.type === 3 ? `Horaires de chabad.org pour ta position enregistrée (${LIEU.lat.toFixed(4)}, ${LIEU.lng.toFixed(4)}).` : "Horaires de chabad.org pour Paris.";
  a.addAction("🕰 Tous les zmanim du jour");
  a.addAction("📍 Utiliser ma position");
  if (LIEU.type !== 1 || LIEU.id !== 394) a.addAction("Revenir à Paris");
  a.addAction("Voir le widget");
  a.addCancelAction("Fermer");
  const custom = LIEU.type !== 1 || LIEU.id !== 394;
  const r = await a.presentSheet();
  if (r === -1) { QUIT = true; return; }                     // « Fermer »
  if (r === 0) { SHOW_ZMANIM = true; return; }               // « Tous les zmanim du jour »
  if (custom && r === 2) { lieuParis(); return; }   // « Revenir à Paris »
  if (r === 1) {
    try {
      const lieu = await lieuFromGPS();
      const name = lieu.name, tz = lieu.tz;
      const ok = new Alert(); ok.title = `📍 ${name}`;
      ok.message = `Lieu enregistré : les horaires viennent maintenant de chabad.org pour ${name} (fuseau ${tz}).`;
      ok.addAction("OK"); await ok.present();
    } catch (e) {
      const ko = new Alert(); ko.title = "Position non trouvée";
      ko.message = `${e.message || e}\n\nLe lieu reste ${LIEU.name}.`;
      ko.addAction("OK"); await ko.present();
    }
  }
}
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

// Les zmanim de chabad.org en français (le nom de chabad.org reste écrit dessous).
const FR_ZMANIM = [
  [/Dawn/, "Aube"], [/Misheyakir|Earliest Tallit/, "Talit et tefilines, au plus tôt"], [/Sunrise/, "Lever du soleil"],
  [/Latest Shema/, "Chéma, au plus tard"], [/Latest Shacharit/, "Cha'harit, au plus tard"], [/Midday/, "Milieu du jour"],
  [/Earliest Mincha|Gedol/, "Min'ha, au plus tôt"], [/Ketan/, "Min'ha ketana"], [/Plag/, "Plag haMin'ha"],
  [/Candle/, "Allumage des bougies"], [/Sunset/, "Coucher du soleil"], [/Shabbat Ends/, "Fin du Chabbat"],
  [/(Holiday|Yom Tov|Festival) Ends/, "Fin de la fête"], [/Fast Begins/, "Début du jeûne"], [/Fast Ends/, "Fin du jeûne"],
  [/Nightfall/, "Tombée de la nuit"], [/Midnight/, "Minuit"], [/Shaah Zmanit/, "Heure proportionnelle"],
  [/Chametz.*Eat|Latest.*Eat/i, "'Hamets : manger, au plus tard"], [/Chametz.*Burn|Burn/i, "'Hamets : brûler, au plus tard"],
];
const frZman = label => (FR_ZMANIM.find(([re]) => re.test(label)) || [null, label])[1];

// ---------- Outils ----------
const pad = n => String(n).padStart(2, "0");
const dayNumber = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const hm = d => pad(d.getHours()) + ":" + pad(d.getMinutes());

// Ordre mélangé des pages, propre à chaque iPhone : chaque page revient une seule fois par cycle.
// Tant que toutes les pages n'ont pas leur texte, on tire seulement parmi celles qui l'ont (pool), pour que le
// widget écrive toujours le pitgam en texte ; sans texte disponible (hors ligne au premier lancement), les 550.
function pageOrder(pool) {
  // Graine propre à chaque iPhone : tirée au hasard au premier lancement, puis gardée dans le trousseau.
  // Chacun a donc son propre ordre de pages, toujours sans répétition.
  const KEY = "zmanim-paris-pitgam-seed";
  let seed = Keychain.contains(KEY) ? Number(Keychain.get(KEY)) : NaN;
  if (!Number.isFinite(seed)) { seed = Math.floor(Math.random() * 2147483647); Keychain.set(KEY, String(seed)); }
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = pool && pool.length ? pool.slice() : Array.from({ length: PAGE_COUNT }, (_, i) => i + 1);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function pageNumberFor(date, pool) {
  const order = pageOrder(pool), n = order.length;
  return order[((dayNumber(date) - START) % n + n) % n];
}
const pageUrlOf = n => PAGES_URL + String(n).padStart(3, "0") + ".png";

// Zmanim et date hébraïque d'un jour, depuis le flux RSS de chabad.org.
// Les zmanim d'un jour et d'un lieu ne changent pas : chaque liste chargée est gardée sur l'iPhone, dans le dossier
// de Scriptable que l'app et le widget partagent. Le widget les prépare (voir plus bas), et la liste s'ouvre aussitôt.
const ZCACHE = (() => { const fm = FileManager.local(), dir = fm.joinPath(fm.documentsDirectory(), "zmanim-cache");
  try { if (fm.isDirectory && !fm.isDirectory(dir)) fm.createDirectory(dir, true); } catch (e) {} return dir; })();
const zKey = (url, date) => { let h = 5381; for (const c of url) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${h.toString(36)}.xml`; };
async function zmanimXML(url, date, onlyCache = false) {
  const fm = FileManager.local(), path = fm.joinPath(ZCACHE, zKey(url, date));
  try { if (fm.fileExists(path)) return fm.readString(path); } catch (e) {}
  if (onlyCache) return null;
  const rq = new Request(url); rq.timeoutInterval = 15;
  const xml = await rq.loadString();
  try { if (/<item>/.test(xml)) fm.writeString(path, xml); } catch (e) {}
  return xml;
}
// Pré-téléchargement, pendant les rafraîchissements du widget : toujours 2 semaines d'avance sur l'iPhone.
// Doucement, pour que chabad.org ne prenne pas le widget pour un robot : une demande à la fois, une pause entre
// deux, 4 jours au plus par rafraîchissement (les suivants viennent aux rafraîchissements d'après), 6 secondes au
// plus. Une réponse sans horaires (page de vérification) n'est pas gardée, et on s'arrête là pour cette fois.
async function prepareZmanim(today) {
  const fm = FileManager.local(), sleep = ms => new Promise(ok => Timer.schedule(ms, false, ok));
  const start = Date.now(); let fetched = 0;
  for (let n = 2; n <= 14 && fetched < 4 && Date.now() - start < 6000; n++) {
    const d = addDays(today, n), url = zmanimURL(LIEU, d);
    if (fm.fileExists(fm.joinPath(ZCACHE, zKey(url, d)))) continue;
    if (fetched) await sleep(700);
    fetched++;
    let xml = null; try { xml = await zmanimXML(url, d); } catch (e) {}
    if (!xml || !/<item>/.test(xml)) break;
  }
  // Une fois par jour : on efface les listes de plus de 3 jours en arrière.
  try {
    const mark = String(dayNumber(today));
    if (!(Keychain.contains("zmanim-clean") && Keychain.get("zmanim-clean") === mark)) {
      const old = Number(zKey("", addDays(today, -3)).slice(0, 8));
      for (const f of fm.listContents(ZCACHE)) if (/^\d{8}-/.test(f) && Number(f.slice(0, 8)) < old) fm.remove(fm.joinPath(ZCACHE, f));
      Keychain.set("zmanim-clean", mark);
    }
  } catch (e) {}
}
async function zmanimFor(date) {
  const url = zmanimURL(LIEU, date);
  const xml = await zmanimXML(url, date);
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
  // La liste complète, dans l'ordre de chabad.org (avec l'allumage des bougies, la fin du Chabbat, les jeûnes…).
  const all = [];
  const ire = /<item>[\s\S]*?<title>([^<]+)<\/title>/g;
  let it;
  while ((it = ire.exec(xml))) {
    const t = it[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
    const mm = /^(.*?) - (\d{1,2}):(\d{2})(?: (AM|PM))?( min\.?)?/.exec(t);
    if (!mm) continue;
    const label = mm[1].trim();
    if (mm[5]) { all.push({ label, fr: frZman(label), dur: `${mm[2]} min ${mm[3]} s` }); continue; }
    if (!mm[4]) continue;
    const h = +mm[2] % 12 + (mm[4] === "PM" ? 12 : 0);
    let at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, +mm[3]);
    if (/Midnight/.test(label) && h < 12) at = new Date(at.getTime() + 86400000);
    all.push({ label, fr: frZman(label), at });
  }
  const hd = /<hebrew_date>\s*([^<,]+?) (\d+), (\d+)\s*<\/hebrew_date>/.exec(xml);
  return { zm, all, heb: hd ? `${hd[2]} ${hd[1]} ${hd[3]}` : "", hMonth: hd ? hd[1].trim() : "", hDay: hd ? +hd[2] : 0, hYear: hd ? +hd[3] : 0 };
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
// Police des pitgamim. Par défaut Heilig (OT Heilig, de Levi Chyrek, OTZAR Fonts : le caractère des Likoutei
// Si'hot). Sa licence permet de l'installer sur 3 appareils au plus, mais pas de la diffuser : elle n'est donc pas
// dans ce dépôt, chacun l'installe sur son iPhone (voir le README). Autres choix :
//   PIT_CHOICE = "frank" → Frank Ruhl Libre (licence libre, dans polices/) ;  PIT_CHOICE = "" → police de l'iPhone.
const PIT_CHOICE = "heilig";
const PIT_FONTS = {
  heilig: { name: "OTHeilig", bold: "OTHeilig", lh: 1.11, file: "OT Heilig.otf", url: null,
    w: {"ְִֵֶַָּ": 0.0, ".׳": 0.2, ",;": 0.23, "()": 0.25, "[": 0.27, "!": 0.28, "/:": 0.3, "זי": 0.31, "ן": 0.32, "ו": 0.33, " ": 0.34, "]": 0.35, "נ": 0.37, "־״”": 0.38, "?": 0.4, "1ג„": 0.41, "3": 0.44, "24569": 0.45, "078=": 0.46, "בדלר": 0.48, "כצ": 0.49, "ספ": 0.5, "ף": 0.51, "ק": 0.52, "חךץ": 0.53, "אםע": 0.54, "הטמ": 0.55, "ת": 0.56, "ש": 0.65, "–": 0.66} },
  frank: { name: "FrankRuhlLibre-Regular", bold: "FrankRuhlLibre-Bold", lh: 1.3, file: "FrankRuhlLibre-Regular.ttf",
    url: "https://raw.githubusercontent.com/ChassidisheBeheyme/Chasdishe-Daily-Widjet/main/polices/",
    w: {"ְִֵֶַָּ": 0.0, "׳": 0.17, "ן": 0.23, " ": 0.24, "ז": 0.25, ",": 0.26, ";י": 0.27, "!.:ו": 0.28, "[]": 0.29, "/־״": 0.32, "()נ": 0.33, "ג": 0.34, "–": 0.39, "”„": 0.41, "ץ": 0.43, "ד": 0.45, "1?ע": 0.47, "בךכףצר": 0.48, "ל": 0.49, "ק": 0.5, "ספ": 0.51, "7": 0.52, "58אהט": 0.53, "4םמ": 0.54, "23=ח": 0.55, "069": 0.56, "ת": 0.57, "ש": 0.61} },
};
const PF = PIT_FONTS[PIT_CHOICE] || null;
const PIT_FONT = PF ? PF.name : "";
const pitFont = (size, bold = false) => PF ? new Font(bold ? PF.bold : PF.name, size)
  : (bold ? Font.boldSystemFont(size) : Font.systemFont(size));
// Vue en grand : la police est lue sur l'iPhone, dans le dossier de Scriptable (iCloud Drive › Scriptable, ou
// « Sur mon iPhone » › Scriptable) ; Frank Ruhl Libre, libre, peut aussi être téléchargée depuis le dépôt.
async function pitFontCSS() {
  const css = [];
  for (const fm of [(() => { try { return FileManager.iCloud(); } catch (e) { return null; } })(), FileManager.local()]) {
    if (!fm || !PF) continue;
    try {
      const path = fm.joinPath(fm.documentsDirectory(), PF.file);
      if (!fm.fileExists(path) && PF.url) fm.write(path, await new Request(PF.url + PF.file).load());
      if (fm.fileExists(path)) {
        if (fm.isFileStoredIniCloud && fm.isFileStoredIniCloud(path) && fm.downloadFileFromiCloud) await fm.downloadFileFromiCloud(path);
        const type = /\.otf$/i.test(PF.file) ? "opentype" : "truetype";
        css.push(`@font-face{font-family:PIT;src:url(data:font/${type === "opentype" ? "otf" : "ttf"};base64,${fm.read(path).toBase64String()}) format("${type}")}`);
        break;
      }
    } catch (e) {}
  }
  // Police installée sur l'iPhone, en secours.
  if (!css.length && PF) css.push(`@font-face{font-family:PIT;src:local("${PF.name}")}`);
  return css.join("");
}
// Largeur de chaque signe dans la police choisie, en fois la taille (relevée dans la police) : on sait ainsi
// combien de lignes prend un pitgam, sans le dessiner. Les voyelles (פַּתַח, קָמַץ, דָּגֵשׁ…) ne prennent pas de place.
const FRL_W = PF ? PF.w : {};
const PIT_WIDTH = {}; for (const [k, v] of Object.entries(FRL_W)) for (const c of k) PIT_WIDTH[c] = v;
const charW = c => PF ? (PIT_WIDTH[c] ?? 0.5) : 0.48;
// Texte de toutes les pages (gardé sur l'iPhone, relu au plus une fois par semaine).
async function loadPitData() {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), "pitgamim-texte.json");
  let data = null;
  const fresh = fm.fileExists(path) && (Date.now() - fm.modificationDate(path).getTime()) < 86400000;   // relu chaque jour : les corrections arrivent vite
  if (fresh) { try { data = JSON.parse(fm.readString(path)); } catch (e) {} }
  if (!data) {
    try { data = await new Request(TEXT_URL).loadJSON(); fm.writeString(path, JSON.stringify(data)); }
    catch (e) { if (fm.fileExists(path)) { try { data = JSON.parse(fm.readString(path)); } catch (e2) {} } }
  }
  return data;
}
const pageTextOf = (data, n) => { const items = data && data[String(n).padStart(3, "0")]; return Array.isArray(items) && items.length ? items : null; };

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
// Ouvert en touchant « Tous les horaires › » (avant tout le reste, pour s'ouvrir vite : un seul chargement) : tous les zmanim de chabad.org pour un jour, dans une carte (pas en
// plein écran). On change de jour avec ‹ ›, « Aujourd'hui » ou le calendrier 📅 (toute date que chabad.org donne),
// et de lieu avec « 📍 Ma position » ou « Paris ». La page répond au script, qui recharge la liste.
if ((QP.zmanim || SHOW_ZMANIM) && !config.runsInWidget) {
  const esc = x => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const chabadPage = (lieu, d) => {
    const td = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${d.getFullYear()}`;
    if (lieu.type === 3) return `https://www.chabad.org/calendar/zmanim_cdo/coords/${lieu.lat.toFixed(4)}%2C${lieu.lng.toFixed(4)}/locationid/394/locationtype/3/n/${encodeURIComponent(lieu.name)}/tdate/${td}/tzname/${String(lieu.tz).replace(/\//g, "*")}/jewish/Halachic-Times.htm`;
    return `https://www.chabad.org/calendar/zmanim_cdo/locationId/${lieu.id}/locationType/${lieu.type}/tdate/${td}/jewish/Halachic-Times.htm`;
  };
  const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let day = today0;
  const pageHTML = (dz, msg) => {
    const isToday = dayNumber(day) === dayNumber(now);
    const rel = { "-1": "Hier", "0": "Aujourd'hui", "1": "Demain" }[String(dayNumber(day) - dayNumber(now))] || "";
    const rows = dz ? dz.all.map(z => ({ fr: esc(z.fr), label: esc(z.label), t: z.at ? z.at.getTime() : null, hm: z.at ? hm(z.at) : esc(z.dur) })) : [];
    const date0 = day.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const date = date0.charAt(0).toUpperCase() + date0.slice(1);   // « Mardi 22 décembre 2026 »
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>
:root{--bg:#fff;--card:#F2F2F7;--ink:#111;--gray:#6e6e73;--line:#d9d9de;--blue:#2F6DB0;--soft:#E8F0FA}
@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1C1C1E;--ink:#F2F2F2;--gray:#98989D;--line:#38383A;--blue:#6AAEF2;--soft:#17263A}}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--ink);font-family:-apple-system,sans-serif}
.wrap{max-width:640px;margin:0 auto;padding:max(16px,env(safe-area-inset-top)) 18px max(18px,env(safe-area-inset-bottom))}
h1{margin:0;font-size:26px;font-weight:700}
.lieu{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 2px}
.city{font-weight:600;color:var(--blue);font-size:16px;margin-right:auto}
button{font:600 15px -apple-system,sans-serif;border:0;border-radius:18px;padding:9px 14px;min-height:44px;background:var(--card);color:var(--ink)}
button.on{background:var(--blue);color:#fff}
.msg{font-size:14px;color:var(--gray);margin:4px 0 0;min-height:18px}
.days{display:flex;align-items:center;gap:6px;margin:10px 0 6px}
.days .arrow{width:44px;padding:0;font-size:22px;line-height:1}
.days .today{flex:1}
.cal{position:relative;display:flex;align-items:center;justify-content:center;gap:6px;min-width:120px;min-height:44px;border-radius:18px;background:var(--card);font:600 15px -apple-system,sans-serif;color:var(--blue)}
.cal input{position:absolute;inset:0;opacity:0;width:100%;height:100%;font-size:16px}
.date{font-size:17px;font-weight:600;margin:8px 2px 2px}
.heb{font-size:15px;color:var(--gray);margin:0 2px 10px}
.list{background:var(--card);border-radius:16px;overflow:hidden}
.row{display:flex;align-items:center;gap:12px;padding:11px 16px;border-top:1px solid var(--line)}
.row:first-child{border-top:0}
.row .n{flex:1;min-width:0}.row .f{font-size:17px;font-weight:600}.row .e{font-size:13px;color:var(--gray);margin-top:2px}
.row .h{font:600 20px -apple-system,sans-serif;font-variant-numeric:tabular-nums;text-align:right}
.row .in{display:block;font-size:12px;font-weight:600;color:var(--blue);text-align:right;margin-top:2px}
.row.past{opacity:.45}.row.next{background:var(--soft)}.row.next .h{color:var(--blue)}
.empty{padding:22px 16px;color:var(--gray);text-align:center;font-size:15px;line-height:1.4}
.foot{color:var(--gray);font-size:13px;text-align:center;margin:14px 0 4px;line-height:1.4}
a{display:block;text-align:center;color:var(--blue);font-size:16px;padding:8px 0;text-decoration:none}
.busy .list{opacity:.4}
@media (max-width:340px){.row .f{font-size:15px}.row .h{font-size:18px}.row{padding:10px 12px}.cal{min-width:96px}}
</style></head><body><div class="wrap">
<h1>Zmanim</h1>
<div class="lieu"><span class="city">📍 ${esc(LIEU.name)}</span>
<button id="gps" class="${LIEU.type === 3 ? "on" : ""}">📍 Ma position</button><button id="paris" class="${LIEU.type === 1 && LIEU.id === 394 ? "on" : ""}">Paris</button></div>
<div class="msg" id="msg">${esc(msg || "")}</div>
<div class="days"><button class="arrow" id="prev" aria-label="Jour précédent">‹</button><button class="today${isToday ? " on" : ""}" id="tod">Aujourd'hui</button>
<label class="cal">📅 Date<input type="date" id="pick" value="${iso(day)}" min="1900-01-01" max="2239-09-29" aria-label="Choisir une date"></label>
<button class="arrow" id="next" aria-label="Jour suivant">›</button></div>
<div class="date">${esc(date)}${rel && !isToday ? ` · ${rel}` : ""}</div><div class="heb">${esc(dz && dz.heb ? dz.heb : "")}</div>
<div class="list" id="list"></div>
<div class="foot">Horaires de chabad.org pour ${esc(LIEU.name)}${LIEU.type === 3 ? " (ta position)" : ""}.</div>
<a href="#" id="web">Voir ce jour sur chabad.org (Safari)</a>
</div><script>
const R=${JSON.stringify(rows)},TODAY=${isToday};
function dur(ms){const m=Math.round(ms/60000);return m<60?'dans '+m+' min':'dans '+Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')}
function draw(){const now=Date.now();let nx=-1;
if(TODAY)R.forEach((r,i)=>{if(nx<0&&r.t&&r.t>now)nx=i});
document.getElementById('list').innerHTML=R.length?R.map((r,i)=>'<div class="row'+(TODAY&&r.t&&r.t<=now?' past':'')+(i===nx?' next':'')+'"><div class="n"><div class="f">'+r.fr+'</div>'+(r.fr!==r.label?'<div class="e">'+r.label+'</div>':'')+'</div><div class="h">'+r.hm+(i===nx?'<span class="in">'+dur(r.t-now)+'</span>':'')+'</div></div>').join(''):'<div class="empty">chabad.org n’a pas donné d’horaires pour ce jour.<br>Il demande parfois une vérification anti-robot : réessaie dans un moment, ou ouvre ce jour sur chabad.org (dans Safari).</div>'}
draw();if(TODAY)setInterval(draw,30000);
</script></body></html>`;
  };
  const load = async d => { try { const z = await zmanimFor(d); return z.all.length ? z : null; } catch (e) { return null; } };
  // La carte s'ouvre tout de suite : avec la liste gardée sur l'iPhone (préparée par le widget), sinon avec
  // « Chargement… » le temps de la demander à chabad.org.
  const wv = new WebView();
  const cached = await zmanimXML(zmanimURL(LIEU, day), day, true);
  if (cached) await wv.loadHTML(pageHTML(await load(day), ""));
  else await wv.loadHTML(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{color-scheme:light dark}body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-family:-apple-system,sans-serif;color:#6e6e73}b{font-size:26px;color:CanvasText}</style></head><body><b>Zmanim</b>Chargement des horaires de chabad.org…</body></html>`);
  const shown = wv.present(false);
  if (!cached) await wv.loadHTML(pageHTML(await load(day), ""));
  // La page répond par un mot : « gps », « paris », « prev », « next », « today » ou « date:AAAA-MM-JJ ».
  const ask = () => wv.evaluateJavaScript(`(()=>{const $=id=>document.getElementById(id),go=v=>{document.body.classList.add('busy');$('msg').textContent=v==='gps'?'Recherche de ta position…':'Chargement…';completion(v)};
$('gps').onclick=()=>go('gps');$('paris').onclick=()=>go('paris');$('prev').onclick=()=>go('prev');$('next').onclick=()=>go('next');$('tod').onclick=()=>go('today');
$('pick').onchange=e=>{if(e.target.value)go('date:'+e.target.value)};$('web').onclick=e=>{e.preventDefault();completion('web')};})()`, true);
  let open = true; shown.then(() => { open = false; });
  while (open) {
    const act = await Promise.race([shown.then(() => "close"), ask()]).catch(() => "close");
    if (act === "close" || !open) break;
    let msg = "";
    if (act === "gps") { try { const l = await lieuFromGPS(); msg = `Lieu enregistré : ${l.name}.`; } catch (e) { msg = `Position non trouvée : ${e.message || e}`; } }
    else if (act === "paris") { lieuParis(); msg = "Lieu enregistré : Paris."; }
    else if (act === "prev") day = addDays(day, -1);
    else if (act === "next") day = addDays(day, 1);
    else if (act === "today") day = today0;
    else if (act === "web") { Safari.open(chabadPage(LIEU, day)); continue; }   // dans Safari, où la vérification de chabad.org passe
    else if (/^date:\d{4}-\d{2}-\d{2}$/.test(act)) { const [y, m, dd] = act.slice(5).split("-").map(Number); day = new Date(y, m - 1, dd); }
    try { await wv.loadHTML(pageHTML(await load(day), msg)); } catch (e) {}
  }
  Script.complete();
  return;
}
const [d0, d1] = await Promise.all([zmanimFor(now), zmanimFor(addDays(now, 1))]);
if (config.runsInWidget) { try { await prepareZmanim(now); } catch (e) {} }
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
let PIT_DATA = null;
try { PIT_DATA = await loadPitData(); } catch (e) {}
const TEXT_POOL = PIT_DATA ? Object.keys(PIT_DATA).filter(k => pageTextOf(PIT_DATA, k)).map(Number).sort((a, b) => a - b) : null;
const pageNum = pageNumberFor(now, TEXT_POOL);
const pageUrl = pageUrlOf(pageNum);
const pageText = pageTextOf(PIT_DATA, pageNum);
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
// Toucher « 📍 Paris » sur le widget ouvre le menu du lieu (« Utiliser ma position »).
const LIEU_URL = `scriptable:///run/${encodeURIComponent(Script.name())}?lieu=1`;
// Toucher les zmanim sur le widget ouvre tous les zmanim du jour de chabad.org.
const ZMANIM_URL = `scriptable:///run/${encodeURIComponent(Script.name())}?zmanim=1`;
// Ouvert en touchant un bouton ou le pitgam : on montre tous les pitgamim de la page, en grand, celui choisi en premier.
if (params.part && pageText && !config.runsInWidget) {
  const esc = x => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const sel = Math.min(pageText.length, Math.max(1, Number(params.part)));
  // Vue en grand : un pitgam par écran, on glisse du doigt pour passer au suivant (le premier est à droite,
  // comme un livre en hébreu). Les points en bas montrent où l'on est ; on peut aussi les toucher.
  const html = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>${await pitFontCSS()}
:root{--bg:#fff;--card:#F2F2F7;--ink:#111;--gray:#6e6e73;--blue:#2F6DB0}
@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1C1C1E;--ink:#F2F2F2;--gray:#98989D;--blue:#6AAEF2}}
*{box-sizing:border-box}html,body{margin:0;height:100%;background:var(--bg);color:var(--ink)}
body{display:flex;flex-direction:column;font-family:-apple-system,sans-serif}
header{display:flex;justify-content:space-between;align-items:baseline;padding:max(16px,env(safe-area-inset-top)) 22px 8px}
h1{margin:0;font:700 22px/1.2 PIT,serif;color:var(--blue)}#n{font:600 15px/1 -apple-system,sans-serif;color:var(--gray)}
.track{flex:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.track::-webkit-scrollbar{display:none}
.slide{flex:0 0 100%;scroll-snap-align:center;padding:6px 18px 10px;display:flex}
.card{flex:1;background:var(--card);border-radius:22px;padding:22px 22px 18px;overflow-y:auto;display:flex;flex-direction:column;justify-content:safe center}
.sub{padding:0 22px 6px;font:600 17px/1.35 PIT,serif;color:var(--gray)}
.l{font:700 34px/1 PIT,serif;color:var(--blue);margin-bottom:10px}
.t{font:400 23px/1.55 PIT,serif;white-space:pre-wrap}
.s{font:400 16px/1.4 PIT,serif;color:var(--gray);margin-top:16px}
.dots{display:flex;justify-content:center;gap:8px;padding:10px 0 4px}
.dots b{width:8px;height:8px;border-radius:4px;background:var(--gray);opacity:.35;transition:all .2s}
.dots b.on{width:22px;opacity:1;background:var(--blue)}
.hint{text-align:center;color:var(--gray);font-size:13px;padding:2px 0 6px}
a{display:block;text-align:center;color:var(--blue);font-size:16px;padding:8px 0 max(18px,env(safe-area-inset-bottom));text-decoration:none}
/* Tailles par paliers, en partant du petit écran (iPhone SE de 320 points) */
.t{font-size:20px}.l{font-size:30px}
@media (min-width:375px){.t{font-size:22px}.l{font-size:32px}}
@media (min-width:414px){.t{font-size:23px}.l{font-size:34px}.card{padding:24px 24px 20px}}
@media (min-height:721px){.t{line-height:1.62}}
@media (min-width:768px){.slide{padding:10px 32px 14px}.card{max-width:680px;margin:0 auto;padding:34px 38px 28px}.t{font-size:27px}.l{font-size:40px}h1{font-size:26px}}
@media (orientation:landscape) and (max-height:500px){header{padding-top:10px}.hint{display:none}.t{font-size:19px;line-height:1.45}.l{font-size:26px;margin-bottom:6px}}</style></head><body>
<header><h1>פתגמים · עמוד ${pageNum}</h1><span id="n" dir="ltr"></span></header>${pageText[0].h ? `<div class="sub">${esc(pageText[0].h)}</div>` : ""}
<div class="track" id="tr">${pageText.map((it, i) => `<section class="slide" id="p${i + 1}"><div class="card">${it.l ? `<div class="l">${esc(it.l)}.</div>` : ""}<div class="t">${esc(it.t)}</div>${it.s ? `<div class="s">${esc(it.s)}</div>` : ""}</div></section>`).join("")}</div>
<div class="dots" id="d">${pageText.map((it, i) => `<b data-i="${i + 1}"></b>`).join("")}</div>
${pageText.length > 1 ? `<div class="hint">Glisse pour passer au pitgam suivant</div>` : ""}
<a href="${pageUrl}">Voir la page du livre</a>
<script>
const tr=document.getElementById('tr'),sl=[...tr.children],dots=[...document.querySelectorAll('#d b')],L=${JSON.stringify(pageText.map(it => it.l))};
function cur(){const r=tr.getBoundingClientRect();let b=0,m=1e9;sl.forEach((s,i)=>{const d=Math.abs(s.getBoundingClientRect().left-r.left);if(d<m){m=d;b=i}});return b}
function upd(){const i=cur();dots.forEach((d,j)=>d.classList.toggle('on',j===i));document.getElementById('n').textContent=(L[i]?L[i]+' · ':'')+(i+1)+' / '+sl.length}
tr.addEventListener('scroll',()=>requestAnimationFrame(upd));
dots.forEach(d=>d.onclick=()=>sl[d.dataset.i-1].scrollIntoView({behavior:'smooth',inline:'center'}));
sl[${sel - 1}].scrollIntoView({inline:'center'});upd();
</script></body></html>`;
  const wv = new WebView(); await wv.loadHTML(html); await wv.present(false);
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
// Largeur estimée d'un texte en police système (moyenne par lettre, en fois la taille).
const sysW = (str, size, bold = false) => String(str).length * size * (bold ? 0.6 : 0.55);
function chabadBadge(stack, size, nameBelow, nameLines = 1, maxW = 0) {
  if (!nextDay) return;
  const box = stack.addStack(); box.layoutVertically(); box.spacing = 2;
  const r = box.addStack(); r.centerAlignContent();
  const pill = r.addStack(); pill.cornerRadius = 7; pill.setPadding(3, 8, 3, 8);
  const g = new LinearGradient(); g.colors = [new Color("#2F6DB0"), new Color("#6A4FD1")]; g.locations = [0, 1];
  g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); pill.backgroundGradient = g;
  // La pastille tient toujours dans sa colonne : sa taille baisse un peu si « Aujourd'hui · 13 Tishrei » est long ;
  // si c'est encore trop large (petit iPhone), la date passe devant le nom du jour.
  const fitSize = str => maxW ? Math.min(size, Math.floor((maxW - 16) / sysW(str, 1, true) * 2) / 2) : size;
  let label = `${whenText(nextDay)} · ${nextDay.heb}`, name = nextDay.name;
  if (maxW && fitSize(label) < Math.min(size, 10)) { label = whenText(nextDay); name = `${nextDay.heb} — ${nextDay.name}`; }
  const ps = Math.max(9, fitSize(label));
  if (maxW) pill.size = new Size(Math.min(maxW, Math.ceil(sysW(label, ps, true)) + 16), 0);
  text(pill, label, ps, "semibold", Color.white());
  const line = nameBelow ? box.addStack() : r;
  if (!nameBelow) line.addSpacer(6);
  const t = text(line, name, size, "regular", GRAY); t.minimumScaleFactor = nameLines > 1 ? 0.8 : 0.5;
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
    t.lineLimit = shiurLines(v, size, width - LABEL_W(size) - 5); t.minimumScaleFactor = 0.85; t.rightAlignText();
    r.addSpacer(5);
    // Le nom (חומש, תהלים, תניא) a sa propre colonne, assez large : il n'est jamais coupé.
    const lb = r.addStack(); lb.size = new Size(Math.ceil(size * 0.62 * 5), 0); lb.addSpacer();
    const l = lb.addText(k); l.font = Font.semiboldSystemFont(size); l.textColor = BLUE; l.lineLimit = 1;
  });
}
// Lignes d'une ligne de shiourim (3 au plus), avec une marge : l'affichage en garde exactement autant.
const shiurLines = (v, size, tw) => Math.min(3, Math.ceil(sysW(v, size) * 1.3 / tw));
function shiurimHeight(size, width) {
  const L = shiurimParts(); if (!L.length) return 0;
  const tw = width - LABEL_W(size) - 5;
  return L.reduce((h, [, v]) => h + shiurLines(v, size, tw) * size * 1.25, 0) + (L.length - 1) * 3 + 2;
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
  const ZS = F(16), RIGHT_W = Math.round(W * 0.6), LEFT_W = W - RIGHT_W - 6;   // zmanim en gros (16 points)
  // En-tête : 1re ligne sur toute la largeur (date, date en hébreu avec le jour, la ville à droite),
  // puis la paracha à gauche et les 3 zmanim à droite.
  const ROW1 = Math.ceil(F(13) * 1.35), GAP = 5, AVAIL = WS.height - 2 * PAD;
  // Guide Apple des widgets : texte de 11 points au moins, coins intérieurs accordés à ceux du widget.
  const MIN = 11, R = Math.round(11 * K);
  const S = n => Math.max(MIN, F(n));
  // La page garde sa forme. Elle est posée sur un fond gris arrondi ; la place qui reste va aux infos.
  const MAT = Math.round(6 * K);
  const pageNat = pageImg ? (W - 2 * MAT) * pageImg.size.height / pageImg.size.width + 2 * MAT : 0;
  const ZSP = Math.round(3 * K), ZHS = S(11.5), ZHINT = Math.ceil(ZHS * 1.25) + Math.round(4 * K);
  const pHe = parashaHe(parasha);
  // En-tête du grand widget, en 3 lignes, pour laisser le plus de place au pitgam :
  //  1. la date, la date en hébreu, Paris ;
  //  2. la paracha (nom et titre en Ksav Chabad) à gauche, les prochains zmanim en gros à droite ;
  //  3. le compte à rebours du prochain jour Chabad (pastille, puis son nom).
  const PNAME = parasha || "—";
  const PCW = 0.6;                                   // largeur moyenne d'une lettre (SF, demi-gras)
  const parashaW = ps => PNAME.length * ps * PCW;
  const PNAME2 = (() => { const m = /^(.+?[-\s])(\S.*)$/.exec(PNAME); if (!m) return null;
    let best = null; for (let i = 1; i < PNAME.length - 1; i++) if (/[-\s]/.test(PNAME[i])) {
      const a = PNAME.slice(0, i + 1).trim(), b = PNAME.slice(i + 1).trim(); const w = Math.max(a.length, b.length);
      if (!best || w < best.w) best = { a, b, w }; } return best; })();
  const nameFit = psMax => {
    const one = Math.min(psMax, Math.floor(LEFT_W / (PNAME.length * PCW) * 2) / 2);
    if (one >= Math.min(psMax, F(18)) || !PNAME2) return { ps: one, lines: 1 };
    const two = Math.min(psMax, Math.floor(LEFT_W / (PNAME2.w * PCW) * 2) / 2);
    return two > one ? { ps: two, lines: 2 } : { ps: one, lines: 1 };
  };
  // Compte à rebours : la pastille, puis le nom du jour à sa droite (2 lignes au plus, jamais coupé).
  const CDS = S(12.5);
  const cdLabel = nextDay ? `${whenText(nextDay)} · ${nextDay.heb}` : "";
  const PILL_W = nextDay ? Math.min(Math.round(W * 0.55), Math.ceil(sysW(cdLabel, CDS, true)) + 18) : 0;
  const CD_NAME_W = W - PILL_W - 8;
  const cdNL = nextDay ? Math.min(3, Math.max(1, Math.ceil(sysW(nextDay.name, CDS) * 1.08 / CD_NAME_W))) : 0;
  const CDH = nextDay ? Math.ceil(Math.max(CDS * 1.25 + 7, cdNL * CDS * 1.22)) : 0;
  const plan = (nZ) => {
    // Sous les zmanim, « Tous les horaires › » : le bouton visible qui ouvre la liste complète de chabad.org.
    const zs = ZS, zrow = zs * 1.3, zH = nZ * zrow + (nZ - 1) * ZSP + ZHINT;
    const HE = S(15);
    let PS = F(26), side = false, nlines = 1, kwUse = 0, kH = 0;
    if (ksavImg) {
      // « Vayechi » et « פרשת ויחי » côte à côte quand ils tiennent (le nom peut descendre à 17 points,
      // le titre hébreu aux 3/4 de sa taille) ; sinon (nom long) le titre hébreu passe dessous.
      const kw = ksavImg.size.width * HE * 1.75 / 150;
      for (let ps = F(26); ps >= Math.min(F(26), 17); ps -= 0.5) {
        const rem = LEFT_W - parashaW(ps) * 1.12 - Math.round(6 * K);
        if (rem >= kw * 0.75) { PS = ps; side = true; kwUse = Math.min(kw, rem); break; }
      }
      const sc = side ? kwUse / ksavImg.size.width : Math.min(HE * 1.75 / 150, LEFT_W / ksavImg.size.width);
      kH = ksavImg.size.height * sc;
    } else if (pHe) kH = HE * 1.3;
    if (!side) { const f = nameFit(F(26)); PS = f.ps; nlines = f.lines; }
    const nameH = PS * 1.2 * nlines;
    const block = Math.ceil(Math.max(zH, side ? Math.max(nameH, kH) : nameH + kH)) + 2;
    const info = ROW1 + GAP + block + (CDH ? GAP + CDH : 0);
    return { nZ, HE, PS, block, info, zs, timeW: Math.ceil(zs * 3.3), side, nlines, kwUse };
  };
  // 3 zmanim quand le pitgam du jour tient bien, sinon 2.
  const plans = [plan(3), plan(2)];
  // ---- Pitgam en texte : il est posé sur un panneau doux ; à droite, une colonne de boutons א ב ג (un par
  // partie de la page) qui sert aussi de lettre. Pas de cadre en double : toute la hauteur va au texte.
  const PP = Math.round(10 * K);                     // marge intérieure du panneau
  const PIT_MIN = 12;                                // taille de secours si les boutons ne tiennent pas
  const NB = pageText ? pageText.length : 0;
  const BW = Math.max(24, Math.round(26 * K));        // colonne des boutons (24 points au moins, pour le doigt)
  const BG_ = 4, BMIN = 21;                           // écart entre les boutons, hauteur minimale d'un bouton
  // Boutons sur 1 colonne, ou sur 2 quand la hauteur manque (5 ou 6 parties sur un petit iPhone).
  const colsFor = box => (NB * BMIN + (NB - 1) * BG_ <= box) ? 1 : 2;
  const twFor = cols => W - 2 * PP - cols * BW - (cols - 1) * BG_ - Math.round(8 * K);   // largeur du texte
  // Nombre de lignes : on place les mots un à un (largeur moyenne d'une lettre, espace compris).
  const textLines = (str, size, width) => String(str).split("\n").reduce((n, para) => {
    // Les mots sont placés un à un, comme le fait l'iPhone ; 5 % de marge pour les arrondis.
    const max = width * 0.95, sp = charW(" ") * size;
    let lines = 1, x = 0;
    for (const word of para.split(" ")) {
      let ww = 0; for (const c of word) ww += charW(c) * size;
      if (x && x + sp + ww > max) { lines++; x = ww; } else x += (x ? sp : 0) + ww;
    }
    return n + lines;
  }, 0);
  const LH = PF ? PF.lh : 1.22;                      // hauteur d'une ligne (celle de la police), en fois la taille
  // Source : bien plus petite que le texte (environ 70 %, 10 points au moins), comme dans le livre.
  // Le but : montrer au moins 85 % du texte dans le widget (le reste s'ouvre en touchant). La police se
  // réduit juste ce qu'il faut pour y arriver, sans descendre sous 9 points.
  const PIT_GOAL = 0.85, PIT_FLOOR = 9, PIT_WHOLE = 11.5;
  const SRC_MIN = 7;
  const srcSize = ts => Math.max(SRC_MIN, Math.round(ts * 0.72 * 2) / 2);
  const pitH = (it, ts, tw) => textLines(it.t, ts, tw) * ts * LH
    + (it.s ? Math.round(4 * K) + textLines(it.s, srcSize(ts), tw) * srcSize(ts) * LH : 0);
  let L = null, TXT = null, items = null;
  if (pageText) {
    // Un seul pitgam à la fois : celui que l'on a touché (bouton א, ב, ג), sinon celui de l'heure.
    items = [pageText[ACTIVE - 1]];
    // Choix : d'abord qu'il tienne en entier, puis une taille confortable (jusqu'à 14 points), puis l'en-tête
    // le plus complet, puis la plus grande taille.
    let best = null;
    const better = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };
    plans.forEach((p, pi) => {
      const box = AVAIL - p.info - GAP - 2 * PP - 6;   // 6 points de marge de sécurité
      const cols = colsFor(box), rows = Math.ceil(NB / cols);
      const roomy = box >= rows * BMIN + (rows - 1) * BG_;   // les boutons tiennent (21 points chacun au moins)
      const it = items[0];
      for (let ts = S(18); ts >= PIT_FLOOR; ts -= 0.5) {
        const tw = twFor(cols), k = roomy && pitH(it, ts, tw) <= box ? 1 : 0;
        // Part montrée quand c'est coupé : les lignes qui tiennent avec la source en petit et « La suite ».
        const sSrc = it.s ? Math.round(4 * K) + textLines(it.s, srcSize(ts), tw) * srcSize(ts) * LH : 0;
        const fitL = Math.floor((box - MIN * 1.6 - Math.round(3 * K) - sSrc - 4) / (ts * LH));
        const shown = k ? 1 : Math.min(1, Math.max(0, fitL) / textLines(it.t, ts, tw));
        const goal = roomy && shown >= PIT_GOAL ? 1 : 0;
        const key = [goal, goal ? Math.min(ts, 14) : Math.floor(shown * 50), k, -pi, ts];
        if (!best || better(key, best.key)) best = { key, p, ts, k, box, cols, roomy };
        if (goal) break;
      }
    });
    if (!best.roomy) { const p = plans[plans.length - 1], box = AVAIL - p.info - GAP - 2 * PP; best = { key: [0], p, ts: PIT_MIN, k: 0, box, cols: colsFor(box) }; }
    L = best.p; TXT = best;
    // ---- 1 à 4 parties : toutes affichées en même temps, une section par partie (lettre en bleu à droite,
    // texte, source). Même taille de texte pour toutes. Si tout ne tient pas, chaque partie garde au moins
    // 2 lignes et la place restante va d'abord aux plus courtes, qui restent entières ; les autres finissent
    // par « … » et s'ouvrent en entier en les touchant.
    if (NB >= 1 && NB <= 4) {
      const SPD = Math.round(3 * K);                 // espace au-dessus et au-dessous de chaque séparateur
      const PPs = Math.round(6 * K);                 // marge intérieure du panneau quand les parties sont séparées
      // Colonne de la lettre (א, ב, ג) ; une page sans lettres (un seul texte) prend toute la largeur.
      const HASL = pageText.some(it => it.l);
      const LWd = ts => HASL ? Math.ceil(ts * 1.25) : 0;
      const twd = ts => W - 2 * PPs - LWd(ts) - (HASL ? Math.round(6 * K) : 0);
      const fixed = (NB - 1) * (2 * SPD + 1);
      // Source de chaque partie : à sa taille normale pour une partie courte ; en tout petit (11 points) à la
      // fin d'une partie longue (plus de 4 lignes) ou coupée. Une partie sans source n'en a pas.
      const SRC_GAP = Math.round(2 * K), SRC_LH = LH;     // la source, serrée sous son texte (hauteur de ligne réelle de la police)
      const srcH = (it, size, ts) => it.s ? SRC_GAP + textLines(it.s, size, twd(ts)) * size * SRC_LH : 0;
      const longPart = (it, ts) => textLines(it.t, ts, twd(ts)) > 4;
      const fullH = (it, ts) => textLines(it.t, ts, twd(ts)) * ts * LH + srcH(it, srcSize(ts), ts);
      const lay = (ts, box) => {
        const full = pageText.map(it => fullH(it, ts)), sum = full.reduce((a, b) => a + b, 0) + fixed;
        const need = pageText.map(it => textLines(it.t, ts, twd(ts)));
        if (sum <= box) return { fit: 1, lines: pageText.map(() => 0), shown: 1 };
        // Partage : les parties courtes d'abord, entières ; les autres se partagent ce qui reste
        // (au moins 2 lignes chacune, plus leur source en petit).
        const order = full.map((h, i) => [h, i]).sort((a, b) => a[0] - b[0]);
        let left = box - fixed, rest = NB; const lines = Array(NB).fill(0);
        for (const [h, i] of order) {
          if (h <= left / rest) { left -= h; rest--; continue; }
          const sh = srcH(pageText[i], srcSize(ts), ts);
          const n = Math.max(2, Math.floor((left / rest - sh) / (ts * LH)));
          lines[i] = Math.min(n, need[i]); left -= lines[i] * ts * LH + sh; rest--;
        }
        // Les lignes laissées par les arrondis vont aux parties coupées, dans l'ordre de la page.
        for (let more = true; more;) {
          more = false;
          for (let i = 0; i < NB; i++) if (lines[i] && lines[i] < need[i] && left >= ts * LH) { lines[i]++; left -= ts * LH; more = true; }
        }
        // Part du texte montrée (0 à 1), pour choisir la mise en page qui en montre le plus.
        const shown = lines.reduce((a, n, i) => a + (n ? n : need[i]), 0) / need.reduce((a, b) => a + b, 0);
        return { fit: left >= -1 ? 0.5 : 0, lines, shown };
      };
      let sb = null;
      plans.forEach((p, pi) => {
        const box = AVAIL - p.info - GAP - 2 * PPs - 4;
        for (let ts = S(16); ts >= PIT_FLOOR; ts -= 0.5) {
          const r = lay(ts, box);
          // 1. Tout le texte, s'il tient en 11,5 points ou plus ; 2. sinon au moins 85 %, à la plus grande taille.
          const whole = r.fit === 1 && ts >= PIT_WHOLE ? 1 : 0, goal = r.shown >= PIT_GOAL ? 1 : 0;
          const key = [whole, goal, goal ? Math.min(ts, 14) : Math.floor(r.shown * 50), -pi, ts];
          if (r.fit && (!sb || better(key, sb.key))) sb = { key, p, ts, box, r, SPD, PPs, LWd: LWd(ts), TWd: twd(ts) };
          if (r.fit === 1) break;
        }
      });
      if (sb) { L = sb.p; TXT = { split: true, ...sb, longPart: it => longPart(it, sb.ts) }; }
    }
  }
  // ---- Page en image : la mise en page qui montre la page la plus grande (une page haute peut être élargie
  // de 25 %). À taille presque égale (5 %), on garde l'en-tête le plus complet.
  if (!L) {
    const shown = p => {
      if (!pageImg) return 0;
      const h = Math.max(40, Math.min(pageNat || AVAIL, AVAIL - p.info - GAP)) - 2 * MAT, maxW = W - 2 * MAT;
      const a = pageImg.size.width / pageImg.size.height, w0 = Math.min(maxW, h * a), h0 = w0 / a;
      return Math.min(maxW, w0 * 1.25) * h0;          // surface montée, élargissement compris
    };
    const max = Math.max(...plans.map(shown));
    L = plans.find(p => shown(p) >= max * 0.95) || plans[0];
  }
  const pageH = TXT ? AVAIL - L.info - GAP : Math.max(40, Math.min(pageNat || AVAIL, AVAIL - L.info - GAP));
  // Ce qui reste (quelques points) est réparti entre les blocs, pas autour de la page.
  const extra = Math.max(0, Math.floor((AVAIL - L.info - GAP - pageH) / 3));

  const r1 = w.addStack(); r1.size = new Size(W, ROW1); r1.centerAlignContent();
  // 1re ligne : la date, la date en hébreu, Paris. Tout doit tenir : la date hébraïque garde sa taille si possible,
  // sinon elle se réduit un peu, sinon elle perd son année (ה׳תשפ״ז) — jamais coupée.
  const cityW = sysW(CITY, S(12.5), true) + F(12) + 3, latW = sysW(hebDate, F(13), true);
  let heTxt = hebDateHe, heAvail = W - latW - 8 - cityW - 6;
  const heFit = str => Math.min(S(12.5), Math.floor(heAvail / (String(str).length * 0.5) * 2) / 2);
  let heS = heFit(heTxt);
  if (heTxt && heS < 10.5) { heTxt = heTxt.replace(/ ה׳\S+$/, ""); heS = heFit(heTxt); }
  const lt = text(r1, hebDate, F(13), "medium"); lt.minimumScaleFactor = 0.85; r1.addSpacer(8);
  if (heTxt && heS >= 9) { const he = text(r1, heTxt, heS, "regular", GRAY); he.minimumScaleFactor = 0.9; }
  r1.addSpacer();
  const cityBox = r1.addStack(); cityBox.centerAlignContent(); cityBox.url = LIEU_URL;   // le bouton du lieu
  const pin = cityBox.addImage(SFSymbol.named("mappin.circle.fill").image); pin.imageSize = new Size(F(12), F(12)); pin.tintColor = BLUE;
  cityBox.addSpacer(3); text(cityBox, CITY, S(12.5), "semibold", BLUE);
  w.addSpacer(GAP + extra);
  // 2e ligne : la paracha à gauche, les zmanim en gros à droite.
  const top = w.addStack(); top.size = new Size(W, L.block); top.centerAlignContent(); top.url = ZMANIM_URL;   // toucher la paracha ou les zmanim : tous les zmanim
  const left = top.addStack(); left.layoutVertically(); left.size = new Size(LEFT_W, L.block);
  left.addSpacer();
  const SIDE = L.side;
  const ksavSc = ksavImg ? (SIDE ? L.kwUse / ksavImg.size.width : Math.min(L.HE * 1.75 / 150, LEFT_W / ksavImg.size.width)) : 0;
  const ksavW = ksavImg ? Math.floor(ksavImg.size.width * ksavSc) : 0;
  const l2 = left.addStack(); l2.centerAlignContent(); if (SIDE) l2.size = new Size(LEFT_W, 0);
  const pbox = SIDE ? l2.addStack() : l2; if (SIDE) pbox.size = new Size(LEFT_W - ksavW - Math.round(6 * K), 0);
  const pt = text(pbox, L.nlines === 2 ? `${PNAME2.a}\n${PNAME2.b}` : PNAME, L.PS, "semibold");
  pt.minimumScaleFactor = 0.9; pt.lineLimit = L.nlines;
  if (!SIDE) l2.addSpacer(); else { pbox.addSpacer(); l2.addSpacer(Math.round(6 * K)); }
  if (pHe) {
    const l3 = SIDE ? l2 : left.addStack(); if (!SIDE) l3.size = new Size(LEFT_W, 0);
    if (ksavImg) {
      const ki = l3.addImage(ksavImg); ki.imageSize = new Size(ksavW, Math.floor(ksavImg.size.height * ksavSc));
      ki.tintColor = BLUE;
    } else { const h = text(l3, `פרשת ${pHe}`, L.HE, "semibold", BLUE); h.minimumScaleFactor = 0.7; }
    if (!SIDE) l3.addSpacer();
  }
  left.addSpacer();
  top.addSpacer(6);
  const right = top.addStack(); right.layoutVertically(); right.size = new Size(RIGHT_W, L.block); right.url = ZMANIM_URL;
  right.addSpacer();
  const zb = right.addStack(); zb.layoutVertically(); zb.spacing = ZSP;
  upcoming.slice(0, L.nZ).forEach((z, i) => zmanRow(zb, z, i === 0, false, RIGHT_W - L.timeW - 4, L.zs, L.timeW));
  right.addSpacer(Math.round(4 * K));
  const hint = right.addStack(); hint.size = new Size(RIGHT_W, 0); hint.url = ZMANIM_URL; hint.addSpacer();
  const ht = text(hint, "Tous les horaires ›", ZHS, "semibold", BLUE); ht.lineLimit = 1; ht.minimumScaleFactor = 0.8;
  right.addSpacer();
  // 3e ligne : le compte à rebours du prochain jour Chabad.
  if (CDH) {
    w.addSpacer(GAP + extra);
    const cd = w.addStack(); cd.size = new Size(W, CDH); cd.centerAlignContent();
    const pill = cd.addStack(); pill.cornerRadius = 7; pill.setPadding(3, 8, 3, 8); pill.size = new Size(PILL_W, 0);
    const g = new LinearGradient(); g.colors = [new Color("#2F6DB0"), new Color("#6A4FD1")]; g.locations = [0, 1];
    g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); pill.backgroundGradient = g;
    const pl = text(pill, cdLabel, CDS, "semibold", Color.white()); pl.minimumScaleFactor = 0.75;
    cd.addSpacer(8);
    const nb = cd.addStack(); nb.size = new Size(CD_NAME_W, 0);
    const nt = text(nb, nextDay.name, CDS, "regular", GRAY); nt.lineLimit = cdNL; nt.minimumScaleFactor = 0.85;
    nb.addSpacer();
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
  if (TXT && TXT.split) {
    // Toutes les parties de la page, l'une sous l'autre, séparées par un trait fin, sur le panneau doux.
    if (!pageImg) { const g = new LinearGradient(); g.locations = [0, 1];
      g.colors = [Color.dynamic(new Color("#E6EEF9"), new Color("#1D2633")), Color.dynamic(new Color("#EEE7FA"), new Color("#261F35"))];
      g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); row.backgroundGradient = g; row.cornerRadius = R; }
    const PPs = TXT.PPs; row.setPadding(PPs, PPs, PPs, PPs);
    const ts = TXT.ts, ss = srcSize(ts), H = pageH - 2 * PPs;
    const list = row.addStack(); list.layoutVertically(); list.size = new Size(W - 2 * PPs, H);
    list.addSpacer();
    pageText.forEach((it, i) => {
      if (i) {
        list.addSpacer(TXT.SPD);
        const sep = list.addStack(); sep.size = new Size(W - 2 * PPs, 1); sep.backgroundColor = Color.dynamic(new Color("#2F6DB0", 0.16), new Color("#FFFFFF", 0.14));
        list.addSpacer(TXT.SPD);
      }
      const cut = TXT.r.lines[i] > 0;
      const sec = list.addStack(); sec.size = new Size(W - 2 * PPs, 0); sec.topAlignContent(); sec.url = partUrl(i + 1);
      const col = sec.addStack(); col.layoutVertically(); col.size = new Size(TXT.TWd, 0);
      const r = col.addStack(); r.size = new Size(TXT.TWd, 0); r.addSpacer();
      const t = r.addText(it.t); t.font = pitFont(ts); t.textColor = INK; t.rightAlignText();
      if (cut) t.lineLimit = TXT.r.lines[i];
      if (it.s) {
        // Source : en tout petit pour une partie longue ou coupée, sinon à sa taille normale.
        col.addSpacer(Math.round(2 * K));
        // À la fin de la ligne (à gauche en hébreu), en petit, comme dans le livre.
        const sr = col.addStack(); sr.size = new Size(TXT.TWd, 0);
        const st = sr.addText(it.s); st.font = pitFont(ss); st.textColor = GRAY; st.lineLimit = 2; st.minimumScaleFactor = 0.9;
        sr.addSpacer();
      }
      if (TXT.LWd) {
        sec.addSpacer(Math.round(6 * K));
        const lb = sec.addStack(); lb.size = new Size(TXT.LWd, 0); lb.addSpacer();
        const l = lb.addText(it.l ? it.l + "." : ""); l.font = pitFont(ts, true); l.textColor = BLUE; l.lineLimit = 1;
      }
    });
    list.addSpacer();
  } else if (TXT) {
    // Le pitgam en vrai texte, sur un panneau au dégradé doux (le même que derrière les pages en image).
    if (!pageImg) { const g = new LinearGradient(); g.locations = [0, 1];
      g.colors = [Color.dynamic(new Color("#E6EEF9"), new Color("#1D2633")), Color.dynamic(new Color("#EEE7FA"), new Color("#261F35"))];
      g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); row.backgroundGradient = g; row.cornerRadius = R; }
    row.setPadding(PP, PP, PP, PP); row.topAlignContent();
    const ts = TXT.ts, ss = srcSize(ts), it = items[0], TW = twFor(TXT.cols);
    // Colonne de texte (à gauche de la colonne des boutons) : texte, source, et « la suite » s'il est coupé.
    const body = row.addStack(); body.layoutVertically(); body.size = new Size(TW, pageH - 2 * PP); body.url = partUrl(ACTIVE);
    body.addSpacer();
    const r = body.addStack(); r.size = new Size(TW, 0); r.addSpacer();
    const t = r.addText(it.t); t.font = pitFont(ts); t.textColor = INK; t.rightAlignText();
    // Trop long pour la place : on écrit ce qui tient ; toucher le pitgam l'ouvre en entier.
    // Coupé : on garde la place de « La suite » et de la source en petit.
    const smallSrc = it.s ? Math.round(4 * K) + textLines(it.s, srcSize(ts), TW) * srcSize(ts) * LH : 0;
    const room = n => Math.floor((TXT.box - MIN * 1.6 - Math.round(3 * K) - n - 4) / (ts * LH));
    // Panneau très petit (petit iPhone) : si la source empêche d'écrire 2 lignes, elle reste dans la vue en grand.
    const showSrc = it.s && (TXT.k || room(smallSrc) >= 2);
    if (!TXT.k) t.lineLimit = Math.max(1, room(showSrc ? smallSrc : 0));
    if (showSrc) {
      body.addSpacer(Math.round(4 * K));
      const sr = body.addStack(); sr.size = new Size(TW, 0);
      const st = sr.addText(it.s); st.font = pitFont(ss); st.textColor = GRAY; st.lineLimit = 2; st.minimumScaleFactor = 0.9;
      sr.addSpacer();
    }
    if (!TXT.k) {
      body.addSpacer(Math.round(3 * K));
      const fr = body.addStack(); fr.size = new Size(TW, 0);
      const ft = fr.addText("La suite ›"); ft.font = Font.semiboldSystemFont(MIN); ft.textColor = BLUE; ft.lineLimit = 1;
      fr.addSpacer();
    }
    body.addSpacer();
    row.addSpacer(Math.round(8 * K));
    // Les boutons : un rond par partie (א en haut, puis à gauche s'il y a 2 colonnes). Celui affiché est plein, en bleu.
    const cols = TXT.cols, rows = Math.ceil(NB / cols), H = pageH - 2 * PP;
    const bh = Math.max(16, Math.min(BW, Math.floor((H - (rows - 1) * BG_) / rows)));   // toujours dans la place
    const strip = row.addStack(); strip.size = new Size(cols * BW + (cols - 1) * BG_, H); strip.topAlignContent();
    for (let c = cols - 1; c >= 0; c--) {            // colonne de droite d'abord (on lit de droite à gauche)
      const col = strip.addStack(); col.layoutVertically(); col.size = new Size(BW, H);
      for (let r = 0; r < rows; r++) {
        const i = (cols - 1 - c) * rows + r; if (i >= NB) break;
        if (r) col.addSpacer(BG_);
        const p = pageText[i], on = i + 1 === ACTIVE;
        const b = col.addStack(); b.size = new Size(BW, bh); b.centerAlignContent(); b.cornerRadius = bh / 2;
        b.backgroundColor = on ? BLUE : Color.dynamic(new Color("#FFFFFF", 0.85), new Color("#000000", 0.35));
        b.url = partUrl(i + 1);
        const bt = b.addText(p.l || String(i + 1)); bt.font = pitFont(Math.min(S(14), bh * 0.62), true); bt.textColor = on ? Color.white() : BLUE;
        bt.lineLimit = 1; bt.minimumScaleFactor = 0.7;
      }
      col.addSpacer();
      if (c) strip.addSpacer(BG_);
    }
  } else { row.addSpacer(); addPage(row, W - 2 * MAT, pageH - 2 * MAT, 1.25); row.addSpacer(); }
} else {
  // Medium : infos à gauche ; à droite, le pitgam du jour en texte (une partie à la fois, celle de l'heure),
  // ou la page en image si elle n'a pas de texte.
  const W = WS.width - 2 * PAD - 4, H = WS.height - 2 * PAD;
  const LW = pageText ? Math.round(W * 0.44) : 0, KM = Math.min(1, WS.width / 338), MS = n => Math.round(n * KM * 2) / 2;
  const row = w.addStack(); row.centerAlignContent();
  const left = row.addStack(); left.layoutVertically(); if (LW) left.size = new Size(LW, H);
  if (!LW) { chabadBadge(left, 11, true); left.addSpacer(4); }
  else if (nextDay) {
    // À côté du texte, la place manque : la pastille seule (« J-6 · 19 Tevet »), alignée à gauche.
    const pr = left.addStack(); pr.size = new Size(LW, 0); const pill = pr.addStack(); pill.cornerRadius = 7; pill.setPadding(3, 8, 3, 8);
    const pg = new LinearGradient(); pg.colors = [new Color("#2F6DB0"), new Color("#6A4FD1")]; pg.locations = [0, 1];
    pg.startPoint = new Point(0, 0); pg.endPoint = new Point(1, 1); pill.backgroundGradient = pg;
    const plt = text(pill, `${whenText(nextDay)} · ${nextDay.heb}`, 11, "semibold", Color.white()); plt.minimumScaleFactor = 0.7;
    pr.addSpacer(); left.addSpacer(5);
  }
  const l1 = left.addStack(); l1.centerAlignContent(); text(l1, hebDate, LW ? MS(13) : 15); l1.addSpacer(LW ? 5 : 10);
  // Le lieu (bouton) : à côté de la date, ou sur sa propre ligne quand le pitgam prend la moitié droite.
  const cityRow = LW ? left.addStack() : l1;
  const cityBox = cityRow.addStack(); cityBox.centerAlignContent(); cityBox.url = LIEU_URL;
  if (LW) { const pin = cityBox.addImage(SFSymbol.named("mappin.circle.fill").image); pin.imageSize = new Size(MS(11), MS(11)); pin.tintColor = BLUE; cityBox.addSpacer(3); }
  const longCity = LW && sysW(CITY, MS(12.5)) > LW - MS(11) - 3;      // nom très long : sur 2 lignes, coupé aux traits d'union
  const ct = text(cityBox, longCity ? CITY.replace(/-/g, "-\u200B") : CITY, LW ? MS(12.5) : 15, "regular", BLUE); ct.minimumScaleFactor = 0.6;
  if (longCity) ct.lineLimit = 2;
  if (LW) { l1.size = new Size(LW, 0); l1.addSpacer(); cityRow.size = new Size(LW, 0); cityBox.size = new Size(LW, 0); cityBox.addSpacer(); }
  const pr2 = left.addStack(); if (LW) pr2.size = new Size(LW, 0); text(pr2, parasha || "—", LW ? MS(22) : 30, "medium"); if (LW) pr2.addSpacer();
  left.addSpacer();
  const zbox = left.addStack(); zbox.layoutVertically(); zbox.url = ZMANIM_URL;
  upcoming.slice(0, 2).forEach((z, i) => LW ? zmanRow(zbox, z, i === 0, true, LW - Math.ceil(MS(14) * 3.3) - 4, MS(14), Math.ceil(MS(14) * 3.3)) : zmanRow(zbox, z, i === 0, false, 128));
  row.addSpacer(8);
  if (pageText) {
    const it = pageText[ACTIVE - 1], PPm = 7, RW = W - LW - 8, tw = RW - 2 * PPm - (it.l ? 16 : 0), th = H - 2 * PPm;
    const lh = PF ? PF.lh : 1.22;
    const lines = (str, size) => String(str).split("\n").reduce((n, para) => {
      const max = tw * 0.95, sp = charW(" ") * size; let k = 1, x = 0;
      for (const word of para.split(" ")) { let ww = 0; for (const c of word) ww += charW(c) * size;
        if (x && x + sp + ww > max) { k++; x = ww; } else x += (x ? sp : 0) + ww; }
      return n + k; }, 0);
    // La plus grande taille où la partie tient en entier (avec sa source) ; sinon 10 points, coupée par « … ».
    const srcS = size => Math.max(7, Math.round(size * 0.72 * 2) / 2);
    const srcH = size => it.s ? 3 + lines(it.s, srcS(size)) * srcS(size) * lh : 0;
    let ts = 10, whole = false;
    for (let z = 15; z >= 10; z -= 0.5) if (lines(it.t, z) * z * lh + srcH(z) <= th) { ts = z; whole = true; break; }
    const panel = row.addStack(); panel.size = new Size(RW, H); panel.cornerRadius = 10; panel.setPadding(PPm, PPm, PPm, PPm);
    const g = new LinearGradient(); g.locations = [0, 1];
    g.colors = [Color.dynamic(new Color("#E6EEF9"), new Color("#1D2633")), Color.dynamic(new Color("#EEE7FA"), new Color("#261F35"))];
    g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); panel.backgroundGradient = g; panel.topAlignContent();
    const col = panel.addStack(); col.layoutVertically(); col.size = new Size(tw, th);
    col.addSpacer();
    const r = col.addStack(); r.size = new Size(tw, 0); r.addSpacer();
    const t = r.addText(it.t); t.font = pitFont(ts); t.textColor = INK; t.rightAlignText();
    const showSrc = it.s && (whole || th - srcH(ts) >= 2 * ts * lh);
    if (!whole) t.lineLimit = Math.max(1, Math.floor((th - (showSrc ? srcH(ts) : 0) - 2) / (ts * lh)));
    if (showSrc) { col.addSpacer(3); const sr = col.addStack(); sr.size = new Size(tw, 0);
      const st = sr.addText(it.s); st.font = pitFont(srcS(ts)); st.textColor = GRAY; st.lineLimit = 2; sr.addSpacer(); }
    col.addSpacer();
    if (it.l) { panel.addSpacer(4); const lb = panel.addStack(); lb.size = new Size(12, 0);
      const l = lb.addText(it.l + "."); l.font = pitFont(Math.min(ts + 1, 15), true); l.textColor = BLUE; l.lineLimit = 1; }
  } else addPage(row, 150, H);
}

// Toucher le widget : si la page a son texte, il s'ouvre en texte (carte qu'on fait glisser) ; sinon l'image de
// la page, seule, en grand (on peut zoomer).
w.url = pageText ? partUrl(ACTIVE) : pageUrl;
// Nouvelle mise à jour au prochain zman (ou dans 1 h au plus).
w.refreshAfterDate = upcoming[0] ? new Date(Math.min(upcoming[0].at.getTime() + 60000, now.getTime() + 3600000)) : new Date(now.getTime() + 3600000);

if (config.runsInWidget) Script.setWidget(w);
else if (QUIT) {}
else if (family === "medium") await w.presentMedium();
else await w.presentLarge();
Script.complete();
