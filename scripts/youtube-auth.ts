/**
 * Lấy YOUTUBE_REFRESH_TOKEN bằng OAuth loopback (Desktop client).
 * Chạy: npm run youtube:auth   (cần YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET trong .env)
 * Token được ghi thẳng vào .env, không in ra màn hình.
 */
import { createServer } from "node:http";
import { saveEnv } from "./env-file.js";
import type { AddressInfo } from "node:net";
import { randomBytes } from "node:crypto";
import { execFile } from "node:child_process";

const clientId = process.env.YOUTUBE_CLIENT_ID;
const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error("Thiếu YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET trong .env");
  process.exit(1);
}

const state = randomBytes(16).toString("hex");
const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  if (url.pathname !== "/callback") return void res.writeHead(404).end();
  const code = url.searchParams.get("code");
  if (url.searchParams.get("state") !== state || !code) {
    res.writeHead(400).end("Sai state hoặc thiếu code");
    return;
  }
  try {
    const r = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    const data: any = await r.json();
    if (!data.refresh_token) throw new Error(data.error_description ?? "Không nhận được refresh_token");
    // Kiểm tra token thuộc kênh nào
    const ch: any = await (
      await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
        headers: { authorization: `Bearer ${data.access_token}` },
      })
    ).json();
    const channel = ch.items?.[0];
    const name = channel ? `${channel.snippet.title} (${channel.id})` : "không xác định";
    saveEnv({ YOUTUBE_REFRESH_TOKEN: data.refresh_token, ...(channel ? { YOUTUBE_CHANNEL_ID: channel.id } : {}) });
    res
      .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
      .end(`<h2>Xong! Kênh: ${name}. Có thể đóng tab này.</h2>`);
    console.log(`✓ Đã lưu YOUTUBE_REFRESH_TOKEN vào .env — kênh: ${name}`);
  } catch (e: any) {
    res.writeHead(500).end(String(e.message));
    console.error("✗", e.message);
  } finally {
    server.close();
  }
});

let redirectUri = "";
server.listen(0, "127.0.0.1", () => {
  const { port } = server.address() as AddressInfo;
  redirectUri = `http://127.0.0.1:${port}/callback`;
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: [
      "https://www.googleapis.com/auth/youtube.upload",
      "https://www.googleapis.com/auth/youtube.readonly", // để biết token thuộc kênh nào
      "https://www.googleapis.com/auth/youtube", // cập nhật mô tả/banner kênh (brandingSettings)
    ].join(" "),
    access_type: "offline",
    prompt: "consent",
    state,
  }).toString();
  console.log("Đang mở trình duyệt. Khi Google hỏi chọn tài khoản/kênh, hãy chọn đúng kênh muốn đăng.");
  console.log("Nếu trình duyệt không tự mở, mở link sau:\n\n" + auth + "\n");
  execFile("open", [auth.toString()], () => {});
});
