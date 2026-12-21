/** Đọc credential từ biến môi trường (.env được nạp qua --env-file) */
const env = (k: string) => process.env[k]?.trim() || undefined;

export const config = {
  meta: {
    graphVersion: env("META_GRAPH_VERSION") ?? "v27.0",
  },
  facebook: {
    pageId: env("FB_PAGE_ID"),
    token: env("FB_PAGE_ACCESS_TOKEN"),
  },
  instagram: {
    userId: env("IG_USER_ID"),
    token: env("IG_ACCESS_TOKEN") ?? env("FB_PAGE_ACCESS_TOKEN"),
  },
  threads: {
    userId: env("THREADS_USER_ID"),
    token: env("THREADS_ACCESS_TOKEN"),
  },
  youtube: {
    clientId: env("YOUTUBE_CLIENT_ID"),
    clientSecret: env("YOUTUBE_CLIENT_SECRET"),
    refreshToken: env("YOUTUBE_REFRESH_TOKEN"),
  },
};
