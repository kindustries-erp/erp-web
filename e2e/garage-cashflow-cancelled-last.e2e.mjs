// E2E bảng Thu chi garage (/cashflow-garage?tab=vouchers), KINDU-6829. CHỈ ĐỌC.
// Thứ tự cột, ngày giờ một dòng, phiếu hủy xếp cuối và mờ, tự sắp xếp, độ rộng cột số chứng từ, mobile 390x844.
// Cấu hình cột đã lưu của tài khoản thử được thay bằng bản trống trong lúc chạy, không ghi lên server.
// Biến môi trường: E2E_PASSWORD (bắt buộc). Chạy: bun run e2e:garage-cashflow-cancelled-last
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";

requireEnv();
const ADMIN = "ai-test-admin@example.com";
const BASE = "/api/v2/cashflow-garage/vouchers";
const { check, state } = makeChecker();
const call = apiCall(await apiLogin(ADMIN));
const list = async (params) => {
  const { body } = await call("GET", `${BASE}?${new URLSearchParams(params)}`);
  return body?.items ? body : body.data;
};
const cancelled = (r) => r.status === "CANCELLED";
const sorted = (rows, dir) =>
  rows.every(
    (r, i) =>
      i === 0 ||
      (r.transDate.localeCompare(rows[i - 1].transDate) || 0) * dir >= 0,
  );

// A. API: gộp mọi trang rồi so thứ tự
const first = await list({ page: 1, pageSize: 200 });
const { total } = first.pagination;
const pages = Math.ceil(total / 200);
const rest = await Promise.all(
  Array.from({ length: pages - 1 }, (_, i) =>
    list({ page: i + 2, pageSize: 200 }),
  ),
);
const all = [first, ...rest].flatMap((p) => p.items);
const cut = all.findIndex(cancelled);
check(
  "A1 Phiếu hủy đứng sau mọi phiếu khác, không sót hay trùng dòng",
  cut > 0 &&
    all.slice(cut).every(cancelled) &&
    new Set(all.map((r) => r.id)).size === total,
  `${cut} phiếu còn hiệu lực, ${total - cut} phiếu hủy`,
);
check(
  "A2 Trong từng nhóm, ngày mới nhất ở trên",
  sorted(all.slice(0, cut), -1) && sorted(all.slice(cut), -1),
);
const asc = await list({ page: 1, pageSize: 200, sort: "transDate" });
check("A3 Tự sắp theo Ngày thì theo đúng cột Ngày", sorted(asc.items, 1));

// B. Giao diện
const { browser, page } = await openBrowser({ email: ADMIN });
await page.evaluate(() => {
  for (const key of Object.keys(localStorage))
    if (/preferences|v2.*(column|view)/i.test(key))
      localStorage.removeItem(key);
});
await page.route(
  (url) => url.pathname.startsWith("/api/v2/table-preferences"),
  (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ items: [] }),
    }),
);
const isList = (path) => (r) => new URL(r.url()).pathname === path;
const open = async (url, path) => {
  const done = page.waitForResponse(isList(path), { timeout: 60000 });
  await page.goto(`${WEB}${url}`);
  await done;
};
const header = (name) =>
  page.locator("thead th").filter({ hasText: name }).first();
const width = async (name) =>
  Math.round((await header(name).boundingBox())?.width ?? 0);

/** Gõ vào ô tìm của trang rồi chờ danh sách tải theo từ khóa. */
const openSearch = async (url, path, term) => {
  await open(url, path);
  const done = page.waitForResponse(
    (r) => isList(path)(r) && decodeURIComponent(r.url()).includes(term),
    { timeout: 30000 },
  );
  await page.locator('input[placeholder^="Tìm số"]').first().fill(term);
  await done;
  await page.waitForTimeout(800);
};
/** Cột rộng 220px và không mã nào (tới `maxLength` ký tự) bị cắt bằng dấu ba chấm. */
const checkCodes = async (step, head, pattern, maxLength = 21) => {
  const codes = await page.locator("tbody td").evaluateAll(
    (cells, [re, max]) =>
      cells
        .filter((td) => {
          const text = td.textContent.trim();
          return new RegExp(re).test(text) && text.length <= max;
        })
        .map((td) => ({
          text: td.textContent.trim(),
          size: td.offsetWidth,
          cut: [...td.querySelectorAll(".truncate")].some(
            (el) => el.scrollWidth > el.clientWidth,
          ),
        }))
        .filter((c) => c.size > 0),
    [pattern, maxLength],
  );
  const own = codes.filter((c) => c.size >= 219 && c.size <= 221);
  const cut = own.filter((c) => c.cut);
  const w = await width(head);
  const longest = Math.max(0, ...own.map((c) => c.text.length));
  check(
    `${step}: rộng 220px, hiện đủ chữ`,
    w === 220 && own.length > 0 && cut.length === 0,
    `${w}px, ${own.length} mã, dài nhất ${longest} ký tự, bị cắt ${cut.length}`,
  );
};

await open("/cashflow-garage?tab=vouchers", BASE);
const code = (r) => page.getByText(r.voucherCode, { exact: true }).first();
await code(all[0]).waitFor();
const heads = (await page.locator("thead th").allInnerTexts())
  .map((x) => x.trim().toLowerCase())
  .filter((x) => x && x !== "#");
check(
  "B1 Sau STT là Trạng thái, Mã phiếu, Ngày, Loại",
  ["trạng thái", "mã phiếu", "ngày", "loại"].every((h, i) => heads[i] === h),
  heads.slice(0, 4).join(", "),
);
const dateCell = page
  .locator("tbody tr")
  .first()
  .getByText(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/)
  .first();
const box = await dateCell.boundingBox();
const fits = await dateCell.evaluate(
  (el) =>
    el.scrollWidth <= el.clientWidth + 1 ||
    getComputedStyle(el).display === "inline",
);
check(
  "B2 Ngày và giờ trên một dòng, không bị cắt",
  box && box.height < 24 && fits,
);
await checkCodes("B3 Mã phiếu", /^mã phiếu$/i, "^(P[TC]|DT|MIG|SMK)-");
await openSearch("/cashflow-garage?tab=vouchers", BASE, "DT-GARA");
await checkCodes("B3b Mã 21 ký tự DT-GARA", /^mã phiếu$/i, "^DT-GARA-", 21);
await open("/cashflow-garage?tab=vouchers", BASE);
await code(all[0]).waitFor();
await page.screenshot({ path: `${SHOTS}garage-cashflow-cancelled-first.png` });

const lastButton = page.getByRole("button", { name: /^\d+$/ }).last();
const lastPage = (await lastButton.innerText()).trim();
const loaded = page.waitForResponse(
  (r) =>
    isList(BASE)(r) && new URL(r.url()).searchParams.get("page") === lastPage,
);
await lastButton.click();
await loaded;
await code(all.at(-1)).waitFor();
const opacity = await page
  .locator("tbody tr")
  .filter({ hasText: all.at(-1).voucherCode })
  .first()
  .evaluate((el) => getComputedStyle(el).opacity);
check("B4 Trang cuối là phiếu hủy và mờ 50%", opacity === "0.5", opacity);
await page.screenshot({ path: `${SHOTS}garage-cashflow-cancelled-last.png` });

await open("/cases-garage?tab=cases", "/api/v2/cases-garage");
await header(/^số chứng từ$/i).waitFor();
await checkCodes("C1 Số chứng từ", /^số chứng từ$/i, "^G[RN]-");
await openSearch("/cases-garage?tab=cases", "/api/v2/cases-garage", "-Copy1");
await checkCodes(
  "C1b Mã nhân bản -Copy1",
  /^số chứng từ$/i,
  "^G[RN]-.*-Copy1$",
  21,
);
await page.screenshot({ path: `${SHOTS}garage-cases-code-width.png` });

await page.setViewportSize({ width: 390, height: 844 });
await open("/cashflow-garage?tab=vouchers", BASE);
await code(all[0]).waitFor();
check(
  "D1 Điện thoại: không tràn ngang",
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
);
await page.screenshot({ path: `${SHOTS}garage-cashflow-cancelled-mobile.png` });
await browser.close();
process.exit(state.failed ? 1 : 0);
