/**
 * Đổi token ngắn hạn (từ Graph API Explorer) -> Page Access Token không hết hạn,
 * rồi tự tìm Page ID + Instagram Business ID và ghi vào .env.
 *
 * Cần trong .env: META_APP_ID, META_APP_SECRET, META_USER_TOKEN (token ngắn hạn).
 * Tuỳ chọn: FB_PAGE_ID để chọn đúng Page nếu bạn quản lý nhiều Page.
 * Chạy: npm run meta:token
 */
import { execFileSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { saveEnv } from "./env-file.js";

const V = process.env.META_GRAPH_VERSION || "v27.0";
const G = `https://graph.facebook.com/${V}`;
const { META_APP_ID, FB_PAGE_ID } = process.env;
const FB_PAGE_NAME = process.env.FB_PAGE_NAME || "";

/**
 * Thiếu giá trị trong .env -> người dùng copy rồi nhấn Enter (hoặc dán thẳng vào đây).
 * Không hiện lại những gì đã dán.
 */
async function fromClipboard(label: string, check: (v: string) => boolean): Promise<string> {
  const muted = new Writable({ write: (_c, _e, cb) => cb() });
  for (;;) {
    process.stdout.write(`→ Copy ${label} rồi nhấn Enter ở đây (không cần dán)... `);
    const rl = createInterface({ input: process.stdin, output: muted, terminal: true });
    const typed = (await rl.question("")).trim();
    rl.close();
    process.stdout.write("\n");
    const v = typed || execFileSync("pbpaste", { encoding: "utf8" }).trim();
    if (check(v)) return v;
    console.log("  Không giống " + label + ", thử copy lại.");
  }
}

if (!META_APP_ID) {
  console.error("Thiếu META_APP_ID trong .env");
  process.exit(1);
}
const META_APP_SECRET =
  process.env.META_APP_SECRET ||
  (await fromClipboard("App Secret (Cài đặt ứng dụng → Thông tin cơ bản → Hiển thị)", (v) => /^[0-9a-f]{32}$/.test(v)));
const META_USER_TOKEN =
  process.env.META_USER_TOKEN ||
  (await fromClipboard("Mã truy cập trong Graph API Explorer (icon copy bên phải)", (v) => /^EAA[\w-]{20,}$/.test(v)));

async function get(path: string, params: Record<string, string>) {
  const u = new URL(`${G}/${path}`);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const r = await fetch(u);
  const d: any = await r.json();
  if (d.error) throw new Error(`${path}: ${d.error.message}`);
  return d;
}

// 1) User token ngắn hạn -> dài hạn (60 ngày)
const long = await get("oauth/access_token", {
  grant_type: "fb_exchange_token",
  client_id: META_APP_ID,
  client_secret: META_APP_SECRET,
  fb_exchange_token: META_USER_TOKEN,
});

// 2) Page token lấy từ user token dài hạn -> không hết hạn
const pages = await get("me/accounts", {
  fields: "id,name,access_token,instagram_business_account{id,username}",
  access_token: long.access_token,
});
if (!pages.data?.length) throw new Error("Không thấy Page nào. Bạn đã chọn Page khi cấp quyền chưa?");

console.log("Các Page bạn quản lý:");
for (const p of pages.data)
  console.log(`  - ${p.name} (${p.id})${p.instagram_business_account ? `  IG: @${p.instagram_business_account.username}` : "  (chưa liên kết IG)"}`);

const page = FB_PAGE_ID
  ? pages.data.find((p: any) => p.id === FB_PAGE_ID)
  : FB_PAGE_NAME
    ? pages.data.find((p: any) => p.name === FB_PAGE_NAME)
    : pages.data[0];
if (!page) throw new Error(`Không thấy Page ${FB_PAGE_ID || FB_PAGE_NAME} trong danh sách. Khi cấp quyền bạn đã tick Page đó chưa?`);

const values: Record<string, string> = {
  FB_PAGE_ID: page.id,
  FB_PAGE_ACCESS_TOKEN: page.access_token,
  META_APP_SECRET,
  META_USER_TOKEN: "", // xoá token ngắn hạn, không cần nữa
};
if (page.instagram_business_account) {
  values.IG_USER_ID = page.instagram_business_account.id;
  values.IG_ACCESS_TOKEN = page.access_token;
}
saveEnv(values);

console.log(`\n✓ Đã lưu Page "${page.name}" vào .env`);
console.log(page.instagram_business_account
  ? `✓ Đã lưu Instagram @${page.instagram_business_account.username}`
  : "⚠ Page này chưa liên kết Instagram Business — chưa đăng được IG");
