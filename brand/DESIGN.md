# CD Demo Lab — Brand guideline & Design system (chủ đề Tài chính)

> Nguồn tham chiếu: không dựa trên khảo sát site thật (chưa kết nối UXKIN). Hướng đi dựa trên brief hiện có
> và quy ước ngành tài chính. Token nằm ở `tokens.css`. Mọi contrast dưới đây đã đo.

## 1. Thương hiệu
- **Tên:** CD Demo Lab. **Slogan:** Viết một lần · Đăng mọi kênh.
- **Định vị:** phòng lab giải thích tài chính cá nhân và thị trường bằng con số rõ ràng, giọng điềm tĩnh, không hứa hẹn làm giàu nhanh.
- **Người xem:** người đi làm 22–40 tuổi, mới bắt đầu tiết kiệm/đầu tư, thích số liệu ngắn gọn hơn thuật ngữ.
- **Cảm giác:** đáng tin, rõ ràng, điềm tĩnh. Không hào nhoáng, không "làm giàu nhanh".
- **Ba nguyên tắc:** (1) Con số là nhân vật chính. (2) Một ý mỗi bài. (3) Luôn nói rõ nguồn và giới hạn.

## 2. Giọng nói
- Xưng hô: "mình – bạn". Câu ngắn, chủ động, có ví dụ bằng tiền thật (VND).
- Làm: nêu con số kèm kỳ hạn và nguồn ("lãi suất 12 tháng, cập nhật 12/2026"). Giải thích thuật ngữ ngay lần đầu.
- Không: cam kết lợi nhuận, "chắc chắn tăng", "x2 tài khoản", gây sợ bỏ lỡ (FOMO), khuyên mua/bán mã cụ thể.
- **Bắt buộc ở mọi bài có số liệu hoặc nhận định:** "Nội dung mang tính tham khảo, không phải khuyến nghị đầu tư." Video: hiện ở 3 giây cuối và nằm trong mô tả.
- Định dạng số: `1.250.000đ`, `12,5%`, `+3,2%` / `−1,8%` (dấu trừ thật `−`, không dùng gạch nối). Tỷ: `2,5 tỷ`.

## 3. Logo
- Biểu tượng: một nút gốc trắng phân nhánh ra 4 điểm màu (4 kênh). Wordmark: **CD** trắng, **Demo** xanh primary, **Lab** trắng.
- Vùng an toàn: tối thiểu bằng đường kính nút gốc ở mọi phía. Kích thước tối thiểu: biểu tượng 24px, kèm chữ 120px.
- Không: xoay, đổ bóng, đổi màu 4 điểm, đặt trên ảnh nhiễu.
- File: `avatar.png`, `facebook-cover.png`, `youtube-banner.png`, `post-square.png` (tạo bởi `build.cjs`).

## 4. Màu
Dark-first (nền tối cho video/ảnh bài), có bản sáng cho tài liệu và web.

| Vai trò | Tối | Sáng | Ghi chú |
|---|---|---|---|
| Nền | `#0A1224` | `#F5F7FB` | |
| Bề mặt (thẻ) | `#0F1B33` | `#FFFFFF` | thẻ phụ `#16264A` / `#E6EBF4` |
| Viền | `#3A4B6E` | `#C9D2E3` | |
| Chữ chính | `#F5F7FB` (17,4:1) | `#0A1224` (17,4:1) | |
| Chữ phụ | `#8FA0C2` (7,1:1) | `#4A5A7C` (6,4:1) | |
| Primary (nút, link) | `#4F86FF` (5,5:1) | `#1F55D9` (6,3:1, chữ trắng trên nút) | |
| Nhấn vàng | `#F2B84B` (10,4:1) | dùng làm nền/viền, không làm chữ | ≤ 5% diện tích |
| Tăng / lãi | `#16C784` (8,5:1) | `#0B7A55` (5,3:1) | |
| Giảm / lỗ | `#FF5C70` (6,2:1) | `#C8293D` (5,5:1) | |
| Tham chiếu / đứng giá | `#F2B84B` | `#B7791F` | |

Quy tắc:
- Quy ước thị trường VN: **tăng xanh lá, giảm đỏ, tham chiếu vàng**. Không đảo màu.
- **Không dùng màu làm tín hiệu duy nhất:** luôn kèm dấu `+`/`−` và mũi tên ▲ ▼ (người mù màu đỏ–xanh vẫn đọc được).
- Đỏ chỉ dành cho số liệu giảm hoặc cảnh báo. Không dùng đỏ trang trí.
- Bốn điểm kênh trên logo: `#4F86FF`, `#16C784`, `#F2B84B`, `#5BC0EB` (cố ý không có đỏ).
- Không dùng gradient tím–xanh, không chữ gradient.

## 5. Chữ
- **Tiêu đề:** Be Vietnam Pro (thiết kế cho tiếng Việt, dấu rõ), 700–800. **Nội dung:** Inter, 400/500/600.
- **Số liệu:** luôn `font-variant-numeric: tabular-nums` (class `.num`) để cột số thẳng hàng.
- Thang: 12 / 14 / 16 / 20 / 24 / 32 / 48 / 72. Line-height: tiêu đề 1,15; nội dung 1,6.
- Nội dung web ≥ 16px; dòng 60–75 ký tự. Trên ảnh mạng xã hội: tiêu đề ≥ 64px (khung 1080), chú thích ≥ 32px.
- Dấu tiếng Việt: không dùng letter-spacing âm dưới −0,02em; không viết hoa toàn bộ câu dài.

## 6. Khoảng cách & hình khối
- Thang 4px: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64. Lề ngoài ảnh mạng xã hội: 72px (khung 1080).
- Bo góc: 6 (input), 12 (thẻ), 20 (thẻ lớn/ảnh), tròn (avatar, chip). Một bóng đổ (`--shadow-1`), chỉ dùng trên nền sáng.
- Trên nền tối: phân tầng bằng màu bề mặt và viền 1px, không dùng bóng.

## 7. Thành phần
- **Nút:** primary (nền primary, chữ trắng, cao 44px, bo 12), secondary (viền 1px primary, nền trong), quiet (chỉ chữ link). Hover: sáng/tối hơn 8%. Focus: viền ngoài 2px `--primary-on-dark` cách 2px. Disabled: 40% độ mờ, không gạch.
- **Thẻ số liệu (stat card):** nhãn nhỏ (14px, chữ phụ) → con số lớn (48px, tabular) → biến động (▲ +3,2% màu tăng) → nguồn + ngày (12px, chữ phụ).
- **Chip biến động:** nền màu ngữ nghĩa 12% độ mờ, chữ màu ngữ nghĩa, luôn có mũi tên và dấu.
- **Biểu đồ:** một đường chính màu primary; vàng cho mốc cần nhấn; trục chữ phụ; có nhãn trực tiếp thay chú giải khi ≤ 3 chuỗi; luôn ghi đơn vị, kỳ hạn, nguồn.
- **Hộp lưu ý:** viền trái 4px vàng, nền bề mặt, dùng cho điều kiện/rủi ro. **Miễn trừ trách nhiệm:** 12–14px chữ phụ, đặt cuối bài/khung cuối video.
- **Biểu tượng:** một bộ nét 2px bo tròn (ví dụ Lucide). Không emoji làm biểu tượng trong ảnh thiết kế; trong caption dùng tối đa 2 emoji.

## 8. Mẫu nội dung theo kênh
| Mẫu | Cấu trúc | Kích thước |
|---|---|---|
| Con số của tuần | 1 thẻ số liệu + 1 câu giải thích + nguồn | 1080×1080 |
| So sánh | 2 cột (A vs B), tối đa 4 dòng, kết luận 1 dòng | 1080×1350 |
| Mẹo 3 bước | Tiêu đề + 3 bước đánh số + ví dụ VND | carousel 1080×1350 |
| Giải thích thuật ngữ | Thuật ngữ → định nghĩa 1 câu → ví dụ | 1080×1080 / video dọc 9:16 |
| Cảnh báo / lưu ý | Hộp lưu ý vàng + điều kiện cụ thể | 1080×1080 |

Kênh:
- **Facebook:** bài dài hơn (150–300 chữ), có link; ảnh 1200×630 hoặc 1080×1080.
- **Instagram:** ảnh/carousel là chính, caption ≤ 2.200 ký tự, 3–5 hashtag (#taichinhcanhan #tietkiem #daututaichinh).
- **Threads:** 1 ý, ≤ 500 ký tự, đặt câu hỏi cuối bài; hashtag ≤ 1.
- **YouTube:** 9:16 cho Shorts, 16:9 cho video dài; ảnh bìa dùng thẻ số liệu, chữ ≤ 4 từ; mô tả có nguồn và miễn trừ trách nhiệm.

## 9. Khả năng truy cập
- Contrast chữ ≥ 4,5:1 (chữ lớn ≥ 3:1) — bảng màu ở trên đã đạt.
- Mọi ảnh có `alt` mô tả con số chính ("Lãi suất tiết kiệm 12 tháng: 5,2%"). Video có phụ đề tiếng Việt.
- Không truyền đạt thông tin chỉ bằng màu.

## 10. Việc người dùng cần quyết
1. Tên và slogan có giữ nguyên khi chuyển sang chủ đề tài chính không.
2. Có cần pháp chế duyệt câu miễn trừ trách nhiệm trước khi đăng thật không (khuyến nghị: có).
3. Bốn điểm trên logo mang nghĩa 4 kênh; nếu muốn logo gợi tài chính hơn (ví dụ cột biểu đồ), báo để mình làm bản khác.
