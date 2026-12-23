// A small, private visitor counter. It keeps daily totals only: no IP addresses, no cookies,
// nothing that identifies a person. "Unique visitors" are counted with a one-way code made from
// a random secret that changes every day and is never saved, so visitors can't be followed
// from one day to the next.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const FILE = process.env.STATS_FILE || path.join(__dirname, "data", "stats.json");
const EVENTS = ["visit", "search", "save", "plan", "share", "install"];
const LANGS = ["en", "es", "fr", "de", "pt", "hy", "ru", "zh", "ar"];
const KEEP_DAYS = 400;

let data = { days: {} };
try { data = JSON.parse(fs.readFileSync(FILE, "utf8")); if (!data.days) data = { days: {} }; } catch {}

let today = "", salt = "", seen = new Set();
const dayKey = () => new Date().toISOString().slice(0, 10); // UTC date
function rollDay() {
  const d = dayKey();
  if (d === today) return;
  today = d; salt = crypto.randomBytes(16).toString("hex"); seen = new Set();
  const cut = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
  for (const k of Object.keys(data.days)) if (k < cut) delete data.days[k];
}
function bucket() {
  rollDay();
  return (data.days[today] ||= { visitors: 0, visit: 0, search: 0, save: 0, plan: 0, share: 0, install: 0, appOpens: 0, lang: {}, country: {} });
}

let dirty = false;
function save() {
  if (!dirty) return;
  dirty = false;
  try { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE + ".tmp", JSON.stringify(data)); fs.renameSync(FILE + ".tmp", FILE); } catch (e) { console.error("stats not saved:", e.message); }
}
setInterval(save, 30e3).unref();
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => { save(); process.exit(0); });

// per-visitor cap so nobody can inflate the numbers by spamming
const recent = new Map();
function tooMany(ip) {
  const now = Date.now(), list = (recent.get(ip) || []).filter((t) => now - t < 10 * 60e3);
  list.push(now); recent.set(ip, list);
  if (recent.size > 5000) recent.clear();
  return list.length > 120;
}

function record(req, body) {
  const ua = String(req.headers["user-agent"] || "");
  if (!ua || /bot|crawl|spider|preview|headless/i.test(ua)) return;
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "";
  if (tooMany(ip)) return;
  let b = {}; try { b = JSON.parse(body || "{}"); } catch { return; }
  if (!EVENTS.includes(b.t)) return;
  const day = bucket();
  day[b.t]++;
  if (b.t === "visit") {
    const id = crypto.createHash("sha256").update(salt + ip + ua).digest("hex").slice(0, 16);
    if (!seen.has(id)) { seen.add(id); day.visitors++; }
    if (b.app === true) day.appOpens++;
    if (LANGS.includes(b.lang)) day.lang[b.lang] = (day.lang[b.lang] || 0) + 1;
  }
  if (b.t === "search" && /^[a-z]{2}$/.test(b.country || "")) day.country[b.country] = (day.country[b.country] || 0) + 1;
  dirty = true;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function page() {
  rollDay();
  const keys = Object.keys(data.days).sort().reverse();
  const sum = (f, n) => keys.slice(0, n).reduce((a, k) => a + (data.days[k][f] || 0), 0);
  const merge = (f) => { const m = {}; for (const k of keys.slice(0, 30)) for (const [x, v] of Object.entries(data.days[k][f] || {})) m[x] = (m[x] || 0) + v; return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 10); };
  const max = Math.max(1, ...keys.slice(0, 30).map((k) => data.days[k].visitors));
  const card = (label, n7, n30, all) => `<div class="c"><span>${label}</span><b>${n7.toLocaleString()}</b><small>last 7 days · ${n30.toLocaleString()} in 30 days · ${all.toLocaleString()} all time</small></div>`;
  const rows = keys.slice(0, 30).map((k) => { const d = data.days[k]; return `<tr><td>${esc(k)}</td><td><div class="bar"><i style="width:${(d.visitors / max) * 100}%"></i></div></td><td>${d.visitors}</td><td>${d.visit}</td><td>${d.search}</td><td>${d.save}</td><td>${d.plan}</td><td>${d.appOpens}</td></tr>`; }).join("");
  const list = (pairs) => pairs.length ? pairs.map(([x, v]) => `<li><span>${esc(x)}</span><b>${v}</b></li>`).join("") : "<li>No data yet</li>";
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Out &amp; About stats</title>
<style>body{margin:0;font:16px/1.5 system-ui,sans-serif;background:#fffdf7;color:#1b1b1f}header{background:#ffd23f;padding:20px 16px}h1{margin:0;font-size:30px}main{max-width:1000px;margin:0 auto;padding:16px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}.c{background:#fff;border:2px solid #e7e3d8;border-radius:16px;padding:14px;display:grid}.c span{font-weight:700}.c b{font-size:40px;line-height:1.1}.c small{color:#5d5d66}
table{width:100%;border-collapse:collapse;margin-top:20px;font-size:14px;background:#fff}th,td{padding:7px 8px;border-bottom:1px solid #e7e3d8;text-align:right}th:first-child,td:first-child{text-align:left}td:nth-child(2){width:30%}
.bar{background:#f3efe3;border-radius:4px;height:10px}.bar i{display:block;height:100%;background:#d83a1f;border-radius:4px}.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:20px}
ul{list-style:none;padding:0;margin:0;background:#fff;border:2px solid #e7e3d8;border-radius:16px}li{display:flex;justify-content:space-between;padding:8px 14px;border-bottom:1px solid #f0ece2}h2{font-size:18px;margin:0 0 8px}.scroll{overflow-x:auto}p{color:#5d5d66;font-size:14px}</style></head>
<body><header><h1>Out &amp; About: who's using it</h1></header><main>
<div class="cards">${card("Visitors", sum("visitors", 7), sum("visitors", 30), sum("visitors"))}${card("Searches", sum("search", 7), sum("search", 30), sum("search"))}${card("Ideas saved", sum("save", 7), sum("save", 30), sum("save"))}${card("Opened as installed app", sum("appOpens", 7), sum("appOpens", 30), sum("appOpens"))}</div>
<div class="scroll"><table><thead><tr><th>Day (UTC)</th><th></th><th>Visitors</th><th>Visits</th><th>Searches</th><th>Saves</th><th>Plans</th><th>App opens</th></tr></thead><tbody>${rows || '<tr><td colspan="8">No visits yet. Share your link!</td></tr>'}</tbody></table></div>
<div class="two"><div><h2>Countries searched (30 days)</h2><ul>${list(merge("country"))}</ul></div><div><h2>Languages used (30 days)</h2><ul>${list(merge("lang"))}</ul></div></div>
<p>Visitors are counted once per day without storing IP addresses or cookies. Numbers are totals only.</p></main></body></html>`;
}

module.exports = { record, page, save };
