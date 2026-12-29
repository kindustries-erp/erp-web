// Khung dùng chung cho E2E có trang HTML xem lại: chụp từng bước rồi dựng một file `index.html` nhúng sẵn ảnh.
// Cách dùng, quy tắc viết chữ và soát ảnh: `.agents/skills/e2e-tour-page/SKILL.md`.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const CSS = `
:root{--bg:#f6f7f9;--card:#fff;--ink:#1b2430;--mut:#5b6776;--line:#dde2e8;--acc:#0f766e;--soft:#e3f3f1}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:16px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,"Segoe UI",Roboto,sans-serif}
.wrap{max-width:1360px;margin:0 auto;padding:32px 24px 80px;display:grid;grid-template-columns:250px minmax(0,1fr);gap:40px}
header{grid-column:1/-1}h1{font-size:30px;line-height:1.25;margin:0 0 8px}header p{margin:0 0 6px;max-width:75ch;color:var(--mut)}
nav{position:sticky;top:16px;align-self:start;font-size:14px;max-height:calc(100vh - 32px);overflow:auto}
nav b{display:block;margin:14px 0 4px}nav a{display:block;padding:3px 0;color:var(--mut);text-decoration:none}nav a:hover,nav a:focus-visible{color:var(--acc);text-decoration:underline}
h2{font-size:22px;margin:48px 0 4px;padding-top:24px;border-top:1px solid var(--line)}section:first-child h2{margin-top:0;padding-top:0;border:0}
.intro{margin:0 0 20px;color:var(--mut);max-width:75ch}
figure{margin:0 0 32px;background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden}
figcaption{padding:16px 20px}h3{font-size:17px;margin:0 0 4px}figcaption p{margin:0;max-width:80ch}
.facts{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:10px;font-size:14px;color:var(--mut)}.facts span{white-space:nowrap}.facts strong{color:var(--acc);font-variant-numeric:tabular-nums}
.zoom{display:block;width:100%;padding:0;border:0;border-top:1px solid var(--line);background:#11161d;cursor:zoom-in}.zoom img{display:block;width:100%;height:auto}
.zoom:focus-visible{outline:3px solid var(--acc);outline-offset:-3px}
dialog{border:0;padding:0;background:transparent;max-width:98vw;max-height:98vh}dialog::backdrop{background:rgba(10,14,20,.88)}dialog img{display:block;max-width:98vw;max-height:98vh;cursor:zoom-out}
details{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 20px}summary{cursor:pointer;font-weight:600}details li{margin:2px 0}
@media(max-width:900px){.wrap{display:block;padding:20px 14px 60px}nav{position:static;max-height:none;margin:20px 0}h1{font-size:24px}}
@media print{nav{display:none}.wrap{display:block}figure{break-inside:avoid}}`;

/**
 * `flows`: [{ title, intro }], `steps`: [{ flow, file, title, caption, facts? }] theo thứ tự chụp,
 * `facts`: { label, items: [[tên, giá trị]] } là số liệu sau bước đó, `checks`: [{ name, ok }].
 */
export function writeTourPage({
  dir,
  title,
  lead,
  note,
  flows,
  steps,
  checks,
}) {
  let no = 0;
  const numbered = steps.map((step) => ({ ...step, no: ++no }));
  const of = (flow) => numbered.filter((step) => step.flow === flow.title);
  const used = flows.filter((flow) => of(flow).length > 0);
  const nav = used
    .map(
      (flow) =>
        `<b>${esc(flow.title)}</b>${of(flow)
          .map((s) => `<a href="#b${s.no}">${s.no}. ${esc(s.title)}</a>`)
          .join("")}`,
    )
    .join("");
  const figure = (s) => {
    const data = readFileSync(`${dir}${s.file}.png`).toString("base64");
    const facts = s.facts?.items?.length
      ? `<div class="facts">${esc(s.facts.label)}: ${s.facts.items.map(([name, value]) => `<span>${esc(name)} <strong>${esc(value)}</strong></span>`).join("")}</div>`
      : "";
    return `<figure id="b${s.no}"><figcaption><h3>${s.no}. ${esc(s.title)}</h3><p>${esc(s.caption)}</p>${facts}</figcaption><button class="zoom" type="button" aria-label="Phóng to ảnh bước ${s.no}"><img alt="${esc(s.title)}" src="data:image/png;base64,${data}"></button></figure>`;
  };
  const body = used
    .map(
      (flow) =>
        `<section><h2>${esc(flow.title)}</h2><p class="intro">${esc(flow.intro)}</p>${of(flow).map(figure).join("")}</section>`,
    )
    .join("");
  const passed = checks.filter((c) => c.ok).length;
  const result = `<section><h2>Kết quả kiểm tra</h2><details${passed < checks.length ? " open" : ""}><summary>${passed}/${checks.length} kiểm tra đạt</summary><ul>${checks.map((c) => `<li>${c.ok ? "Đạt" : "Không đạt"}: ${esc(c.name)}</li>`).join("")}</ul></details></section>`;
  const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${CSS}</style></head><body><div class="wrap"><header><h1>${esc(title)}</h1><p>${esc(lead)}</p><p>${esc(note)}</p></header><nav aria-label="Mục lục">${nav}</nav><main>${body}${result}</main></div><dialog aria-label="Ảnh phóng to"><img alt=""></dialog><script>const d=document.querySelector("dialog"),i=d.querySelector("img");document.querySelectorAll(".zoom").forEach(b=>b.addEventListener("click",()=>{const s=b.querySelector("img");i.src=s.src;i.alt=s.alt;d.showModal()}));d.addEventListener("click",()=>d.close());</script></body></html>`;
  const file = `${dir}index.html`;
  writeFileSync(file, html);
  return file;
}

/** Thông báo nổi và gợi ý khi rê chuột: ẩn lúc chụp để không che nội dung. */
const TOOLTIP = '[data-radix-popper-content-wrapper]:has([role="tooltip"])';
const TOAST = "li[data-swipe-direction]";
const hide = (...selectors) => `${selectors.join(",")}{display:none!important}`;
/** Chỉ các file do khung này sinh ra; file khác trong thư mục (spec lưu đồ, ghi chú) được giữ lại. */
const OWN_FILE = /^(\d{2,3}-.*\.png|index\.html|loi\.png)$/;
const clearOwn = (dir) => {
  if (!existsSync(dir)) return;
  for (const file of readdirSync(dir))
    if (OWN_FILE.test(file)) rmSync(`${dir}${file}`);
};

/**
 * Khung chụp cho một kịch bản. Ảnh ghi vào `<root><name>.dang-chay/`; đạt hết mới thay trang cũ ở
 * `<root><name>/`, hỏng thì để ở `<root><name>.loi/` và trang cũ còn nguyên.
 *
 * - `flows`: { A: { title, intro } }, thứ tự khai báo phải trùng thứ tự chụp.
 * - `checker`: kết quả `makeChecker()`; dùng `tour.check` thay `checker.check` để trang có danh sách kiểm tra.
 * - `readFacts`: hàm trả { label, items } khi `shot` có `facts: true` (ví dụ tồn các kho sau bước đó).
 */
export function createTour({
  root,
  name,
  title,
  lead,
  flows,
  checker,
  readFacts,
}) {
  const target = `${root}${name}/`;
  const work = `${root}${name}.dang-chay/`;
  const failed = `${root}${name}.loi/`;
  clearOwn(work);
  mkdirSync(work, { recursive: true });
  const steps = [];
  const checks = [];

  const check = (label, ok, detail) => {
    checks.push({ name: label, ok: Boolean(ok) });
    checker.check(label, ok, detail);
  };

  /**
   * Chụp một bước. `facts`: true hoặc { label, items }; `keepToast`: thông báo là nội dung cần cho xem;
   * `focus`: locator của phần mà mô tả nhắc tới, được cuộn vào giữa và phải nằm trọn trong ảnh.
   */
  const shot = async (page, flow, file, stepTitle, caption, options = {}) => {
    if (!flows[flow]) throw new Error(`Chưa khai báo luồng ${flow}`);
    const size = page.viewportSize();
    await page.mouse.move(size.width / 2, size.height - 120);
    await page.waitForTimeout(700);
    if (options.focus) {
      const target = options.focus.first();
      await target.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(500);
      const box = await target.boundingBox();
      check(
        `Ảnh "${stepTitle}" có phần cần xem`,
        box && box.y >= 0 && box.y + box.height <= size.height,
        JSON.stringify(box),
      );
    }
    const numbered = `${String(steps.length + 1).padStart(2, "0")}-${file}`;
    await page.screenshot({
      path: `${work}${numbered}.png`,
      style: options.keepToast ? hide(TOOLTIP) : hide(TOOLTIP, TOAST),
    });
    steps.push({
      file: numbered,
      flow: flows[flow].title,
      title: stepTitle,
      caption,
      facts: options.facts === true ? await readFacts?.() : options.facts,
    });
  };

  const shotError = (page) =>
    page.screenshot({ path: `${work}loi.png` }).catch(() => {});

  /** Dựng trang và báo kết quả; gọi sau khi đã dọn dữ liệu thử. Trả mã thoát của tiến trình. */
  const finish = () => {
    const order = Object.values(flows).map((flow) => flow.title);
    const sorted = steps.every(
      (step, i) =>
        !i || order.indexOf(steps[i - 1].flow) <= order.indexOf(step.flow),
    );
    check("Trang ảnh: các luồng chụp đúng thứ tự khai báo", sorted);
    const day = new Date().toLocaleDateString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    writeTourPage({
      dir: work,
      title,
      lead,
      note: `Chụp tự động ngày ${day} trên môi trường thử. Dữ liệu thử đã hủy sau khi chụp. Bấm vào ảnh để phóng to.`,
      flows: Object.values(flows),
      steps,
      checks,
    });
    const passed = checker.state.failed === 0;
    const out = passed ? target : failed;
    mkdirSync(out, { recursive: true });
    clearOwn(out);
    for (const file of readdirSync(work))
      renameSync(`${work}${file}`, `${out}${file}`);
    rmSync(work, { recursive: true });
    if (passed) clearOwn(failed);
    console.log(
      passed
        ? `Trang ảnh: ${out}index.html (${steps.length} ảnh)`
        : `CHƯA ĐẠT, không gửi trang này: ${out}index.html`,
    );
    console.log(passed ? "ALL PASS" : `FAILED ${checker.state.failed}`);
    return passed ? 0 : 1;
  };

  return { check, shot, shotError, finish };
}
