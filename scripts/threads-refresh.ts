/**
 * Gia hạn token Threads nếu đã quá 7 ngày kể từ lần gia hạn trước (--force: gia hạn ngay).
 * Chạy tay hoặc qua lịch launchd (npm run threads:schedule).
 *
 *   npm run threads:refresh [-- --force]
 */
import { ensureFreshThreadsToken } from "../src/threads-token.js";

const force = process.argv.includes("--force");
const stamp = new Date().toISOString();

try {
  const r = await ensureFreshThreadsToken({ force });
  console.log(`[${stamp}] Token Threads: ${r.message}`);
} catch (e: any) {
  console.error(`[${stamp}] ✗ ${e?.message ?? e}`);
  process.exit(1);
}
