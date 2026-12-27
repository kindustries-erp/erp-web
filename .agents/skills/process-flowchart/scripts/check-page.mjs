#!/usr/bin/env node
// Soát trang lưu đồ bằng trình duyệt headless, xuất ảnh để nhìn lại. Không sửa gì trong trang.
// Chạy từ thư mục dự án có playwright-core (ERP: erp/erp-web): node check-page.mjs <trang.html> [thư mục ảnh]
import { existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [page0, outArg] = process.argv.slice(2);
if (!page0 || !existsSync(page0)) {
  console.error("Cách dùng: node check-page.mjs <trang.html> [thư mục ảnh]");
  process.exit(2);
}
let chromium;
try {
  ({ chromium } = createRequire(resolve(process.cwd(), "package.json"))("playwright-core"));
} catch {
  console.error("Không thấy playwright-core. Chạy lệnh từ thư mục dự án có gói này (ERP: erp/erp-web).");
  process.exit(2);
}
const chrome = [process.env.E2E_CHROME_PATH, "/usr/bin/google-chrome", "/opt/google/chrome/chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
const file = resolve(page0), url = pathToFileURL(file).href;
const out = resolve(outArg ?? resolve(tmpdir(), `flowchart-check-${basename(dirname(file))}`));
mkdirSync(out, { recursive: true });

const problems = [], shots = [];
const browser = await chromium.launch(chrome ? { executablePath: chrome } : {});
const snap = async (page, name, options) => { const path = resolve(out, `${name}.png`); await page.screenshot({ path, ...options }); shots.push(path); };
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("pageerror", (e) => problems.push(`Lỗi JavaScript: ${e.message}`));
  await page.goto(url);
  const flows = await page.locator("section").count(), tabs = page.locator("[data-tab]");
  if (!flows) problems.push("Trang không có lưu đồ nào");
  const failedChecks = await page.locator(".checks li.bad").count();
  if (failedChecks) problems.push(`Trang có ${failedChecks} kiểm tra không đạt, không gửi trang này`);
  const pick = async (f) => { if (flows > 1) await tabs.nth(f).click(); await page.waitForTimeout(250); };
  let steps = 0, images = 0;

  for (let f = 0; f < flows; f++) {
    for (const width of [2560, 1440]) {
      await page.setViewportSize({ width, height: width === 2560 ? 1270 : 900 });
      await pick(f);
      const r = await page.evaluate(async () => {
        const bad = [], root = document.querySelector("section.on"), view = root.querySelector(".view"), flow = root.querySelector(".flow");
        const name = (el) => `bước ${el.dataset.no ?? el.closest("[data-no]").dataset.no}`;
        const pics = [...root.querySelectorAll(".pic img")];
        await Promise.all(pics.map((i) => i.decode().catch(() => bad.push(`ảnh hỏng ở ${name(i)}`))));
        const page = document.documentElement.scrollWidth - innerWidth;
        if (page > 1) bad.push(`cả trang tràn ngang ${page}px`);
        if (view.scrollWidth > view.clientWidth + 1) bad.push(`Vừa khung mà sơ đồ vẫn cuộn ngang ${view.scrollWidth - view.clientWidth}px`);
        const cells = [...root.querySelectorAll(".cell")], cards = [...root.querySelectorAll("article.node")];
        if (cells.map((c) => c.dataset.no).join() !== cards.map((c) => c.dataset.no).join()) bad.push("ô trên sơ đồ và thẻ diễn giải không khớp nhau");
        for (const c of cells) {
          const b = c.getBoundingClientRect(), kids = [...c.querySelectorAll("strong,span")].map((k) => k.getBoundingClientRect());
          if (kids.some((k) => k.top < b.top - 0.5 || k.bottom > b.bottom + 0.5 || k.left < b.left || k.right > b.right)) bad.push(`chữ tràn khỏi ô ở ${name(c)}`);
        }
        for (const el of root.querySelectorAll(".chips,.phase,.lane")) if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) bad.push(`chữ tràn ở "${el.innerText.slice(0, 40).replace(/\s+/g, " ")}"`);
        const head = root.querySelector(".head").getBoundingClientRect();
        for (const p of root.querySelectorAll(".phase")) if (p.getBoundingClientRect().bottom > head.bottom + 1) bad.push(`tên giai đoạn tràn: "${p.innerText.slice(0, 40)}"`);
        for (const n of cards) {
          const nums = [...n.querySelectorAll("ol b")].map((b) => b.textContent);
          for (const b of n.querySelectorAll(".spot b")) if (!nums.includes(b.textContent)) bad.push(`số ${b.textContent} trên ảnh không có thao tác ở ${name(n)}`);
          if (nums.some((s, i) => Number(s) !== i + 1)) bad.push(`số thao tác không liên tục ở ${name(n)}`);
          for (const pic of n.querySelectorAll(".pic")) {
            const img = pic.querySelector("img"), q = img.getBoundingClientRect(), marks = JSON.parse(img.dataset.marks).filter(Boolean);
            pic.querySelectorAll(".spot").forEach((s, i) => {
              const b = s.getBoundingClientRect(), off = Math.max(Math.abs(b.left - q.left - marks[i][0] * q.width), Math.abs(b.top - q.top - marks[i][1] * q.height));
              if (off > 1.5) bad.push(`khung đánh số lệch ${off.toFixed(1)}px so với ảnh ở ${name(n)}`);
            });
          }
        }
        const z = Number(flow.style.zoom) || 1;
        for (const l of root.querySelectorAll(".lane[data-y]")) {
          const off = Math.abs(l.getBoundingClientRect().top - flow.getBoundingClientRect().top - l.dataset.y * z);
          if (off > 2) bad.push(`tên làn "${l.innerText.split("\n")[0]}" lệch ${off.toFixed(0)}px so với hàng của nó`);
        }
        const boxes = [...flow.querySelectorAll(".cell,.dec,.lab,.note")].map((e) => ({ t: e.innerText.slice(0, 30).replace(/\s+/g, " "), b: e.getBoundingClientRect() }));
        boxes.forEach((p, i) => boxes.slice(i + 1).forEach((q) => {
          const x = Math.min(p.b.right, q.b.right) - Math.max(p.b.left, q.b.left), y = Math.min(p.b.bottom, q.b.bottom) - Math.max(p.b.top, q.b.top);
          if (x > 3 * z && y > 3 * z) bad.push(`"${p.t}" đè lên "${q.t}"`);
        }));
        return { bad, z, steps: cards.length, images: pics.length };
      });
      problems.push(...r.bad.map((b) => `Lưu đồ ${f + 1}, màn ${width}px: ${b}`));
      if (width === 1440) {
        steps += r.steps; images += r.images;
        if (r.z < 0.6) console.warn(`LƯU Ý lưu đồ ${f + 1}: màn 1440px co còn ${Math.round(r.z * 100)}%, chữ nhỏ. Nên bớt cột hoặc tách lưu đồ.`);
      }
      await snap(page, `luu-do-${f + 1}-${width}`);
    }
    await snap(page, `luu-do-${f + 1}-ca-trang`, { fullPage: true });
    await page.locator('section.on [data-fit="0"]').click();
    if ((await page.locator("section.on .flow").evaluate((el) => Number(el.style.zoom))) !== 1) problems.push(`Lưu đồ ${f + 1}: nút Cỡ thật không có tác dụng`);
    await page.locator('section.on [data-fit="1"]').click();
    // Mỗi ô trên sơ đồ phải mở đúng bước của nó
    for (const cell of await page.locator("section.on .cell").all()) {
      const no = await cell.getAttribute("data-no");
      await cell.click();
      const title = await page.locator("dialog[open] .info h3").textContent({ timeout: 2000 }).catch(() => "");
      if (!title.startsWith(`${no}. `)) problems.push(`Lưu đồ ${f + 1}: bấm ô ${no} mở ra "${title}"`);
      await page.keyboard.press("Escape");
    }
    if (await page.locator("dialog[open]").count()) problems.push("Phím Esc không đóng khung ảnh lớn");
  }

  // Khung ảnh lớn: nút Trước/Sau chạy hết các ảnh
  await pick(0);
  await page.locator("section.on .cell").first().focus();
  await page.keyboard.press("Enter");
  const next = page.locator('[data-go="1"]');
  let seen = 1;
  await page.waitForTimeout(300);
  await snap(page, "anh-lon-1");
  while (!(await next.isDisabled()) && seen < 300) {
    await next.click();
    seen++;
    if (seen === 4 || seen === 7) { await page.waitForTimeout(300); await snap(page, `anh-lon-${seen}`); }
  }
  const want = await page.evaluate(() => [...document.querySelectorAll("article.node")].reduce((t, n) => t + Math.max(1, n.querySelectorAll(".pic").length), 0));
  if (seen !== want) problems.push(`Nút Sau đi qua ${seen} màn, cần ${want}`);

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  phone.on("pageerror", (e) => problems.push(`Điện thoại, lỗi JavaScript: ${e.message}`));
  await phone.goto(url);
  const over = await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (over > 1) problems.push(`Điện thoại 390px: trang tràn ngang ${over}px`);
  await snap(phone, "dien-thoai", { fullPage: true, clip: { x: 0, y: 0, width: 390, height: 2400 } });
  await phone.locator("section.on article.node").first().click();
  await phone.waitForTimeout(300);
  if (!(await phone.locator("dialog[open]").count())) problems.push("Điện thoại: bấm vào thẻ không mở khung ảnh lớn");
  await snap(phone, "dien-thoai-anh-lon");
  console.log(`${flows} lưu đồ, ${steps} bước, ${images} ảnh.`);
} finally {
  await browser.close();
}
console.log(`Ảnh cần mở ra xem:\n${shots.map((s) => `- ${s}`).join("\n")}`);
if (problems.length) {
  console.error(`CHƯA ĐẠT:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Script soát: đạt. Vẫn phải nhìn từng ảnh trước khi gửi.");
