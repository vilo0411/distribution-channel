import { config } from "../config.js";
import { getJson, postForm, waitUntil } from "../http.js";
import type { ChannelAdapter, InstagramOptions, Media, ResolvedPost } from "../types.js";

const base = () => `https://graph.facebook.com/${config.meta.graphVersion}`;

/**
 * Instagram Content Publishing API (Business/Creator account liên kết Page).
 * Flow: tạo media container -> chờ xử lý (video) -> media_publish.
 * Quyền cần: instagram_basic, instagram_content_publish.
 */
export const instagram: ChannelAdapter<InstagramOptions> = {
  name: "instagram",

  isConfigured: () => Boolean(config.instagram.userId && config.instagram.token),

  validate(post) {
    const errors: string[] = [];
    if (post.media.length === 0) errors.push("Instagram bắt buộc có ít nhất 1 ảnh/video");
    if (post.media.length > 10) errors.push("Instagram carousel tối đa 10 item");
    if (post.media.some((m) => !m.url)) errors.push("Instagram cần media có `url` công khai");
    if (post.text.length > 2200) errors.push(`Caption quá dài (${post.text.length}/2200)`);
    const tagCount = (post.text.match(/#\w+/gu) ?? []).length;
    if (tagCount > 30) errors.push(`Quá nhiều hashtag (${tagCount}/30)`);
    return errors;
  },

  async publish(post, opts) {
    const { userId, token } = config.instagram;
    const access_token = token!;

    let creationId: string;
    if (post.media.length === 1) {
      creationId = await createContainer(userId!, access_token, post.media[0]!, {
        caption: post.text,
        asReel: opts.asReel,
      });
    } else {
      const children: string[] = [];
      for (const m of post.media) {
        children.push(await createContainer(userId!, access_token, m, { carouselItem: true }));
      }
      const r = await postForm<{ id: string }>(`${base()}/${userId}/media`, {
        media_type: "CAROUSEL",
        children: children.join(","),
        caption: post.text,
        access_token,
      });
      creationId = r.id;
      await waitForContainer(creationId, access_token);
    }

    const published = await postForm<{ id: string }>(`${base()}/${userId}/media_publish`, {
      creation_id: creationId,
      access_token,
    });
    const info = await getJson<{ permalink?: string }>(`${base()}/${published.id}`, {
      fields: "permalink",
      access_token,
    }).catch(() => ({ permalink: undefined }));
    return { postId: published.id, url: info.permalink };
  },
};

async function createContainer(
  userId: string,
  access_token: string,
  m: Media,
  o: { caption?: string; carouselItem?: boolean; asReel?: boolean },
): Promise<string> {
  const params: Record<string, string | undefined> = { access_token, caption: o.caption };
  if (o.carouselItem) params.is_carousel_item = "true";
  if (m.type === "image") {
    params.image_url = m.url;
    if (m.alt) params.alt_text = m.alt;
  } else {
    params.video_url = m.url;
    params.media_type = o.carouselItem ? "VIDEO" : o.asReel === false ? "VIDEO" : "REELS";
  }
  const r = await postForm<{ id: string }>(`${base()}/${userId}/media`, params);
  // Ảnh cũng cần thời gian để IG tải về; publish sớm sẽ lỗi "Media ID is not available".
  await waitForContainer(r.id, access_token, m.type === "image" ? 2000 : 5000);
  return r.id;
}

async function waitForContainer(id: string, access_token: string, intervalMs = 5000) {
  await waitUntil(
    async () => {
      const s = await getJson<{ status_code: string; status?: string }>(`${base()}/${id}`, {
        fields: "status_code,status",
        access_token,
      });
      if (s.status_code === "ERROR" || s.status_code === "EXPIRED")
        throw new Error(`Instagram container ${id} lỗi: ${s.status ?? s.status_code}`);
      return s.status_code === "FINISHED";
    },
    { label: `IG container ${id}`, intervalMs, timeoutMs: 10 * 60_000 },
  );
}
