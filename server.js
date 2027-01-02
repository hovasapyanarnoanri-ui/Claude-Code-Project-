// Out & About helper server.
// Serves the app and reads event calendars from city / town websites,
// which a browser page cannot read on its own.
// Run:  node server.js   then open http://localhost:8080
// Needs Node.js 18 or newer. No packages to install.

const http = require("http");
const fs = require("fs");
const path = require("path");
const dns = require("dns").promises;
const net = require("net");
const crypto = require("crypto");
const stats = require("./stats");

const PORT = process.env.PORT || 8080;
const UA = "OutAndAbout/1.0 (community events finder)";
const DAY = 864e5;
const cache = new Map(); // key -> {t, v}
const CACHE_MS = 60 * 60 * 1000;

// ---------- fetching ----------
async function isPublicHost(host) {
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(host)) return false;
  let ips;
  try { ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((a) => a.address); } catch { return false; }
  return ips.every((ip) => !/^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|f[cd]|fe80)/i.test(ip));
}

async function get(url, { timeout = 9000, max = 3e6, headers = {}, method = "GET", body } = {}) {
  const u = new URL(url);
  if (!/^https?:$/.test(u.protocol) || !(await isPublicHost(u.hostname))) throw new Error("blocked url");
  let r, at = u;
  for (let hop = 0; ; hop++) { // follow redirects one at a time so a page can't send us to a private address
    r = await fetch(at, { method, body, headers: { "User-Agent": UA, Accept: "*/*", ...headers }, redirect: "manual", signal: AbortSignal.timeout(timeout) });
    if (r.status < 300 || r.status > 399 || !r.headers.get("location")) break;
    if (hop >= 4) throw new Error("too many redirects");
    at = new URL(r.headers.get("location"), at);
    if (!/^https?:$/.test(at.protocol) || !(await isPublicHost(at.hostname))) throw new Error("blocked url");
  }
  if (!r.ok) throw new Error("HTTP " + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > max) throw new Error("too big");
  return { text: buf.toString("utf8"), url: at.href, type: r.headers.get("content-type") || "" };
}
const getJSON = async (url, o) => JSON.parse((await get(url, o)).text);

async function cached(key, fn) {
  const c = cache.get(key);
  if (c && Date.now() - c.t < CACHE_MS) return c.v;
  const v = await fn();
  cache.set(key, { t: Date.now(), v });
  return v;
}

// ---------- which towns are nearby, and their websites ----------
function km(a, b) {
  const r = (x) => (x * Math.PI) / 180, dl = r(b.lat - a.lat), dn = r(b.lon - a.lon);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dn / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];

async function nearbyTowns(lat, lon, radiusKm, limit) {
  const R = Math.round(Math.min(radiusKm, 40) * 1000);
  const q = `[out:json][timeout:25];(nwr["place"~"^(city|town|village|suburb|borough)$"]["name"]["website"](around:${R},${lat},${lon});nwr["place"~"^(city|town)$"]["name"]["wikidata"](around:${R},${lat},${lon});relation["boundary"="administrative"]["admin_level"~"^[6-8]$"]["website"](around:200,${lat},${lon}););out tags center 80;`;
  let els = null;
  for (const url of OVERPASS) {
    try { els = (await getJSON(url, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" }, timeout: 30000 })).elements || []; break; }
    catch (e) { console.error("towns: map server failed", hostOf(url), e.message, e.cause?.code || e.cause?.message || ""); }
  }
  // also ask the address service which town (and city) this spot is in, with their official websites
  const own = [];
  for (const zoom of [10, 13]) {
    try {
      const r = await getJSON(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=${zoom}&extratags=1&namedetails=0`, { timeout: 12000 });
      const x = r.extratags || {}, name = r.name || r.address?.city || r.address?.town || r.address?.village || "";
      if (name) own.push({ type: "own", lat: +r.lat || lat, lon: +r.lon || lon, tags: { name, website: x.website || x["contact:website"] || x.url || "", wikidata: x.wikidata || "" } });
    } catch (e) { console.error("towns: address lookup failed", zoom, e.message); }
  }
  if (!els && !own.length) throw new Error("map servers busy"); // not remembered, so the next search tries again
  els = [...own, ...(els || [])];
  const towns = [];
  for (const e of els) {
    const t = e.tags || {}, p = { lat: e.lat ?? e.center?.lat ?? lat, lon: e.lon ?? e.center?.lon ?? lon };
    const site = t.website || t["contact:website"] || t.url || "";
    towns.push({ name: t.name, lat: p.lat, lon: p.lon, km: e.type === "relation" || e.type === "own" ? 0 : km({ lat, lon }, p), site, wikidata: t.wikidata || "" });
  }
  // fill missing websites from Wikidata (official website, P856)
  const need = towns.filter((t) => !t.site && t.wikidata).slice(0, 40);
  if (need.length) {
    try {
      const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${need.map((t) => t.wikidata).join("|")}`);
      for (const t of need) t.site = j.entities?.[t.wikidata]?.claims?.P856?.[0]?.mainsnak?.datavalue?.value || "";
    } catch {}
  }
  const seen = new Set();
  return towns
    .filter((t) => t.site)
    .map((t) => ({ ...t, site: /^https?:/i.test(t.site) ? t.site : "https://" + t.site }))
    .sort((a, b) => a.km - b.km)
    .filter((t) => { const h = hostOf(t.site); if (!h || seen.has(h)) return false; seen.add(h); return true; })
    .slice(0, limit);
}
function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } }

// ---------- finding a site's event calendars ----------
// ---------------- reading a town's website ----------------
const PR = require("./pagereader");
const GUESSES = [
  "/RSSFeed.aspx?ModID=58&CID=All-calendar.xml", // CivicPlus city sites (very common in the US)
  "/events/?ical=1", // WordPress "The Events Calendar"
  "/calendar.ics",
  "/rss/events",
];
// common addresses of an events page, by the site's language
const PAGE_GUESSES = { en: ["/events", "/calendar", "/community-calendar"], fr: ["/agenda", "/evenements"], de: ["/veranstaltungen", "/termine"], it: ["/eventi", "/agenda"],
  es: ["/agenda", "/eventos"], pt: ["/agenda", "/eventos"], nl: ["/agenda", "/evenementen"], ru: ["/afisha", "/events"], pl: ["/wydarzenia", "/kalendarz"], sv: ["/evenemang", "/kalender"] };
function siteLang(host) {
  const tld = host.split(".").pop();
  return { fr: "fr", be: "fr", de: "de", at: "de", ch: "de", it: "it", es: "es", mx: "es", ar: "es", co: "es", cl: "es", pe: "es", pt: "pt", br: "pt", nl: "nl", ru: "ru", pl: "pl", se: "sv" }[tld] || "en";
}
const abs = (href, base) => { try { return new URL(href.replace(/^webcal:/i, "https:").replace(/&amp;/g, "&"), base).href; } catch { return null; } };
const EVENT_WORDS = /(events?|calendar|happenings|what'?s[- ]on|exhibitions?|programs? ?(&|and) ?events|storytimes?|ausstellungen|expositions?|exposiciones|mostre|tentoonstellingen|things[- ]to[- ]do|agenda|veranstaltung|termine|kalender|[ée]v[ée]nements?|calendrier|sortir|eventi|manifestazioni|eventos|actividades|calendario|evenementen|uitagenda|afisha|афиша|мероприятия|wydarzenia|evenemang|イベント|行事|活动)/i;
const NOT_EVENTS = /(permit|apply|application|submit|prevention|rental|reserv|login|sso|signin|minutes|agendas|meetings?|council|board|commission|parking|road|closure|news|policy|privacy|jobs|careers|bid|rfp|\.pdf$|\.docx?$|\.jpe?g$|\.png$|\/Sys\/|\/search)/i;

function linksIn(html, base) {
  const feeds = new Set(), pages = new Map(), baseHost = hostOf(base);
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    if (/rel=["']?alternate/i.test(tag) && /type=["']?(application\/(rss|atom)\+xml|text\/calendar)/i.test(tag)) {
      const h = tag.match(/href=["']([^"']+)/i); const u = h && abs(h[1], base);
      if (u && /event|calendar|ical|agenda|veranstalt|évén|evento/i.test(u + tag)) feeds.add(u);
    }
  }
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{0,160}?)<\/a>/gi)) {
    const u = abs(m[1], base); if (!u || !/^https?:/.test(u)) continue;
    const txt = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (/\.ics(\?|$)|ical|icalendar|webcal:|RSSFeed\.aspx\?ModID=58|trumba\.com\/calendars\/[\w.-]+\.(ics|rss)/i.test(m[1])) { feeds.add(u); continue; }
    if (/(rss|feed|atom|\.xml)/i.test(m[1]) && EVENT_WORDS.test(m[1] + " " + txt)) { feeds.add(u); continue; }
    if (hostOf(u) !== baseHost || !EVENT_WORDS.test(m[1] + " " + txt) || /\/(news|newsflash|press|blog)/i.test(new URL(u).pathname)) continue;
    let score = 0;
    const path = new URL(u).pathname.toLowerCase();
    if (EVENT_WORDS.test(path)) score += 3;
    if (EVENT_WORDS.test(txt)) score += 2;
    if (/^(events|calendar|event calendar|city calendar|community calendar|calendar of events|all events|upcoming events|things to do|agenda|veranstaltungen|événements|eventi|eventos)$/i.test(txt)) score += 4;
    if (NOT_EVENTS.test(path) || NOT_EVENTS.test(txt)) score -= 6;
    if (/\/\d{4}\/\d{1,2}\/\d{1,2}\/|\/event\/[^/]+\/?$|\/events\/[^/]+\/[^/]+/.test(path)) score -= 2; // one event's own page
    if (score > 0 && (!pages.has(u) || pages.get(u) < score)) pages.set(u, score);
  }
  return { feeds: [...feeds], pages: [...pages].sort((a, b) => b[1] - a[1]).map((x) => x[0]) };
}

// calendar platforms that publish a readable feed somewhere predictable
function platformFeeds(html, url) {
  const out = [], origin = new URL(url).origin, today = new Date().toISOString().slice(0, 10);
  for (const m of html.matchAll(/(?:webName|spudName)\s*:\s*["']([\w.-]+)["']|trumba\.com\/calendars\/([\w.-]+?)(?:\.(?:ics|rss|json)|["'?\/])/gi)) out.push(`https://www.trumba.com/calendars/${m[1] || m[2]}.ics`);
  if (/tribe-events|the-events-calendar|tribe_events/i.test(html)) out.push(`${origin}/wp-json/tribe/events/v1/events?per_page=50&start_date=${today}`);
  if (/localist/i.test(html)) {
    out.push(`${origin}/api/2/events?days=45&pp=100`);
    for (const m of html.matchAll(/https?:\/\/([\w-]+\.)+[\w-]+(?=\/)(?=[^"']*localist)|https?:\/\/[\w.-]*localist\.com/gi)) try { out.push(`${new URL(m[0]).origin}/api/2/events?days=45&pp=100`); } catch {}
  }
  // library calendars: LibCal (Springshare) and BiblioCommons
  for (const m of html.matchAll(/https?:\/\/([\w-]+)\.libcal\.com/gi)) if (m[1] !== "www") out.push(`https://${m[1]}.libcal.com/ajax/calendar/list?c=-1&date=0000-00-00&perpage=100&page=1&audience=&cats=&camps=&inc=0`);
  const later = new Date(Date.now() + 31 * DAY).toISOString().slice(0, 10);
  for (const m of html.matchAll(/https?:\/\/([\w-]+)\.bibliocommons\.com/gi)) if (!/^(www|gateway|static|cdn|api)$/i.test(m[1])) out.push(`https://gateway.bibliocommons.com/v2/libraries/${m[1].toLowerCase()}/events?startDate=${today}&endDate=${later}&limit=100`);
  return [...new Set(out)];
}

async function eventsFromSite(site, town, opts = {}) {
  const found = [], tried = new Set(), sources = new Set(), deadline = Date.now() + 24000;
  const tz = opts.tzMin;
  const take = (list, src) => { if (list.length) { found.push(...list.map((e) => ({ ...e, town }))); sources.add(src); } };
  const fetchOk = () => Date.now() < deadline && tried.size < 18;
  async function readFeed(u) {
    if (tried.has(u) || !fetchOk()) return; tried.add(u);
    try { const r = await get(u, { timeout: 8000 }); take(parseAny(r.text, r.url, tz), r.url); } catch {}
  }
  async function readPage(u, depth) {
    if (tried.has(u) || !fetchOk()) return null; tried.add(u);
    let r; try { r = await get(u, { timeout: depth ? 8000 : 9000 }); } catch (e) { return depth ? null : { error: true }; }
    take(parseAny(r.text, r.url, tz), r.url);
    if (!/<html|<!doctype/i.test(r.text.slice(0, 2000))) return r;
    await Promise.all(platformFeeds(r.text, r.url).slice(0, 4).map(readFeed));
    const L = linksIn(r.text, r.url);
    await Promise.all(L.feeds.slice(0, 5).map(readFeed));
    return { ...r, pages: L.pages };
  }
  const home = await readPage(site, 0);
  if (!home || home.error) return { site, town, events: [], sources: [], error: "site did not respond" };
  // the best-looking events pages first, then a second round from what those pages link to
  let next = (home.pages || []).slice(0, 4);
  for (let round = 0; round < 2 && next.length && found.length < 15; round++) {
    const got = await Promise.all(next.map((p) => readPage(p, round + 1)));
    next = got.flatMap((g) => (g && g.pages ? g.pages.slice(0, 2) : [])).filter((u) => !tried.has(u)).slice(0, 3);
  }
  if (!found.length) await Promise.all(GUESSES.map((g) => readFeed(new URL(g, home.url).href)));
  if (!found.length) await Promise.all(PAGE_GUESSES[siteLang(hostOf(home.url))].map((g) => readPage(new URL(g, home.url).href, 2)));
  return { site, town, events: found, sources: [...sources] };
}

function parseAny(text, url, tzMin) {
  const t = text.trimStart();
  if (t.startsWith("BEGIN:VCALENDAR")) return parseICS(t, url);
  if (/^<\?xml|^<rss|^<feed/i.test(t)) return parseRSS(t, url);
  if (/^[\[{]/.test(t)) { try { return parseEventsJSON(JSON.parse(t), url); } catch { return []; } }
  if (/<html|<!doctype/i.test(t.slice(0, 2000))) {
    const ld = parseJsonLd(t, url);
    if (ld.length >= 2) return ld;
    const heads = (t.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] + " " + (t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1];
    const p = new URL(url).pathname;
    const eventsPage = (EVENT_WORDS.test(p) || EVENT_WORDS.test(heads.replace(/<[^>]+>/g, " "))) && !/news|press|blog/i.test(p);
    const more = PR.parseHtmlEvents(t, url, { tzMin, eventsPage }).map(norm);
    return more.length ? [...ld, ...more] : ld;
  }
  return [];
}
// events APIs: WordPress "The Events Calendar", Localist, or any list with titles and dates
function parseEventsJSON(j, url) {
  if (Array.isArray(j?.events) && j.events[0]?.start_date) return j.events.map((e) => norm({
    title: PR.decode(String(e.title || "")), start: toLocalISO(e.start_date), end: e.end_date ? toLocalISO(e.end_date) : null, allDay: !!e.all_day,
    where: [e.venue?.venue, e.venue?.address, e.venue?.city].filter(Boolean).join(", "), lat: +e.venue?.geo_lat || undefined, lon: +e.venue?.geo_lng || undefined,
    url: e.url || url, desc: String(e.description || "").replace(/<[^>]+>/g, " "), image: e.image?.url || "", free: /^free$/i.test(String(e.cost || "").trim()) || null, src: url,
  })).filter((e) => e.start);
  if (Array.isArray(j?.events) && j.events[0]?.event) return j.events.flatMap(({ event: e }) => (e.event_instances || []).slice(0, 3).map(({ event_instance: i }) => norm({
    title: String(e.title || ""), start: toLocalISO(i.start), end: i.end ? toLocalISO(i.end) : null, allDay: !!i.all_day, where: [e.location_name, e.address].filter(Boolean).join(", "),
    lat: +e.geo?.latitude || undefined, lon: +e.geo?.longitude || undefined, url: e.localist_url || e.url || url, desc: String(e.description_text || ""), image: e.photo_url || "",
    free: e.free === true || null, src: url,
  }))).filter((e) => e.start);
  if (j?.entities?.events && Array.isArray(j?.events?.items)) { // BiblioCommons
    const E = j.entities, lib = (url.match(/libraries\/([\w-]+)/) || [])[1] || "";
    return j.events.items.map((id) => E.events[id]).filter((e) => e && !e.definition?.isCancelled).map((e) => {
      const d = e.definition, loc = E.locations?.[d.branchLocationId];
      return norm({ title: String(d.title || ""), start: toLocalISO(d.start), end: d.end ? toLocalISO(d.end) : null, allDay: !/T\d/.test(d.start || ""),
        where: [loc?.name, d.locationDetails].filter(Boolean).join(", "), url: `https://${lib}.bibliocommons.com/events/${e.id}`,
        desc: PR.decode(String(d.description || "").replace(/<[^>]+>/g, " ")), image: E.images?.[d.featuredImageId]?.url || "",
        ages: agesOf((d.audienceIds || []).map((a) => E.eventAudiences?.[a]?.name || "").join(" ")), src: `https://${lib}.bibliocommons.com/` });
    }).filter((e) => e.start);
  }
  if (Array.isArray(j?.results) && j.results[0]?.startdt) return j.results.map((e) => norm({ // LibCal
    title: PR.decode(String(e.title || "")), start: toLocalISO(e.startdt), end: e.enddt ? toLocalISO(e.enddt) : null, allDay: !!e.all_day,
    where: [e.location, e.campus, e.calendar].filter(Boolean).join(", "), url: e.url || url, desc: String(e.shortdesc || e.description || "").replace(/<[^>]+>/g, " "),
    image: e.featured_image || "", ages: agesOf((e.audiences || []).map((a) => a.name).join(" ")), free: /^(|free|0)$/i.test(String(e.registration_cost || "").trim()) ? true : null, src: url,
  })).filter((e) => e.start);
  return PR.dataEvents(j, url).map(norm);
}
// "Children, Teens" → "0-18"; "Adults (25+)" → "18+"
function agesOf(names) {
  const t = names.toLowerCase(); if (!t) return "";
  let lo = 120, hi = 0;
  const add = (a, b) => { lo = Math.min(lo, a); hi = Math.max(hi, b); };
  if (/bab|infant|toddler|preschool|early|lapsit|0-5|birth/.test(t)) add(0, 5);
  if (/child|kid|famil|elementary|school age|tween|juvenile|youth|k-5|grades? ?[k1-5]/.test(t)) add(/famil/.test(t) ? 0 : 3, /famil/.test(t) ? 120 : 12);
  if (/teen|middle|high school|young adult|ya\b|12-18|grades? ?[6-9]/.test(t)) add(12, 18);
  if (/new adult|18-24|college/.test(t)) add(18, 26);
  if (/adult|all ages|everyone|general/.test(t)) add(/all ages|everyone|general/.test(t) ? 0 : 18, 120);
  if (/senior|older adult|55\+|60\+/.test(t)) add(55, 120);
  if (lo > hi) return "";
  return hi >= 120 ? `${lo}+` : `${lo}-${hi}`;
}

const unxml = (s = "") => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/<br\s*\/?>|<\/p>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  .replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
const tagIn = (xml, name) => { const m = xml.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i")); return m ? m[1] : ""; };

// RSS / Atom. Only items that carry an event date are used, so news feeds are ignored.
function parseRSS(xml, url) {
  const out = [];
  const feedIsEvents = /event|calendar|agenda|veranstalt|évén|evento|happening|what'?s on/i.test(url + " " + unxml(tagIn(xml.split(/<(item|entry)\b/i)[0], "title")));
  const items = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map((m) => m[0]);
  for (const it of items) {
    const title = unxml(tagIn(it, "title"));
    let link = unxml(tagIn(it, "link")) || (it.match(/<link[^>]*href=["']([^"']+)/i) || [])[1] || "";
    const desc = unxml(tagIn(it, "description") || tagIn(it, "summary") || tagIn(it, "content"));
    let start = null, end = null, allDay = false;
    // CivicPlus: <calendarEvent:EventDates>December 14, 2026 - December 20, 2026</calendarEvent:EventDates>
    const dates = unxml(tagIn(it, "calendarEvent:EventDates"));
    const times = unxml(tagIn(it, "calendarEvent:EventTimes"));
    const where = unxml(tagIn(it, "calendarEvent:Location")) || unxml(tagIn(it, "ev:location"));
    const evStart = unxml(tagIn(it, "ev:startdate")), evEnd = unxml(tagIn(it, "ev:enddate"));
    if (dates) {
      const [d1, d2] = dates.split(/\s+-\s+/);
      const [t1, t2] = (times || "").split(/\s+-\s+/);
      start = joinDT(d1, t1); end = d2 ? joinDT(d2, t2 || "") : t2 ? joinDT(d1, t2) : null; allDay = !t1;
    } else if (evStart) {
      start = toLocalISO(evStart); end = evEnd ? toLocalISO(evEnd) : null;
    } else {
      // "Event date: December 14, 2026" / "Event dates: ..." inside the description
      const m = desc.match(/Event dates?:\s*([A-Z][a-z]+ \d{1,2},? \d{4})(?:\s*-\s*([A-Z][a-z]+ \d{1,2},? \d{4}))?/);
      const tm = desc.match(/Event time:\s*([0-9: ]+[AP]M)(?:\s*-\s*([0-9: ]+[AP]M))?/i);
      if (m) { start = joinDT(m[1], tm?.[1]); end = m[2] ? joinDT(m[2], tm?.[2]) : tm?.[2] ? joinDT(m[1], tm[2]) : null; allDay = !tm; }
    }
    const rawHtml = (tagIn(it, "description") || tagIn(it, "content:encoded") || tagIn(it, "content")).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
    if (!start && feedIsEvents) { // event date written inside the description: <time datetime> or "Date: ..."
      const tm = [...rawHtml.matchAll(/<time[^>]*datetime=["']([^"']+)/gi)];
      if (tm.length) { start = toLocalISO(tm[0][1]); end = tm[1] ? toLocalISO(tm[1][1]) : null; allDay = !/T\d/.test(tm[0][1]); }
      else {
        const lab = desc.match(/(?:^|\n|\s)(?:event )?(?:dates?|when|fecha|datum|quand|data|wann)\s*:\s*([^\n]{4,80})/i);
        const w = lab && PR.readRange(lab[1], !/\.(uk|au|nz|ie|fr|de|it|es|nl|pt|br|mx|ar)$/.test(hostOf(url)));
        if (w) { start = w.start; end = w.end || null; allDay = w.allDay; }
      }
    }
    if (!title || !start) continue;
    const image = (it.match(/<(?:media:content|media:thumbnail)\b[^>]*\burl=["']([^"']+)/i) || it.match(/<enclosure\b(?=[^>]*type=["']image)[^>]*\burl=["']([^"']+)/i) || rawHtml.match(/<img\b[^>]*\bsrc=["']([^"']+)/i) || [])[1] || "";
    out.push(norm({ title, start, end, allDay, where: where || (desc.match(/Location:\s*([^\n]+)/i) || [])[1] || "", url: link ? abs(link, url) : url, desc, image: image ? abs(image, url) : "", src: url }));
  }
  return out;
}

function joinDT(d, t) {
  if (!d) return null;
  const dt = new Date(`${d.trim()} ${t ? t.trim().replace(/([AP]M)$/i, " $1") : "00:00"}`);
  return isNaN(dt) ? null : localISO(dt);
}
const pad = (n) => String(n).padStart(2, "0");
const localISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
function toLocalISO(s) {
  // keep wall-clock time as written (events are local to the town)
  const m = String(s).match(/^(\d{4})-?(\d{2})-?(\d{2})(?:[T ](\d{2}):?(\d{2})(?::?(\d{2}))?)?/);
  if (!m) { const d = new Date(s); return isNaN(d) ? null : localISO(d); }
  return `${m[1]}-${m[2]}-${m[3]}T${m[4] || "00"}:${m[5] || "00"}:00`;
}

// iCalendar (.ics), including simple repeating events (daily / weekly / monthly)
function parseICS(text, url) {
  const lines = text.replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "").split(/\r?\n/);
  const out = [];
  let ev = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") { ev = { exdates: [] }; continue; }
    if (line === "END:VEVENT") { if (ev) out.push(...expandICS(ev, url)); ev = null; continue; }
    if (!ev) continue;
    const i = line.indexOf(":"); if (i < 0) continue;
    const [name, ...params] = line.slice(0, i).split(";"), val = line.slice(i + 1);
    const key = name.toUpperCase();
    if (key === "EXDATE") ev.exdates.push(...val.split(",").map((v) => icsDate(v, params).s.slice(0, 10)));
    else ev[key] = { val, params, isUTC: /Z$/.test(val) };
  }
  return out;
}
function icsDate(val, params = []) {
  const allDay = params.some((p) => /VALUE=DATE$/i.test(p)) || /^\d{8}$/.test(val);
  const m = val.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/);
  if (!m) return { s: null, allDay };
  if (m[7]) return { s: localISO(new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)))), allDay: false };
  return { s: `${m[1]}-${m[2]}-${m[3]}T${m[4] || "00"}:${m[5] || "00"}:00`, allDay };
}
const icsText = (s = "") => s.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1").trim();
function expandICS(ev, url) {
  if (!ev.SUMMARY || !ev.DTSTART || /CANCELLED/i.test(ev.STATUS?.val || "")) return [];
  const st = icsDate(ev.DTSTART.val, ev.DTSTART.params);
  if (!st.s) return [];
  let en = ev.DTEND ? icsDate(ev.DTEND.val, ev.DTEND.params).s : null;
  if (en && st.allDay) en = localISO(new Date(new Date(en).getTime() - 1000)); // DTEND is exclusive for all-day events
  const pic = ev.IMAGE?.val || (ev.ATTACH && (ev.ATTACH.params.some((p) => /FMTTYPE=image/i.test(p)) || /\.(jpe?g|png|webp)(\?|$)/i.test(ev.ATTACH.val)) ? ev.ATTACH.val : "");
  const base = { title: icsText(ev.SUMMARY.val), allDay: st.allDay, where: icsText(ev.LOCATION?.val), url: abs(icsText(ev.URL?.val || ""), url) || url, desc: icsText(ev.DESCRIPTION?.val), image: pic ? abs(pic, url) : "", src: url };
  const geo = ev.GEO?.val?.split(/[;,]/).map(Number);
  if (geo?.length === 2 && geo.every(isFinite)) { base.lat = geo[0]; base.lon = geo[1]; }
  const one = (s, e) => norm({ ...base, start: s, end: e });
  if (!ev.RRULE) return [one(st.s, en)];
  // repeating event: list the dates in the next 60 days
  const r = Object.fromEntries(ev.RRULE.val.split(";").map((kv) => kv.split("=")));
  const len = en ? new Date(en) - new Date(st.s) : 0;
  const step = +(r.INTERVAL || 1), limit = Date.now() + 60 * DAY, until = r.UNTIL ? new Date(icsDate(r.UNTIL).s) : null;
  const days = r.BYDAY ? r.BYDAY.split(",").map((d) => ["SU", "MO", "TU", "WE", "TH", "FR", "SA"].indexOf(d.slice(-2))) : null;
  const res = [];
  const add = (x, n) => { const y = new Date(x); y.setDate(y.getDate() + n); return y; }; // keeps clock time across daylight saving
  let d = new Date(st.s), n = 0, guard = 0;
  while (d.getTime() <= limit && guard++ < 3000) {
    if (until && d > until) break;
    if (r.COUNT && n >= +r.COUNT) break;
    const ok = r.FREQ !== "WEEKLY" || !days || days.includes(d.getDay());
    if (ok) {
      n++;
      if (d.getTime() + len >= Date.now() - DAY && !ev.exdates.includes(localISO(d).slice(0, 10))) res.push(one(localISO(d), len ? localISO(new Date(d.getTime() + len)) : null));
    }
    if (r.FREQ === "DAILY") d = add(d, step);
    else if (r.FREQ === "WEEKLY") {
      d = add(d, days ? 1 : step * 7);
      if (days && step > 1 && d.getDay() === new Date(st.s).getDay()) d = add(d, (step - 1) * 7);
    } else if (r.FREQ === "MONTHLY") { d = new Date(d); d.setMonth(d.getMonth() + step); }
    else if (r.FREQ === "YEARLY") { d = new Date(d); d.setFullYear(d.getFullYear() + step); }
    else break;
  }
  return res;
}

// schema.org Event data embedded in web pages (used by many city and venue sites)
function parseJsonLd(html, url) {
  const out = [];
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let data; try { data = JSON.parse(m[1].trim()); } catch { continue; }
    const walk = (o) => {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== "object") return;
      if (o["@graph"]) walk(o["@graph"]);
      if (o.itemListElement) walk(o.itemListElement.map((x) => x.item || x));
      const type = [].concat(o["@type"] || []).join(" ");
      if (/Event\b|Festival|Exhibition/.test(type) && o.name && o.startDate && !/T\d{2}:\d{2}:(?!00)\d{2}/.test(String(o.startDate))) {
        const loc = [].concat(o.location || [])[0] || {};
        const addr = typeof loc.address === "string" ? loc.address : [loc.address?.streetAddress, loc.address?.addressLocality].filter(Boolean).join(", ");
        const offer = [].concat(o.offers || [])[0] || {};
        const price = offer.price != null && offer.price !== "" ? parseFloat(String(offer.price).replace(/[^0-9.]/g, "")) : null;
        out.push(norm({
          title: unxml(String(o.name)), start: toLocalISO(o.startDate), end: o.endDate ? toLocalISO(o.endDate) : null,
          allDay: !/T\d/.test(o.startDate), where: [typeof loc === "string" ? loc : loc.name, addr].filter(Boolean).join(", "),
          lat: +loc.geo?.latitude || undefined, lon: +loc.geo?.longitude || undefined,
          url: abs(String(o.url || ""), url) || url, desc: unxml(String(o.description || "")),
          free: o.isAccessibleForFree === true || o.isAccessibleForFree === "True" || price === 0 ? true : null,
          price: isFinite(price) ? price : null, currency: offer.priceCurrency || null, ages: o.typicalAgeRange || "", image: imgOf(o.image), src: url,
        }));
      }
    };
    walk(data);
  }
  return out;
}

// ---------- pictures: the main picture a page shows when its link is shared (og:image) ----------
const imgOf = (x) => !x ? "" : Array.isArray(x) ? imgOf(x[0]) : typeof x === "object" ? String(x.url || x.contentUrl || x["@id"] || "") : String(x);
function safeImage(src, base) {
  const raw = imgOf(src).replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);?/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&").trim();
  const u = raw ? abs(raw, base) : null;
  if (!u || !/^https?:\/\//i.test(u) || u.length > 600) return null;
  if (/\.(svg|ico)(\?|#|$)|favicon|logo|sprite|placeholder|spacer|blank\.(gif|png)|1x1/i.test(u)) return null;
  return u.replace(/^http:/i, "https:"); // phones load pictures over https only
}
// the main picture in the page itself, for pages that don't name one for link previews
function bodyImage(html, url, attr) {
  const main = html.match(/<(main|article)\b[\s\S]*?<\/\1>/i)?.[0] || html.replace(/<(header|nav|footer)\b[\s\S]*?<\/\1>/gi, "");
  for (const [tag] of main.slice(0, 400000).matchAll(/<img\b[^>]*>/gi)) {
    const w = +attr(tag, "width") || 0, h = +attr(tag, "height") || 0;
    if ((w && w < 160) || (h && h < 100)) continue;
    if (/logo|icon|avatar|badge|sprite|emoji|social|share|flag/i.test(attr(tag, "class") + " " + attr(tag, "alt") + " " + attr(tag, "id"))) continue;
    let src = attr(tag, "data-src") || attr(tag, "src");
    const set = attr(tag, "srcset") || attr(tag, "data-srcset");
    if (set) {
      const c = set.split(/,\s+/).map((x) => { const [u, d] = x.trim().split(/\s+/); return { u, w: parseInt(d) || 0 }; }).filter((x) => x.u);
      const best = c.filter((x) => x.w >= 700 && x.w <= 1600).sort((a, b) => a.w - b.w)[0] || c.sort((a, b) => b.w - a.w)[0];
      if (best) src = best.u;
    }
    if (!src || /^data:|\.gif(\?|$)/i.test(src)) continue;
    const u = safeImage(src, url);
    if (u) return u;
  }
  return null;
}
function pageImage(html, url) {
  const head = html.slice(0, 400000), pick = [];
  const attr = (tag, n) => { const m = tag.match(new RegExp(`\\b${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i")); return m ? (m[1] ?? m[2] ?? m[3]) : ""; };
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const k = (attr(tag, "property") || attr(tag, "name") || attr(tag, "itemprop")).toLowerCase(), c = attr(tag, "content");
    if (!c) continue;
    if (k === "og:image:secure_url") pick.unshift(c);
    else if (k === "og:image" || k === "og:image:url" || k === "twitter:image" || k === "twitter:image:src" || k === "image") pick.push(c);
  }
  for (const m of head.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { const walk = (o) => { if (!o || typeof o !== "object") return; if (Array.isArray(o)) return o.forEach(walk); if (o.image) pick.push(imgOf(o.image)); if (o["@graph"]) walk(o["@graph"]); }; walk(JSON.parse(m[1].trim())); } catch {}
  }
  for (const c of pick) { const u = safeImage(c, url); if (u) return u; }
  return bodyImage(html, url, attr);
}
async function preview(pageUrl) {
  const u = new URL(pageUrl);
  if (!/^https?:$/.test(u.protocol)) throw new Error("bad url");
  let r;
  try { r = await get(u.href, { timeout: 7000, max: 2e6, headers: { Accept: "text/html,application/xhtml+xml" } });
  } catch { return { image: null, retry: true }; } // site down or blocking readers: ask again later
  return { image: /html/i.test(r.type) ? pageImage(r.text, r.url) : null };
}

// ---------- tidy up one event: ages, price, "limited time" ----------
const WEEKDAY = "(?:mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?|sun)(?:day)?";
const tidyTitle = (t) => String(t).replace(new RegExp(`^[\\s·•|:–—-]+(?:${WEEKDAY}\\b[,.]?\\s+)?`, "i"), "").replace(new RegExp(`^${WEEKDAY},\\s+`, "i"), "").replace(/\s+/g, " ").replace(/[\s.·•|:–—-]+$/, "").trim() || String(t);
function norm(e) {
  const text = `${e.title} ${e.desc || ""}`.toLowerCase();
  let min = 0, max = 120;
  const ar = String(e.ages || "").match(/(\d+)\s*-\s*(\d+)|(\d+)\+/) ||
    text.match(/\bages?\s*(\d{1,2})\s*(?:-|–|to)\s*(\d{1,2})\b|\bages?\s*(\d{1,2})\s*(?:\+|and up|and older|& up)/);
  if (ar) { min = +(ar[1] || ar[3]); max = ar[2] ? +ar[2] : 120; }
  else if (/\b(21\+|21 and over|adults? only|18\+|wine|beer|brew|cocktail|bar crawl)\b/.test(text)) min = 18;
  else if (/\b(toddler|baby|babies|preschool|storytime|story time|lapsit)\b/.test(text)) max = 5;
  else if (/\b(teens?|tweens?|ages? 1[2-8])\b/.test(text) && !/family|all ages/.test(text)) { min = 12; max = 18; }
  else if (/\b(kids?|children|child'?s|youth)\b/.test(text) && !/family|all ages|adult/.test(text)) max = 12;
  else if (/\b(seniors?|55\+|60\+|older adults)\b/.test(text)) min = 55;
  let free = e.free ?? null;
  if (free == null && /\b(free( admission| event| entry| of charge| to attend)?|no cost|no charge)\b/.test(text) && !/free (parking|wi-?fi)/.test(text)) free = true;
  const s = new Date(e.start), en = e.end ? new Date(e.end) : null;
  const span = en ? (en - s) / DAY : 0;
  const limited = span >= 1.5 || /\b(limited time|pop-?up|for one weekend|this season only|(on view|runs|open) (through|until)|exhibit(ion)? (closes|ends))\b/.test(text);
  return {
    title: tidyTitle(e.title).slice(0, 160), start: e.start, end: e.end || null, allDay: !!e.allDay, where: (e.where || "").slice(0, 160),
    lat: e.lat, lon: e.lon, url: e.url, desc: (e.desc || "").replace(/^(Event dates?|Event times?|Location):[^\n]*$/gim, "").replace(/\s+/g, " ").trim().slice(0, 280),
    min, max, free, price: e.price ?? null, currency: e.currency || null, limited, source: hostOf(e.src), image: safeImage(e.image, e.src) || null,
  };
}

// ---------- the API ----------
// ---------- a place's photo from Google Maps (Places API), for places with no photo of their own ----------
// Needs GOOGLE_PLACES_KEY. A daily limit (GOOGLE_PHOTOS_PER_DAY, 30 by default) keeps it inside Google's free
// monthly allowance. Google's rules: place IDs may be kept, photos and photo names may not, and each photo
// shows who took it and that it comes from Google Maps.
const gPlaceIds = new Map(); // "name|lat|lon" -> place id, or "" when Google knows no such place nearby
const gDay = { day: "", used: 0, looks: 0, byIp: new Map() }; // looks: place lookups (5,000 free a month), used: photos (1,000 free a month)
function gAllowance(ip, perDay) {
  const today = new Date().toISOString().slice(0, 10);
  if (gDay.day !== today) { gDay.day = today; gDay.used = 0; gDay.looks = 0; gDay.byIp.clear(); }
  const perVisitor = Math.max(1, Math.ceil(perDay / 3)); // so one visitor can't use up the whole day
  return gDay.used < perDay && gDay.looks < perDay * 5 && (gDay.byIp.get(ip) || 0) < perVisitor;
}
async function googlePhoto(name, lat, lon, key, ip, perDay = 30) {
  const g = (url, init = {}) => fetch(url, { ...init, headers: { "X-Goog-Api-Key": key, ...(init.headers || {}) }, signal: AbortSignal.timeout(9000) });
  const ck = `${String(name).toLowerCase().trim()}|${lat.toFixed(4)}|${lon.toFixed(4)}`;
  let id = gPlaceIds.get(ck), photos;
  if (id === "") return { image: null };
  if (!gAllowance(ip, perDay)) return { image: null, limit: true };
  gDay.looks++;
  if (id === undefined) {
    const r = await g("https://places.googleapis.com/v1/places:searchText", { method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-FieldMask": "places.id,places.displayName,places.location,places.photos" },
      body: JSON.stringify({ textQuery: String(name).slice(0, 120), maxResultCount: 3, locationBias: { circle: { center: { latitude: lat, longitude: lon }, radius: 400 } } }) });
    if (!r.ok) throw Object.assign(new Error("google " + r.status), { status: r.status });
    const j = await r.json();
    // the right place: close to where the map puts it
    const hit = (j.places || []).find((p) => p.location && km({ lat, lon }, { lat: p.location.latitude, lon: p.location.longitude }) <= 0.6);
    id = hit ? hit.id : ""; photos = hit ? hit.photos : null;
    if (gPlaceIds.size > 20000) gPlaceIds.clear();
    gPlaceIds.set(ck, id);
    if (!id) return { image: null };
  } else {
    const r = await g(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`, { headers: { "X-Goog-FieldMask": "photos" } });
    if (!r.ok) throw Object.assign(new Error("google " + r.status), { status: r.status });
    photos = (await r.json()).photos;
  }
  const ph = (photos || [])[0];
  if (!ph || !ph.name) return { image: null };
  const m = await g(`https://places.googleapis.com/v1/${ph.name}/media?maxWidthPx=800&skipHttpRedirect=true`);
  if (!m.ok) throw Object.assign(new Error("google " + m.status), { status: m.status });
  gDay.used++; gDay.byIp.set(ip, (gDay.byIp.get(ip) || 0) + 1);
  const uri = (await m.json()).photoUri || "";
  if (!/^https:\/\/[^\s"'<>]+$/.test(uri)) return { image: null };
  const who = (ph.authorAttributions || [])[0] || {};
  return { image: uri, credit: (who.displayName ? String(who.displayName).slice(0, 50) + " · " : "") + "Google Maps",
    page: /^https:\/\//.test(who.uri || "") ? who.uri : `https://www.google.com/maps/place/?q=place_id:${id}`, google: true };
}

// ---------- a street-level photo of a spot, for places with no photo anywhere else ----------
// Free, openly licensed street photos: Mapillary (needs a free key), Panoramax and KartaView (no key).
// The photo chosen is one taken close by with the camera facing the spot.
const bearing = (a, b) => { const r = Math.PI / 180, y = Math.sin((b.lon - a.lon) * r) * Math.cos(b.lat * r), x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r); return (Math.atan2(y, x) / r + 360) % 360; };
const angleOff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
function bestShot(spot, shots) { // shots: {lat, lon, heading|null, pano, ...}
  let best = null, bestScore = Infinity;
  for (const x of shots) {
    const d = km(spot, x) * 1000;
    if (d < 3 && !x.pano) continue; // standing on the spot: no idea which way it faces
    const off = x.pano || x.heading == null || !isFinite(x.heading) ? 0 : angleOff(x.heading, bearing(x, spot));
    if (off > 65) continue; // camera facing away
    const score = d + off * 0.8 + (x.old ? 40 : 0);
    if (score < bestScore) { bestScore = score; best = x; }
  }
  return best;
}
async function streetPhoto(lat, lon, radius, keys = {}) {
  const spot = { lat, lon }, r = Math.max(30, Math.min(radius || 120, 400));
  const dLat = r / 111320, dLon = r / (111320 * Math.cos(lat * Math.PI / 180));
  const yearsAgo = (t) => (Date.now() - new Date(t).getTime()) / (365.25 * DAY);
  const mly = async () => { if (!keys.mapillary) return null;
    try {
      const bbox = [lon - dLon, lat - dLat, lon + dLon, lat + dLat].map((n) => n.toFixed(6)).join(",");
      const j = await getJSON(`https://graph.mapillary.com/images?fields=id,thumb_1024_url,computed_geometry,compass_angle,computed_compass_angle,captured_at,is_pano,creator&limit=60&bbox=${bbox}`,
        { timeout: 8000, headers: { Authorization: "OAuth " + keys.mapillary } });
      const shots = (j.data || []).map((m) => { const g = (m.computed_geometry || m.geometry || {}).coordinates || []; return { lat: g[1], lon: g[0], heading: m.computed_compass_angle ?? m.compass_angle, pano: !!m.is_pano, old: yearsAgo(m.captured_at) > 8, m }; }).filter((x) => isFinite(x.lat) && x.m.thumb_1024_url);
      const b = bestShot(spot, shots);
      if (b) return { image: b.m.thumb_1024_url, credit: "Mapillary" + (b.m.creator?.username ? " · " + b.m.creator.username : ""), license: "CC BY-SA 4.0", page: `https://www.mapillary.com/app/?pKey=${b.m.id}&focus=photo`, expires: true };
    } catch {}
    return null; };
  const pmx = async () => { try {
    const j = await getJSON(`https://api.panoramax.xyz/api/search?place_position=${lon.toFixed(6)},${lat.toFixed(6)}&place_distance=3-${Math.round(r)}&place_fov_tolerance=60&limit=20`, { timeout: 8000 });
    const shots = (j.features || []).map((f) => ({ lat: f.geometry?.coordinates?.[1], lon: f.geometry?.coordinates?.[0], heading: f.properties?.["view:azimuth"], pano: (f.properties?.["pers:interior_orientation"]?.field_of_view || 0) >= 350, old: yearsAgo(f.properties?.datetime) > 8, f })).filter((x) => isFinite(x.lat) && (x.f.assets?.sd?.href || x.f.assets?.thumb?.href));
    const b = bestShot(spot, shots);
    if (b) { const who = (b.f.providers || []).map((p) => p.name).filter((n) => n && !/^(mapcomplete|panoramax)$/i.test(n))[0];
      return { image: safeImage(b.f.assets.thumb?.href || b.f.assets.sd.href, "https://panoramax.xyz/"), credit: "Panoramax" + (who ? " · " + who : ""), license: String(b.f.properties?.license || "CC-BY-SA-4.0").replace(/-/g, " ").replace(/ (\d)/, " $1").replace(/^CC BY SA/, "CC BY-SA"), page: `https://api.panoramax.xyz/#focus=pic&pic=${b.f.id}` }; }
  } catch {}
    return null; };
  const kv = async () => { try {
    const j = await getJSON(`https://api.kartaview.org/2.0/photo/?lat=${lat.toFixed(6)}&lng=${lon.toFixed(6)}&radius=${Math.round(r)}&itemsPerPage=50`, { timeout: 8000 });
    const shots = (j.result?.data || []).map((p) => ({ lat: +p.lat, lon: +p.lng, heading: p.heading === "" || p.heading == null ? null : +p.heading, pano: false, old: yearsAgo(p.shotDate || p.dateAdded) > 8, p })).filter((x) => isFinite(x.lat) && (x.p.imageProcUrl || x.p.imageLthUrl));
    const b = bestShot(spot, shots);
    if (b) return { image: safeImage(b.p.imageLthUrl || b.p.imageProcUrl, "https://kartaview.org/"), credit: "KartaView", license: "CC BY-SA 4.0", page: `https://kartaview.org/details/${b.p.sequenceId}/${b.p.sequenceIndex}` };
  } catch {}
    return null; };
  const all = await Promise.all([mly(), pmx(), kv()]);
  return all.find(Boolean) || { image: null };
}
const NOT_FUN = /^\W*(cancell?ed|postponed|closed|rescheduled|annul[ée]|abgesagt|cancelad[oa]|annullat[oa])\b|\b(meeting|commission|committee|subcommittee|board of|(?:city|town|county|village|borough|district|neighbou?rhood|youth|parish) council|council (?:meeting|session|workshop|retreat|reorgani[sz]ation)|hearing|advisory|task force|public comment|work session|study session|agenda|closed session|city hall closed|offices? closed|facilities closed|holiday closure|sitzung|gemeinderat|conseil municipal|pleno|seduta|consiglio comunale|заседание)\b|\bauthority\s*$/i;
async function cityEvents(params) {
  const lat = +params.get("lat"), lon = +params.get("lon"), radius = Math.max(1, Math.min(+params.get("km") || 20, 60));
  const days = Math.min(+params.get("days") || 30, 60);
  if (!isFinite(lat) || !isFinite(lon)) throw new Error("lat/lon needed");
  const extra = params.getAll("site").filter((s) => /^https?:\/\//i.test(s)).slice(0, 5);
  // towns and venues (libraries, museums, theatres) the app found on the map near the search
  let given = [];
  try { given = JSON.parse(params.get("src") || "[]"); } catch {}
  given = (Array.isArray(given) ? given : []).slice(0, 14).map((x) => ({
    name: String(x?.n || "").slice(0, 80), site: String(x?.u || ""), lat: +x?.la, lon: +x?.lo, venue: x?.t === "v",
  })).filter((x) => x.name && /^https?:\/\/[^\s]+$/i.test(x.site) && x.site.length < 300 && isFinite(x.lat) && isFinite(x.lon) && km({ lat, lon }, x) <= radius + 10);
  let townsNote = null;
  const towns = given.length ? [] : await cached(`towns:${lat.toFixed(2)},${lon.toFixed(2)},${Math.round(radius)}`, () => nearbyTowns(lat, lon, radius, 6)).catch((e) => { townsNote = e.message; return []; });
  const seenHost = new Set();
  const targets = [...extra.map((s) => ({ name: hostOf(s), site: s, lat, lon, km: 0, mine: true })), ...towns, ...given]
    .filter((t) => { const h = hostOf(t.site); if (!h || seenHost.has(h)) return false; seenHost.add(h); return true; });
  const results = await Promise.all(targets.map((t) =>
    cached("site:" + t.site, () => eventsFromSite(t.site, t.name, { tzMin: Math.round(lon / 15) * 60 })).then((r) => ({ ...r, town: t.name, lat: t.lat, lon: t.lon, mine: !!t.mine, venue: !!t.venue }))
      .catch(() => ({ site: t.site, town: t.name, events: [], sources: [], error: "could not read" }))));
  const now = Date.now(), endWindow = now + days * DAY;
  const seen = new Set(), events = [];
  for (const r of results) for (const e of r.events) {
    const s = new Date(e.start).getTime(), en = e.end ? new Date(e.end).getTime() : s + 3 * 3600e3;
    if (!(en >= now - 3600e3 && s <= endWindow)) continue;
    if (NOT_FUN.test(e.title)) continue; // cancelled, or a government meeting: not a thing to do
    const k = (e.title + e.start.slice(0, 10)).toLowerCase(); // the same event read from two pages
    if (seen.has(k)) continue; seen.add(k);
    events.push({ ...e, town: r.town, townLat: r.lat, townLon: r.lon, ...(r.venue ? { where: e.where || r.town } : {}) });
  }
  events.sort((a, b) => (a.start < b.start ? -1 : 1));
  return {
    events: events.slice(0, 400),
    sites: results.map((r) => ({ town: r.town, site: r.site, found: r.events.length, sources: r.sources, error: r.error || null })),
    ...(townsNote ? { note: townsNote } : {}),
  };
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".md": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json", ".ico": "image/x-icon" };
const ROOT = path.join(__dirname, "public");
// simple per-visitor limit so a public copy can't be used to hammer town websites
const hits = new Map();
const previews = new Map(), previewHits = new Map();
function tooManyPreviews(req) {
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress;
  const now = Date.now(), list = (previewHits.get(ip) || []).filter((t) => now - t < 10 * 60e3);
  list.push(now); previewHits.set(ip, list);
  if (previewHits.size > 5000) previewHits.clear();
  return list.length > 300;
}
function tooMany(req) {
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress;
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60e3);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 40;
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  const send = (code, body, type = "application/json") => { res.writeHead(code, { "Content-Type": type, "Access-Control-Allow-Origin": "*" }); res.end(body); };
  try {
    if (u.pathname === "/api/health") return send(200, '{"ok":true}');
    if (req.method === "OPTIONS" && u.pathname.startsWith("/api/")) { // lets the GitHub Pages copy of the app talk to this server
      res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" });
      return res.end();
    }
    if (u.pathname === "/api/config") return send(200, JSON.stringify({ goatcounter: (process.env.GOATCOUNTER_CODE || "").trim().toLowerCase() }));
    if (u.pathname === "/api/hit" && req.method === "POST") {
      let body = "";
      req.on("data", (c) => { body += c; if (body.length > 2000) req.destroy(); });
      req.on("end", () => { stats.record(req, body); res.writeHead(204, { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" }); res.end(); });
      return;
    }
    if (u.pathname === "/stats") {
      // private page: only works with the secret key set on the server (STATS_KEY)
      const key = process.env.STATS_KEY || "", given = u.searchParams.get("key") || "";
      const ok = key.length >= 12 && given.length === key.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(key));
      if (!ok) return send(404, "not found", "text/plain");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" });
      return res.end(stats.page());
    }
    if (u.pathname === "/api/preview") {
      const page = u.searchParams.get("url") || "";
      if (!/^https?:\/\/[^\s]{3,500}$/i.test(page)) return send(400, '{"error":"url needed"}');
      if (tooManyPreviews(req)) return send(429, '{"error":"slow down"}');
      const c = previews.get(page);
      let v = c && Date.now() - c.t < (c.v.retry ? 3600e3 : 7 * DAY) ? c.v : null;
      if (!v) { v = await preview(page).catch(() => ({ image: null })); if (previews.size > 5000) previews.clear(); previews.set(page, { t: Date.now(), v }); }
      res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=86400" });
      return res.end(JSON.stringify(v));
    }
    if (u.pathname === "/api/google-photo") {
      const key = (process.env.GOOGLE_PLACES_KEY || "").trim();
      if (!key) return send(200, '{"image":null,"off":true}');
      const lat = +u.searchParams.get("lat"), lon = +u.searchParams.get("lon"), name = (u.searchParams.get("name") || "").trim();
      if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180) || name.length < 2) return send(400, '{"error":"name, lat and lon needed"}');
      if (tooManyPreviews(req)) return send(429, '{"error":"slow down"}');
      const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress;
      let v;
      try { v = await googlePhoto(name, lat, lon, key, ip, Math.max(0, parseInt(process.env.GOOGLE_PHOTOS_PER_DAY || "30", 10) || 0)); } catch (e) { v = { image: null, error: true }; }
      res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" });
      return res.end(JSON.stringify(v));
    }
    if (u.pathname === "/api/street-photo") {
      const lat = +u.searchParams.get("lat"), lon = +u.searchParams.get("lon"), r = +u.searchParams.get("r") || 120;
      if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return send(400, '{"error":"lat and lon needed"}');
      if (tooManyPreviews(req)) return send(429, '{"error":"slow down"}');
      const key = lat.toFixed(5) + "," + lon.toFixed(5) + "," + Math.round(r), c = previews.get(key);
      let v = c && Date.now() - c.t < (c.v.expires ? DAY : 7 * DAY) ? c.v : null;
      if (!v) { v = await streetPhoto(lat, lon, r, { mapillary: (process.env.MAPILLARY_TOKEN || "").trim() }).catch(() => ({ image: null })); if (previews.size > 5000) previews.clear(); previews.set(key, { t: Date.now(), v }); }
      res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=" + (v.expires ? 21600 : 86400) });
      return res.end(JSON.stringify(v));
    }
    if (u.pathname === "/api/city-events" && tooMany(req)) return send(429, '{"error":"Too many searches. Try again in a few minutes."}');
    if (u.pathname === "/api/city-events") return send(200, JSON.stringify(await cityEvents(u.searchParams)));
    if (req.method !== "GET" && req.method !== "HEAD") return send(405, "method not allowed", "text/plain");
    let rel = decodeURIComponent(u.pathname);
    if (rel.endsWith("/")) rel += "index.html";
    const file = path.join(ROOT, path.normalize(rel));
    if (!file.startsWith(ROOT + path.sep) || file.split(path.sep).some((p) => p.startsWith("."))) return send(404, "not found", "text/plain");
    fs.readFile(file, (err, data) => {
      if (err) return send(404, "not found", "text/plain");
      const ext = path.extname(file);
      res.writeHead(200, {
        "Content-Type": TYPES[ext] || "application/octet-stream",
        // the app checks for updates every visit; icons can be kept longer
        "Cache-Control": ext === ".png" ? "public, max-age=604800" : "no-cache",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(req.method === "HEAD" ? undefined : data);
    });
  } catch (e) {
    send(500, JSON.stringify({ error: e.message }));
  }
});
if (require.main === module) server.listen(PORT, () => console.log(`Out & About is running: open http://localhost:${PORT}`));
module.exports = { googlePhoto, streetPhoto, bestShot, server, parseICS, parseRSS, parseJsonLd, linksIn, norm, cityEvents, eventsFromSite, parseAny, pageImage, preview };
