#!/usr/bin/env python3
"""Local dev server for Winter Note.

For local development this server stores wishes in data/wishes.txt and unique
browser IDs in data/visitors.json. For a public free deployment, use Cloudflare
Pages Functions + D1 (see README); most free server filesystems are ephemeral.
"""
from __future__ import annotations

import json
import os
import re
import threading
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
WISHES_FILE = DATA_DIR / "wishes.txt"
VISITORS_FILE = DATA_DIR / "visitors.json"
MAX_MESSAGE_LENGTH = 500
MAX_REQUEST_BYTES = 16_384
WRITE_LOCK = threading.Lock()
RECORD_PATTERN = re.compile(r"^Lời chúc ẩn danh số #(\d+)$", re.MULTILINE)

DATA_DIR.mkdir(parents=True, exist_ok=True)
if not WISHES_FILE.exists():
    WISHES_FILE.write_text(
        "# SỔ LỜI CHÚC ẨN DANH\n"
        "# Mỗi lời chúc được lưu thành một mục, các mục cách nhau một dòng trống.\n"
        "# Không lưu tên, email hoặc địa chỉ IP trong file này.\n\n",
        encoding="utf-8",
    )
if not VISITORS_FILE.exists():
    VISITORS_FILE.write_text("[]", encoding="utf-8")


def load_visitor_ids() -> set[str]:
    try:
        value = json.loads(VISITORS_FILE.read_text(encoding="utf-8"))
        if isinstance(value, list):
            return {item for item in value if isinstance(item, str)}
    except (OSError, json.JSONDecodeError):
        pass
    return set()


def parse_wishes() -> list[dict]:
    try:
        text = WISHES_FILE.read_text(encoding="utf-8")
    except OSError:
        return []
    items: list[dict] = []
    for block in re.split(r"\n\s*\n", text):
        lines = block.splitlines()
        if not lines or not lines[0].startswith("Lời chúc ẩn danh số #"):
            continue
        try:
            number = int(lines[0].split("#", 1)[1])
        except (ValueError, IndexError):
            continue
        created_at = lines[1].removeprefix("Thời gian: ") if len(lines) > 1 else ""
        message_index = next((i for i, line in enumerate(lines) if line.startswith("Người thứ ") and "gửi lời chúc" in line), None)
        if message_index is None:
            continue
        message = "\n".join(lines[message_index + 1:]).strip()
        if message:
            items.append({"id": number, "message": message, "createdAt": created_at})
    return sorted(items, key=lambda item: item["id"], reverse=True)


class ChristmasHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format_string: str, *args) -> None:
        # Intentionally do not log wish text, request payloads, or visitor IDs.
        print(f"[{self.log_date_time_string()}] {format_string % args}")

    def translate_path(self, path: str) -> str:
        resolved = Path(super().translate_path(path)).resolve()
        private_data = resolved == DATA_DIR.resolve() or DATA_DIR.resolve() in resolved.parents
        private_server = resolved == (ROOT / "server.py").resolve()
        private_cache = "__pycache__" in resolved.parts
        if private_data or private_server or private_cache:
            return str(ROOT / "__private_resource_not_found__")
        return str(resolved)

    def _json(self, status: int, body: dict) -> None:
        payload = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(payload)

    def _read_json_body(self) -> dict | None:
        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            content_length = 0
        if content_length <= 0 or content_length > MAX_REQUEST_BYTES:
            self._json(413, {"ok": False, "error": "Dữ liệu gửi không hợp lệ hoặc quá lớn."})
            return None
        try:
            data = json.loads(self.rfile.read(content_length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._json(400, {"ok": False, "error": "Dữ liệu gửi không phải JSON hợp lệ."})
            return None
        if not isinstance(data, dict):
            self._json(400, {"ok": False, "error": "Dữ liệu gửi không hợp lệ."})
            return None
        return data

    def _check_origin(self) -> bool:
        origin = self.headers.get("Origin")
        host = self.headers.get("Host")
        if origin and host and urlparse(origin).netloc.lower() != host.lower():
            self._json(403, {"ok": False, "error": "Nguồn gửi không hợp lệ."})
            return False
        return True

    def _authorized_admin(self) -> bool:
        expected = os.environ.get("ADMIN_TOKEN", "")
        provided = self.headers.get("Authorization", "")
        provided = provided[7:] if provided.startswith("Bearer ") else ""
        if not expected:
            self._json(503, {"ok": False, "error": "Chưa đặt biến môi trường ADMIN_TOKEN cho server local."})
            return False
        import hmac
        if not hmac.compare_digest(provided, expected):
            self._json(401, {"ok": False, "error": "Mã quản trị không đúng."})
            return False
        return True

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/stats":
            with WRITE_LOCK:
                visitor_count = len(load_visitor_ids())
                wish_count = len(parse_wishes())
            self._json(200, {"ok": True, "visitors": visitor_count, "wishes": wish_count})
            return
        if parsed.path == "/api/admin-data":
            if not self._authorized_admin():
                return
            query = parse_qs(parsed.query)
            try:
                offset = max(0, min(1_000_000, int(query.get("offset", ["0"])[0])))
                limit = max(1, min(100, int(query.get("limit", ["50"])[0])))
            except ValueError:
                offset, limit = 0, 50
            with WRITE_LOCK:
                visitors = len(load_visitor_ids())
                wishes = parse_wishes()
            self._json(200, {"ok": True, "visitors": visitors, "totalWishes": len(wishes), "offset": offset, "limit": limit, "wishes": wishes[offset:offset + limit]})
            return
        if parsed.path.startswith("/api/"):
            self._json(404, {"ok": False, "error": "API endpoint không tồn tại."})
            return
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path not in ("/api/wishes", "/api/visit"):
            self._json(404, {"ok": False, "error": "API endpoint không tồn tại."})
            return
        if not self._check_origin():
            return
        payload = self._read_json_body()
        if payload is None:
            return

        if parsed.path == "/api/visit":
            visitor_id = str(payload.get("visitorId", ""))
            if not re.fullmatch(r"[a-zA-Z0-9_-]{16,80}", visitor_id):
                self._json(400, {"ok": False, "error": "Mã khách truy cập không hợp lệ."})
                return
            try:
                with WRITE_LOCK:
                    ids = load_visitor_ids()
                    ids.add(visitor_id)
                    temporary = VISITORS_FILE.with_suffix(".tmp")
                    temporary.write_text(json.dumps(sorted(ids), ensure_ascii=False), encoding="utf-8")
                    temporary.replace(VISITORS_FILE)
                    count = len(ids)
            except OSError:
                self._json(500, {"ok": False, "error": "Không lưu được bộ đếm lượt truy cập."})
                return
            self._json(200, {"ok": True, "visitors": count, "metric": "unique-browser-ids"})
            return

        message = " ".join(str(payload.get("message", "")).split()).strip()
        if not message:
            self._json(400, {"ok": False, "error": "Lời chúc không được để trống."})
            return
        if len(message) > MAX_MESSAGE_LENGTH:
            self._json(413, {"ok": False, "error": f"Lời chúc tối đa {MAX_MESSAGE_LENGTH} ký tự."})
            return

        try:
            with WRITE_LOCK:
                existing = WISHES_FILE.read_text(encoding="utf-8") if WISHES_FILE.exists() else ""
                matches = [int(match) for match in RECORD_PATTERN.findall(existing)]
                number = max(matches, default=0) + 1
                timestamp = datetime.now().astimezone().isoformat(timespec="seconds")
                record = (
                    f"Lời chúc ẩn danh số #{number:04d}\n"
                    f"Thời gian: {timestamp}\n"
                    f"Người thứ {number} gửi lời chúc:\n"
                    f"{message}\n\n"
                )
                with WISHES_FILE.open("a", encoding="utf-8", newline="\n") as output:
                    output.write(record)
        except OSError:
            self._json(500, {"ok": False, "error": "Không ghi được data/wishes.txt. Kiểm tra quyền ghi thư mục."})
            return
        self._json(201, {"ok": True, "number": number, "storage": "TXT"})


def main() -> None:
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer((host, port), ChristmasHandler)
    print(f"Website đang chạy tại http://{host}:{port}")
    print(f"Lời chúc local: {WISHES_FILE}")
    print(f"Lượt truy cập local: {VISITORS_FILE}")
    print("Muốn xem admin trên local, hãy đặt biến ADMIN_TOKEN trước khi chạy server.py.")
    print("Nhấn Ctrl+C để dừng server.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nĐang tắt server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
