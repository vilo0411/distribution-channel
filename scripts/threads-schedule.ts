/**
 * Cài / gỡ lịch launchd (macOS) chạy `npm run threads:refresh` mỗi thứ Hai 9:00.
 * Máy đang ngủ lúc đó thì launchd chạy bù khi máy thức dậy.
 *
 *   npm run threads:schedule              # cài
 *   npm run threads:schedule -- --remove  # gỡ
 *
 * Log: .state/threads-refresh.log
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

const LABEL = "com.content-distributor.threads-refresh";
const plist = join(homedir(), "Library/LaunchAgents", `${LABEL}.plist`);
const projectDir = resolve(".");
const log = join(projectDir, ".state/threads-refresh.log");
const uid = process.getuid!();

const launchctl = (...args: string[]) => {
  try {
    execFileSync("launchctl", args, { stdio: "ignore" });
  } catch {}
};

if (process.argv.includes("--remove")) {
  launchctl("bootout", `gui/${uid}/${LABEL}`);
  if (existsSync(plist)) unlinkSync(plist);
  console.log("✓ Đã gỡ lịch gia hạn token Threads");
  process.exit(0);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const nodeBin = dirname(process.execPath);
const cmd = `cd '${projectDir}' && npm run -s threads:refresh`;

mkdirSync(dirname(plist), { recursive: true });
mkdirSync(dirname(log), { recursive: true });
writeFileSync(
  plist,
  `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array><string>/bin/zsh</string><string>-c</string><string>${esc(cmd)}</string></array>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>${esc(nodeBin)}:/usr/bin:/bin:/usr/sbin:/sbin</string></dict>
  <key>StartCalendarInterval</key>
  <dict><key>Weekday</key><integer>1</integer><key>Hour</key><integer>9</integer><key>Minute</key><integer>0</integer></dict>
  <key>StandardOutPath</key><string>${esc(log)}</string>
  <key>StandardErrorPath</key><string>${esc(log)}</string>
</dict>
</plist>
`,
);

launchctl("bootout", `gui/${uid}/${LABEL}`);
execFileSync("launchctl", ["bootstrap", `gui/${uid}`, plist]);
console.log(`✓ Đã cài lịch: gia hạn token Threads mỗi thứ Hai 9:00
  File lịch: ${plist}
  Log:       ${log}
  Chạy thử:  launchctl kickstart gui/${uid}/${LABEL}
  Gỡ:        npm run threads:schedule -- --remove`);
