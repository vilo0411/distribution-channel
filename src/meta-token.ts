import { config } from "./config.js";
import { getJson } from "./http.js";

const cache = new Map<string, string>();

/**
 * Với SYSTEM_USER_KEY: đổi sang Page Access Token của Page (GET /{page-id}?fields=access_token)
 * vì một số endpoint đăng bài của Facebook đòi Page token. Nếu không đổi được thì dùng nguyên token.
 * Với token Page cũ (không dùng SYSTEM_USER_KEY) thì trả về nguyên token.
 */
export async function resolveMetaToken(pageId: string | undefined, token: string): Promise<string> {
  if (!config.meta.systemUserKey || token !== config.meta.systemUserKey || !pageId) return token;
  const hit = cache.get(pageId);
  if (hit) return hit;
  try {
    const r = await getJson<{ access_token?: string }>(
      `https://graph.facebook.com/${config.meta.graphVersion}/${pageId}`,
      { fields: "access_token", access_token: token },
    );
    if (r.access_token) {
      cache.set(pageId, r.access_token);
      return r.access_token;
    }
  } catch {
    // không đổi được -> dùng thẳng System User token
  }
  return token;
}
