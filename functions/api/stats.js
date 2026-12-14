const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
});

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ ok: false, error: "Database chưa được liên kết với website." }, 503);
  try {
    const [visitorRows, wishRows] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS total FROM visitors").first(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM wishes").first()
    ]);
    return json({ ok: true, visitors: Number(visitorRows?.total || 0), wishes: Number(wishRows?.total || 0) });
  } catch {
    return json({ ok: false, error: "Không lấy được số liệu. Kiểm tra cấu hình D1." }, 503);
  }
}
