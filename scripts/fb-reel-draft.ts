/**
 * Đăng Reel lên Facebook Page bằng file local (API Reels, 3 bước).
 *   npm run fb:reel-draft -- <video.mp4> "<mô tả>"            → lưu NHÁP (video_state=DRAFT)
 *   npm run fb:reel-draft -- <video.mp4> "<mô tả>" --publish  → xuất bản ngay
 * Giới hạn: 30 Reels/24 giờ/Page, video 3–90 giây. Trên cloud chạy với NODE_USE_ENV_PROXY=1.
 */
import { readFileSync, statSync } from "node:fs";
import { config } from "../src/config.js";
import { resolveMetaToken } from "../src/meta-token.js";

const [file, description = "", ...flags] = process.argv.slice(2);
if (!file) {
  console.error('Cách dùng: npm run fb:reel-draft -- <video.mp4> "<mô tả>" [--publish]');
  process.exit(1);
}
const { pageId, token } = config.facebook;
if (!pageId || !token) {
  console.error("Thiếu FB_PAGE_ID / token Facebook");
  process.exit(1);
}
const access_token = await resolveMetaToken(pageId, token);
const g = `https://graph.facebook.com/${config.meta.graphVersion}`;
const publish = flags.includes("--publish");

const post = async (body: Record<string, string>) => {
  const r = await fetch(`${g}/${pageId}/video_reels`, { method: "POST", body: new URLSearchParams({ ...body, access_token }) });
  const j: any = await r.json();
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${j?.error?.message ?? JSON.stringify(j)}`);
  return j;
};

const start = await post({ upload_phase: "start" });
const up = await fetch(start.upload_url, {
  method: "POST",
  headers: { Authorization: `OAuth ${access_token}`, offset: "0", file_size: String(statSync(file).size) },
  body: readFileSync(file),
});
if (!up.ok) throw new Error(`Upload lỗi HTTP ${up.status}: ${await up.text()}`);
await post({ upload_phase: "finish", video_id: start.video_id, video_state: publish ? "PUBLISHED" : "DRAFT", description });

// chờ xử lý xong (tối đa ~2 phút)
let status: any;
for (let i = 0; i < 24; i++) {
  await new Promise((r) => setTimeout(r, 5000));
  const s = await fetch(`${g}/${start.video_id}?fields=status,permalink_url&access_token=${access_token}`);
  status = await s.json();
  if (status?.status?.processing_phase?.status === "complete") break;
}
console.log(JSON.stringify({ video_id: start.video_id, state: publish ? "published" : "draft", url: `https://www.facebook.com${status?.permalink_url ?? ""}`, processing: status?.status?.processing_phase?.status }));
