import { z } from "zod";

/**
 * Content model: một "content item" = một chiến dịch/bài đăng gốc,
 * có thể override riêng cho từng kênh.
 */

export const CHANNELS = ["facebook", "instagram", "threads", "youtube"] as const;
export type ChannelName = (typeof CHANNELS)[number];

const MediaSchema = z.object({
  type: z.enum(["image", "video"]),
  /** URL công khai (bắt buộc cho Meta: FB/IG/Threads tự tải media từ URL) */
  url: z.url().optional(),
  /** Đường dẫn file local (bắt buộc cho YouTube upload) */
  path: z.string().optional(),
  alt: z.string().optional(),
});
export type Media = z.infer<typeof MediaSchema>;

/** Các trường có thể override cho mọi kênh */
const BaseOverrideSchema = z.object({
  enabled: z.boolean().default(true),
  text: z.string().optional(),
  hashtags: z.array(z.string()).optional(),
  media: z.array(MediaSchema).optional(),
  link: z.url().optional(),
});

const YouTubeOverrideSchema = BaseOverrideSchema.extend({
  title: z.string().max(100).optional(),
  tags: z.array(z.string()).optional(),
  categoryId: z.string().default("22"), // 22 = People & Blogs
  privacy: z.enum(["private", "unlisted", "public"]).default("private"),
  madeForKids: z.boolean().default(false),
});

const InstagramOverrideSchema = BaseOverrideSchema.extend({
  /** Đăng video dạng Reels (mặc định) */
  asReel: z.boolean().default(true),
});

export const ContentItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  text: z.string().default(""),
  hashtags: z.array(z.string()).default([]),
  link: z.url().optional(),
  media: z.array(MediaSchema).default([]),
  channels: z
    .object({
      facebook: BaseOverrideSchema.optional(),
      instagram: InstagramOverrideSchema.optional(),
      threads: BaseOverrideSchema.optional(),
      youtube: YouTubeOverrideSchema.optional(),
    })
    .default({}),
});

export type ContentItem = z.infer<typeof ContentItemSchema>;
export type YouTubeOptions = z.infer<typeof YouTubeOverrideSchema>;
export type InstagramOptions = z.infer<typeof InstagramOverrideSchema>;

/** Nội dung đã "resolve" cho một kênh cụ thể (gốc + override) */
export interface ResolvedPost {
  contentId: string;
  title: string;
  text: string; // đã ghép hashtags + link (tùy kênh)
  rawText: string;
  hashtags: string[];
  link?: string;
  media: Media[];
}

export interface PublishResult {
  channel: ChannelName;
  ok: boolean;
  dryRun: boolean;
  postId?: string;
  url?: string;
  error?: string;
  at: string;
}

export interface ChannelAdapter<Opts = unknown> {
  name: ChannelName;
  /** Kiểm tra credential đã có đủ chưa */
  isConfigured(): boolean;
  /** Trả về danh sách lỗi (rỗng = hợp lệ) */
  validate(post: ResolvedPost, opts: Opts): string[];
  publish(post: ResolvedPost, opts: Opts): Promise<{ postId: string; url?: string }>;
}
