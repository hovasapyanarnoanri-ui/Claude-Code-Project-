import { streetPhoto } from "../_lib/events.js";

// a street-level photo of a spot, for places with no photo anywhere else.
// Set MAPILLARY_TOKEN in the Cloudflare Pages settings to use Mapillary too.
const json = (code, body, maxAge = 0) => new Response(JSON.stringify(body), { status: code, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", ...(maxAge ? { "Cache-Control": "public, max-age=" + maxAge } : {}) } });

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), lat = +u.searchParams.get("lat"), lon = +u.searchParams.get("lon"), r = +u.searchParams.get("r") || 120;
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return json(400, { error: "lat and lon needed" });
  const v = await streetPhoto(lat, lon, r, { mapillary: String(env.MAPILLARY_TOKEN || "").trim() }).catch(() => ({ image: null }));
  return json(200, v, v.expires ? 21600 : 86400);
}
