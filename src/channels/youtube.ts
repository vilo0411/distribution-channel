import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { Readable } from "node:stream";
import { config } from "../config.js";
import { ApiError, parse, postForm } from "../http.js";
import type { ChannelAdapter, ResolvedPost, YouTubeOptions } from "../types.js";

const MIME: Record<string, string> = {
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".mkv": "video/x-matroska",
};

/**
 * YouTube Data API v3 — resumable upload.
 * Cần OAuth client (Desktop app) + refresh token có scope youtube.upload.
 * Video lấy từ file local (`media[].path`).
 */
export const youtube: ChannelAdapter<YouTubeOptions> = {
  name: "youtube",

  isConfigured: () =>
    Boolean(config.youtube.clientId && config.youtube.clientSecret && config.youtube.refreshToken),

  validate(post, opts) {
    const errors: string[] = [];
    const video = post.media.find((m) => m.type === "video");
    if (!video) errors.push("YouTube cần 1 media type=video");
    else if (!video.path) errors.push("YouTube cần `path` tới file video local");
    else if (!existsSync(resolve(video.path))) errors.push(`Không tìm thấy file: ${video.path}`);
    const title = opts.title ?? post.title;
    if (title.length > 100) errors.push(`Title quá dài (${title.length}/100)`);
    if (post.text.length > 5000) errors.push(`Description quá dài (${post.text.length}/5000)`);
    return errors;
  },

  async publish(post, opts) {
    const accessToken = await getAccessToken();
    const video = post.media.find((m) => m.type === "video")!;
    const filePath = resolve(video.path!);
    const size = statSync(filePath).size;
    const mime = MIME[extname(filePath).toLowerCase()] ?? "video/*";

    // 1) Khởi tạo phiên upload
    const init = await fetch(
      "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Length": String(size),
          "X-Upload-Content-Type": mime,
        },
        body: JSON.stringify({
          snippet: {
            title: opts.title ?? post.title,
            description: post.text,
            tags: opts.tags ?? post.hashtags.map((h) => h.replace(/^#/, "")),
            categoryId: opts.categoryId,
          },
          status: {
            privacyStatus: opts.privacy,
            selfDeclaredMadeForKids: opts.madeForKids,
          },
        }),
      },
    );
    if (!init.ok) await parse(init); // ném ApiError
    const uploadUrl = init.headers.get("location");
    if (!uploadUrl) throw new ApiError("YouTube không trả về upload URL", init.status, null);

    // 2) Upload bytes (stream, không load cả file vào RAM)
    const res = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": mime, "Content-Length": String(size) },
      body: Readable.toWeb(createReadStream(filePath)) as ReadableStream,
      duplex: "half",
    } as RequestInit);
    const data = await parse<{ id: string }>(res);
    return { postId: data.id, url: `https://youtu.be/${data.id}` };
  },
};

async function getAccessToken(): Promise<string> {
  const { clientId, clientSecret, refreshToken } = config.youtube;
  const r = await postForm<{ access_token: string }>("https://oauth2.googleapis.com/token", {
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });
  return r.access_token;
}
