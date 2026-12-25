// E2E bảng hóa đơn V2 (/invoices-v2): số - ký hiệu và đối tác - MST cùng hàng, nút copy, cột "PDF gốc"
// (pdfStatus), popover "Bộ lọc" lưu ở ?in.status= / ?out.status=. Chỉ đọc. Chỉ demo/dev, KHÔNG production.
// Chạy: E2E_API_URL=... E2E_WEB_URL=... bun run e2e:invoice-pdf-source
import {
  SHOTS,
  WEB,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const { state, check } = makeChecker();
const { browser, page } = await openBrowser({
  email: process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com",
});
await page
  .context()
  .grantPermissions(["clipboard-read", "clipboard-write"], { origin: WEB });
const lists = [];
page.on("response", async (r) => {
  if (r.request().method() !== "GET" || !/\/api\/v2\/invoices\?/.test(r.url()))
    return;
  const body = await r.json().catch(() => null);
  lists.push({ url: decodeURIComponent(r.url()), status: r.status(), body });
});
const param = (key) => new URL(page.url()).searchParams.get(key);
const rows = () => page.locator("table tbody tr").filter({ hasText: /\d/ });
const settle = async () => {
  // Trang có SSE nên không dùng networkidle: chờ danh sách ngừng nhận phản hồi mới
  let seen = -1;
  while (seen !== lists.length) {
    seen = lists.length;
    await page.waitForTimeout(1200);
  }
};
const trigger = () =>
  page
    .locator('button[aria-haspopup="dialog"][aria-label*="hế độ xem"]')
    .first();
const pick = async (label) => {
  await trigger().click();
  await page
    .getByRole("listbox", { name: "Bộ lọc" })
    .getByText(label, { exact: true })
    .click();
  await settle();
};
const itemsOf = (entry) => entry?.body?.items ?? entry?.body?.data?.items ?? [];

try {
  await page.goto(`${WEB}/invoices-v2?tab=in&in.size=50`, {
    waitUntil: "domcontentloaded",
  });
  await rows().first().waitFor({ timeout: 40000 });
  await settle();

  const sameLine = async (a, b) => {
    const [x, y] = [await a.boundingBox(), await b.boundingBox()];
    return Boolean(
      x && y && Math.abs(x.y + x.height / 2 - y.y - y.height / 2) < 4,
    );
  };
  const row = rows()
    .filter({ has: page.getByLabel("Copy MST") })
    .first();
  check(
    "C1 số và ký hiệu cùng hàng",
    await sameLine(
      row.getByLabel("Copy Số HĐ"),
      row.getByLabel("Copy Ký hiệu"),
    ),
  );
  check(
    "C2 đối tác và MST cùng hàng",
    await sameLine(
      row.getByLabel("Copy tên đối tác"),
      row.getByLabel("Copy MST"),
    ),
  );

  const first = itemsOf(lists.at(-1));
  await row.hover();
  await page.screenshot({ path: SHOTS + "invoices-table.png" });
  for (const [label, key] of [
    ["Copy tên đối tác", "sellerName"],
    ["Copy MST", "sellerTaxCode"],
  ]) {
    await page.evaluate(() => navigator.clipboard.writeText(""));
    await row.getByLabel(label).click();
    let text = "";
    for (let i = 0; i < 20 && !text; i++) {
      await page.waitForTimeout(100);
      text = await page.evaluate(() => navigator.clipboard.readText());
    }
    check(
      `C3 ${label}`,
      Boolean(text) && first.some((i) => i[key]?.trim() === text),
      text,
    );
  }
  check("C4 bấm copy không mở hóa đơn", !param("overlay"));
  check(
    "C5 chế độ Tổng quan có cột PDF gốc",
    (await page.getByText("PDF gốc", { exact: true }).count()) > 0,
  );

  for (const [label, key, allowed] of [
    ["Chưa có PDF gốc", "pdf-missing", ["MISSING", "FAILED"]],
    ["Đã có PDF gốc", "pdf-available", ["AVAILABLE"]],
  ]) {
    await pick(label);
    const items = itemsOf(lists.at(-1));
    check(`C6 URL giữ mục ${key}`, param("in.status") === key, page.url());
    check(`C6 ${key} giữ cỡ trang`, param("in.size") === "50");
    check(
      `C6 ${key} trả đúng trạng thái`,
      items.length > 0 && items.every((i) => allowed.includes(i.pdfStatus)),
      `${items.length} dòng`,
    );
  }
  await trigger().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOTS + "invoices-filter-popover.png" });
  await page.keyboard.press("Escape");

  await page.reload({ waitUntil: "domcontentloaded" });
  await rows().first().waitFor({ timeout: 40000 });
  await settle();
  check(
    "C7 tải lại vẫn lọc",
    param("in.status") === "pdf-available" &&
      lists.at(-1).url.includes('"pdfStatus":["AVAILABLE"]'),
  );

  await page.getByText("Hóa đơn bán ra", { exact: true }).first().click();
  await settle();
  check(
    "C8 bán ra không dính bộ lọc mua vào",
    param("tab") === "out" && !param("out.status") && !param("in.status"),
    page.url(),
  );
  await page.getByText("Hóa đơn mua vào", { exact: true }).first().click();
  await settle();
  check("C9 quay lại mua vào vẫn giữ", param("in.status") === "pdf-available");
  await pick("Tất cả");
  check("C10 Tất cả thì URL gọn", !param("in.status"), page.url());

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "domcontentloaded" });
  const card = page.getByLabel("Copy MST").first();
  await card.waitFor({ timeout: 40000 });
  await settle();
  await page.screenshot({ path: SHOTS + "invoices-mobile.png" });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check(
    "C11 mobile hiện thẻ hóa đơn, không tràn ngang",
    overflow <= 0,
    overflow,
  );
  check(
    "C12 API không lỗi",
    lists.every((l) => l.status === 200),
  );
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page.screenshot({ path: SHOTS + "invoices-error.png" }).catch(() => {});
} finally {
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
