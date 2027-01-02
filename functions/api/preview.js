import { preview } from "../_lib/events.js";

// the main picture of a place's or event's web page, for the photo on its card
const cache = new Map();
export async function onRequestGet({ request }) {
  const page = new URL(request.url).searchParams.get("url") || "";
  const json = (code, body) => new Response(JSON.stringify(body), { status: code, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Cache-Control": code === 200 ? "public, max-age=86400" : "no-store" } });
  if (!/^https?:\/\/[^\s]{3,500}$/i.test(page)) return json(400, { error: "url needed" });
  const c = cache.get(page);
  if (c && Date.now() - c.t < (c.v.retry ? 3600e3 : 7 * 864e5)) return json(200, c.v);
  const v = await preview(page).catch(() => ({ image: null }));
  if (cache.size > 5000) cache.clear();
  cache.set(page, { t: Date.now(), v });
  return json(200, v);
}
