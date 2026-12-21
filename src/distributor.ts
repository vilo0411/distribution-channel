import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { adapters } from "./channels/index.js";
import { ensureFreshThreadsToken } from "./threads-token.js";
import { CHANNELS, ContentItemSchema } from "./types.js";
import type { ChannelName, ContentItem, PublishResult, ResolvedPost } from "./types.js";

const STATE_FILE = resolve(".state/published.json");

// ---------- Load ----------

export function loadContent(file: string): ContentItem {
  const raw = JSON.parse(readFileSync(file, "utf8"));
  const parsed = ContentItemSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`File content không hợp lệ: ${file}\n${issues}`);
  }
  // Đường dẫn media local tính tương đối theo thư mục chứa file content
  const dir = dirname(resolve(file));
  const fix = (m: { path?: string }) => {
    if (m.path && !isAbsolute(m.path)) m.path = resolve(dir, m.path);
  };
  parsed.data.media.forEach(fix);
  Object.values(parsed.data.channels).forEach((c) => c?.media?.forEach(fix));
  return parsed.data;
}

// ---------- Resolve nội dung cho từng kênh ----------

const tagify = (tags: string[]) => tags.map((t) => (t.startsWith("#") ? t : `#${t.replace(/\s+/g, "")}`)).join(" ");
const join = (...parts: (string | undefined)[]) => parts.filter((p) => p && p.trim()).join("\n\n");

export function resolveFor(item: ContentItem, channel: ChannelName): { post: ResolvedPost; opts: any } | null {
  const o: any = item.channels[channel] ?? { enabled: true };
  if (o.enabled === false) return null;

  const rawText = o.text ?? item.text;
  const hashtags: string[] = o.hashtags ?? item.hashtags;
  const link: string | undefined = o.link ?? item.link;
  const media = o.media ?? item.media;
  const tags = hashtags.length ? tagify(hashtags) : undefined;

  let text: string;
  switch (channel) {
    case "facebook": // không có media -> link gửi qua param `link` để hiện preview
      text = join(rawText, media.length ? link : undefined, tags);
      break;
    case "instagram": // link trong caption IG không click được
      text = join(rawText, tags);
      break;
    default: // threads, youtube
      text = join(rawText, link, tags);
  }

  // Lấy defaults từ schema cho kênh có option riêng
  const opts =
    channel === "youtube"
      ? { categoryId: "22", privacy: "private", madeForKids: false, ...o }
      : channel === "instagram"
        ? { asReel: true, ...o }
        : o;

  return {
    post: { contentId: item.id, title: item.title, text, rawText, hashtags, link, media },
    opts,
  };
}

// ---------- State (chống đăng trùng) ----------

type State = Record<string, Partial<Record<ChannelName, PublishResult>>>;

function readState(): State {
  return existsSync(STATE_FILE) ? JSON.parse(readFileSync(STATE_FILE, "utf8")) : {};
}
function saveResult(contentId: string, r: PublishResult) {
  const s = readState();
  (s[contentId] ??= {})[r.channel] = r;
  mkdirSync(dirname(STATE_FILE), { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify(s, null, 2));
}

// ---------- Validate & Distribute ----------

export interface RunOptions {
  only?: ChannelName[];
  live?: boolean; // false = dry-run
  force?: boolean; // đăng lại kể cả khi đã đăng
}

export function validateItem(item: ContentItem, only?: ChannelName[]) {
  const report: { channel: ChannelName; skipped?: string; errors: string[] }[] = [];
  for (const ch of only ?? CHANNELS) {
    const r = resolveFor(item, ch);
    if (!r) {
      report.push({ channel: ch, skipped: "disabled", errors: [] });
      continue;
    }
    const errors = adapters[ch].validate(r.post, r.opts);
    if (!adapters[ch].isConfigured()) errors.push("Thiếu credential trong .env");
    report.push({ channel: ch, errors });
  }
  return report;
}

export async function distribute(item: ContentItem, opts: RunOptions = {}): Promise<PublishResult[]> {
  const state = readState()[item.id] ?? {};
  const channels = (opts.only ?? CHANNELS).filter((ch) => resolveFor(item, ch));

  // Token Threads chỉ sống 60 ngày: gia hạn trước khi đăng (tối đa 1 lần/7 ngày)
  if (opts.live && channels.includes("threads") && adapters.threads.isConfigured()) {
    try {
      const r = await ensureFreshThreadsToken();
      if (r.refreshed || r.message.includes("⚠")) console.log(`  🔑 Token Threads: ${r.message}`);
    } catch (e: any) {
      console.log(`  ⚠  ${e?.message ?? e}`);
    }
  }

  const tasks = channels.map(async (ch): Promise<PublishResult> => {
    const at = new Date().toISOString();
    const base = { channel: ch, dryRun: !opts.live, at };
    const { post, opts: chOpts } = resolveFor(item, ch)!;
    const adapter = adapters[ch];

    if (state[ch]?.ok && !state[ch]?.dryRun && !opts.force) {
      return { ...base, ok: true, postId: state[ch]!.postId, url: state[ch]!.url, error: "đã đăng trước đó (dùng --force để đăng lại)" };
    }

    const errors = adapter.validate(post, chOpts);
    if (opts.live && !adapter.isConfigured()) errors.push("Thiếu credential trong .env");
    if (errors.length) return { ...base, ok: false, error: errors.join("; ") };

    if (!opts.live) {
      console.log(`\n── [dry-run] ${ch} ──\n${post.text}\nmedia: ${post.media.map((m) => m.url ?? m.path).join(", ") || "(không)"}`);
      return { ...base, ok: true };
    }

    try {
      const r = await adapter.publish(post, chOpts);
      const result = { ...base, ok: true, ...r };
      saveResult(item.id, result);
      return result;
    } catch (e: any) {
      const result = { ...base, ok: false, error: e?.message ?? String(e) };
      saveResult(item.id, result);
      return result;
    }
  });

  return Promise.all(tasks);
}
