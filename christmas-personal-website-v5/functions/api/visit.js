const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
});

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false, error: "Database chưa được liên kết với website." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: "Yêu cầu không phải JSON hợp lệ." }, 400); }
  const visitorId = String(body?.visitorId || "");
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(visitorId)) return json({ ok: false, error: "Mã khách truy cập không hợp lệ." }, 400);

  try {
    await env.DB.prepare("INSERT OR IGNORE INTO visitors (visitor_id) VALUES (?)").bind(visitorId).run();
    const result = await env.DB.prepare("SELECT COUNT(*) AS total FROM visitors").first();
    return json({ ok: true, visitors: Number(result?.total || 0), metric: "unique-browser-ids" });
  } catch {
    return json({ ok: false, error: "Không đọc được bộ đếm. Kiểm tra cấu hình D1." }, 503);
  }
}
