---
name: finance-news
description: Biến một bài báo tài chính (link hoặc nội dung dán vào) thành bộ nội dung đăng đa kênh cho CD Demo Lab — bản riêng cho Facebook, Instagram, Threads, YouTube — rồi validate, dry-run và (khi người dùng đồng ý) đăng bằng repo này. Có thể kèm video tin 60 giây bằng dsc-news-kit. Dùng khi người dùng dán link/bài báo và muốn "làm tin", "soạn bài đăng các kênh", "đề xuất nội dung tin tài chính", hoặc nhắc content tin tức.
---

# Tin tài chính → nội dung đa kênh

Đầu vào: một bài báo. Đầu ra: `content/news-<slug>.json` (schema của repo, xem `src/types.ts`) với bản chuyển thể riêng cho từng kênh, đã validate và chạy dry-run. **Không đăng thật khi chưa được người dùng đồng ý trong lượt đó.**

Đọc trước khi viết:
- `brand/DESIGN.md`: giọng nói, định dạng số, màu, mẫu nội dung, câu miễn trừ trách nhiệm.
- `brand/CHANNEL-STRATEGY.md` và [references/kenh.md](references/kenh.md): cách chuyển thể theo thuật toán từng kênh.
- [references/an-toan-noi-dung.md](references/an-toan-noi-dung.md): nguồn, bản quyền, những điều không được viết.

## Quy trình
1. **Đọc tin.** WebFetch bài gốc. Bài chỉ có chữ thì tìm link gốc bằng WebSearch. Tìm thêm 2–3 báo khác đưa cùng tin để kiểm số liệu. Số nào chỉ có ở một nguồn thì ghi "theo <tên báo>".
2. **Bỏ tin** (báo lý do, không soạn) nếu: là PR/quảng cáo, nhận định mua/bán mã cụ thể, tin đồn chưa có nguồn, hoặc chỉ là bảng giá lặp lại hằng ngày.
3. **Lập bảng sự kiện** (không đưa ra ngoài): ai, khi nào, con số chính + đơn vị + kỳ hạn, nguồn, độ chắc chắn. Mọi câu trong bài đăng phải truy được về bảng này. Không thêm số hay nhận định ngoài bài.
4. **Chọn mẫu nội dung** (mục 3 trong `brand/NEWS-CONTENT-PLAN.md`): Tin nhanh · Con số của ngày · Giải thích tin · Lịch tuần · Góc hỏi.
5. **Soạn bản từng kênh** theo [references/kenh.md](references/kenh.md). Một tin = một ý chính; mỗi kênh chọn cách kể hợp thuật toán, không copy nguyên văn giữa các kênh.
6. **Ghi `content/news-<slug>.json`**, `id` dạng `YYYY-MM-DD-<slug>` (khoá chống đăng trùng). Chạy:
   ```bash
   npm run validate -- content/news-<slug>.json
   npm run distribute -- content/news-<slug>.json        # dry-run
   ```
7. **Trình người dùng** bản dry-run, kèm: nguồn đã dùng, số liệu chính, kênh nào thiếu media. Chỉ khi họ nói đăng mới chạy `--live` (và dùng `--only` nếu họ chọn kênh).

## Media (ràng buộc của repo)
- Facebook/Instagram/Threads tải media từ **URL công khai**; YouTube cần **file local**. Nếu chưa có URL công khai cho ảnh/video: Facebook và Threads đăng chữ được; **Instagram bắt buộc có media nên bỏ qua** (`"enabled": false`) và nói rõ với người dùng.
- Mặc định dùng **ảnh do mình tự dựng** (thẻ số liệu theo `brand/DESIGN.md`). Không dùng ảnh/video của báo để đăng tự động, trừ khi người dùng xác nhận đã có quyền. Xem [references/an-toan-noi-dung.md](references/an-toan-noi-dung.md).
- YouTube mặc định `"privacy": "private"`. Chỉ đổi khi người dùng yêu cầu.

## Video tin 60 giây (tuỳ chọn)
Nếu người dùng đính kèm `dsc-news-kit.zip`: giải nén vào thư mục riêng ngoài repo, làm theo `.claude/skills/dsc-news/SKILL.md` của kit (chạy `bash setup/start.sh`, hỏi 4 câu, `npm run news -- …`). Kit chỉ làm ra mp4, ảnh bìa, `.srt`, `(nguồn).txt`; phần caption và đăng bài là của skill này.
- Khung kênh: kit cần một "brand" cho CD Demo Lab. Tạo bằng `npm run brand:add -- cddemolab --name "CD Demo Lab" --bg "#0A1224" --accent "#4F86FF"`, rồi đặt `defaults.mediaPolicy: "licensed"` trong `brand.json` của kênh để kit không lấy hình của báo.
- Có mp4: chép vào `media/`, đặt vào `channels.youtube.media` (`path`) và (nếu đã có URL công khai) `channels.facebook.media`/`channels.instagram.media` (`url`, `asReel: true`).
- Lời đọc trong kit viết số thành chữ, không có chữ số; caption đăng bài thì dùng chữ số theo định dạng của `brand/DESIGN.md`.

## Báo cáo cuối lượt
Nêu: file đã tạo, nguồn, kênh nào đã bật/tắt và vì sao, những gì chưa kiểm chứng được, và việc cần người dùng quyết (đăng thật hay không, kênh nào).
