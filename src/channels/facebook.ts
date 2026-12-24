import { config } from "../config.js";
import { postForm } from "../http.js";
import { resolveMetaToken } from "../meta-token.js";
import type { ChannelAdapter, ResolvedPost } from "../types.js";

const base = () => `https://graph.facebook.com/${config.meta.graphVersion}`;

/**
 * Facebook Page — Graph API.
 * Cần Page Access Token với quyền pages_manage_posts, pages_read_engagement.
 */
export const facebook: ChannelAdapter = {
  name: "facebook",

  isConfigured: () => Boolean(config.facebook.pageId && config.facebook.token),

  validate(post) {
    const errors: string[] = [];
    if (!post.text && post.media.length === 0 && !post.link) errors.push("Cần ít nhất text, link hoặc media");
    if (post.media.some((m) => !m.url)) errors.push("Facebook cần media có `url` công khai");
    const videos = post.media.filter((m) => m.type === "video");
    if (videos.length > 1 || (videos.length === 1 && post.media.length > 1))
      errors.push("Facebook: chỉ hỗ trợ 1 video đơn lẻ, hoặc nhiều ảnh");
    return errors;
  },

  async publish(post) {
    const { pageId, token } = config.facebook;
    const access_token = await resolveMetaToken(pageId, token!);
    const [first] = post.media;

    // 1 video
    if (first?.type === "video") {
      const r = await postForm<{ id: string }>(`${base()}/${pageId}/videos`, {
        file_url: first.url,
        title: post.title,
        description: post.text,
        access_token,
      });
      return { postId: r.id, url: `https://www.facebook.com/${r.id}` };
    }

    // 1 ảnh
    if (post.media.length === 1 && first) {
      const r = await postForm<{ id: string; post_id?: string }>(`${base()}/${pageId}/photos`, {
        url: first.url,
        message: post.text,
        access_token,
      });
      const id = r.post_id ?? r.id;
      return { postId: id, url: `https://www.facebook.com/${id}` };
    }

    // Nhiều ảnh: upload unpublished rồi gắn vào 1 bài feed
    const attached: Record<string, string> = {};
    for (const [i, m] of post.media.entries()) {
      const r = await postForm<{ id: string }>(`${base()}/${pageId}/photos`, {
        url: m.url,
        published: "false",
        access_token,
      });
      attached[`attached_media[${i}]`] = JSON.stringify({ media_fbid: r.id });
    }

    const r = await postForm<{ id: string }>(`${base()}/${pageId}/feed`, {
      message: post.text,
      link: post.media.length === 0 ? post.link : undefined,
      ...attached,
      access_token,
    });
    return { postId: r.id, url: `https://www.facebook.com/${r.id}` };
  },
};
