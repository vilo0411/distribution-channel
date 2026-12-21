import { existsSync, readFileSync, writeFileSync } from "node:fs";

/** Ghi/cập nhật các biến vào .env (không in giá trị ra màn hình) */
export function saveEnv(values: Record<string, string>, file = ".env") {
  let text = existsSync(file) ? readFileSync(file, "utf8") : "";
  for (const [key, value] of Object.entries(values)) {
    const re = new RegExp(`^${key}=.*$`, "m");
    const line = `${key}=${value}`;
    text = re.test(text) ? text.replace(re, line) : text + (text === "" || text.endsWith("\n") ? "" : "\n") + line + "\n";
  }
  writeFileSync(file, text);
}
