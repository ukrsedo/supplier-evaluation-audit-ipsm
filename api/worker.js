const SHARED_BOARD = "slide-09-shared";
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://ukrsedo.github.io",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400"
};
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
    if ((request.headers.get("Origin") || "") !== "https://ukrsedo.github.io") return json({ error: "Origin not allowed" }, 403);

    if (request.method === "GET" && url.pathname === "/api/results") {
      const { results } = await env.DB.prepare(
        "SELECT group_id, payload, updated_at FROM supplier_evaluation_results WHERE session_id = ? ORDER BY group_id"
      ).bind(SHARED_BOARD).all();
      return json({ groups: (results || []).map(row => ({ group: row.group_id, data: JSON.parse(row.payload), updatedAt: row.updated_at })) });
    }

    const match = url.pathname.match(/^\/api\/groups\/([1-4])$/);
    if (request.method === "PUT" && match) {
      const length = Number(request.headers.get("Content-Length") || 0);
      if (length > 40000) return json({ error: "Payload too large" }, 413);
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
      if (!body || !body.data || !Array.isArray(body.data.criteria) || body.data.criteria.length > 30) {
        return json({ error: "Invalid result data" }, 400);
      }
      const payload = JSON.stringify(body.data);
      if (payload.length > 30000) return json({ error: "Payload too large" }, 413);
      const updatedAt = new Date().toISOString();
      await env.DB.prepare(
        "INSERT INTO supplier_evaluation_results (session_id, group_id, payload, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(session_id, group_id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at"
      ).bind(SHARED_BOARD, Number(match[1]), payload, updatedAt).run();
      return json({ saved: true, group: Number(match[1]), updatedAt });
    }

    return json({ error: "Not found" }, 404);
  }
};
