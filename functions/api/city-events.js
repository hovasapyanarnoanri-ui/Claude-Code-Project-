import { cityEvents } from "../_lib/events.js";

// simple per-visitor limit (per Cloudflare instance) so a public copy can't hammer town websites
const hits = new Map();
function tooMany(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60e3);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 40;
}

const json = (code, body) => new Response(JSON.stringify(body), { status: code, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });

export async function onRequestGet({ request }) {
  const ip = request.headers.get("CF-Connecting-IP") || "";
  if (tooMany(ip)) return json(429, { error: "Too many searches. Try again in a few minutes." });
  try { return json(200, await cityEvents(new URL(request.url).searchParams)); }
  catch (e) { return json(500, { error: e.message }); }
}
