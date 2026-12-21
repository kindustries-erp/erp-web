// E2E hóa đơn nháp Viettel trên /cases-garage (không gọi Viettel: chỉ mở hộp, xác nhận rồi bấm Hủy).
// A. Menu dòng: phiếu Kết thúc có "Xuất hóa đơn" có mục "Tạo hóa đơn nháp", mở hộp có bên Khách hàng "Chưa tạo";
//    bấm Tạo nháp thì hỏi xác nhận, bấm Hủy thì không gửi POST tạo nháp. Phiếu Đang làm không có mục này.
// B. Drawer chi tiết: phiếu Kết thúc có khối "Hóa đơn nháp Viettel" trong vùng Xuất hóa đơn & Bảo hiểm.
// Dữ liệu tạo qua API rồi xóa mềm. Chạy: bun run e2e:garage-case-einvoice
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
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const { state, check } = makeChecker();
const call = apiCall(await apiLogin(EMAIL));
const tag = Date.now() % 100000;
const CASES = "/api/v2/cases-garage";
const created = [];

async function createCase(suffix, complete) {
  const r = await call("POST", CASES, {
    licensePlate: `EIV${suffix}-${tag}`,
    customerName: `E2E HĐ nháp ${suffix}`,
    customerPhone: `09${String(Date.now() + suffix.length).slice(-8)}`,
    services: [
      {
        productTypeCode: "DV",
        productName: "Công sơn cản",
        quantity: 1,
        unitPrice: 1000000,
        taxRate: 8,
      },
    ],
    quote: { wantsInvoice: true },
  });
  const c = r.body?.data ?? r.body;
  if (c?.id) created.push(c);
  if (complete)
    for (const status of ["IN_PROGRESS", "COMPLETED"])
      await call("PATCH", `${CASES}/${c.id}/status`, { status });
  return c;
}

const done = await createCase("K", true);
const open = await createCase("D", false);
check("S0 tạo phiếu Kết thúc và Đang làm", Boolean(done?.id && open?.id));

const { browser, page } = await openBrowser({ email: EMAIL });
const createPosts = [];
page.on("request", (r) => {
  if (r.method() === "POST" && /\/einvoice-drafts$/.test(r.url()))
    createPosts.push(r.url());
});

async function openRowMenu(caseCode, item) {
  const search = page
    .locator('input[type="search"]:visible, input[placeholder*="Tìm"]:visible')
    .first();
  await search.fill(caseCode);
  const row = page.locator("tbody tr", { hasText: caseCode }).first();
  await row.waitFor({ timeout: 30000 });
  await page.waitForFunction(
    () => document.querySelectorAll("tbody tr").length <= 3,
    null,
    { timeout: 15000 },
  );
  await page.waitForTimeout(800);
  await row.locator("td").nth(2).click({ button: "right" });
  await page
    .getByRole("menuitem", { name: "Xem chi tiết", exact: true })
    .first()
    .waitFor({ timeout: 8000 });
  return page.getByRole("menuitem", { name: item, exact: true });
}

try {
  // ---------- A. Menu dòng ----------
  await page.goto(`${WEB}/cases-garage?tab=cases`, {
    waitUntil: "domcontentloaded",
  });
  const openItem = await openRowMenu(open.caseCode, "Tạo hóa đơn nháp");
  check(
    "A1 phiếu Đang làm không có mục Tạo hóa đơn nháp",
    (await openItem.count()) === 0,
  );
  await page.keyboard.press("Escape");

  const doneItem = await openRowMenu(done.caseCode, "Tạo hóa đơn nháp");
  check(
    "A2 phiếu Kết thúc có mục Tạo hóa đơn nháp",
    (await doneItem.count()) > 0,
  );
  await page.screenshot({ path: SHOTS + "einvoice-row-menu.png" });
  await doneItem.first().click();
  const panel = page.getByTestId("garage-case-einvoice-panel");
  await panel.waitFor({ timeout: 20000 });
  const customer = page.getByTestId("einvoice-row-CUSTOMER");
  await customer.waitFor({ timeout: 20000 });
  check(
    "A3 hộp có bên Khách hàng chưa tạo nháp",
    (await customer.innerText()).includes("Chưa tạo"),
  );
  check(
    "A4 xe thường không có bên Bảo hiểm",
    (await page.getByTestId("einvoice-row-INSURER").count()) === 0,
  );
  await page.screenshot({ path: SHOTS + "einvoice-modal.png" });
  await customer.getByRole("button", { name: "Tạo nháp", exact: true }).click();
  const cancel = page.getByRole("button", { name: "Hủy", exact: true }).last();
  await cancel.waitFor({ timeout: 10000 });
  check("A5 bấm Tạo nháp thì hỏi xác nhận", true);
  await page.screenshot({ path: SHOTS + "einvoice-confirm.png" });
  await cancel.click();
  await page.waitForTimeout(800);
  check(
    "A6 bấm Hủy thì không gửi POST tạo nháp",
    createPosts.length === 0,
    `${createPosts.length}`,
  );
  await page.keyboard.press("Escape");

  // ---------- B. Drawer chi tiết ----------
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${done.id}`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .getByTestId("garage-case-einvoice-panel")
    .waitFor({ timeout: 40000 });
  check("B1 drawer phiếu Kết thúc có khối Hóa đơn nháp Viettel", true);
  await page.screenshot({ path: SHOTS + "einvoice-drawer.png" });
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page.screenshot({ path: SHOTS + "einvoice-error.png" }).catch(() => {});
} finally {
  await browser.close();
  for (const c of created) {
    const r = await call("DELETE", `${CASES}/${c.id}`);
    check(
      `dọn phiếu ${c.caseCode}`,
      [200, 204].includes(r.status),
      `${r.status}`,
    );
    if (c.customerId)
      await call("DELETE", `/api/v2/customers-garage/${c.customerId}`);
  }
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
