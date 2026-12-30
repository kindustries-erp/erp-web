// E2E ô tiến độ thu chi thống nhất. Chỉ đọc khi đã có phiếu thu một phần; sổ trống thì tạo phiếu thu 1.000đ rồi hủy ở cuối.
// Chọn một phiếu dịch vụ đã hoàn thành, khách đã thu một phần (hoặc E2E_CASE_CODE), rồi kiểm:
// A. API: số theo bên của phiếu (danh sách phiếu) khớp ô theo bên của nhóm xe (công nợ) khi xe chỉ có phiếu đó.
// B. Hoạt động garage, dạng xem Đối soát: ô Phải thu KH hiện tổng và còn lại; bấm mở popup có số phiếu
//    thu; bấm phiếu mở drawer phiếu thu chi.
// C. Tài chính garage, tab Phải thu (gộp theo xe): không còn cột "Đã thanh toán"; ô Khách hàng hiện cùng số còn lại;
//    popup có cùng số phiếu.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CASE_CODE, E2E_CHROME_PATH.
// Chạy: bun run e2e:garage-payment-progress
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";
import { flowHeaders } from "./garage-voucher-helpers.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}payment-${name}.png` }).catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}
/** Chữ số kiểu vi-VN không kèm đơn vị (ô KH dùng ₫, ô công nợ dùng đ). */
const digits = (n) => Math.round(n).toLocaleString("vi-VN");

// ---------- API ----------
const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const get = async (path) => {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.ok ? res.json() : null;
};

const wanted = process.env.E2E_CASE_CODE;
const VOUCHERS = "/api/v2/cashflow-garage/vouchers";
const findCase = async (pred, search = wanted) => {
  const list = await get(
    `/api/v2/cases-garage?page=1&pageSize=100${search ? `&search=${encodeURIComponent(search)}` : "&sort=-customerOutstandingAmount"}`,
  );
  return (list?.items ?? []).find(
    (c) => (!search || c.caseCode === search) && c.licensePlate && pred(c),
  );
};
const partiallyPaid = (c) =>
  c.customerPaidAmount > 0 && c.customerOutstandingAmount > 0;
let item = await findCase(partiallyPaid);
// Sổ V2 trống (chưa migrate): tự tạo phiếu thu nhỏ cho một phiếu chưa thu, hủy ở cuối.
let createdVoucherId = null;
if (!item && !wanted) {
  const unpaid = await findCase(
    (c) => c.customerPaidAmount === 0 && c.customerOutstandingAmount > 1000,
  );
  if (unpaid) {
    const res = await fetch(`${API}${VOUCHERS}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...flowHeaders("POST"),
      },
      body: JSON.stringify({
        voucherType: "RECEIPT",
        amount: 1000,
        transDate: new Date().toISOString().slice(0, 10),
        caseId: unpaid.id,
        paymentMethod: "Tiền mặt",
        payerType: "KH",
        paymentContent: "1. KH thanh toán",
        note: "e2e garage-payment-progress",
      }),
    });
    const body = res.ok ? await res.json() : null;
    createdVoucherId = (body?.data ?? body)?.id ?? null;
    check("A1a tạo phiếu thu thử 1.000đ", createdVoucherId, res.status);
    if (createdVoucherId) item = await findCase(partiallyPaid, unpaid.caseCode);
  }
}
const cleanup = async () => {
  if (!createdVoucherId) return;
  const res = await fetch(`${API}${VOUCHERS}/${createdVoucherId}/cancel`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, ...flowHeaders("POST") },
  });
  check(
    `Z hủy phiếu thu thử ${createdVoucherId.slice(0, 8)}`,
    res.ok,
    res.status,
  );
};
check(
  "A1 có phiếu hoàn thành, khách đã thu một phần",
  item,
  item &&
    `${item.caseCode} ${item.licensePlate}: KH ${item.customerReceivableAmount} / đã thu ${item.customerPaidAmount} / còn ${item.customerOutstandingAmount}`,
);
if (!item) {
  await cleanup();
  process.exit(1);
}

const settlements = await get(`/api/v2/cases-garage/${item.id}/settlements`);
const receipt = (settlements?.items ?? []).find(
  (s) =>
    s.settlementType === "RECEIPT" && s.payerType !== "BH" && s.receiptNumber,
);
check("A2 phiếu có phiếu thu của khách", receipt, receipt?.receiptNumber);

const groups = await get(
  `/api/v2/cashflow-garage/debts/customers?page=1&pageSize=5&groupBy=vehicle&scope=all&search=${encodeURIComponent(item.licensePlate)}`,
);
const group = (groups?.items ?? []).find((g) =>
  g.licensePlates.includes(item.licensePlate.toUpperCase()),
);
check("A3 có nhóm xe ở công nợ phải thu", group, group?.groupKey);
if (group?.caseCount === 1) {
  check(
    "A4 số theo bên khớp giữa hai màn (xe chỉ có một phiếu)",
    group.customerTotal === item.customerReceivableAmount &&
      group.customerPaid === item.customerPaidAmount &&
      group.customerBalance === item.customerOutstandingAmount,
    `công nợ ${group.customerTotal}/${group.customerPaid}/${group.customerBalance}`,
  );
}

// ---------- UI ----------
try {
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1600, height: 900 },
  });
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    {
      timeout: 30000,
    },
  );

  const remaining = digits(item.customerOutstandingAmount);
  const cellIn = (row) =>
    row
      .locator('button[aria-label="Phiếu thu chi"]')
      .filter({ hasText: remaining })
      .first();

  await step("B ô Phải thu KH ở Hoạt động garage", page, async () => {
    await page.goto(`${WEB}/cases-garage?tab=cases&cases.page=1`, {
      waitUntil: "domcontentloaded",
    });
    const search = page.getByPlaceholder(/Tìm số chứng từ/).first();
    await search.waitFor({ timeout: 30000 });
    await page.getByRole("button", { name: "Chế độ xem" }).click();
    await page
      .getByRole("option", { name: /Đối soát/ })
      .first()
      .click();
    await search.fill(item.caseCode);
    const row = page
      .locator("tbody tr")
      .filter({ hasText: item.caseCode })
      .first();
    await row.waitFor({ timeout: 20000 });
    // Ô hiện số tổng rồi còn lại (KINDU-6857); số đã thu xem trong popup.
    const cell = row
      .locator('button[aria-label="Phiếu thu chi"]')
      .filter({ hasText: digits(item.customerReceivableAmount) })
      .first();
    await cell.waitFor({ timeout: 10000 });
    const text = await cell.innerText();
    check(
      "B1 ô KH: tổng phải thu và số còn lại",
      text.includes(`Còn ${digits(item.customerOutstandingAmount)}`),
      text.replace(/\s+/g, " "),
    );
    await cell.click();
    const popover = page.locator("[data-radix-popper-content-wrapper]").last();
    await popover.getByText(receipt.receiptNumber).waitFor({ timeout: 10000 });
    check("B2 popup có phiếu thu", true, receipt.receiptNumber);
    await shot(page, "cases-popover");
    await popover.getByText(receipt.receiptNumber).click();
    const drawer = page
      .getByRole("dialog")
      .filter({ hasText: receipt.receiptNumber })
      .last();
    await drawer.waitFor({ timeout: 15000 });
    check("B3 bấm phiếu mở drawer phiếu thu chi", true);
    await page.keyboard.press("Escape");
  });

  await step("C ô Khách hàng ở Tài chính garage", page, async () => {
    await page.goto(`${WEB}/cashflow-garage?tab=receivable`, {
      waitUntil: "domcontentloaded",
    });
    const header = page.locator("thead");
    await header.waitFor({ timeout: 30000 });
    const heads = (await header.innerText()).toLocaleLowerCase("vi");
    check(
      "C1 không còn cột Đã thanh toán, có Tổng phải thu",
      !heads.includes("đã thanh toán") && heads.includes("tổng phải thu"),
    );
    const search = page.getByPlaceholder(/Tìm/).first();
    await search.fill(item.licensePlate);
    const row = page
      .locator("tbody tr")
      .filter({ hasText: item.licensePlate.toUpperCase() })
      .first();
    await row.waitFor({ timeout: 20000 });
    if (group?.caseCount === 1) {
      const cell = cellIn(row);
      await cell.waitFor({ timeout: 10000 });
      check(
        "C2 ô Khách hàng cùng số còn lại",
        true,
        (await cell.innerText()).replace(/\s+/g, " "),
      );
      await cell.click();
      const popover = page
        .locator("[data-radix-popper-content-wrapper]")
        .last();
      await popover
        .getByText(receipt.receiptNumber)
        .waitFor({ timeout: 10000 });
      check("C3 popup có cùng phiếu thu", true, receipt.receiptNumber);
      await shot(page, "debts-popover");
    }
  });

  await step("D ô theo bên trong drawer nhóm xe", page, async () => {
    if (group?.caseCount !== 1) return;
    await page.keyboard.press("Escape");
    await page.goto(
      `${WEB}/cashflow-garage?tab=receivable&group=vehicle:${encodeURIComponent(group.groupKey)}`,
      { waitUntil: "domcontentloaded" },
    );
    const tab = page.getByTestId("debt-group-tab-RECEIVABLE");
    const row = tab
      .locator("tbody tr")
      .filter({ hasText: item.caseCode })
      .first();
    await row.waitFor({ timeout: 30000 });
    const heads = (await tab.locator("thead").innerText()).toLocaleLowerCase(
      "vi",
    );
    check(
      "D1 bảng phiếu có cột Phải thu KH, Phải thu BH",
      heads.includes("phải thu kh") && heads.includes("phải thu bh"),
    );
    const cell = cellIn(row);
    await cell.waitFor({ timeout: 10000 });
    check(
      "D2 ô Khách hàng của phiếu",
      true,
      (await cell.innerText()).replace(/\s+/g, " "),
    );
    await cell.click();
    const popover = page.locator("[data-radix-popper-content-wrapper]").last();
    await popover.getByText(receipt.receiptNumber).waitFor({ timeout: 10000 });
    check("D3 popup có phiếu thu của phiếu DV", true, receipt.receiptNumber);
    await shot(page, "drawer-popover");
  });

  await browser.close();
} finally {
  await cleanup();
}
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
