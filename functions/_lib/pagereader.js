// MADE BY tools/build-cloudflare.js FROM pagereader.js: don't edit here.
// Reads events from ordinary web pages (a town's "Events" or "Calendar" page) when the site
// has no calendar feed. No dependencies; shared by server.js and the Cloudflare copy.
//
// How it works: the page is turned into a small tree of elements. Every short element whose
// text is a date ("Sat, Jan 9", "9 janvier 2027", <time datetime>, "01/09/2027") is found, and
// from each date we walk up to the nearest block that also holds a link with a real title.
// Each such block is one event. Microdata (itemtype=".../Event") and h-event are read too.

const VOID = new Set("area base br col embed hr img input link meta param source track wbr".split(" "));
const AUTOCLOSE = { p: 1, li: 1, dt: 1, dd: 1, tr: 1, td: 1, th: 1, option: 1 };

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" };
Object.assign(ENT, { agrave: "à", aacute: "á", acirc: "â", atilde: "ã", auml: "ä", aring: "å", egrave: "è", eacute: "é", ecirc: "ê", euml: "ë", igrave: "ì", iacute: "í", icirc: "î", iuml: "ï",
  ograve: "ò", oacute: "ó", ocirc: "ô", otilde: "õ", ouml: "ö", ugrave: "ù", uacute: "ú", ucirc: "û", uuml: "ü", ntilde: "ñ", ccedil: "ç", szlig: "ß", Agrave: "À", Eacute: "É", Egrave: "È", Ouml: "Ö", Uuml: "Ü", Auml: "Ä", oslash: "ø", aelig: "æ", euro: "€", pound: "£", middot: "·", bull: "•", laquo: "«", raquo: "»", deg: "°" });
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === "#") { const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1); try { return String.fromCodePoint(n); } catch { return " "; } }
  return ENT[e.toLowerCase()] ?? m;
});

function parseHTML(html) {
  const root = { tag: "#root", attrs: {}, kids: [], parent: null };
  let cur = root;
  const re = /<!--[\s\S]*?-->|<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/?([a-zA-Z][\w:-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[4] != null) { const t = m[4]; if (t.trim()) cur.kids.push(decode(t)); continue; }
    if (!m[2]) continue;
    const tag = m[2].toLowerCase();
    if (m[0][1] === "/") { // closing tag: pop to the matching open element, if any
      let n = cur; while (n && n.tag !== tag) n = n.parent;
      if (n && n.parent) cur = n.parent;
      continue;
    }
    const attrs = {};
    for (const a of (m[3] || "").matchAll(/([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? "");
    if (AUTOCLOSE[tag] && cur.tag === tag) cur = cur.parent;
    const el = { tag, attrs, kids: [], parent: cur };
    cur.kids.push(el);
    if (!VOID.has(tag) && !m[0].endsWith("/>")) cur = el;
  }
  return root;
}
function text(el) {
  if (typeof el === "string") return el;
  if (el._t != null) return el._t;
  const block = /^(p|div|li|h\d|br|tr|td|dt|dd|section|article|span|time)$/.test(el.tag);
  let s = el.kids.map(text).join(block ? " " : " ");
  return (el._t = s.replace(/\s+/g, " ").trim());
}
const linkText = (a) => text(a) || (a.attrs["aria-label"] || a.attrs.title || "").trim();
function* walk(el) { for (const k of el.kids) if (typeof k !== "string") { yield k; yield* walk(k); } }
const find = (el, fn) => { for (const k of walk(el)) if (fn(k)) return k; return null; };
const findAll = (el, fn) => { const out = []; for (const k of walk(el)) if (fn(k)) out.push(k); return out; };

// ---------------- dates in many languages ----------------
const MONTHS = {};
[
  ["january jan enero ene janvier janv janv. januar jän gennaio gen janeiro januari январь января янв", 1],
  ["february feb febrero febr février févr fevrier februar febbraio fevereiro fev februari февраль февраля фев", 2],
  ["march mar marzo mars märz maerz mrz março marco maart март марта", 3],
  ["april apr abril avril avr aprile aprilе апрель апреля", 4],
  ["may mayo mai maggio mag maio mei май мая", 5],
  ["june jun junio juin juni giugno giu junho июнь июня", 6],
  ["july jul julio juillet juil juli luglio lug julho июль июля", 7],
  ["august aug agosto ago août aout augustus авг август августа", 8],
  ["september sep sept septiembre septembre settembre set setembro сентябрь сентября сен", 9],
  ["october oct octubre octobre oktober okt ottobre ott outubro out октябрь октября", 10],
  ["november nov noviembre novembre novembro ноябрь ноября", 11],
  ["december dec diciembre dic décembre decembre dezember dez dicembre dezembro декабрь декабря дек", 12],
].forEach(([names, n]) => names.split(" ").forEach((w) => (MONTHS[w.replace(/\.$/, "")] = n)));
const MON_RE = Object.keys(MONTHS).sort((a, b) => b.length - a.length).map((w) => w.replace(/\./g, "\\.")).join("|");
const D_MON = new RegExp(`(?:^|[^\\p{L}\\d])(\\d{1,2})(?:st|nd|rd|th|er|º|\\.)?\\s*(?:de\\s+)?(${MON_RE})\\.?(?![\\p{L}])(?:\\s*(?:de\\s+)?,?\\s*(\\d{4}))?`, "iu");
const MON_D = new RegExp(`(?:^|[^\\p{L}])(${MON_RE})\\.?(?![\\p{L}])\\s*(\\d{1,2})(?:st|nd|rd|th)?(?!\\d)(?:,?\\s*(\\d{4}))?`, "iu");
const ISO = /(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/;
const NUM = /(?:^|[^\d])(\d{1,2})[\/.](\d{1,2})[\/.](\d{4}|\d{2})(?!\d)/;
const TIME = /(?:^|[^\d:])(\d{1,2})(?::(\d{2}))?\s*(a\.?\s?m\.?|p\.?\s?m\.?)(?![a-z])|(?:^|[^\d:])([01]?\d|2[0-3])[:h](\d{2})(?!\d)/i;

// a date (and maybe time) written in `s`; `usStyle` decides 01/02 = Jan 2 (US) or 1 Feb
function readDate(s, usStyle, now = new Date()) {
  let y, mo, d, hh, mm;
  let m = s.match(ISO);
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; if (m[4]) { hh = +m[4]; mm = +m[5]; } }
  else if ((m = s.match(MON_D)) && MONTHS[m[1].toLowerCase().replace(/\.$/, "")] && +m[2] >= 1 && +m[2] <= 31) { mo = MONTHS[m[1].toLowerCase().replace(/\.$/, "")]; d = +m[2]; y = m[3] ? +m[3] : null; }
  else if ((m = s.match(D_MON)) && MONTHS[m[2].toLowerCase().replace(/\.$/, "")] && +m[1] >= 1 && +m[1] <= 31) { d = +m[1]; mo = MONTHS[m[2].toLowerCase().replace(/\.$/, "")]; y = m[3] ? +m[3] : null; }
  else if ((m = s.match(NUM))) {
    let a = +m[1], b = +m[2]; y = +m[3]; if (y < 100) y += 2000;
    if (a > 12 && b <= 12) [d, mo] = [a, b]; else if (b > 12 && a <= 12) [mo, d] = [a, b]; else if (usStyle) [mo, d] = [a, b]; else [d, mo] = [a, b];
  } else return null;
  if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) return null;
  if (!y) { // no year written: the occurrence from a month ago up to 11 months ahead
    const from = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    y = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].find((yy) => new Date(yy, mo - 1, d) >= from);
  }
  if (hh == null) {
    const t = s.match(TIME);
    if (t) {
      if (t[3]) { hh = +t[1] % 12 + (/p/i.test(t[3]) ? 12 : 0); mm = +(t[2] || 0); }
      else { hh = +t[4]; mm = +t[5]; }
    }
  }
  const pad = (n) => String(n).padStart(2, "0");
  return { start: `${y}-${pad(mo)}-${pad(d)}T${pad(hh ?? 0)}:${pad(mm ?? 0)}:00`, allDay: hh == null };
}
const looksLikeDate = (s, us) => s.length <= 90 && !!readDate(s, us);
// "Jan 9 – Feb 20", "dal 17 dicembre al 6 gennaio 2027", "9.-12. Januar": start, and end when a second date follows
function readRange(s, us, now) {
  // "9.-12. Januar 2027", "9–12 de enero": two days sharing one month
  const dd = s.match(new RegExp(`(?:^|[^\\d])(\\d{1,2})\\.?\\s*[-–—]\\s*(\\d{1,2})\\.?\\s*(?:de\\s+)?((?:${MON_RE})\\.?(?![\\p{L}])[^]*)$`, "iu"));
  if (dd && +dd[1] < +dd[2]) {
    const b = readDate(dd[2] + " " + dd[3], us, now), a = readDate(dd[1] + " " + dd[3], us, now);
    if (a && b) return { ...a, end: b.start };
  }
  const a = readDate(s, us, now); if (!a) return null;
  const cut = s.search(/\s(?:-|–|—|to|bis|au|al|a|until|through|thru|hasta|fino al|à|tot|по)\s|\s?[-–—]\s?/i);
  if (cut > 0) {
    let rest = s.slice(cut).replace(/^\s*(?:-|–|—|to|bis|au|al|a|until|through|thru|hasta|fino al|à|tot|по)\s*/i, "");
    if (/^\d{1,2}(?:st|nd|rd|th|\.)?(?:,?\s*\d{4})?\s*$/.test(rest.trim())) rest = rest + " " + s.slice(0, cut).replace(/[^\p{L}\s]|\d/gu, " "); // "Jan 9-12": borrow the month
    const b = readDate(rest, us, now);
    if (b && b.start > a.start) {
      if (!/\d{4}/.test(s.slice(0, cut)) && /\d{4}/.test(rest)) { // "17 dic – 6 gen 2027": year written once at the end
        a.start = b.start.slice(0, 4) + a.start.slice(4);
        if (a.start > b.start) a.start = (+b.start.slice(0, 4) - 1) + a.start.slice(4);
      }
      if (b.start > a.start) return { ...a, end: b.start };
    }
  }
  return a;
}

// ---------------- event data inside scripts ----------------
const TITLE_K = /^(title|name|eventname|event_name|eventtitle|summary|headline|titel|titre|titulo|nombre)$/i;
const START_K = /^(startdt|start_dt|start|startdate|start_date|startdatetime|starttime|start_time|startat|starts_at|begin|begins|datefrom|date_from|fromdate|dtstart|shortdate|eventdate|event_date|eventstart|event_start|startdateutc|start_utc)$/i;
const END_K = /^(enddt|end_dt|end|enddate|end_date|enddatetime|endtime|end_time|endat|ends_at|dateto|date_to|todate|dtend|last_date|enddateutc|end_utc)$/i;
const URL_K = /^(url|link|href|permalink|path|slug|detailurl|detail_url|eventurl|event_url|uri|id)$/i;
const DATEISH = /^\d{4}-\d{2}-\d{2}/;
function scriptEvents(html, absUrl, usStyle) {
  const found = [];
  const take = (o) => {
    let title, start, end, url, where = "", image = "", desc = "";
    for (const [k, v] of Object.entries(o)) {
      if (v == null || typeof v === "object" && !(v && (v.url || v.name))) continue;
      const sv = typeof v === "object" ? String(v.url || v.name || "") : String(v);
      if (!title && TITLE_K.test(k) && sv.length >= 3 && sv.length < 200 && !DATEISH.test(sv)) title = sv;
      else if (!start && START_K.test(k) && DATEISH.test(sv)) start = sv;
      else if (!end && END_K.test(k) && DATEISH.test(sv)) end = sv;
      else if (!url && URL_K.test(k) && /^(https?:\/\/|\/)[^\s]{2,}$/.test(sv)) url = sv;
      else if (!where && /^(location|venue|place|address|locationname|venuename|lieu|ort|luogo|lugar)$/i.test(k)) where = sv.slice(0, 160);
      else if (!image && /^(image|imageurl|image_url|thumbnail|photo|picture|img)$/i.test(k) && /^(https?:)?\/\//.test(sv)) image = sv;
      else if (!desc && /^(description|summary|teaser|excerpt|intro)$/i.test(k) && sv.length > 20) desc = sv.replace(/<[^>]+>/g, " ").slice(0, 400);
    }
    if (!title || !start) return;
    if (/T?\d{2}:\d{2}:(?!00)\d{2}/.test(start.slice(10))) return; // a to-the-second time is when something was posted, not an event
    const s = readDate(start, usStyle), en = end ? readDate(end, usStyle) : null;
    if (!s) return;
    found.push({ title: decode(decode(title)).replace(/\s+/g, " ").trim(), start: s.start, allDay: s.allDay && !/T\d/.test(start), end: en && en.start > s.start ? en.start : null,
      url: url ? absUrl(url) : "", where: decode(where), desc: decode(desc), image: image ? absUrl(image) : "" });
  };
  const walkJ = (o, depth = 0) => {
    if (!o || typeof o !== "object" || depth > 12 || found.length > 300) return;
    if (Array.isArray(o)) return o.forEach((x) => walkJ(x, depth + 1));
    take(o);
    for (const v of Object.values(o)) if (v && typeof v === "object") walkJ(v, depth + 1);
  };
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1], body = m[2].trim();
    if (!body || /ld\+json/i.test(attrs) || body.length > 3e6) continue;
    if (/application\/json|__NEXT_DATA__|__NUXT_DATA__/i.test(attrs) || /^[\[{]/.test(body)) { try { walkJ(JSON.parse(body)); continue; } catch {} }
    // JS: JSON assigned to a variable, or object literals with simple quoted values
    for (const j of body.matchAll(/=\s*(\[\s*\{[\s\S]{20,}?\}\s*,?\s*\])\s*(?:;|$)/g)) { try { walkJ(JSON.parse(j[1])); } catch {
      for (const lit of j[1].matchAll(/\{[^{}]{10,1500}\}/g)) {
        const o = {}; for (const kv of lit[0].matchAll(/["']?(\w+)["']?\s*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) o[kv[1]] = (kv[2] ?? kv[3]).replace(/\\(.)/g, "$1");
        take(o);
      }
    } }
  }
  // a list only: one event in a script is usually the page's own event, read elsewhere
  return new Set(found.map((f) => f.title)).size >= 2 ? found : [];
}

// ---------------- what counts as an event ----------------
const NEWS_URL = /\/(news|newsflash|newsroom|press|press-?releases?|pressemitteilungen?|blogs?|articles?|stories|story|statements?|media-releases?|announcements?|notices?|alerts?|updates?|actualites?|actualit%C3%A9s|nachrichten|aktuelles|meldungen|noticias|notizie|comunicati|nieuws|новости|posts?)(\/|$|\?|-|\.)/i;
const EVENT_URL = /event|calendar|agenda|veranstalt|termin|evento|evenement|%C3%A9v%C3%A9nement|événement|activit|happening|festival|exhibit|concert|workshop|manifestaz|mostra|spettacol|espect|taller|kalender|wydarzen|evenemang|afisha|meropriyat|libcal|tribe|occurrence/i;
const pathOf = (u) => { try { const x = new URL(u); return x.pathname + x.search; } catch { return ""; } };
function keepItem(e, opts) {
  const p = pathOf(e.url || "");
  if (NEWS_URL.test(p) || (/\/\d{4}\/\d{1,2}\/\d{1,2}\//.test(p) && !EVENT_URL.test(p))) return false;
  return !!opts.eventsPage || EVENT_URL.test(p);
}
// take out the date and times a title was written with ("Jan 01 The Redemption Race 09:00 AM - 11:00 AM")
function cleanTitle(t, dateText) {
  let s = t;
  if (dateText && dateText.length < 60) s = s.split(dateText).join(" ");
  s = s.replace(/\b\d{1,2}(:\d{2})?\s*(am|pm|a\.m\.|p\.m\.)\s*(-|–|to)\s*(\w{3},?\s*\d{1,2}\s*)?\d{1,2}(:\d{2})?\s*(am|pm|a\.m\.|p\.m\.)/gi, " ")
    .replace(/\b\d{1,2}:\d{2}\s*(am|pm)\b/gi, " ")
    .replace(new RegExp(`^\\s*(?:(?:mon|tue|wed|thu|fri|sat|sun)\\w*\\.?,?\\s*)?(?:${MON_RE})\\.?\\s*\\d{1,2}\\b[,.]?`, "iu"), " ")
    .replace(/\s*[|•·]\s*$/, "").replace(/\s+/g, " ").trim();
  return s.length >= 4 ? s : t.trim();
}

// ---------------- the reader ----------------
const NAV = /^(close|open|toggle|expand|collapse|skip|cancel|zoom|sign up|register now|book now|reserve|log ?in|view online|watch( live| online)?|live ?stream|agenda|minutes|packet|video|read more|more|learn more|details|view( all| more| details| event)?|see (all|more)|calendar|events?|more info(rmation)?|register|rsvp|tickets?|buy tickets|add to (my )?calendar|google|outlook|ical|share|next|previous|prev|back|home|menu|search|print|subscribe|submit an event|today|month|week|list|day|\d+|en savoir plus|plus|mehr|weiterlesen|leer más|ver más|más información|scopri di più|leggi tutto|saiba mais|lees meer|подробнее)$/i;

// a card's picture: <img> (src, lazy-load data-src or srcset) or a CSS background, never an icon or a data: stub
function imgSrc(k) {
  const a = k.attrs || {};
  let u = "";
  if (k.tag === "img" || k.tag === "source") {
    if ((+a.width && +a.width < 120) || (+a.height && +a.height < 80)) return "";
    if (/logo|icon|avatar|badge|sprite|emoji|share|social/i.test((a.class || "") + " " + (a.alt || ""))) return "";
    const set = a.srcset || a["data-srcset"] || "";
    if (set) {
      const c = set.split(/,\s+/).map((x) => { const [s, d] = x.trim().split(/\s+/); return { s, w: parseInt(d) || 0 }; }).filter((x) => x.s);
      u = (c.filter((x) => x.w >= 600).sort((p, q) => p.w - q.w)[0] || c.sort((p, q) => q.w - p.w)[0] || {}).s || "";
    }
    const direct = a["data-src"] || a["data-lazy-src"] || a["data-original"] || a.src || "";
    if (!u || (direct && !/^data:/i.test(direct) && !set)) u = direct || u;
  } else {
    const m = String(a.style || "").match(/background(?:-image)?\s*:[^;]*url\(\s*['"]?([^'")]+)/i);
    u = m ? m[1] : a["data-bg"] || a["data-background-image"] || "";
  }
  if (!u || /^data:/i.test(u) || /\.(svg|ico|gif)(\?|#|$)|logo|icon|sprite|placeholder|spacer|blank\./i.test(u)) return "";
  return u;
}
function parseHtmlEvents(html, pageUrl, opts = {}) {
  let { usStyle } = opts;
  let root;
  try { root = parseHTML(html.length > 4e6 ? html.slice(0, 4e6) : html); } catch { return []; }
  const host = (() => { try { return new URL(pageUrl).hostname; } catch { return ""; } })();
  if (usStyle == null) usStyle = /\.(gov|us|com|org)$/.test(host) && !/\.(uk|au|nz|ie|in|za)\b/.test(host);
  const absUrl = (h) => { try { return new URL(h, pageUrl).href.split("#")[0]; } catch { return ""; } };
  const out = [], seen = new Set();
  const push = (e, sure) => {
    if (!e.title || !e.start || e.title.length < 3 || NAV.test(e.title.trim())) return;
    if (!sure && !keepItem(e, opts)) return;
    const k = e.title.toLowerCase() + "|" + e.start.slice(0, 10), k2 = (e.url || "") + "|" + e.start.slice(0, 10);
    if (seen.has(k) || (e.url && e.url !== pageUrl && seen.has(k2))) return; seen.add(k); seen.add(k2);
    out.push({ ...e, title: e.title.slice(0, 160), src: pageUrl });
  };

  // 1. microdata and h-event
  for (const el of findAll(root, (e) => /schema\.org\/(\w*Event|Festival|Exhibition\w*)/i.test(e.attrs.itemtype || "") || /\bh-event\b/.test(e.attrs.class || ""))) {
    const prop = (name, cls) => find(el, (k) => (k.attrs.itemprop || "").split(" ").includes(name) || new RegExp(`\\b${cls}\\b`).test(k.attrs.class || ""));
    const nameEl = prop("name", "p-name"), startEl = prop("startDate", "dt-start"), endEl = prop("endDate", "dt-end");
    const attrDate = (x) => x && (x.attrs.content || x.attrs.datetime || x.attrs.title || text(x));
    const sd = attrDate(startEl); if (!sd || /\d{2}:\d{2}:(?!00)\d{2}/.test(sd)) continue;
    const s = readDate(sd, usStyle); if (!s) continue;
    const en = endEl ? readDate(attrDate(endEl), usStyle) : null;
    const link = prop("url", "u-url") || find(el, (k) => k.tag === "a" && k.attrs.href);
    const locEl = prop("location", "p-location"), img = prop("image", "u-photo") || find(el, (k) => k.tag === "img");
    push({ title: text(nameEl || link || el).slice(0, 160), start: s.start, allDay: s.allDay, end: en ? en.start : null,
      where: locEl ? text(locEl).slice(0, 160) : "", url: absUrl(link?.attrs.href || link?.attrs.content || "") || pageUrl,
      desc: text(prop("description", "p-summary") || { kids: [], tag: "x", attrs: {} }).slice(0, 400), image: img ? absUrl(img.attrs.src || img.attrs.content || "") : "" }, true);
  }
  if (out.length >= 2) return out;

  // 2. event data kept inside the page's scripts (JSON or JS object lists), for pages drawn by JavaScript
  for (const e of scriptEvents(html, absUrl, usStyle)) push(e);
  if (out.length >= 2) return out;

  // 3. date elements → the block around them that holds a titled link
  const isDateEl = (e) => {
    if (e.tag === "time" && e.attrs.datetime) return true;
    if (/^(a|h[1-6]|script|style|option|select|button|nav|header|footer|form|label)$/.test(e.tag) || /\b(title|heading|name|updated|modified|posted|byline)\b/i.test(e.attrs.class || "")) return false;
    const t = text(e);
    if (!t || t.length > 90 || !looksLikeDate(t, usStyle)) return false;
    return !e.kids.some((k) => typeof k !== "string" && looksLikeDate(text(k), usStyle)); // deepest only
  };
  const inChrome = (e) => { for (let p = e.parent; p; p = p.parent) if (/^(nav|header|footer|select)$/.test(p.tag) || /\b(breadcrumb|pagination|datepicker|mini-?cal|calendar-grid|fc-daygrid|ui-datepicker)\b/i.test(p.attrs.class || "")) return true; return false; };
  const dateEls = findAll(root, isDateEl).filter((e) => !inChrome(e));
  if (dateEls.length < 2) return out;
  const items = [];
  for (const de of dateEls) {
    let block = de.parent, link = null;
    const goodLink = (k) => k.tag === "a" && k.attrs.href && !/^(javascript:|mailto:|tel:|#)/i.test(k.attrs.href) && !/\.(jpe?g|png|gif|webp|pdf)(\?|$)/i.test(k.attrs.href) && linkText(k).length >= 4 && !NAV.test(linkText(k)) && !/^view full size/i.test(linkText(k));
    for (let p = de.parent, up = 0; p && up < 6; p = p.parent, up++) if (goodLink(p)) { link = p; block = p; break; } // the whole card is a link
    if (link) { if (findAll(block, (k) => dateEls.includes(k)).length > 3) continue; }
    else for (let up = 0; block && up < 7; up++, block = block.parent) {
      const links = findAll(block, goodLink);
      if (links.length) {
        const dates = findAll(block, (k) => dateEls.includes(k));
        if (dates.length > 3 || text(block).length > 1500) { block = null; break; } // grew into a whole list: this date has no own item
        link = links.sort((a, b) => linkText(b).length - linkText(a).length)[0];
        break;
      }
    }
    if (!block || !link) continue;
    const isHead = (k) => /^h[1-6]$/.test(k.tag) || /\b(title|heading)\b/i.test(k.attrs.class || "");
    let heading = find(block, isHead);
    if (!heading) { // the title may sit a level or two above the date's own box
      for (let p = block.parent, up = 0; p && up < 2; p = p.parent, up++) {
        if (findAll(p, (k) => dateEls.includes(k)).length > 3 || text(p).length > 1500) break;
        const h = find(p, isHead); if (h) { block = p; heading = h; const hl = find(h, goodLink) || (goodLink(h.parent) ? h.parent : null); if (hl) link = hl; break; }
      }
    } else { const hl = find(heading, goodLink); if (hl) link = hl; }
    let title = heading && text(heading).length >= 4 && !(text(heading).length < 40 && looksLikeDate(text(heading), usStyle)) ? text(heading) : linkText(link);
    title = decode(title);
    // the date and time written for people win over a machine time that may be in UTC
    let when = readRange(text(de), usStyle);
    const dt = de.tag === "time" ? de.attrs.datetime : "";
    let machine = null;
    if (dt) {
      machine = readDate(dt, usStyle);
      const off = dt.match(/T.*(Z|[+-]\d{2}:?\d{2})$/);
      if (machine && off && !machine.allDay) {
        if (opts.tzMin == null) machine.allDay = true; // unknown clock: keep the day, drop the time
        else { const ms = Date.parse(dt.replace(" ", "T")); if (isFinite(ms)) machine.start = new Date(ms + opts.tzMin * 60e3).toISOString().slice(0, 19); }
      }
      if (!when) when = machine;
    }
    if (!when) continue;
    if (when.allDay) { // a time written elsewhere in the block ("6:30 PM"), else the machine time
      const tm = text(block).match(TIME);
      const w2 = tm && readDate(when.start.slice(0, 10) + " " + tm[0], usStyle);
      if (w2 && !w2.allDay) when = { ...when, start: w2.start, allDay: false };
      else if (machine && !machine.allDay && machine.start.slice(0, 10) === when.start.slice(0, 10)) when = { ...when, start: machine.start, allDay: false };
    }
    // a second date in the same block is the end date ("Jan 9 – Feb 20")
    const others = findAll(block, (k) => k !== de && dateEls.includes(k));
    const endD = when.end ? { start: when.end } : others.length === 1 ? readDate(text(others[0]) || others[0].attrs.datetime, usStyle) : null;
    const img = find(block, (k) => !!imgSrc(k));
    const loc = find(block, (k) => /\b(location|venue|place|address|lieu|ort|luogo|lugar)\b/i.test(k.attrs.class || ""));
    const desc = find(block, (k) => k.tag === "p" && text(k).length > 40 && !looksLikeDate(text(k), usStyle));
    if (/\bnews\b|\bpress\b|\bblog\b/i.test((block.attrs.class || "") + " " + (block.parent?.attrs.class || ""))) continue;
    items.push({ title: cleanTitle(title.replace(/\s+/g, " ").trim(), text(de)), start: when.start, allDay: when.allDay, end: endD && endD.start > when.start ? endD.start : null,
      url: absUrl(link.attrs.href) || pageUrl, where: loc ? text(loc).slice(0, 160) : "", desc: desc ? text(desc).slice(0, 400) : "",
      image: img ? absUrl(imgSrc(img)) : "" });
  }
  // trust it only as a list: at least 2 events that link to different pages
  if (new Set(items.map((i) => i.url)).size >= 2) items.forEach((e) => push(e));
  return out;
}

// events from a parsed JSON answer (an events API that isn't one of the known ones)
function dataEvents(obj, pageUrl, usStyle = true) {
  const absUrl = (h) => { try { return new URL(h, pageUrl).href; } catch { return ""; } };
  const html = `<script type="application/json">${JSON.stringify(obj)}</script>`;
  return scriptEvents(html, absUrl, usStyle).map((e) => ({ ...e, url: e.url || pageUrl, src: pageUrl }));
}
export { parseHtmlEvents, dataEvents, readDate, readRange, parseHTML, text, decode };
