# Winter Note — website Giáng sinh cá nhân

Website HTML/CSS/JavaScript có 9 trang, nền đen, dây LED màu, tuyết rơi, playlist, thư, thông điệp ngày và game **Ông Già Noel Thả Quà**. Các trang co giãn cho điện thoại và máy tính.

## 1. Chạy thử trên Windows

Dùng `server.py` để chạy API cục bộ; đừng dùng `python -m http.server` nếu muốn thử gửi lời chúc hoặc bộ đếm.

1. Giải nén toàn bộ thư mục.
2. Mở CMD tại thư mục có `index.html` và `server.py`.
3. Chạy:

   ```bat
   python server.py
   ```

4. Mở `http://127.0.0.1:8000`.
5. Nhấn `Ctrl+C` để dừng.

Nếu cổng 8000 bận:

```bat
set PORT=8001 && python server.py
```

rồi mở `http://127.0.0.1:8001`.

### Sổ admin trên máy local

Đặt một mã riêng rồi chạy server trong cùng cửa sổ CMD:

```bat
set ADMIN_TOKEN=doi-thanh-mot-ma-dai-va-kho-doan
python server.py
```

Mở `http://127.0.0.1:8000/admin.html` và nhập đúng mã đó. Trang admin cho xem số lượt ghé thăm, đọc lời chúc và tải toàn bộ lời chúc thành TXT. Không chia sẻ `ADMIN_TOKEN`.

## 2. Đưa lên hosting miễn phí và giữ dữ liệu chung

**Khuyến nghị: Cloudflare Pages + D1.** Đây là phần cần làm một lần. Trên máy local, `server.py` ghi vào `data/wishes.txt`; nhưng file trên máy bạn không thể tự trở thành dữ liệu chung trên Internet. Nhiều host miễn phí cũng xóa filesystem tạm khi restart hoặc deploy. Project vì thế đã có API Cloudflare Functions và migration D1 để lưu dữ liệu bền vững, cùng trang `admin.html` để xem/export lời chúc sau khi deploy.

### A. Chuẩn bị Cloudflare D1

Cài Node.js nếu máy bạn chưa có Node/npm. Mở CMD tại thư mục project và chạy:

```bat
npx wrangler login
npx wrangler d1 create christmas-personal-db
```

Lệnh tạo database sẽ trả về một `database_id`. Mở `wrangler.toml`, thay:

```toml
database_id = "00000000-0000-0000-0000-000000000000"
```

bằng ID vừa được trả về. Sau đó tạo hai bảng dùng cho lượt xem và lời chúc:

```bat
npx wrangler d1 execute christmas-personal-db --remote --file=migrations/0001_init.sql
```

Không cần tự viết SQL; file migration đã có sẵn.

### B. Tạo project Pages và đặt secret admin

1. Tạo project Pages tên `christmas-personal-website` trong Cloudflare, chọn Git integration hoặc tạo project bằng Wrangler CLI. Nếu dùng Git integration, đẩy toàn bộ project này lên GitHub trước rồi kết nối repo.
2. Đặt build command trống vì đây là website HTML tĩnh; output directory là `.`. Giữ `functions/` ở gốc project.
3. Trong phần Variables and Secrets của project, tạo **secret** tên `ADMIN_TOKEN`, đặt một chuỗi dài và khó đoán. Không đặt mã này trong `js/config.js`, HTML, GitHub hoặc file công khai.
4. Đảm bảo binding D1 có tên `DB`. `wrangler.toml` đã khai báo binding này; nếu cấu hình trong dashboard thì dùng đúng tên `DB` và database vừa tạo.
5. Deploy lại project sau khi thêm binding/secret.

Nếu dùng Wrangler để tạo project Pages mới từ CMD:

```bat
npx wrangler pages project create christmas-personal-website
npx wrangler pages secret put ADMIN_TOKEN --project-name christmas-personal-website
npx wrangler pages deploy . --project-name christmas-personal-website
```

Ở lệnh `secret put`, nhập cùng mã admin bạn muốn sử dụng. Hãy chắc rằng `database_id` trong `wrangler.toml` đã được thay trước khi deploy. Nếu project đã có sẵn, bỏ qua lệnh `project create`.

**Lưu ý:** không chọn kiểu kéo-thả ZIP trên dashboard nếu muốn triển khai các file trong `functions/`. Dùng Git integration hoặc Wrangler CLI để các API Functions được deploy cùng website.

### C. Xem lời chúc và lượt xem trên hosting

Sau khi deploy, mở `https://TEN-PROJECT.pages.dev/admin.html`, nhập `ADMIN_TOKEN` và bấm **Mở sổ**. Trang này sẽ cho biết:

- số lượng browser/device đã ghé thăm;
- tổng lời chúc;
- danh sách lời chúc theo số thứ tự và thời gian;
- nút tải toàn bộ lời chúc thành `wishes-export.txt`.

Bộ đếm dùng ID ngẫu nhiên được lưu trong trình duyệt, vì vậy nó ước tính số trình duyệt/thiết bị, không xác nhận danh tính một con người. Không lưu tên, email hoặc địa chỉ IP vào bảng này. Mọi người dùng chung database D1 trên website đã deploy.

Nếu `ADMIN_TOKEN` hoặc D1 chưa được cấu hình, API sẽ báo lỗi rõ ràng thay vì giả vờ lưu dữ liệu. Quota miễn phí có giới hạn; kiểm tra dashboard Cloudflare khi lượng truy cập tăng. Tài liệu quota hiện tại: [Workers](https://developers.cloudflare.com/workers/platform/limits/) và [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/).

## 3. Bộ đếm và loại lượt của chủ website

Mở website một lần bằng `?khoa-admin=1`, ví dụ `https://TEN-PROJECT.pages.dev/?khoa-admin=1`, để lưu chế độ admin trong trình duyệt bạn đang dùng. Các lần tải trên cùng browser profile sẽ không gửi request ghi lượt. Mở `?khoa-admin=0` để bật đếm lại. Đây là cơ chế loại trừ cục bộ, không phải đăng nhập admin bảo mật. Nếu mở website bằng trình duyệt hoặc profile khác, hãy bật chế độ admin ở đó.

Lượt mới được ghi vào D1 khi database online; local thì được lưu trong `data/visitors.json`. Dùng database mới sẽ bắt đầu từ 0.

## 4. Game Ông Già Noel Thả Quà

Game thay thế trò trang trí cây thông trước đó, được tách riêng ở `assets/games/flappy-santa.html` để CSS/JavaScript của game không xung đột với website. Nền game chuyển sang đen/xanh tối với điểm nhấn xanh lá và vàng; không còn dải tuyết/đất trắng ở đáy. Tuyết vẫn rơi trong cảnh game.

- Chạm/click hoặc nhấn `Space`, `W`, `↑` để bay.
- Qua ống khói để ghi điểm và tự thả quà.
- `P` hoặc `Escape` để tạm dừng.
- Kỷ lục của game lưu trong localStorage của browser đó.
- Khi chuyển sang trang khác, hoạt ảnh game tạm ngưng; quay lại trang game, trò chơi tiếp tục.

## 5. Lời chúc ẩn danh

Trên local, lời chúc được ghi nối tiếp vào `data/wishes.txt` và lượt xem vào `data/visitors.json`. Server chặn truy cập HTTP trực tiếp vào thư mục `data/`.

Khi deploy Cloudflare, lời chúc và lượt xem được ghi vào D1 thay vì ghi vào file trên hosting. Trang admin có thể xem toàn bộ lời chúc và tải lại thành file TXT. Điều này tránh mất dữ liệu do filesystem tạm của hosting miễn phí.

## 6. Thông điệp trong ngày

Danh sách `dailyMessages` trong `js/config.js` đang để trống. Khi bạn thêm 14–30 câu, mọi khách truy cập sẽ nhận cùng thông điệp trong cùng ngày Việt Nam (`Asia/Ho_Chi_Minh`).

## 7. Thư fact

Các file hiện ở `assets/facts/`:

- `fact-001.txt`
- `fact-002.txt`
- `fact-003.txt`

Sửa nội dung TXT hoặc cập nhật `factLetters` trong `js/config.js` để thêm thư.

## 8. Playlist

Playlist hiện có 16 bài trong `musicPlaylist` của `js/config.js`.

YouTube:

```js
{ id: "17", title: "Tên bài", artist: "Nghệ sĩ", type: "youtube", videoId: "YOUTUBE_VIDEO_ID" }
```

File âm thanh trực tiếp:

```js
{ id: "18", title: "Tên bài", artist: "Nghệ sĩ", type: "audio", src: "assets/music/song.mp3" }
```

Thanh nhạc có thể kéo để tua. Đĩa quay khi bài phát ổn định. YouTube vẫn tuân theo chính sách nhúng/autoplay của trình duyệt và nguồn video.

## 9. Avatar và icon mạng xã hội

- Avatar: `assets/avatar.jpg`
- Locket: `assets/icons/locket.webp`
- VNOI: `assets/icons/vnoi.webp`
- Facebook: `assets/icons/facebook.png`
- Instagram: `assets/icons/instagram.png`
- TikTok: `assets/icons/tiktok.png`

Nếu icon Facebook/Instagram/TikTok chưa có, thêm file ảnh của bạn với đúng tên trên hoặc đổi `icon` trong `js/config.js`.

## 10. Một số giới hạn quan trọng

- Cloudflare D1/API phải được cấu hình và deploy thì lời chúc/lượt xem mới là dữ liệu chung trên Internet.
- `ADMIN_TOKEN` chỉ dùng cho trang admin; không đưa secret vào code công khai.
- Admin API chỉ trả lời khi token hợp lệ. Các file local trong `data/` được chặn khỏi việc truy cập trực tiếp trên cả server local và Pages Functions.
- Bộ đếm là số ID trình duyệt/thiết bị, không phải thống kê người thật đã xác minh.
- Nếu vượt giới hạn free-tier, API có thể tạm báo lỗi cho tới khi quota reset hoặc được nâng cấp.

## Cấu trúc chính

```text
christmas-personal-website-v5/
├── index.html
├── admin.html
├── server.py                 # server local, file TXT
├── wrangler.toml             # binding Cloudflare D1
├── migrations/0001_init.sql  # schema D1
├── functions/api/             # APIs lời chúc/lượt xem/admin
├── functions/data/            # chặn file dữ liệu local khỏi truy cập web
├── assets/games/flappy-santa.html
├── assets/facts/
├── assets/icons/
├── css/styles.css
├── js/
└── data/                      # local only; không lưu vào Git
```
