# Kế hoạch nội dung: tin tức tài chính (đề xuất)

Dựa trên `DESIGN.md` (thương hiệu) và `CHANNEL-STRATEGY.md` (thuật toán từng kênh). Các ví dụ dưới đây là **khung**, không chứa số liệu thật; số liệu luôn lấy từ bài báo gốc khi soạn.

## 1. Định vị
CD Demo Lab = "bản tin tài chính 60 giây, nói bằng con số". Không bình luận mua/bán. Mỗi tin trả lời ba câu: **chuyện gì xảy ra, vì sao đáng chú ý, ảnh hưởng đến ai**.

## 2. Nguyên tắc chọn tin
Lấy: lãi suất, tỷ giá, vàng, chứng khoán (ở mức thị trường chung), chính sách thuế/ngân hàng, số liệu vĩ mô, tin doanh nghiệp lớn có công bố chính thức.
Bỏ: PR, nhận định mua/bán mã, tin đồn, bảng giá lặp lại hằng ngày.
Nguồn nên ưu tiên: cơ quan công bố (Ngân hàng Nhà nước, Tổng cục Thống kê, Bộ Tài chính, sở giao dịch) và báo kinh tế lớn; đối chiếu ít nhất 2 nguồn.

## 3. Năm mẫu nội dung
| # | Mẫu | Cách kể | Độ dài / định dạng |
|---|---|---|---|
| A | **Tin nhanh** | Một tin, ba câu: chuyện gì · vì sao · ảnh hưởng đến ai | Video dọc 45–60s, hoặc 1 thẻ số liệu + 3 gạch đầu dòng |
| B | **Con số của ngày** | Một con số lớn + so với kỳ trước + nguồn | 1 ảnh 1080×1080 |
| C | **Giải thích tin** | "Vì sao X tăng/giảm?" 3 bước, ví dụ bằng VND | Carousel 5–7 ảnh hoặc video 60–90s |
| D | **Lịch tuần** | Sự kiện/số liệu sắp công bố, vì sao đáng theo dõi | 1 ảnh danh sách + bài chữ |
| E | **Góc hỏi** | Một câu hỏi mở từ tin nóng, mời người xem chia sẻ trải nghiệm | Bài chữ ngắn |

## 4. Mẫu nào hợp kênh nào
| | Facebook | Instagram | Threads | YouTube |
|---|---|---|---|---|
| A Tin nhanh | ★★ bài chữ + thẻ số; Reels | ★★ Reels, carousel ngắn | ★ chữ 1 ý | ★★★ Shorts |
| B Con số của ngày | ★★ | ★★★ (dễ được lưu, gửi) | ★★ | ✗ |
| C Giải thích tin | ★★ | ★★★ carousel | ★ chuỗi 3 bài | ★★★ video dài 5–10 phút (hàng tuần) |
| D Lịch tuần | ★★★ (Chủ nhật) | ★★ | ★★★ | ✗ |
| E Góc hỏi | ★★ | ✗ | ★★★ | ✗ |

(★ = nên làm thử, ★★★ = ưu tiên. Mức này là giả thuyết, sẽ chỉnh sau khi có dữ liệu từ Insights.)

## 5. Nhịp đăng đề xuất (giai đoạn thử nghiệm 4 tuần)
| Kênh | Tần suất | Chi tiết |
|---|---|---|
| Facebook | 5 bài/tuần | 3 mẫu A, 1 mẫu B, 1 mẫu D (Chủ nhật) |
| Instagram | 4 bài/tuần | 2 carousel (B/C), 2 Reels (A) |
| Threads | 1–2 bài/ngày | A rút gọn, E, D; trả lời bình luận trong giờ đầu |
| YouTube | 3 Shorts/tuần + 1 video dài/tuần | Shorts từ mẫu A; video dài từ mẫu C ("Tổng kết tuần") |

Một tin lớn trong ngày chạy theo chuỗi: **Threads (nhanh nhất) → Facebook/Instagram → Shorts** trong cùng ngày, mỗi kênh một cách kể (xem `CHANNEL-STRATEGY.md`).

## 6. Khung bài mẫu (điền số từ bài gốc)
**Facebook (mẫu A)**
> [Tin chính + con số, ví dụ: "Lãi suất tiết kiệm 12 tháng tại [N] ngân hàng vừa [tăng/giảm] [x] điểm phần trăm."]
> • Chuyện gì: [1 câu]  • Vì sao đáng chú ý: [1 câu]  • Ảnh hưởng đến ai: [1 câu]
> Bạn đang gửi tiết kiệm kỳ hạn nào, và bạn có định đổi không?
> Nguồn: [báo], [ngày].

**Instagram (mẫu B, carousel)**
> Ảnh 1: [con số lớn] + câu hỏi · Ảnh 2: so với kỳ trước · Ảnh 3: ý nghĩa với người gửi tiết kiệm · Ảnh cuối: "Lưu lại / gửi cho người đang so sánh lãi suất" + Nguồn.

**Threads (mẫu E)**
> [Nhận định cụ thể có số, 1 câu.] [Bối cảnh 1 câu.] Bạn thấy sao: [câu hỏi mở]?

**YouTube Shorts (mẫu A)**
> 0–3s: kết quả/câu hỏi · 3–35s: ba ý (chuyện gì, vì sao, ảnh hưởng) · 35–45s: câu hỏi cho người xem + dòng nguồn. Tiêu đề: "[Con số] — [điều gì xảy ra]" (≤ 100 ký tự).

## 7. Quy trình sản xuất
1. Dán link bài vào Claude Code → skill `finance-news` soạn `content/news-<slug>.json` + dry-run.
2. Cần video: đính kèm `dsc-news-kit.zip` → kit dựng mp4 60s (khung kênh CD Demo Lab, bản quyền hình "licensed") → chép vào `media/`.
3. Người dùng duyệt → `--live` (YouTube giữ `private` cho tới khi cho phép).
4. Sau 24–48 giờ ghi lại chỉ số (xem mục "Cách đo" trong `CHANNEL-STRATEGY.md`).

## 8. Việc cần quyết
1. **Ảnh/video cho Meta cần URL công khai.** Repo chưa tự tải media lên. Cần chọn chỗ lưu (ví dụ bucket/Cloudflare R2/GitHub Pages) hoặc tạm chỉ đăng chữ ở Facebook, Threads và bỏ Instagram.
2. **Bản quyền hình:** đề xuất chỉ dùng thẻ số liệu tự dựng, ảnh có giấy phép và file bạn xác nhận có quyền; không lấy ảnh/video của báo để đăng tự động.
3. **Kit đang gắn khung kênh "Taichinhso".** Cần tạo khung "CD Demo Lab" (đã nêu lệnh trong skill) trước khi dựng video.
4. **Tần suất:** bảng ở mục 5 là mức thử nghiệm, bạn chỉnh theo năng lực duyệt bài.
5. **Mức độ tự động:** giữ "luôn hỏi trước khi đăng" hay cho phép tự đăng các tin sự kiện thuần (không nhận định)?
