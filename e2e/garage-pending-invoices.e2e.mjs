// E2E chờ hóa đơn (KINDU-6240): tab "Chờ hóa đơn" ở trang Công nợ và hai tài khoản treo ở Hồ sơ công ty.
// Có ghi DB: một phiếu dịch vụ thử (muốn xuất hóa đơn, hoàn thành), xóa mềm cuối bài. Hồ sơ công ty chỉ mở, không lưu.
// API phải chạy với GARAGE_INVOICE_ACCRUAL_FROM <= hôm nay. Chỉ dev/demo. Chạy: bun run e2e:garage-pending-invoices
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const { state, check } = makeChecker();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const call = apiCall(await apiLogin(EMAIL));
const CASES = "/api/v2/cases-garage";
const tag = String(Date.now()).slice(-8);
const NAME = `E2E chờ hóa đơn ${tag}`;
const AMOUNT = 1234000;
const seen = (locator) =>
  locator
    .first()
    .waitFor({ timeout: 15000 })
    .then(
      () => true,
      () => false,
    );

const made = (
  await call("POST", CASES, {
    licensePlate: `E2P-${tag.slice(-5)}`,
    customerName: NAME,
    customerPhone: `09${tag}`,
    quote: { wantsInvoice: true },
    services: [
      {
        productTypeCode: "DV",
        productName: "Công thử",
        quantity: 1,
        unitPrice: AMOUNT,
        taxRate: 0,
      },
    ],
  })
).body?.data;
let browser;
try {
  for (const status of ["IN_PROGRESS", "COMPLETED"])
    await call("PATCH", `${CASES}/${made?.id}/status`, { status });
  // Bút toán dựng sau commit: chờ tới khi bảng số dư có khách thử
  let row = null;
  for (let i = 0; i < 20 && !row; i++) {
    const r = await call(
      "GET",
      `/api/v2/invoice-debts-finance/pending-invoices?partner_type=CUSTOMER&search=${encodeURIComponent(NAME)}`,
    );
    row = r.body?.items?.[0] ?? null;
    if (!row) await new Promise((resolve) => setTimeout(resolve, 500));
  }
  check(
    "A1 phiếu hoàn thành có trong số dư chờ hóa đơn",
    row?.balance === AMOUNT,
    JSON.stringify(row),
  );

  const opened = await openBrowser({ email: EMAIL });
  browser = opened.browser;
  const { page } = opened;
  await page.goto(`${WEB}/invoice-debts-finance`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByRole("tab", { name: "Chờ hóa đơn" }).click();
  const panel = page.getByTestId("pending-invoice-panel");
  check(
    "B1 tab Chờ hóa đơn mở ở Hàng mua, có tổng, ẩn bộ lọc công nợ",
    (await seen(page.getByTestId("pending-invoice-total"))) &&
      (await page.getByTestId("invoice-debts-flag-filter").count()) === 0,
  );
  await page.screenshot({ path: `${SHOTS}pending-invoices-purchase.png` });
  await panel.getByRole("tab", { name: "Doanh thu" }).click();
  await page.locator("input[placeholder*='mã số thuế']:visible").fill(NAME);
  check(
    "B2 tab Doanh thu tìm thấy khách kèm số tiền treo",
    (await seen(panel.getByText(NAME))) &&
      (await seen(panel.locator("tbody").getByText("1.234.000"))),
  );
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}pending-invoices-sale.png` });

  await page.getByText(EMAIL.slice(0, 12)).last().click();
  await page.getByText("Hồ sơ công ty", { exact: true }).first().click();
  check(
    "C1 hồ sơ công ty hiện mục Tài khoản chờ hóa đơn",
    await seen(page.getByText("Tài khoản chờ hóa đơn")),
  );
  await page.waitForTimeout(500);
  await page.getByText("Tài khoản chờ hóa đơn").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}company-accrual-accounts.png` });
  // Nút sửa chỉ có khi tài khoản thử được quyền company_profile:update
  const edit = page.getByRole("button", { name: /Chỉnh sửa/ });
  if (await edit.count()) {
    await edit.first().click();
    const purchase = page.getByRole("combobox", {
      name: "Hàng mua chờ hóa đơn",
    });
    await purchase.click();
    await page.keyboard.type("335");
    check(
      "C2 ô chọn liệt kê tài khoản gốc 335",
      await seen(page.getByRole("option", { name: /335 —/ })),
    );
  } else {
    console.log("SKIP  C2 tài khoản thử không có quyền sửa hồ sơ công ty");
  }
} finally {
  await browser?.close();
  if (made?.id) await call("DELETE", `${CASES}/${made.id}`);
  if (made?.customerId)
    await call("DELETE", `/api/v2/customers-garage/${made.customerId}`);
}
process.exit(state.failed ? 1 : 0);
