// E2E bảng kê dòng hàng (tab con "Dòng hàng") trong drawer hóa đơn V2 (/invoices-finance), chỉ đọc: số dòng, thứ tự, tổng,
// cuộn có header dính, trạng thái trống, mobile, tiếng Anh.
// HĐ mẫu mặc định nằm trên erp_demo; DB khác thì đặt E2E_INVOICE_ID, E2E_INVOICE_LARGE_ID, E2E_INVOICE_EMPTY_ID.
// Chạy: bun run e2e:invoice-items
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import { findWorkingMonth } from "./e2e-working-month.mjs";

requireEnv();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const NORMAL =
  process.env.E2E_INVOICE_ID ?? "e3760160-5c54-4f33-ad51-a4832c4fe972";
const LARGE =
  process.env.E2E_INVOICE_LARGE_ID ?? "436e27f7-fba4-4d1a-958c-32cbce543616";
const EMPTY =
  process.env.E2E_INVOICE_EMPTY_ID ?? "d38a958f-243e-48f1-953b-3e66262412aa";

const { state, check } = makeChecker();
const call = apiCall(await apiLogin(ADMIN));
const fetchInvoice = async (id) => {
  const res = await call("GET", `/api/v2/invoices/${id}`);
  if (res.status !== 200) throw new Error(`API hóa đơn ${id}: ${res.status}`);
  return res.body.data ?? res.body;
};
const digits = (text) => (text ?? "").replace(/\D/g, "");
const squash = (text) => (text ?? "").replace(/\s+/g, " ").trim();

const working = await findWorkingMonth(call);
const { browser, page } = await openBrowser({ email: ADMIN });
await working.apply(page);
const drawer = () => page.locator('[role="dialog"]').last();
const table = (name = "Bảng kê chi tiết hàng hóa & dịch vụ") =>
  drawer().getByRole("table", { name, exact: true });

async function openItemsTab(id, tabName = /Dòng hàng/) {
  await page.goto(
    `${WEB}/invoices-finance?overlay=${encodeURIComponent(`invoice:${id}`)}`,
    { waitUntil: "domcontentloaded" },
  );
  const tab = drawer().getByRole("tab", { name: tabName }).first();
  await tab.waitFor({ timeout: 30000 });
  await tab.click();
  return tab;
}

/** Cuộn khung bảng tới đáy rồi đo header, dòng cuối và độ rộng so với khung nhìn. */
const measureAfterScroll = (name) =>
  table(name).evaluate(async (el) => {
    const box = el.parentElement;
    box.scrollTop = box.scrollHeight;
    await new Promise((r) => requestAnimationFrame(() => r()));
    const frame = box.getBoundingClientRect();
    const head = el.querySelector("thead").getBoundingClientRect();
    const last = el
      .querySelector("tbody tr:last-child")
      .getBoundingClientRect();
    return {
      scrolled: box.scrollTop > 0,
      headGap: Math.abs(head.top - frame.top),
      lastVisible: last.bottom <= frame.bottom + 2 && last.top >= frame.top,
      overflowX: box.scrollWidth - box.clientWidth,
      frameInside: frame.left >= 0 && frame.right <= window.innerWidth + 1,
      pageOverflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    };
  });

try {
  // A. Hóa đơn thường: đủ dòng, đúng thứ tự, tổng lấy từ đầu hóa đơn
  const normal = await fetchInvoice(NORMAL);
  const tab = await openItemsTab(NORMAL);
  await table().waitFor({ timeout: 30000 });
  check(
    "A1 nhãn tab kèm số dòng",
    digits(await tab.innerText()) === String(normal.items.length),
    squash(await tab.innerText()),
  );
  const names = () =>
    table()
      .locator("tbody tr td:nth-child(2)")
      .evaluateAll((cells) =>
        cells.map((c) => c.firstElementChild?.textContent ?? ""),
      );
  const expected = normal.items.map((i) => squash(i.description));
  const first = (await names()).map(squash);
  check(
    "A2 đủ dòng, đúng thứ tự lineNo",
    JSON.stringify(first) === JSON.stringify(expected) &&
      normal.items.every((i, idx) => i.lineNo === idx + 1),
    `${first.length} dòng`,
  );
  const total = digits(String(Math.round(Number(normal.totalAmount))));
  check(
    "A3 tổng tiền khớp đầu hóa đơn",
    digits(await drawer().innerText()).includes(total),
    total,
  );
  await page.screenshot({ path: `${SHOTS}invoice-items-desktop.png` });
  await openItemsTab(NORMAL);
  await table().waitFor({ timeout: 30000 });
  check(
    "A4 mở lại vẫn cùng thứ tự",
    JSON.stringify((await names()).map(squash)) === JSON.stringify(expected),
  );

  // B. Hóa đơn nhiều dòng: cuộn được, header đứng yên
  const large = await fetchInvoice(LARGE);
  await openItemsTab(LARGE);
  await table().waitFor({ timeout: 30000 });
  const rows = await table().locator("tbody tr").count();
  check("B1 hiện đủ mọi dòng", rows === large.items.length, `${rows} dòng`);
  const desk = await measureAfterScroll("Bảng kê chi tiết hàng hóa & dịch vụ");
  check(
    "B2 cuộn tới dòng cuối, header vẫn dính đỉnh",
    desk.scrolled && desk.headGap <= 2 && desk.lastVisible,
    JSON.stringify(desk),
  );
  await page.screenshot({ path: `${SHOTS}invoice-items-large.png` });

  // C. Không có dòng: báo trống (trạng thái lỗi do unit test kiểm)
  await openItemsTab(EMPTY);
  await drawer()
    .getByText("Hóa đơn chưa có dòng hàng")
    .waitFor({ timeout: 30000 });
  check("C1 hóa đơn không có dòng hiện thông báo trống", true);

  // D. Mobile: bảng cuộn ngang trong khung, trang không tràn
  await page.setViewportSize({ width: 390, height: 844 });
  await openItemsTab(LARGE);
  await table().waitFor({ timeout: 30000 });
  const mob = await measureAfterScroll("Bảng kê chi tiết hàng hóa & dịch vụ");
  check(
    "D1 mobile: bảng cuộn ngang trong khung, drawer không vỡ",
    mob.overflowX > 0 && mob.frameInside && mob.pageOverflow <= 0,
    JSON.stringify(mob),
  );
  check("D2 mobile: header vẫn dính đỉnh", mob.headGap <= 2 && mob.lastVisible);
  await page.screenshot({ path: `${SHOTS}invoice-items-mobile.png` });
  await page.setViewportSize({ width: 1440, height: 900 });

  // E. Mở từ bảng danh sách: dòng danh sách không kèm items nên drawer phải tự tải
  await page.goto(`${WEB}/invoices-finance`, { waitUntil: "domcontentloaded" });
  await page.getByText("Hóa đơn mua vào", { exact: true }).first().click();
  const listRow = page.locator("table tbody tr").first();
  await listRow.waitFor({ timeout: 30000 });
  const detail = page.waitForResponse(
    (r) =>
      r.request().method() === "GET" &&
      /\/api\/v2\/invoices\/[0-9a-f-]{36}$/.test(r.url()),
    { timeout: 30000 },
  );
  // Ô ngày: ô Số HĐ có nút copy ở giữa
  await listRow.locator("td").nth(2).click();
  const body = await (await detail).json();
  const opened = body.data ?? body;
  await drawer()
    .getByRole("tab", { name: /Dòng hàng/ })
    .first()
    .click();
  await table().waitFor({ timeout: 30000 });
  const listed = await table().locator("tbody tr").count();
  check(
    "E1 mở từ danh sách hiện đủ dòng",
    listed === Math.max(opened.items.length, 1),
    `${listed} dòng, HĐ ${opened.invoiceNo ?? opened.id}`,
  );

  // F. Tiếng Anh: đổi bằng nút ở thanh trạng thái rồi mở lại từ danh sách.
  // Chặn user-preferences để không ghi ngôn ngữ của tài khoản test lên server.
  await page.route(/user-preferences/, (route) =>
    route.request().method() === "GET" ? route.continue() : route.abort(),
  );
  await page.keyboard.press("Escape");
  await page.locator('[role="dialog"]').first().waitFor({ state: "hidden" });
  await page.getByText("VI", { exact: true }).last().click();
  await page
    .getByRole("button", { name: /English/ })
    .last()
    .click();
  await page.keyboard.press("Escape");
  // Ô ngày: ô Số HĐ có nút copy ở giữa
  await listRow.locator("td").nth(2).click();
  await drawer()
    .getByRole("tab", { name: /Line items/ })
    .first()
    .click();
  await table("Goods and services details").waitFor({ timeout: 30000 });
  const heads = (
    await table("Goods and services details").locator("thead").innerText()
  )
    .split(/\s*[\t\n]\s*/)
    .filter(Boolean);
  check(
    "F1 tiếng Anh: tiêu đề cột không còn tiếng Việt",
    heads.includes("Description") && !/[À-ỹ]/.test(heads.join("")),
    heads.join(" | "),
  );
  check(
    "F2 tiếng Anh: dòng tổng là Total",
    /\bTotal\b/.test(
      await table("Goods and services details").locator("tfoot").innerText(),
    ),
  );
  await page.screenshot({ path: `${SHOTS}invoice-items-en.png` });
} catch (e) {
  check("E2E không lỗi bất ngờ", false, e.message);
  await page
    .screenshot({ path: `${SHOTS}invoice-items-fail.png` })
    .catch(() => {});
} finally {
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
