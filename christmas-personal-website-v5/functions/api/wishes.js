const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
});

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false, error: "Chức năng lưu lời chúc chưa được cấu hình." }, 503);
  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      const source = new URL(origin);
      const target = new URL(request.url);
      if (source.origin !== target.origin) return json({ ok: false, error: "Nguồn gửi không hợp lệ." }, 403);
    } catch { return json({ ok: false, error: "Nguồn gửi không hợp lệ." }, 403); }
  }
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > 8192) return json({ ok: false, error: "Lời chúc quá lớn." }, 413);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: "Dữ liệu không hợp lệ." }, 400); }
  const message = typeof body?.message === "string" ? body.message.replace(/[\t\r\n ]+/g, " ").trim() : "";
  if (!message) return json({ ok: false, error: "Lời chúc không được để trống." }, 400);
  if ([...message].length > 500) return json({ ok: false, error: "Lời chúc tối đa 500 ký tự." }, 413);

  try {
    const inserted = await env.DB.prepare("INSERT INTO wishes (message) VALUES (?)").bind(message).run();
    let number = Number(inserted?.meta?.last_row_id || 0);
    if (!number) {
      const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM wishes").first();
      number = Number(count?.total || 0);
    }
    return json({ ok: true, number, storage: "D1" }, 201);
  } catch {
    return json({ ok: false, error: "Không lưu được lời chúc. Vui lòng thử lại sau." }, 503);
  }
}
