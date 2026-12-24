# Chuyển thể một tin cho từng kênh

Nguyên tắc chung: cùng một sự thật, bốn cách kể. Mỗi bài có **một con số hoặc một câu hỏi** làm trục. Số viết theo `brand/DESIGN.md` (`1.250.000đ`, `12,5%`, `+3,2%`, `−1,8%`). Nguồn luôn có. Câu miễn trừ trách nhiệm theo mức độ (xem an-toan-noi-dung.md).

## Facebook (`channels.facebook`)
- **Thuật toán thưởng:** tương tác thật, thời gian xem Reels, nội dung gốc. Phạt câu kéo like/share và link tới trang kém chất lượng.
- **Bài:** 150–300 chữ. Dòng 1 là tin chính kèm con số. 2–3 ý ngắn: chuyện gì, vì sao đáng chú ý, ảnh hưởng đến ai. Kết bằng **một câu hỏi thật** (không "like nếu đồng ý").
- Link nguồn: đặt cuối bài (`link`). Hashtag 0–2.
- Media: 1 thẻ số liệu (1080×1080) hoặc video dọc dưới 90 giây.

## Instagram (`channels.instagram`)
- **Thuật toán thưởng:** thời gian xem, lượt thích/lượt tiếp cận, **lượt gửi cho bạn bè**.
- **Bắt buộc có media.** Carousel 4:5: ảnh 1 là con số/câu hỏi to; ảnh 2–5 mỗi ảnh một ý; ảnh cuối là "lưu / gửi cho người đang…" + nguồn.
- Caption: 125 ký tự đầu là hook (phần còn lại bị cắt). Không để link (không bấm được): ghi "Nguồn: <tên báo>" và "link ở bio". Hashtag 3–5 cái liên quan (`taichinhcanhan`, `tinnhanhtaichinh`…).
- Video: `asReel: true`, 9:16, mở đầu 1–2 giây rõ ý.

## Threads (`channels.threads`)
- **Thuật toán thưởng:** cuộc trò chuyện, tính cụ thể, hiệu suất những phút đầu. Trả lời cũng là bài riêng.
- ≤ 500 ký tự, **một ý**. Mở bằng nhận định cụ thể có số ("Lãi suất 12 tháng nhích lên 5,2%…"), 1–2 câu bối cảnh, kết bằng câu hỏi mở. Giọng người nói chuyện, không giọng bản tin.
- Hashtag 0–1 (topic tag). Link nguồn đặt cuối. Media tuỳ chọn.
- Sau khi đăng: nhắc người dùng ở lại trả lời trong giờ đầu (repo chưa tự làm).

## YouTube (`channels.youtube`)
- **Thuật toán thưởng:** mức hài lòng và giữ chân người xem; Shorts và video dài xếp hạng riêng.
- Bắt buộc 1 video local (`path`). Shorts: 9:16, dưới 45 giây, câu đầu nêu kết quả hoặc câu hỏi.
- `title` ≤ 100 ký tự, khớp nội dung, có con số, không giật gân sai sự thật. Mô tả: 2 câu tóm tắt, **nguồn số liệu kèm ngày**, câu miễn trừ trách nhiệm. `tags` ≤ 5. `privacy: "private"` mặc định.
- Chưa có video: `"enabled": false` cho kênh này.

## Khung `content/news-<slug>.json`
```json
{
  "id": "2026-12-24-<slug>",
  "title": "<tiêu đề nội bộ ngắn>",
  "text": "<bản Facebook, đã có nguồn>",
  "hashtags": [],
  "link": "<link bài gốc>",
  "media": [],
  "channels": {
    "facebook": {},
    "instagram": { "enabled": false, "text": "<hook + ý + nguồn>", "hashtags": ["taichinhcanhan"] },
    "threads": { "text": "<≤500 ký tự, một ý, câu hỏi cuối>" },
    "youtube": { "enabled": false, "title": "<≤100 ký tự>", "privacy": "private" }
  }
}
```
Bật `instagram`/`youtube` khi đã có media phù hợp.
