export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body: unknown,
  ) {
    super(message);
  }
}

/** POST form-urlencoded (kiểu Graph API của Meta) và parse JSON */
export async function postForm<T = any>(url: string, params: Record<string, string | undefined>): Promise<T> {
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) body.set(k, v);
  const res = await fetch(url, { method: "POST", body });
  return parse<T>(res);
}

export async function getJson<T = any>(url: string, params: Record<string, string> = {}): Promise<T> {
  const u = new URL(url);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const res = await fetch(u);
  return parse<T>(res);
}

export async function parse<T>(res: Response): Promise<T> {
  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg = data?.error?.message ?? data?.error_description ?? res.statusText;
    throw new ApiError(`HTTP ${res.status}: ${msg}`, res.status, data);
  }
  return data as T;
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Poll tới khi check() trả về true, hoặc hết thời gian */
export async function waitUntil(
  check: () => Promise<boolean>,
  { intervalMs = 5000, timeoutMs = 5 * 60_000, label = "task" } = {},
) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await check()) return;
    await sleep(intervalMs);
  }
  throw new Error(`Hết thời gian chờ ${label} (${timeoutMs / 1000}s)`);
}
