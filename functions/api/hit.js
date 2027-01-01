// The Render version keeps its own visit counter. On Cloudflare, use GoatCounter (set GOATCOUNTER_CODE) or
// Cloudflare Web Analytics instead, so this just accepts the ping.
export function onRequestPost() {
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
