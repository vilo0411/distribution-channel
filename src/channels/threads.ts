import { config } from "../config.js";
import { getJson, postForm, sleep, waitUntil } from "../http.js";
import type { ChannelAdapter, Media } from "../types.js";

const BASE = "https://graph.threads.net/v1.0";

/**
 * Threads API. Flow giống IG: tạo container -> chờ -> threads_publish.
 * Quyền cần: threads_basic, threads_content_publish.
 */
export const threads: ChannelAdapter = {
  name: "threads",

  isConfigured: () => Boolean(config.threads.userId && config.threads.token),

  validate(post) {
    const errors: string[] = [];
    if (!post.text && post.media.length === 0) errors.push("Cần text hoặc media");
    if (post.text.length > 500) errors.push(`Text quá dài (${post.text.length}/500)`);
    if (post.media.length > 20) errors.push("Threads carousel tối đa 20 item");
    if (post.media.some((m) => !m.url)) errors.push("Threads cần media có `url` công khai");
    return errors;
  },

  async publish(post) {
    const { userId, token } = config.threads;
    const access_token = token!;

    let creationId: string;
    if (post.media.length <= 1) {
      creationId = await createContainer(userId!, access_token, post.media[0], post.text);
    } else {
      const children: string[] = [];
      for (const m of post.media) children.push(await createContainer(userId!, access_token, m, undefined, true));
      const r = await postForm<{ id: string }>(`${BASE}/${userId}/threads`, {
        media_type: "CAROUSEL",
        children: children.join(","),
        text: post.text,
        access_token,
      });
      creationId = r.id;
      await waitForContainer(creationId, access_token);
    }

    const published = await postForm<{ id: string }>(`${BASE}/${userId}/threads_publish`, {
      creation_id: creationId,
      access_token,
    });
    const info = await getJson<{ permalink?: string }>(`${BASE}/${published.id}`, {
      fields: "permalink",
      access_token,
    }).catch(() => ({ permalink: undefined }));
    return { postId: published.id, url: info.permalink };
  },
};

async function createContainer(
  userId: string,
  access_token: string,
  m: Media | undefined,
  text?: string,
  carouselItem = false,
): Promise<string> {
  const params: Record<string, string | undefined> = { access_token, text };
  if (carouselItem) params.is_carousel_item = "true";
  if (!m) params.media_type = "TEXT";
  else if (m.type === "image") Object.assign(params, { media_type: "IMAGE", image_url: m.url, alt_text: m.alt });
  else Object.assign(params, { media_type: "VIDEO", video_url: m.url, alt_text: m.alt });

  const r = await postForm<{ id: string }>(`${BASE}/${userId}/threads`, params);
  if (m) await waitForContainer(r.id, access_token);
  else await sleep(2000); // text post: chờ ngắn trước khi publish
  return r.id;
}

async function waitForContainer(id: string, access_token: string) {
  await waitUntil(
    async () => {
      const s = await getJson<{ status: string; error_message?: string }>(`${BASE}/${id}`, {
        fields: "status,error_message",
        access_token,
      });
      if (s.status === "ERROR" || s.status === "EXPIRED")
        throw new Error(`Threads container ${id} lỗi: ${s.error_message ?? s.status}`);
      return s.status === "FINISHED";
    },
    { label: `Threads container ${id}`, intervalMs: 5000, timeoutMs: 10 * 60_000 },
  );
}
