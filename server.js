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
const GUESSES = [
  "/RSSFeed.aspx?ModID=58&CID=All-calendar.xml", // CivicPlus city sites (very common in the US)
  "/events/?ical=1", // WordPress "The Events Calendar"
  "/calendar.ics",
];
const abs = (href, base) => { try { return new URL(href.replace(/^webcal:/i, "https:").replace(/&amp;/g, "&"), base).href; } catch { return null; } };

function linksIn(html, base) {
  const feeds = new Set(), pages = new Set();
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    if (/rel=["']?alternate/i.test(tag) && /type=["']?(application\/(rss|atom)\+xml|text\/calendar)/i.test(tag)) {
      const h = tag.match(/href=["']([^"']+)/i); const u = h && abs(h[1], base);
      if (u && /event|calendar|ical/i.test(u + tag)) feeds.add(u);
    }
  }
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{0,120}?)<\/a>/gi)) {
    const u = abs(m[1], base); if (!u) continue;
    const txt = m[2].replace(/<[^>]+>/g, " ");
    if (/\.ics(\?|$)|ical|icalendar|webcal:|RSSFeed\.aspx\?ModID=58/i.test(m[1])) feeds.add(u);
    else if (hostOf(u) === hostOf(base) && /(events?|calendar|happenings|what'?s[- ]on|things to do)/i.test(m[1] + " " + txt) && !/\.(pdf|jpg|png|docx?)$/i.test(u)) pages.add(u);
  }
  return { feeds: [...feeds], pages: [...pages] };
}

async function eventsFromSite(site, town) {
  const found = [], tried = new Set(), sources = new Set();
  const take = (list, src) => { if (list.length) { found.push(...list.map((e) => ({ ...e, town }))); sources.add(src); } };
  async function readFeed(u) {
    if (tried.has(u) || tried.size > 12) return; tried.add(u);
    try { const r = await get(u, { timeout: 8000 }); take(parseAny(r.text, r.url), r.url); } catch {}
  }
  let home;
  try { home = await get(site, { timeout: 9000 }); } catch { return { site, town, events: [], sources: [], error: "site did not respond" }; }
  const base = home.url;
  take(parseAny(home.text, base), base); // the link may itself be a calendar feed
  const { feeds, pages } = linksIn(home.text, base);
  await Promise.all(feeds.slice(0, 5).map(readFeed));
  // look at up to 3 events/calendar pages for feeds and embedded event data
  for (const p of pages.slice(0, 3)) {
    if (tried.has(p)) continue; tried.add(p);
    try {
      const r = await get(p, { timeout: 8000 });
      take(parseJsonLd(r.text, r.url), r.url);
      await Promise.all(linksIn(r.text, r.url).feeds.slice(0, 4).map(readFeed));
    } catch {}
  }
  if (!found.length) await Promise.all(GUESSES.map((g) => readFeed(new URL(g, base).href)));
  return { site, town, events: found, sources: [...sources] };
}

// ---------- parsers ----------
function parseAny(text, url) {
  const t = text.trimStart();
  if (t.startsWith("BEGIN:VCALENDAR")) return parseICS(t, url);
  if (/^<\?xml|^<rss|^<feed/i.test(t)) return parseRSS(t, url);
  if (/<html|<!doctype/i.test(t.slice(0, 500))) return parseJsonLd(t, url);
  return [];
}

const unxml = (s = "") => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/<br\s*\/?>|<\/p>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  .replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
const tagIn = (xml, name) => { const m = xml.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i")); return m ? m[1] : ""; };

// RSS / Atom. Only items that carry an event date are used, so news feeds are ignored.
function parseRSS(xml, url) {
  const out = [];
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
    if (!title || !start) continue;
    const rawHtml = (tagIn(it, "description") || tagIn(it, "content:encoded") || tagIn(it, "content")).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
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
      if (/Event\b|Festival|Exhibition/.test(type) && o.name && o.startDate) {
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
  if (!u || !/^https:\/\//i.test(u) || u.length > 600) return null;
  if (/\.(svg|ico)(\?|#|$)|favicon|logo|sprite|placeholder|spacer|blank\.(gif|png)|1x1/i.test(u)) return null;
  return u;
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
  return null;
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
    title: e.title.slice(0, 160), start: e.start, end: e.end || null, allDay: !!e.allDay, where: (e.where || "").slice(0, 160),
    lat: e.lat, lon: e.lon, url: e.url, desc: (e.desc || "").replace(/^(Event dates?|Event times?|Location):[^\n]*$/gim, "").replace(/\s+/g, " ").trim().slice(0, 280),
    min, max, free, price: e.price ?? null, currency: e.currency || null, limited, source: hostOf(e.src), image: safeImage(e.image, e.src) || null,
  };
}

// ---------- the API ----------
async function cityEvents(params) {
  const lat = +params.get("lat"), lon = +params.get("lon"), radius = Math.max(1, Math.min(+params.get("km") || 20, 60));
  const days = Math.min(+params.get("days") || 30, 60);
  if (!isFinite(lat) || !isFinite(lon)) throw new Error("lat/lon needed");
  const extra = params.getAll("site").filter((s) => /^https?:\/\//i.test(s)).slice(0, 5);
  let townsNote = null;
  const towns = await cached(`towns:${lat.toFixed(2)},${lon.toFixed(2)},${Math.round(radius)}`, () => nearbyTowns(lat, lon, radius, 6)).catch((e) => { townsNote = e.message; return []; });
  const targets = [...extra.map((s) => ({ name: hostOf(s), site: s, lat, lon, km: 0, mine: true })), ...towns];
  const results = await Promise.all(targets.map((t) =>
    cached("site:" + t.site, () => eventsFromSite(t.site, t.name)).then((r) => ({ ...r, town: t.name, lat: t.lat, lon: t.lon, mine: !!t.mine }))
      .catch(() => ({ site: t.site, town: t.name, events: [], sources: [], error: "could not read" }))));
  const now = Date.now(), endWindow = now + days * DAY;
  const seen = new Set(), events = [];
  for (const r of results) for (const e of r.events) {
    const s = new Date(e.start).getTime(), en = e.end ? new Date(e.end).getTime() : s + 3 * 3600e3;
    if (!(en >= now - 3600e3 && s <= endWindow)) continue;
    const k = (e.title + e.start).toLowerCase();
    if (seen.has(k)) continue; seen.add(k);
    events.push({ ...e, town: r.town, townLat: r.lat, townLon: r.lon });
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
module.exports = { server, parseICS, parseRSS, parseJsonLd, linksIn, norm, cityEvents, pageImage, preview };
