// E2E hóa đơn nháp Viettel trên /cases-garage (không gọi Viettel: chỉ mở hộp, xác nhận rồi bấm Hủy).
// A. Menu dòng: phiếu có "Xuất hóa đơn" (Đang làm hay Kết thúc) có mục "Tạo hóa đơn nháp", mở hộp có bên Khách hàng "Chưa tạo";
//    bấm Tạo nháp thì hỏi xác nhận, bấm Hủy thì không gửi POST tạo nháp. Phiếu không xuất hóa đơn không có mục này.
// B. Drawer chi tiết: phiếu Kết thúc có khối "Hóa đơn nháp Viettel" trong vùng Xuất hóa đơn & Bảo hiểm.
// C. Xe bảo hiểm: hộp có cả hai bên, hiện người mua và số tiền sẽ xuất (BH 1.404.000, khách 540.000).
// D. Danh sách: cột "HĐ Viettel" có link mở SInvoice ở tab mới, bấm không mở chi tiết phiếu; lọc cột theo bên đã xuất
//    (dùng phiếu đã có nháp trên staging, chỉ đọc; không có thì bỏ qua).
// E. Tick "Xuất hóa đơn" trên phiếu chưa có thuế: bắt nhập thuế suất, áp mọi dòng, dòng thêm sau tự lấy, thiếu thì chặn lưu.
// Dữ liệu tạo qua API rồi xóa mềm. Chạy: bun run e2e:garage-case-einvoice
import { mkdirSync, readdirSync, rmSync } from "node:fs";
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

// Ảnh cho hướng dẫn sử dụng: mỗi chủ đề một thư mục, tên file tự đánh số, xóa ảnh cũ mỗi lần chạy.
const LIST_GUIDE = "case-einvoice-list-guide";
const TAX_GUIDE = "case-invoice-tax-guide";
const guideNo = {};
async function guideShot(page, name, topic = LIST_GUIDE) {
  const dir = `${SHOTS}${topic}/`;
  if (!guideNo[topic]) {
    guideNo[topic] = 0;
    mkdirSync(dir, { recursive: true });
    for (const f of readdirSync(dir)) if (f.endsWith(".png")) rmSync(dir + f);
  }
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    for (const tip of document.querySelectorAll("[role='tooltip']")) {
      const box = tip.closest("[data-radix-popper-content-wrapper]");
      if (box) box.style.visibility = "hidden";
    }
  });
  // Danh sách dùng phiếu có sẵn trên staging nên che cột có thông tin khách; phiếu E2E thì không cần.
  const headers =
    topic === LIST_GUIDE ? await page.locator("thead th").allInnerTexts() : [];
  const mask = headers.flatMap((h, i) =>
    /khách|tên in|biển số|sđt|điện thoại/i.test(h)
      ? [page.locator(`tbody td:nth-child(${i + 1})`)]
      : [],
  );
  await page.screenshot({
    path: `${dir}${String(++guideNo[topic]).padStart(2, "0")}-${name}.png`,
    mask,
    maskColor: "#e2e8f0",
  });
}

async function createCase(suffix, complete, extra = {}) {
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
    ...extra,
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
const line = (productName, unitPrice) => ({
  productTypeCode: "DV",
  productName,
  unitName: "Công",
  quantity: 1,
  unitPrice,
  taxRate: 8,
});
const insured = await createCase("B", true, {
  payerName: "Công ty Bảo hiểm E2E - Chi nhánh Sài Gòn",
  insurerTaxCode: "0100110768",
  insurerAddress: "Lầu 6, 44 Bạch Đằng 2, Phường Tân Sơn Hòa, TP Hồ Chí Minh",
  services: [
    line("Sơn cửa trước trái", 800000),
    line("Sơn cửa sau trái", 800000),
    line("Sơn cản sau trái", 400000),
  ],
  quote: {
    wantsInvoice: true,
    isInsuranceVehicle: true,
    discountRate: 10,
    deductibleAmount: 500000,
  },
});
const untaxed = await createCase("T", false, {
  services: [1, 2].map((i) => ({
    productTypeCode: "DV",
    productName: `Dịch vụ thử ${i}`,
    quantity: 1,
    unitPrice: 1000000 * i,
  })),
  quote: { wantsInvoice: false },
});
check(
  "S0 tạo phiếu Kết thúc, Đang làm, bảo hiểm và chưa có thuế",
  Boolean(done?.id && open?.id && insured?.id && untaxed?.id),
);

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
  await page.goto(`${WEB}/cases-garage?tab=cases&cases.page=1`, {
    waitUntil: "domcontentloaded",
  });
  const openItem = await openRowMenu(open.caseCode, "Tạo hóa đơn nháp");
  check(
    "A1 phiếu Đang làm có mục Tạo hóa đơn nháp",
    (await openItem.count()) > 0,
  );
  await page.keyboard.press("Escape");
  const untaxedItem = await openRowMenu(untaxed.caseCode, "Tạo hóa đơn nháp");
  check(
    "A1b phiếu không xuất hóa đơn thì không có mục",
    (await untaxedItem.count()) === 0,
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

  // ---------- C. Xe bảo hiểm ----------
  const insuredItem = await openRowMenu(insured.caseCode, "Tạo hóa đơn nháp");
  await insuredItem.first().click();
  const insurerCard = page.getByTestId("einvoice-row-INSURER");
  await insurerCard.waitFor({ timeout: 20000 });
  const insurerText = await insurerCard.innerText();
  const customerText = await page
    .getByTestId("einvoice-row-CUSTOMER")
    .innerText();
  check(
    "C1 thẻ Bảo hiểm có người mua, MST, tổng 1.404.000 và phần giảm trừ",
    ["Bảo hiểm E2E", "0100110768", "1.404.000", "giảm trừ"].every((x) =>
      insurerText.includes(x),
    ),
    insurerText,
  );
  check(
    "C2 thẻ Khách hàng có tổng 540.000",
    customerText.includes("540.000"),
    customerText,
  );
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOTS + "einvoice-insured-modal.png" });
  await page.keyboard.press("Escape");

  // ---------- B. Drawer chi tiết ----------
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${done.id}`, {
    waitUntil: "domcontentloaded",
  });
  // Phần xuất hóa đơn luôn thu gọn khi mở phiếu: bấm mở mới thấy khối hóa đơn nháp.
  const invoiceToggle = page
    .locator('[data-section-key="insurance"]')
    .getByTestId("drawer-section-toggle-btn")
    .first();
  await invoiceToggle.waitFor({ timeout: 40000 });
  await invoiceToggle.click();
  await page.getByTestId("garage-case-einvoice-panel").waitFor();
  check("B1 drawer phiếu Kết thúc có khối Hóa đơn nháp Viettel", true);
  await page.screenshot({ path: SHOTS + "einvoice-drawer.png" });

  // ---------- D. Cột HĐ Viettel ----------
  const exported = await call(
    "GET",
    `${CASES}?pageSize=1&caseSource=REGULAR&column_filters=${encodeURIComponent('{"einvoices":["INSURER"]}')}`,
  );
  const sample = (exported.body?.data ?? exported.body)?.items?.[0];
  if (!sample) console.log("SKIP  D: chưa có phiếu nào xuất cho bảo hiểm");
  else {
    // Không tải trang Viettel thật.
    await page
      .context()
      .route("https://vinvoice.viettel.vn/**", (r) =>
        r.fulfill({ contentType: "text/html", body: "SInvoice" }),
      );
    await page.goto(`${WEB}/cases-garage?tab=cases&cases.page=1`, {
      waitUntil: "domcontentloaded",
    });
    const search = page
      .locator(
        'input[type="search"]:visible, input[placeholder*="Tìm"]:visible',
      )
      .first();
    await search.fill(sample.caseCode);
    const row = page.locator("tbody tr", { hasText: sample.caseCode }).first();
    const link = row.getByRole("link", { name: /^BH · / });
    await link.waitFor({ timeout: 20000 });
    const expected = sample.einvoices.find((x) => x.buyerRole === "INSURER");
    check(
      "D1 dòng có link BH đúng hóa đơn trên SInvoice",
      (await link.getAttribute("href")) === expected.url,
      expected.url,
    );
    await page.waitForFunction(
      () => document.querySelectorAll("tbody tr").length <= 3,
      null,
      { timeout: 15000 },
    );
    await link.scrollIntoViewIfNeeded();
    await guideShot(page, "cot-hd-viettel");
    const [popup] = await Promise.all([
      page.waitForEvent("popup", { timeout: 10000 }),
      link.click(),
    ]);
    check(
      "D2 bấm mở SInvoice ở tab mới, không mở chi tiết phiếu",
      popup.url().startsWith("https://vinvoice.viettel.vn/") &&
        !page.url().includes("open="),
      popup.url(),
    );
    await popup.close();

    await search.fill("");
    const header = page.locator("thead th", { hasText: "HĐ Viettel" }).first();
    await header.scrollIntoViewIfNeeded();
    const openFilter = async () => {
      await header.hover();
      // Nút cuối tiêu đề là "Xóa lọc" khi cột đang lọc, nên chọn đúng nút mở menu.
      await header.locator("button[data-active]").click();
    };
    await openFilter();
    const option = page.getByText("Đã xuất cho bảo hiểm", { exact: true });
    await option.first().waitFor({ timeout: 10000 });
    const filtered = page.waitForResponse(
      (r) =>
        r.url().includes("/cases-garage?") &&
        decodeURIComponent(r.url()).includes('"einvoices":["INSURER"]'),
      { timeout: 15000 },
    );
    await option.first().click();
    const apply = page.getByRole("button", { name: /^Áp dụng/ });
    if (await apply.count()) await apply.last().click();
    const body = await (await filtered).json();
    const rows = (body.data ?? body).items;
    check(
      "D3 lọc Đã xuất cho bảo hiểm: mọi phiếu trả về đều có hóa đơn BH",
      rows.length > 0 &&
        rows.every((c) => c.einvoices.some((x) => x.buyerRole === "INSURER")),
      `${rows.length} phiếu`,
    );
    await page.waitForFunction(
      (n) => document.querySelectorAll("tbody tr").length <= n + 2,
      rows.length,
      { timeout: 15000 },
    );
    await openFilter();
    await option.first().waitFor({ timeout: 10000 });
    await guideShot(page, "bo-loc");
    await page.keyboard.press("Escape");
    await guideShot(page, "ket-qua-loc");
  }

  // ---------- E. Bật Xuất hóa đơn phải nhập thuế suất ----------
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${untaxed.id}`, {
    waitUntil: "domcontentloaded",
  });
  const drawer = page
    .getByRole("dialog")
    .filter({ has: page.getByTestId("garage-case-entry-view") });
  await drawer.waitFor({ timeout: 40000 });
  await drawer
    .locator("button", { hasText: /^Chỉnh sửa$/ })
    .first()
    .click();
  const tick = drawer.getByRole("checkbox", { name: "Xuất hóa đơn" });
  await tick.waitFor({ timeout: 15000 });
  const taxModal = page
    .getByRole("dialog")
    .filter({ has: page.getByTestId("garage-case-invoice-tax-modal") })
    .last();
  const applyTax = taxModal.getByRole("button", { name: "Áp dụng tất cả" });
  await tick.click();
  await applyTax.waitFor({ timeout: 10000 });
  check(
    "E1 tick Xuất hóa đơn thì hỏi thuế suất, để trống không áp được",
    await applyTax.isDisabled(),
  );
  await taxModal.getByRole("button", { name: "Hủy", exact: true }).click();
  await applyTax.waitFor({ state: "detached", timeout: 5000 });
  check("E2 Hủy thì không bật", !(await tick.isChecked()));

  await tick.click();
  await taxModal.getByRole("button", { name: "8%", exact: true }).click();
  const totals = await taxModal.innerText();
  check(
    "E3 hiện tổng trước và sau thuế",
    totals.includes("3.000.000 → 3.240.000"),
    totals,
  );
  await guideShot(page, "nhap-thue-suat", TAX_GUIDE);
  await applyTax.click();
  const rates = drawer
    .getByTestId("garage-case-entry-lines")
    .getByLabel(/^Thuế suất \d+$/);
  await rates.first().waitFor({ timeout: 10000 });
  await tick.scrollIntoViewIfNeeded();
  const rateValues = () =>
    rates.evaluateAll((inputs) => inputs.map((x) => x.value).join());
  check(
    "E4 áp 8% cho mọi dòng và bật Xuất hóa đơn",
    (await tick.isChecked()) && (await rateValues()) === "8,8",
    await rateValues(),
  );
  await guideShot(page, "da-ap-dung", TAX_GUIDE);
  await drawer.getByRole("button", { name: "Thêm dòng", exact: true }).click();
  await page.waitForTimeout(300);
  check(
    "E5 dòng thêm sau tự lấy 8%",
    (await rateValues()) === "8,8,8",
    await rateValues(),
  );

  let caseWrites = 0;
  page.on("request", (r) => {
    if (r.method() !== "GET" && r.url().includes(untaxed.id)) caseWrites++;
  });
  await rates.nth(1).fill("");
  await rates.nth(1).blur();
  const saveBtn = drawer
    .locator("button", { hasText: /^Lưu thay đổi$/ })
    .first();
  await saveBtn.click();
  const taxError = drawer.getByText(/phải có thuế suất lớn hơn 0.*\(2\)/);
  await taxError.waitFor({ timeout: 10000 });
  check(
    "E6 dòng thiếu thuế: báo đỏ dòng 2, không gửi lưu",
    caseWrites === 0 &&
      (await rates.nth(1).getAttribute("aria-invalid")) === "true",
    `${caseWrites}`,
  );
  await taxError.scrollIntoViewIfNeeded();
  await page.waitForTimeout(4000); // chờ thông báo tự ẩn để ảnh không bị che
  await guideShot(page, "thieu-thue", TAX_GUIDE);
  await rates.nth(1).fill("8");
  await rates.nth(1).blur();
  check("E7 nhập đủ thì hết báo đỏ", (await taxError.count()) === 0);
  await saveBtn.click();
  await saveBtn.waitFor({ state: "detached", timeout: 20000 });
  const stored = await call("GET", `${CASES}/${untaxed.id}`);
  const savedCase = stored.body?.data ?? stored.body;
  check(
    "E8 lưu đúng: có xuất hóa đơn, 2 dòng 8%, tổng 3.240.000",
    savedCase.quoteDetail?.wantsInvoice === true &&
      savedCase.services.map((l) => Number(l.taxRate)).join() === "8,8" &&
      Number(savedCase.totalAmountWithTax) === 3240000,
    JSON.stringify([savedCase.quoteDetail, savedCase.totalAmountWithTax]),
  );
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
