// E2E Chặng B `garage-stock-flow`: kho hóa đơn garage trên trang Tồn kho Garage.
// API phải chạy với `GARAGE_INVOICE_STOCK_FROM` đã đặt (ngày <= hôm nay).
// A. Tab "Ghép dòng hóa đơn": hóa đơn đã có một dòng ghép thì dòng còn lại hiện ở danh sách chờ;
//    bấm số hóa đơn mở modal ghép, nhập mã hàng, bấm Ghép: dòng vào sổ kho hóa đơn.
// B. Tab "Kho hóa đơn": mã hàng có tồn hóa đơn, mở thẻ kho thấy số hóa đơn.
// C. Đổi phạm vi sang "Mọi hóa đơn"; bỏ qua một dòng qua menu dòng (có xác nhận).
// Cấu hình: E2E_WEB_URL, E2E_API_URL (mặc định suy từ PORT API, xem e2e-ports.mjs), E2E_PASSWORD (bắt buộc),
//   E2E_ADMIN_EMAIL (mặc định ai-test-admin@example.com), E2E_CHROME_PATH.
// Ghi DB (không chạy trên production): 1 mã hàng, 1 hóa đơn mua 2 dòng, liên kết dòng và 2 tên đã học.
// Dọn ở finally: xóa mềm hóa đơn rồi quét lại (sổ kho hóa đơn đảo về 0), xóa mềm mã hàng.
// Chạy: bun run e2e:garage-invoice-stock
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import { tidy } from "./garage-stock-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const { state, check } = makeChecker();
const tag = String(Date.now()).slice(-8);
const ITEM = `E2EIV-${tag}`;
const INVOICE_NO = `E2EIV${tag}`;
const LINE_1 = `E2E hóa đơn dòng một ${tag}`;
const LINE_2 = `E2E hóa đơn dòng hai ${tag}`;
const LEDGER = "/api/v2/inventory-movements-garage-invoice-ledger";
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
let keySeq = 0;
const rawCall = apiCall(await apiLogin(EMAIL));
const call = async (method, path, body) => {
  const r = await rawCall(method, path, body, {
    "idempotency-key": `e2e-invstock-${tag}-${++keySeq}`,
  });
  return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
};
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
async function poll(read, done, tries = 20) {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
}
const line = (description, quantity, unitPrice) => ({
  description,
  unit: "Cái",
  quantity,
  unitPrice,
  preVatAmount: quantity * unitPrice,
  vatRate: 10,
  vatAmount: quantity * unitPrice * 0.1,
  totalAmount: quantity * unitPrice * 1.1,
});
const links = async () =>
  (
    await call(
      "GET",
      `${LEDGER}/links?scope=all&pageSize=50&search=${encodeURIComponent(INVOICE_NO)}`,
    )
  ).d?.items ?? [];
const linkOf = async (lineNo) =>
  (await links()).find((l) => l.lineNo === lineNo) ?? null;

let itemId = null;
let invoiceId = null;

const { browser, page } = await openBrowser({ email: EMAIL });
const tab = (name) => page.getByRole("tab", { name: new RegExp(name) });
const rowOf = (text) =>
  page.locator("table tbody tr:visible").filter({ hasText: text }).first();
/** Ô tìm kiếm của tab đang mở (tab khác vẫn giữ ô của mình nhưng ẩn); ô có thể nằm sau nút kính lúp */
const search = async (text) => {
  const box = page.locator("input[placeholder^='Tìm kiếm']:visible");
  if (!(await seen(box, 3000)))
    await page
      .getByRole("button", { name: /Tìm kiếm/ })
      .locator("visible=true")
      .first()
      .click();
  await box.first().fill(text);
};
const openLinksTab = async () => {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Ghép dòng hóa đơn").first().waitFor({ timeout: 40000 });
  await tab("Ghép dòng hóa đơn").first().click();
};

try {
  // ---------- Dữ liệu nền qua API ----------
  const item = await call("POST", "/api/v2/items-garage", {
    itemCode: ITEM,
    itemName: `E2E kho hóa đơn ${tag}`,
    unit: "Cái",
    itemType: "PT",
  });
  itemId = item.d?.id ?? null;
  const invoice = await call("POST", "/api/v2/invoices", {
    invoiceNo: INVOICE_NO,
    serialNo: "K26E2E",
    invoiceDate: today,
    direction: "IN",
    sellerName: "E2E NCC",
    buyerName: "E2E Garage",
    preVatAmount: 650000,
    vatAmount: 65000,
    totalAmount: 715000,
    notes: `e2e garage-invoice-stock ${tag}`,
    items: [line(LINE_1, 5, 100000), line(LINE_2, 3, 50000)],
  });
  invoiceId = invoice.d?.id ?? null;
  const first = await linkOf(1);
  const matched = first
    ? await call("PATCH", `${LEDGER}/links/${first.id}`, { itemCode: ITEM })
    : null;
  check(
    "0 dữ liệu nền: mã hàng, hóa đơn mua 2 dòng, dòng 1 đã ghép qua API",
    itemId && invoiceId && matched?.ok,
    `${item.status}/${invoice.status}/${matched?.status}`,
  );
  if (!invoiceId) throw new Error("không tạo được hóa đơn thử");

  // ---------- A. Ghép tay trên tab Ghép dòng hóa đơn ----------
  await openLinksTab();
  check(
    "A1 trang Tồn kho Garage có tab Kho hóa đơn và Ghép dòng hóa đơn",
    (await tab("Kho hóa đơn").count()) > 0,
  );
  check(
    "A2 dòng 2 của hóa đơn đã ghép hiện ở danh sách chờ",
    await seen(rowOf(LINE_2), 30000),
  );
  await page.screenshot({ path: SHOTS + "gis-pending-list.png" });
  check(
    "A3 dòng 1 đã ghi sổ không nằm trong danh sách chờ",
    (await rowOf(LINE_1).count()) === 0,
  );
  await rowOf(LINE_2).getByText(INVOICE_NO, { exact: true }).first().click();
  const codeInput = page.getByLabel("Mã hàng trong danh mục");
  check("A4 bấm số hóa đơn mở modal ghép mã hàng", await seen(codeInput));
  await codeInput.first().fill(ITEM);
  await page.screenshot({ path: SHOTS + "gis-match-modal.png" });
  await page.getByRole("button", { name: "Ghép", exact: true }).click();
  const second = await poll(
    () => linkOf(2),
    (l) => l?.status === "POSTED",
  );
  check(
    "A5 bấm Ghép: dòng 2 ghi sổ kho hóa đơn, ghép tay đúng mã",
    second?.status === "POSTED" &&
      second.matchedBy === "MANUAL" &&
      second.itemCode === ITEM,
    JSON.stringify(second),
  );
  await rowOf(LINE_2)
    .waitFor({ state: "detached", timeout: 15000 })
    .catch(() => {});
  check(
    "A6 ghép xong: dòng rời danh sách chờ",
    (await rowOf(LINE_2).count()) === 0,
  );

  // ---------- B. Tab Kho hóa đơn và thẻ kho ----------
  await tab("Kho hóa đơn").first().click();
  await search(ITEM);
  check(
    "B1 tab Kho hóa đơn có mã hàng vừa ghép",
    await seen(rowOf(ITEM), 30000),
  );
  const balance = (
    await call(
      "GET",
      `${LEDGER}/balances?pageSize=20&search=${encodeURIComponent(ITEM)}`,
    )
  ).d?.items?.find((i) => i.itemCode === ITEM);
  check(
    "B2 tồn hóa đơn 8, tồn thật 0",
    Number(balance?.qtyOnHand) === 8 && balance?.realQtyOnHand === 0,
    JSON.stringify(balance),
  );
  await page.screenshot({ path: SHOTS + "gis-invoice-stock.png" });
  await rowOf(ITEM).hover();
  await rowOf(ITEM)
    .getByRole("button", { name: "Xem chi tiết" })
    .first()
    .click();
  check(
    "B3 thẻ kho hóa đơn hiện số hóa đơn",
    (await seen(page.getByText("Lịch sử xuất nhập kho", { exact: true }))) &&
      (await seen(page.getByText(INVOICE_NO).first(), 20000)),
  );
  await page.screenshot({ path: SHOTS + "gis-ledger.png" });
  await page.keyboard.press("Escape");

  // ---------- C. Phạm vi mọi hóa đơn và bỏ qua dòng ----------
  const reset = await call("PATCH", `${LEDGER}/links/${second.id}`, {
    ignored: false,
  });
  check("C1 đưa dòng 2 về chờ ghép qua API", reset.ok, `${reset.status}`);
  await openLinksTab();
  await seen(rowOf(LINE_2), 30000);
  await page.getByText("Hóa đơn đã ghép", { exact: true }).first().click();
  const allScope = page.getByText("Mọi hóa đơn", { exact: true });
  if (await seen(allScope, 5000)) await allScope.last().click();
  await search(INVOICE_NO);
  check(
    "C2 phạm vi Mọi hóa đơn vẫn tìm thấy dòng chờ theo số hóa đơn",
    await seen(rowOf(LINE_2), 30000),
  );
  await rowOf(LINE_2).hover();
  const direct = rowOf(LINE_2).getByRole("button", {
    name: "Bỏ qua dòng",
    exact: true,
  });
  if (await direct.count()) await direct.first().click();
  else {
    await rowOf(LINE_2).getByRole("button").last().click();
    await page.getByText("Bỏ qua dòng", { exact: true }).last().click();
  }
  check(
    "C3 bỏ qua dòng có hộp xác nhận",
    await seen(page.getByText("Bỏ qua dòng hóa đơn?", { exact: true }), 8000),
  );
  await page.screenshot({ path: SHOTS + "gis-ignore-confirm.png" });
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  const ignored = await poll(
    () => linkOf(2),
    (l) => l?.status === "IGNORED",
  );
  check(
    "C4 xác nhận: dòng 2 sang Bỏ qua, gỡ mã hàng",
    ignored?.status === "IGNORED" && !ignored.itemCode,
    JSON.stringify(ignored),
  );
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page.screenshot({ path: SHOTS + "gis-error.png" }).catch(() => {});
} finally {
  await browser.close();
  await tidy({ call, check }, [
    ...(invoiceId
      ? [
          ["hóa đơn", "DELETE", `/api/v2/invoices/${invoiceId}`],
          [
            "quét lại",
            "POST",
            `${LEDGER}/links/rescan`,
            { dateFrom: today, dateTo: today },
          ],
        ]
      : []),
    ...(itemId
      ? [["mã hàng", "DELETE", `/api/v2/items-garage/${itemId}`]]
      : []),
  ]);
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
