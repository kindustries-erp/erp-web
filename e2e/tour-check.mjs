// Soát trang tour do `tour-page.mjs` dựng: ảnh hỏng, tràn ngang trên điện thoại, chữ lọt thuật ngữ code; rồi ghép
// ảnh thành tờ xem nhanh để người hoặc agent nhìn lại từng bước.
// Chạy: bun e2e/tour-check.mjs <tên tour> [thư mục ghi tờ xem nhanh]
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const [name, outArg] = process.argv.slice(2);
const root = new URL("./.artifacts/", import.meta.url).pathname;
const file = `${root}${name}/index.html`;
if (!name || !existsSync(file)) {
  console.error(`Không có trang ${file}. Chạy E2E của tour trước.`);
  process.exit(2);
}
const out = outArg ?? join(tmpdir(), `tour-check-${name}`);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
const outside = [];
page.on("pageerror", (e) => errors.push(`Lỗi script trang: ${e.message}`));
page.on("request", (r) => {
  if (!/^(file|data):/.test(r.url())) outside.push(r.url());
});
await page.goto(pathToFileURL(file).href);
const info = await page.evaluate(() => {
  const shots = [...document.querySelectorAll(".zoom img")];
  return {
    count: shots.length,
    broken: shots.filter((img) => !img.naturalWidth).length,
    failed: [...document.querySelectorAll("details li")]
      .map((li) => li.textContent)
      .filter((text) => text.startsWith("Không đạt")),
    steps: [...document.querySelectorAll("figure")].map((f) => ({
      title: f.querySelector("h3").textContent,
      caption: f.querySelector("figcaption p").textContent,
    })),
  };
});
if (!info.count) errors.push("Trang không có ảnh");
if (info.broken) errors.push(`${info.broken} ảnh hỏng`);
if (outside.length) errors.push(`Trang gọi ra ngoài: ${outside[0]}`);
errors.push(...info.failed);
for (const { title, caption } of info.steps) {
  if (!caption.trim()) errors.push(`${title}: thiếu mô tả`);
  if (/undefined|null|NaN|\[object/.test(title + caption))
    errors.push(`${title}: mô tả có giá trị rỗng`);
  // Tên biến, tên bảng, mã trạng thái trong code không đưa cho người dùng đọc
  const code = `${title} ${caption}`.match(
    /\b(?:[a-z]+_[a-z_]+|[a-z]+[A-Z]\w+|DRAFT|POSTED|SENT|PENDING|KINDU-\d+)\b/,
  );
  if (code) errors.push(`${title}: còn chữ của code "${code[0]}"`);
}
await page.locator(".zoom").first().click();
if (!(await page.locator("dialog[open] img").isVisible()))
  errors.push("Bấm ảnh không phóng to");
await page.keyboard.press("Escape");
await page.setViewportSize({ width: 390, height: 844 });
const width = await page.evaluate(() => document.documentElement.scrollWidth);
if (width > 390) errors.push(`Tràn ngang trên điện thoại: ${width}px`);

// Tờ xem nhanh: 6 ảnh một tờ, 2 cột, đủ lớn để đọc chữ trên màn hình
const PER_SHEET = 6;
await page.setViewportSize({ width: 1960, height: 1200 });
await page.evaluate(() => {
  const figures = [...document.querySelectorAll("figure")];
  document.body.replaceChildren(...figures);
  document.body.style.cssText =
    "display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px;margin:0";
  for (const figure of figures) figure.style.margin = "0";
});
const sheets = Math.ceil(info.count / PER_SHEET);
for (let sheet = 0; sheet < sheets; sheet++) {
  await page.evaluate(
    ([from, to]) =>
      document.querySelectorAll("figure").forEach((figure, i) => {
        figure.style.display = i >= from && i < to ? "" : "none";
      }),
    [sheet * PER_SHEET, (sheet + 1) * PER_SHEET],
  );
  const path = join(out, `to-${sheet + 1}.png`);
  await page.locator("body").screenshot({ path });
  console.log(`TỜ    ${path}`);
}
await browser.close();
for (const error of errors) console.log(`FAIL  ${error}`);
console.log(
  errors.length
    ? `FAILED ${errors.length}`
    : `PASS  ${info.count} ảnh. Còn phải nhìn ${sheets} tờ ở trên trước khi gửi.`,
);
process.exit(errors.length ? 1 : 0);
