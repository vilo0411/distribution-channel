import { parseArgs } from "node:util";
import { distribute, loadContent, validateItem } from "./distributor.js";
import { CHANNELS, type ChannelName } from "./types.js";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    only: { type: "string" },
    live: { type: "boolean", default: false },
    force: { type: "boolean", default: false },
  },
});

const [cmd, ...files] = positionals;

function usage(): never {
  console.log(`Cách dùng:
  npm run validate   -- <content.json...> [--only facebook,threads]
  npm run distribute -- <content.json...> [--only ...] [--live] [--force]

  Mặc định là dry-run (chỉ in ra nội dung). Thêm --live để đăng thật.
  Kênh: ${CHANNELS.join(", ")}`);
  process.exit(1);
}

if (!cmd || files.length === 0) usage();

const only = values.only?.split(",").map((s) => s.trim()) as ChannelName[] | undefined;
const bad = only?.filter((c) => !CHANNELS.includes(c));
if (bad?.length) {
  console.error(`Kênh không hợp lệ: ${bad.join(", ")}`);
  process.exit(1);
}

let failed = false;
for (const file of files) {
  const item = loadContent(file);
  console.log(`\n▶ ${item.id} — ${item.title}`);

  if (cmd === "validate") {
    for (const r of validateItem(item, only)) {
      if (r.skipped) console.log(`  ⏭  ${r.channel}: ${r.skipped}`);
      else if (r.errors.length) {
        failed = true;
        console.log(`  ✗ ${r.channel}:\n${r.errors.map((e) => `      - ${e}`).join("\n")}`);
      } else console.log(`  ✓ ${r.channel}`);
    }
  } else if (cmd === "publish") {
    if (values.live) console.log("  ⚠  LIVE mode — sẽ đăng thật");
    const results = await distribute(item, { only, live: values.live, force: values.force });
    console.log("\nKết quả:");
    for (const r of results) {
      if (!r.ok) failed = true;
      const mark = r.ok ? "✓" : "✗";
      console.log(`  ${mark} ${r.channel}${r.dryRun ? " (dry-run)" : ""}${r.url ? `  ${r.url}` : ""}${r.error ? `  — ${r.error}` : ""}`);
    }
  } else usage();
}

process.exit(failed ? 1 : 0);
