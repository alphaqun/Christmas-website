const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "vary": "Authorization" }
});

function safeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_TOKEN) return json({ ok: false, error: "Chưa cấu hình secret ADMIN_TOKEN trên hosting." }, 503);
  const authorization = request.headers.get("Authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!safeEqual(supplied, env.ADMIN_TOKEN)) return json({ ok: false, error: "Mã quản trị không đúng." }, 401);
  if (!env.DB) return json({ ok: false, error: "Database D1 chưa được liên kết." }, 503);

  const url = new URL(request.url);
  const offset = Math.max(0, Math.min(1_000_000, Number.parseInt(url.searchParams.get("offset") || "0", 10) || 0));
  const limit = Math.max(1, Math.min(100, Number.parseInt(url.searchParams.get("limit") || "50", 10) || 50));
  try {
    const [visitorRows, countRows, wishes] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS total FROM visitors").first(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM wishes").first(),
      env.DB.prepare("SELECT id, message, created_at FROM wishes ORDER BY id DESC LIMIT ? OFFSET ?").bind(limit, offset).all()
    ]);
    return json({
      ok: true,
      visitors: Number(visitorRows?.total || 0),
      totalWishes: Number(countRows?.total || 0),
      offset,
      limit,
      wishes: (wishes?.results || []).map((row) => ({ id: Number(row.id), message: String(row.message), createdAt: String(row.created_at) }))
    });
  } catch {
    return json({ ok: false, error: "Không đọc được dữ liệu D1." }, 503);
  }
}
