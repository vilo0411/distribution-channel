# Content Distributor

Viết content **một lần** → phân phối lên **Facebook Page, Instagram, Threads, YouTube**.

```
content/*.json ──► validate ──► resolve theo từng kênh ──► adapter ──► API của nền tảng
                                (text, hashtag, link,        │
                                 media override)             └─► .state/published.json (chống đăng trùng)
```

## Bắt đầu

```bash
npm install
cp .env.example .env      # điền token (xem bên dưới)
npm run validate   -- content/example-launch.json
npm run distribute -- content/example-launch.json              # dry-run: chỉ in ra
npm run distribute -- content/example-launch.json --live       # đăng thật
npm run distribute -- content/example-launch.json --live --only facebook,threads
```

- **Mặc định là dry-run.** Phải có `--live` mới đăng thật.
- Kênh nào đã đăng thành công sẽ được ghi vào `.state/published.json` và bị bỏ qua ở lần sau. Dùng `--force` để đăng lại.
- Các kênh chạy song song; một kênh lỗi không làm hỏng kênh khác.

## Định dạng content

```jsonc
{
  "id": "2026-12-year-end-sale",      // khóa duy nhất, dùng để chống đăng trùng
  "title": "Year End Sale",
  "text": "Nội dung gốc...",
  "hashtags": ["sale", "khuyenmai"],  // tự thêm dấu #
  "link": "https://example.com/sale",
  "media": [{ "type": "image", "url": "https://.../banner.jpg", "alt": "..." }],
  "channels": {
    "facebook":  {},                                  // dùng nội dung gốc
    "instagram": { "text": "Bản riêng cho IG" },      // override text
    "threads":   { "enabled": false },                // tắt kênh này
    "youtube":   { "title": "...", "media": [{ "type": "video", "path": "../media/video.mp4" }], "privacy": "private" }
  }
}
```

Mỗi kênh có thể override: `enabled`, `text`, `hashtags`, `media`, `link`. YouTube có thêm `title`, `tags`, `categoryId`, `privacy`, `madeForKids`. Instagram có thêm `asReel`.

Cách ghép text theo kênh:

| Kênh | Text | Link | Hashtag | Media |
|---|---|---|---|---|
| Facebook | ✓ | preview (không có media) / trong text | ✓ | 1 video, hoặc 1–n ảnh (`url`) |
| Instagram | ✓ ≤2200 ký tự | ✗ (không click được) | ✓ ≤30 | **bắt buộc**, 1 ảnh/reel hoặc carousel ≤10 (`url`) |
| Threads | ✓ ≤500 ký tự | trong text | ✓ | không bắt buộc, carousel ≤20 (`url`) |
| YouTube | description | trong description | thành tags | **bắt buộc 1 video local** (`path`) |

> ⚠️ **Meta (FB/IG/Threads) tải media từ URL công khai** — không upload file local. Bạn cần host ảnh/video ở đâu đó (S3, Cloudflare R2, Vercel Blob…). **YouTube thì ngược lại**: upload từ file local.

## Lấy credential

### Facebook Page + Instagram
1. Tạo app tại [developers.facebook.com](https://developers.facebook.com) (loại Business).
2. Instagram phải là tài khoản **Business/Creator** và **liên kết với Fanpage**.
3. Dùng Graph API Explorer, xin quyền: `pages_show_list`, `pages_manage_posts`, `pages_read_engagement`, `instagram_basic`, `instagram_content_publish`, `business_management`.
4. Đổi user token sang long-lived, rồi gọi `GET /me/accounts` để lấy **Page ID** + **Page Access Token** (Page token lấy từ long-lived user token sẽ không hết hạn).
5. `GET /{page-id}?fields=instagram_business_account` → **IG_USER_ID**.

Để dùng cho tài khoản thật (không phải admin/tester của app) cần qua **App Review** của Meta.

### Threads
1. Trong app Meta, thêm use case **Threads API**, quyền `threads_basic`, `threads_content_publish`.
2. Làm OAuth flow tại `threads.net/oauth/authorize` → đổi code lấy token → đổi sang long-lived token (60 ngày, có thể refresh).
3. Dán token vào `THREADS_ACCESS_TOKEN` trong `.env`, chạy `npm run threads:token` để kiểm tra và lấy **THREADS_USER_ID**.

**Tự gia hạn (token Threads chỉ sống 60 ngày):**
- Mỗi lần `distribute --live` có kênh Threads, token tự được gia hạn nếu lần gia hạn trước đã quá 7 ngày.
- `npm run threads:refresh` gia hạn bằng tay (`-- --force` để gia hạn ngay). Cảnh báo khi còn dưới 10 ngày.
- `npm run threads:schedule` cài lịch launchd chạy mỗi thứ Hai 9:00, để token không hết hạn kể cả khi lâu không đăng bài. Log ở `.state/threads-refresh.log`. Gỡ: `npm run threads:schedule -- --remove`.
- Token mới và ngày hết hạn được ghi vào `.env` (`THREADS_TOKEN_EXPIRES_AT`, `THREADS_TOKEN_REFRESHED_AT`).
- Nếu token đã hết hạn hoặc bị thu hồi thì không gia hạn được nữa: phải lấy token mới trong Meta App.

### YouTube
1. [Google Cloud Console](https://console.cloud.google.com): bật **YouTube Data API v3**, tạo OAuth Client ID loại **Desktop app**.
2. Lấy refresh token với scope `https://www.googleapis.com/auth/youtube.upload` (ví dụ qua OAuth Playground, dùng client của bạn).
3. Lưu ý: project chưa được Google **verify** thì video upload qua API bị khóa ở chế độ **private**. Quota mặc định 10.000 đơn vị/ngày, mỗi lần upload tốn ~1.600.

## Cấu trúc

```
src/
  types.ts            content schema (zod) + interface ChannelAdapter
  config.ts           đọc .env
  threads-token.ts    tự gia hạn token Threads
  http.ts             fetch helper, poll
  distributor.ts      load, resolve theo kênh, validate, chạy song song, lưu state
  cli.ts              lệnh validate / publish
  channels/
    facebook.ts       Graph API: /feed, /photos, /videos
    instagram.ts      container → poll → media_publish
    threads.ts        container → poll → threads_publish
    youtube.ts        OAuth refresh + resumable upload
content/              file content
media/                video local cho YouTube
```

Thêm kênh mới (TikTok, LinkedIn, X…): tạo file trong `src/channels/` implement `ChannelAdapter`, đăng ký trong `channels/index.ts` và thêm tên vào `CHANNELS`.

## Lộ trình gợi ý

- [ ] **Lên lịch đăng** (`scheduledAt`): FB hỗ trợ native (`published=false` + `scheduled_publish_time`); các kênh khác cần cron/queue.
- [ ] **Upload media tự động** lên storage để có URL công khai cho Meta.
- [x] **Tự refresh token** Threads (60 ngày) và cảnh báo token sắp hết hạn.
- [ ] **Lưu trữ bằng database** thay cho file JSON + giao diện web để soạn/duyệt content.
- [ ] **Thu thập số liệu** (reach, view, engagement) từ mỗi kênh về một dashboard.
- [ ] **AI viết lại** caption theo phong cách từng kênh.
