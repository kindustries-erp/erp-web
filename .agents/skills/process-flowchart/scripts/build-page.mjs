#!/usr/bin/env node
// Dựng một hoặc nhiều spec lưu đồ thành MỘT file HTML, ảnh nhúng sẵn, bấm ô để mở ảnh lớn tại chỗ.
// Chạy: node build-page.mjs <out.html> <spec1.json> [spec2.json ...] [--title "Tên trang"]
// Đường dẫn ảnh trong mọi spec tính từ thư mục của <out.html>.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { esc, renderFlow } from "./build-flowchart.mjs";

const args = process.argv.slice(2);
const at = args.indexOf("--title");
const titleArg = at >= 0 ? args.splice(at, 2)[1] : null;
const [out, ...specs] = args;
if (!out || !specs.length) {
  console.error('Cách dùng: node build-page.mjs <out.html> <spec1.json> [spec2.json ...] [--title "Tên trang"]');
  process.exit(2);
}
const dir = dirname(resolve(out)), here = dirname(fileURLToPath(import.meta.url));
const MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };
const used = new Set();
const embed = (src) => {
  const mime = MIME[extname(src).toLowerCase()];
  if (!mime) throw new Error(`Chỉ nhận ảnh PNG hoặc JPEG: ${src}`);
  used.add(src);
  return `data:${mime};base64,${readFileSync(resolve(dir, src)).toString("base64")}`;
};
let failed = false;
const parts = specs.map((path, i) => {
  const spec = JSON.parse(readFileSync(path, "utf8"));
  const flow = renderFlow(spec, { dir, embed, id: `f${i + 1}` });
  for (const w of flow.warnings) console.warn(`[${path}] Lưu ý: ${w}`);
  if (flow.errors.length) {
    failed = true;
    console.error(`[${path}] Spec chưa đạt:\n- ${flow.errors.join("\n- ")}`);
  }
  return { ...flow, title: spec.title };
});
if (failed) process.exit(1);
const nav = `<nav role="tablist" aria-label="Lưu đồ">${parts.map((p, i) => `<button type="button" role="tab" data-tab="f${i + 1}">${esc(p.title)}</button>`).join("")}</nav>`;
const bar = parts.length > 1 ? `<header>${nav}</header>` : "";
const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(titleArg ?? parts[0].title)}</title><style>${readFileSync(resolve(here, "page.css"), "utf8")}</style></head><body>${bar}<main>${parts.map((p) => p.html).join("\n")}</main>
<dialog aria-label="Chi tiết bước"><div class="big"><span class="stage"></span></div><aside><div class="top"><button type="button" data-go="-1">← Trước</button><button type="button" data-go="1">Sau →</button><button type="button" data-go="0" aria-label="Đóng">✕</button></div><div class="info"></div></aside></dialog>
<script>${readFileSync(resolve(here, "page.js"), "utf8")}</script></body></html>`;
writeFileSync(out, html);
console.log(`Đã ghi ${resolve(out)}: ${parts.length} lưu đồ, ${parts.reduce((t, p) => t + p.steps, 0)} bước, ${used.size} ảnh, ${(html.length / 1e6).toFixed(1)} MB.`);
