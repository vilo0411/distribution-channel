/**
 * Tự gia hạn token Threads (long-lived, 60 ngày).
 *
 * Threads cho đổi token còn hạn (đã dùng ít nhất 24h) lấy token mới 60 ngày, không cần đăng nhập lại:
 *   GET https://graph.threads.net/refresh_access_token?grant_type=th_refresh_token&access_token=...
 * Token mới + ngày hết hạn được ghi vào .env. Không in token ra màn hình.
 */
import { saveEnv } from "../scripts/env-file.js";
import { config } from "./config.js";

const REFRESH_EVERY_DAYS = 7;
const WARN_DAYS_LEFT = 10;
const DAY = 86_400_000;

export interface RefreshResult {
  refreshed: boolean;
  expiresAt?: Date;
  message: string;
}

const parseDate = (v?: string) => {
  const d = v ? new Date(v) : undefined;
  return d && !Number.isNaN(d.getTime()) ? d : undefined;
};

export function threadsTokenExpiry(): Date | undefined {
  return parseDate(process.env.THREADS_TOKEN_EXPIRES_AT);
}

/** Gia hạn nếu lần gia hạn gần nhất đã quá REFRESH_EVERY_DAYS ngày (hoặc chưa từng), hoặc khi force. */
export async function ensureFreshThreadsToken({ force = false } = {}): Promise<RefreshResult> {
  const token = config.threads.token;
  if (!token) return { refreshed: false, message: "Thiếu THREADS_ACCESS_TOKEN trong .env" };

  const last = parseDate(process.env.THREADS_TOKEN_REFRESHED_AT);
  const due = force || !last || Date.now() - last.getTime() > REFRESH_EVERY_DAYS * DAY;
  if (!due) return { refreshed: false, expiresAt: threadsTokenExpiry(), message: status(threadsTokenExpiry(), "chưa cần gia hạn") };

  const u = new URL("https://graph.threads.net/refresh_access_token");
  u.searchParams.set("grant_type", "th_refresh_token");
  u.searchParams.set("access_token", token);
  const res = await fetch(u);
  const body = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: { message: string } };

  if (!res.ok || !body.access_token) {
    const why = body.error?.message ?? `HTTP ${res.status}`;
    const exp = threadsTokenExpiry();
    const expired = exp ? exp.getTime() < Date.now() : /expired|session has been invalidated/i.test(why);
    throw new Error(
      expired
        ? `Token Threads đã hết hạn hoặc bị thu hồi (${why}). Lấy token mới trong Meta App → Threads API → Cài đặt, dán vào .env rồi chạy npm run threads:token`
        : `Không gia hạn được token Threads: ${why}`,
    );
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + (body.expires_in ?? 60 * 86_400) * 1000);
  saveEnv({
    THREADS_ACCESS_TOKEN: body.access_token,
    THREADS_TOKEN_EXPIRES_AT: expiresAt.toISOString(),
    THREADS_TOKEN_REFRESHED_AT: now.toISOString(),
  });
  // Cập nhật luôn cho tiến trình đang chạy
  process.env.THREADS_ACCESS_TOKEN = body.access_token;
  process.env.THREADS_TOKEN_EXPIRES_AT = expiresAt.toISOString();
  process.env.THREADS_TOKEN_REFRESHED_AT = now.toISOString();
  config.threads.token = body.access_token;

  return { refreshed: true, expiresAt, message: status(expiresAt, "đã gia hạn") };
}

function status(expiresAt: Date | undefined, prefix: string) {
  if (!expiresAt) return `${prefix} (chưa rõ ngày hết hạn)`;
  const days = Math.floor((expiresAt.getTime() - Date.now()) / DAY);
  const warn = days < WARN_DAYS_LEFT ? ` ⚠ chỉ còn ${days} ngày` : "";
  return `${prefix}, hết hạn ${expiresAt.toISOString().slice(0, 10)} (còn ${days} ngày)${warn}`;
}
