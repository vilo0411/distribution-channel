/**
 * Kiểm tra THREADS_ACCESS_TOKEN trong .env, lấy THREADS_USER_ID và ghi vào .env.
 * Không in token ra màn hình.
 *
 *   npm run threads:token
 */
import { saveEnv } from "./env-file.js";

const token = process.env.THREADS_ACCESS_TOKEN;
if (!token) {
  console.error("Thiếu THREADS_ACCESS_TOKEN trong .env");
  process.exit(1);
}

const url = new URL("https://graph.threads.net/v1.0/me");
url.searchParams.set("fields", "id,username");
url.searchParams.set("access_token", token);

const res = await fetch(url);
const body = (await res.json()) as { id?: string; username?: string; error?: { message: string } };
if (!res.ok || !body.id) {
  console.error("Token Threads không hợp lệ:", body.error?.message ?? res.status);
  process.exit(1);
}

saveEnv({ THREADS_USER_ID: body.id });
console.log(`OK: token hợp lệ cho @${body.username}, đã ghi THREADS_USER_ID vào .env`);
