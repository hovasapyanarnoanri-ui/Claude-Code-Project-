export function onRequestGet({ env }) {
  return new Response(JSON.stringify({ goatcounter: String(env.GOATCOUNTER_CODE || "").trim().toLowerCase() }), { headers: { "Content-Type": "application/json" } });
}
