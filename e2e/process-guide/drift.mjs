// Code nào đổi thì bước hướng dẫn nào cần đọc lại.
//   node e2e/process-guide/drift.mjs <base>          → in danh sách bước (markdown) cho PR của CI
//   node e2e/process-guide/drift.mjs --write-api     → ghi bảng theo dõi sang ../erp-api (chạy sau khi đổi `watch.api`)
import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const API = resolve(ROOT, "../erp-api");
const API_FILE = ".github/process-guide-watch.json";
const NOT_CODE = /\.(spec|test|stories)\.[cm]?[jt]sx?$|\.md$/;

/** Bước có code đổi: `{ "<lưu đồ> › <bước>": [file…] }`. */
export function affectedSteps(flows, files, repo) {
  const hits = {};
  const code = files.filter((file) => !NOT_CODE.test(file));
  for (const flow of flows)
    for (const [id, step] of Object.entries(flow.steps)) {
      const changed = code.filter((file) => step.watch[repo].some((dir) => file.startsWith(`${dir}/`)));
      if (changed.length) hits[`${flow.title} › ${flow.names[id]}`] = changed;
    }
  return hits;
}

/** `{ "<thư mục API>": ["<lưu đồ> › <bước>", …] }` */
export function apiWatchMap(flows) {
  const map = {};
  for (const flow of flows)
    for (const [id, step] of Object.entries(flow.steps))
      for (const dir of step.watch.api) (map[dir] ??= []).push(`${flow.title} › ${flow.names[id]}`);
  return Object.fromEntries(Object.entries(map).sort(([a], [b]) => (a < b ? -1 : 1)));
}

const run = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 });

function main([arg]) {
  const { flows } = JSON.parse(run("bun", ["e2e/process-guide/guide-data.mjs"]));
  if (arg === "--write-api") {
    const map = apiWatchMap(flows);
    const gone = Object.keys(map).filter((dir) => !existsSync(resolve(API, dir)));
    if (gone.length) throw new Error(`erp-api không có thư mục: ${gone.join(", ")}`);
    writeFileSync(resolve(API, API_FILE), `${JSON.stringify(map, null, 2)}\n`);
    return console.log(`Đã ghi ${Object.keys(map).length} thư mục vào erp-api/${API_FILE}`);
  }
  if (!arg) throw new Error("Thiếu commit gốc để so sánh");
  const files = run("git", ["diff", "--name-only", `${arg}...HEAD`]).split("\n").filter(Boolean);
  for (const [step, changed] of Object.entries(affectedSteps(flows, files, "web")))
    console.log(`- **${step}**: ${changed.slice(0, 5).map((f) => `\`${f}\``).join(", ")}${changed.length > 5 ? ` và ${changed.length - 5} file khác` : ""}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main(process.argv.slice(2));
