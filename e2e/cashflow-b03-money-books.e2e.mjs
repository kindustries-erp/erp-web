// E2E Mục đích B03 + báo cáo B03 (plan cashflow-money-branch-b03, mục 4.1.2). Chỉ đọc, không ghi DB.
// A. Tab "Báo cáo B03" hiện bảng; chỉ tiêu 70 trên UI khớp API. B. Drawer dòng thu: ô Mục đích chỉ có mục đích chiều thu,
// không còn ô Nhóm, có ô Hóa đơn 3 trạng thái. C. Mobile 390x844: tab B03 không tràn trang.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:cashflow-b03
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { apiCall } from "./file-attachments-helpers.mjs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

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
const BASE = "/api/v2/cashflow-vouchers-management";
const YEAR = new Date().getFullYear();
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}cashflow-b03-${name}.png` }).catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.slice(0, 2));
    check(name, false, err instanceof Error ? err.message : err);
  }
}

const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
if (!token) process.exit(1);
const report = await (
  await fetch(`${API}${BASE}/reports/b03?year=${YEAR}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
).json();
const closing = (report.data ?? report).rows?.find((r) => r.code === "70");
check("A0 API B03 có chỉ tiêu 70", Boolean(closing));

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ["--no-sandbox"],
});
const uiLogin = async (context) => {
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 30000 },
  );
  return page;
};
const digits = (s) => Number(String(s).replace(/[^\d-]/g, "") || 0);

try {
  const desktop = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
  });
  const page = await uiLogin(desktop);

  await step("A1 tab Báo cáo B03 khớp API", page, async () => {
    await page.goto(`${WEB}/financial-statements-finance`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByRole("tab", { name: "Lưu chuyển tiền tệ" }).click();
    const row = page.getByTestId("b03-row-70");
    await row.waitFor();
    const last = await row.locator("td").last().innerText();
    await shot(page, "a1-report");
    check(
      "A1 tab Báo cáo B03 khớp API",
      Math.abs(digits(last) - Math.round(closing.total)) <= 1,
      `UI=${last} API=${closing.total}`,
    );
  });

  await step("B1 drawer dòng thu chỉ chọn Mục đích", page, async () => {
    // Bảng mở ở "tháng này": đứng ở ngày của phiếu thu tiền khách gần nhất thì mới thấy nó
    const list = await apiCall(token)(
      "GET",
      `${BASE}?sourceType=CASH&transactionType=IN&pageSize=200`,
    );
    const paid = (list.body.data ?? list.body).items.find(
      (r) => r.cashflowPurpose === "CUSTOMER_PAYMENT",
    );
    await page.clock.setFixedTime(new Date(`${paid.transDate}T10:00`));
    await page.goto(`${WEB}/cashflow-management?tab=cash`, {
      waitUntil: "domcontentloaded",
    });
    const rows = page.locator("tbody tr");
    await rows.first().waitFor();
    // Dòng thu: cột số tiền vào có giá trị; lấy dòng đầu có chữ "Thu" hoặc mục đích thu.
    const receipt = rows
      .filter({ hasText: /Khách hàng thanh toán|Thu/ })
      .first();
    await receipt.click();
    // Drawer mở ở chế độ xem: kiểm nhãn B03 rồi chuyển sang sửa.
    await page.getByText("Khách hàng thanh toán (B03 01)").first().waitFor();
    check("B1 chế độ xem hiện mã B03 cạnh Mục đích", true);
    // Bảng cũng có nút "Chỉnh sửa" ẩn ở từng dòng: chỉ lấy nút đang hiện (đầu drawer).
    await page
      .locator("button:visible", { hasText: /^Chỉnh sửa$/ })
      .last()
      .click();
    const purpose = page.getByRole("combobox", { name: "Mục đích" });
    await purpose.waitFor();
    check(
      "B1 không còn ô Nhóm dòng tiền",
      (await page.getByRole("combobox", { name: /^Nhóm/ }).count()) === 0,
    );
    await purpose.click();
    await page.getByRole("option").nth(1).waitFor();
    const options = await page.getByRole("option").allTextContents();
    await shot(page, "b1-purpose");
    check(
      "B1 Mục đích chỉ có chiều thu (không có Trả lương, có mã B03)",
      options.length > 0 &&
        !options.some((o) => /Trả lương|Trả lãi vay/.test(o)) &&
        options.some((o) => /Khách hàng thanh toán.*B03 01/.test(o)),
      options.slice(0, 6).join(" | "),
    );
    // Chiều thu có 13 mục đích (gồm đầu tư, tài chính và chuyển nội bộ).
    check(
      "B1 đủ mục đích chiều thu các nhóm",
      options.length === 13 &&
        options.some((o) => /B03 31/.test(o)) &&
        options.some((o) => /B03 22/.test(o)),
      `${options.length} lựa chọn`,
    );
    // Escape mở hộp xác nhận đóng drawer, nên đóng danh sách bằng cách chọn lại mục đang chọn.
    await page.getByRole("option", { selected: true }).first().click();
    await page.getByRole("combobox", { name: "Hóa đơn", exact: true }).click();
    await page.getByRole("option").first().waitFor();
    const statuses = await page.getByRole("option").allTextContents();
    check(
      "B1 ô Hóa đơn 3 trạng thái",
      ["Có HĐ", "Không HĐ", "Chưa có HĐ"].every((s) =>
        statuses.some((o) => o.includes(s)),
      ),
      statuses.join(" | "),
    );
  });

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  const phone = await uiLogin(mobile);
  await step("C1 mobile tab B03 không tràn trang", phone, async () => {
    await phone.goto(`${WEB}/financial-statements-finance?tab=b03`, {
      waitUntil: "domcontentloaded",
    });
    await phone.getByTestId("b03-row-70").waitFor();
    const overflow = await phone.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    await shot(phone, "c1-mobile");
    check("C1 mobile tab B03 không tràn trang", !overflow);
  });
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(
  failed.length
    ? `\nFAIL ${failed.length}/${results.length}`
    : `\nPASS ${results.length}/${results.length}`,
);
process.exitCode = failed.length ? 1 : 0;
