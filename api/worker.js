const LEGACY_BOARD = "slide-09-shared";
const API_BOARD = "slide-11-audit";
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://ukrsedo.github.io",
  "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400"
};
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
function route(pathname, method) {
  if (pathname === "/api/results") return { method: "GET", board: LEGACY_BOARD };
  if (pathname === "/api/boards/slide-11-audit/results") return { method: "GET", board: API_BOARD };
  const legacyGroup = pathname.match(new RegExp("^/api/groups/([1-4])$"));
  if (legacyGroup) return { method: method === "DELETE" ? "DELETE" : "PUT", board: LEGACY_BOARD, group: Number(legacyGroup[1]) };
  const auditGroup = pathname.match(new RegExp("^/api/boards/slide-11-audit/groups/([1-4])$"));
  if (auditGroup) return { method: method === "DELETE" ? "DELETE" : "PUT", board: API_BOARD, group: Number(auditGroup[1]) };
  return null;
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
    if ((request.headers.get("Origin") || "") !== "https://ukrsedo.github.io") return json({ error: "Origin not allowed" }, 403);
    const endpoint = route(url.pathname, request.method);
    if (!endpoint || endpoint.method !== request.method) return json({ error: "Not found" }, 404);
    if (request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT group_id, payload, updated_at FROM supplier_evaluation_results WHERE session_id = ? ORDER BY group_id"
      ).bind(endpoint.board).all();
      return json({ groups: (results || []).map(row => ({ group: row.group_id, data: JSON.parse(row.payload), updatedAt: row.updated_at })) });
    }
    if (request.method === "DELETE") {
      const result = await env.DB.prepare(
        "DELETE FROM supplier_evaluation_results WHERE session_id = ? AND group_id = ?"
      ).bind(endpoint.board, endpoint.group).run();
      return json({ deleted: (result.meta?.changes || 0) > 0, group: endpoint.group });
    }
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 40000) return json({ error: "Payload too large" }, 413);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
    if (!body || !body.data || typeof body.data !== "object" || Array.isArray(body.data)) return json({ error: "Invalid result data" }, 400);
    if (endpoint.board === API_BOARD && Object.keys(body.data).some(key => !["trigger", "notice", "scope", "cost", "followup", "remedy", "group", "scenario"].includes(key))) return json({ error: "Invalid result fields" }, 400);
    if (endpoint.board === LEGACY_BOARD && (!Array.isArray(body.data.criteria) || body.data.criteria.length > 30)) return json({ error: "Invalid result data" }, 400);
    const payload = JSON.stringify(body.data);
    if (payload.length > 30000) return json({ error: "Payload too large" }, 413);
    const updatedAt = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO supplier_evaluation_results (session_id, group_id, payload, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(session_id, group_id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at"
    ).bind(endpoint.board, endpoint.group, payload, updatedAt).run();
    return json({ saved: true, group: endpoint.group, updatedAt });
  }
};
