// Makes the Cloudflare Pages copy of the town-event reader from server.js and pagereader.js,
// so the two hosting options never drift apart. Run after changing either file:
//   node tools/build-cloudflare.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const server = fs.readFileSync(path.join(root, "server.js"), "utf8");

const a = server.indexOf("function km(a, b) {"), b = server.indexOf("const TYPES = ");
if (a < 0 || b < 0) throw new Error("server.js layout changed: update tools/build-cloudflare.js");
const shared = server.slice(a, b).replace(/^const PR = require\("\.\/pagereader"\);\n/m, "");
if (/require\(|process\.|Buffer\b/.test(shared)) throw new Error("the shared part of server.js uses something Cloudflare lacks");

const head = `// Town event reader for the Cloudflare functions. MADE BY tools/build-cloudflare.js FROM server.js: don't edit here.
import * as PR from "./pagereader.js";
const UA = "OutAndAbout/1.0 (community events finder)";
const DAY = 864e5;
const cache = new Map(); // key -> {t, v}
const CACHE_MS = 60 * 60 * 1000;

// ---------- fetching (Cloudflare has no DNS lookup, so private addresses are refused by name) ----------
function isPublicHost(host) {
  if (/^(localhost|.*\\.local|.*\\.internal)$/i.test(host)) return false;
  if (/^\\[?[0-9a-f:]+\\]?$/i.test(host) && host.includes(":")) return !/^\\[?(::1|f[cd]|fe80)/i.test(host);
  return !/^(10\\.|127\\.|0\\.|169\\.254\\.|192\\.168\\.|172\\.(1[6-9]|2\\d|3[01])\\.)/.test(host);
}
async function get(url, { timeout = 9000, max = 3e6, headers = {}, method = "GET", body } = {}) {
  const u = new URL(url);
  if (!/^https?:$/.test(u.protocol) || !isPublicHost(u.hostname)) throw new Error("blocked url");
  const r = await fetch(u, { method, body, headers: { "User-Agent": UA, Accept: "*/*", ...headers }, redirect: "follow", signal: AbortSignal.timeout(timeout) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  if (r.url && !isPublicHost(new URL(r.url).hostname)) throw new Error("blocked url");
  const buf = await r.arrayBuffer();
  if (buf.byteLength > max) throw new Error("too big");
  return { text: new TextDecoder("utf-8").decode(buf), url: r.url || u.href, type: r.headers.get("content-type") || "" };
}
const getJSON = async (url, o) => JSON.parse((await get(url, o)).text);
async function cached(key, fn) {
  const c = cache.get(key);
  if (c && Date.now() - c.t < CACHE_MS) return c.v;
  const v = await fn();
  if (cache.size > 500) cache.clear();
  cache.set(key, { t: Date.now(), v });
  return v;
}

`;
fs.writeFileSync(path.join(root, "functions/_lib/events.js"), head + shared.trimEnd() + "\n\nexport { preview, pageImage, norm, cityEvents, eventsFromSite, parseAny, streetPhoto };\n");

let pr = fs.readFileSync(path.join(root, "pagereader.js"), "utf8");
if (!/^module\.exports = (\{[^}]+\});$/m.test(pr)) throw new Error("pagereader.js exports changed");
pr = "// MADE BY tools/build-cloudflare.js FROM pagereader.js: don't edit here.\n" + pr.replace(/^module\.exports = \{([^}]+)\};$/m, "export {$1};");
fs.writeFileSync(path.join(root, "functions/_lib/pagereader.js"), pr);
console.log("functions/_lib/events.js and functions/_lib/pagereader.js rebuilt");
