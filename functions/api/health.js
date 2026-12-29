export function onRequestGet() {
  return new Response('{"ok":true}', { headers: { "Content-Type": "application/json" } });
}
