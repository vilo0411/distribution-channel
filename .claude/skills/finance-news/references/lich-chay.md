# Quy trình chạy theo lịch (phiên cloud mới, chế độ NHÁP trước)

Mục tiêu: mỗi lần chạy xử lý **một tin** và tạo: video dọc → Facebook Reel (nháp) + YouTube (private); chữ → Threads (soạn sẵn, chưa đăng). Người dùng duyệt rồi mới xuất bản.

## 0. Chuẩn bị
1. Gắn repo bằng `add_repo`: `vilo0411/distribution-channel` (push) và `vilo0411/dsc-news-kit` (đọc). Clone cả hai.
2. Mã nguồn và skill nằm ở nhánh `claude/affectionate-bardeen-jmgyyl` của distribution-channel (chưa merge vào main). Chạy `git fetch origin claude/affectionate-bardeen-jmgyyl && git merge --no-edit FETCH_HEAD` trong nhánh phiên để có skill `finance-news`, `brand/`, `scripts/`.
3. Kiểm tra biến môi trường (KHÔNG in giá trị): `FB_PAGE_ID`, `SYSTEM_USER_KEY` hoặc `FB_PAGE_ACCESS_TOKEN`, `THREADS_USER_ID`, `THREADS_ACCESS_TOKEN`, `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`. Thiếu biến nào thì **dừng và báo tên biến thiếu**; không bịa kết quả.
4. `npm ci`. Mọi lệnh gọi API của Node trên cloud phải có `NODE_USE_ENV_PROXY=1 NODE_NO_WARNINGS=1`.

## 1. Chọn tin
- Đọc `.claude/skills/finance-news/SKILL.md` và `references/*`, `brand/DESIGN.md`, `brand/CHANNEL-STRATEGY.md`.
- WebSearch tin tài chính Việt Nam trong 24 giờ: lãi suất, tỷ giá, vàng, hàng hoá, chứng khoán (mức thị trường chung), chính sách, vĩ mô. Bỏ PR, nhận định mua/bán mã, tin đồn, bảng giá lặp lại.
- Chống trùng (không có state giữa các phiên): lấy bài Threads gần đây `GET https://graph.threads.net/v1.0/me/threads?fields=text,permalink&limit=50&access_token=…` và các video YouTube đã tải lên; không chọn tin có link nguồn hoặc tiêu đề đã xuất hiện.
- Đối chiếu ít nhất 2 nguồn cho số liệu chính.

## 2. Soạn nội dung
Tạo `content/news-<yyyy-mm-dd>-<slug>.json` theo skill `finance-news` (Facebook, Threads ≤ 500 ký tự kèm link, YouTube tiêu đề ≤ 100). Số liệu chỉ lấy từ bài; lời trích nguyên văn; có nguồn và câu miễn trừ trách nhiệm khi có nhận định.

## 3. Video (dsc-news-kit)
- Làm theo `.claude/skills/dsc-news/SKILL.md` của kit: `bash setup/start.sh`, `npm run news -- new … --mode auto --brand cddemolab --voice edge --deliver mp4`.
- Chính sách hình: **chỉ hình có giấy phép hoặc đồ hoạ tự dựng** (`mediaPolicy: licensed` của kênh `cddemolab`). Không dùng ảnh/video của báo, không dùng YouTube của kênh khác. Thiếu hình có giấy phép thì dùng thẻ số / đồ hoạ, đặt `media.maxCards` tối đa 6.
- Lời đọc bám bài, 200–260 âm tiết, số viết thành chữ.
- Không dựng được thì **bỏ video**, vẫn soạn chữ, và nêu lý do trong báo cáo. Không đăng video chưa kiểm tra khung QA.

## 4. Đăng NHÁP
- YouTube: bật `channels.youtube` với `media[0].path` là mp4, `privacy: "private"`, rồi `NODE_USE_ENV_PROXY=1 npm run distribute -- content/<file>.json --live --only youtube`.
- Facebook Reel (nháp): `NODE_USE_ENV_PROXY=1 npm run fb:reel-draft -- <mp4> "<mô tả có nguồn>"`.
- Threads: **không đăng**. Giữ `threads.text` trong file content để người dùng duyệt.

## 5. Báo cáo cuối phiên
Nêu: tin đã chọn và link nguồn, link YouTube (private), link Reel nháp, nội dung Threads sẵn sàng, những gì chưa kiểm chứng được, việc cần người dùng quyết. Commit `content/` (không có media) lên nhánh phiên và push.

## Không làm
Không xuất bản công khai, không đăng Threads, không dùng `--force`, không in token, không sửa `scripts/` của kit.
