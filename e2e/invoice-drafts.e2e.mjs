// E2E tab Hóa đơn nháp trên /invoices-finance. Không tạo nháp thật: POST tạo nháp bị chặn ở trình duyệt, chỉ gọi
// xem danh sách và mở hộp. Chạy: bun run e2e:invoice-drafts
import { mkdirSync } from "node:fs";
import {
  SHOTS,
  WEB,
  makeChecker,
  openBrowser,
  requireEnv,
  apiCall,
  apiLogin,
} from "./file-attachments-helpers.mjs";

requireEnv();
// Ảnh cho tài liệu hướng dẫn; bảng được lọc "Smoke" nên không lộ khách thật.
const GUIDE = `${SHOTS}invoice-drafts-guide/`;
mkdirSync(GUIDE, { recursive: true });
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const { state, check } = makeChecker();
const { browser, page } = await openBrowser({ email: EMAIL });
const errors = [];
// Form điền sẵn mức VAT của hôm nay, mức này đổi theo trang cài đặt nên đọc từ API
const rates = await apiCall(await apiLogin(EMAIL))(
  "GET",
  "/api/v2/vat-rate-settings",
);
const today = new Date().toLocaleDateString("sv-SE");
const vat = (rates.body.data ?? rates.body)
  .filter((r) => r.effectiveFrom <= today)
  .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0].rate;
const expected = (1_000_000 * (1 + vat / 100)).toLocaleString("vi-VN");
page.on("pageerror", (e) => errors.push(e.message));
const posts = [];
await page.route("**/api/v2/einvoice-drafts-finance/manual", (route) => {
  posts.push(route.request().postDataJSON());
  return route.fulfill({
    status: 400,
    contentType: "application/json",
    body: JSON.stringify({ message: "E2E chặn gửi Viettel" }),
  });
});

try {
  const listed = page.waitForResponse(
    (r) => r.url().includes("/api/v2/einvoice-drafts-finance?"),
    { timeout: 40000 },
  );
  await page.goto(`${WEB}/invoices-finance?tab=drafts`, {
    waitUntil: "domcontentloaded",
  });
  const list = await listed;
  const body = await list.json();
  check("A1 API danh sách nháp trả 200", list.status() === 200, list.status());
  const first = body.items?.[0];
  if (first) {
    await page
      .locator("tbody tr", { hasText: first.documentCode })
      .first()
      .waitFor({ timeout: 20000 });
    check("A2 bảng hiện nháp mới nhất", true);
  }
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOTS + "invoice-drafts-list.png" });
  await page
    .getByPlaceholder("Tìm mã chứng từ, người mua, MST", { exact: false })
    .first()
    .fill("Smoke");
  await page.waitForResponse((r) => r.url().includes("search=Smoke"), {
    timeout: 15000,
  });
  await page.waitForTimeout(1000);
  // Ẩn tooltip của ô tìm kiếm đang focus vì nó che thanh tab.
  await page.evaluate(() => {
    for (const tip of document.querySelectorAll("[role='tooltip']")) {
      const box = tip.closest("[data-radix-popper-content-wrapper]");
      if (box) box.style.visibility = "hidden";
    }
  });
  await page.screenshot({ path: GUIDE + "01-danh-sach.png" });

  // ---------- B. Nhập tay ----------
  await page.getByTestId("einvoice-draft-create").click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: GUIDE + "02-chon-cach-tao.png" });
  await page.getByText("Nhập tay", { exact: true }).last().click();
  const form = page.getByRole("dialog");
  await form.waitFor({ timeout: 10000 });
  await form.getByRole("button", { name: "Tạo nháp", exact: true }).click();
  check(
    "B1 thiếu dữ liệu thì báo lỗi, không gửi",
    (await form.getByText("Nhập tên người mua").count()) === 1 &&
      posts.length === 0,
  );
  await page.screenshot({ path: GUIDE + "03-bao-loi.png" });
  await form.locator('input[name="name"]').fill("Công ty E2E");
  await form.locator('input[name="taxCode"]').fill("0100110768");
  await form.locator('input[name="address"]').fill("15 Láng Hạ, Hà Nội");
  await form.getByLabel("Tên hàng hóa, dịch vụ 1").fill("Tư vấn");
  await form.getByLabel("Số lượng 1").fill("2");
  await form.getByLabel("Đơn giá trước thuế 1").fill("500000");
  await form.getByLabel("Tên hàng hóa, dịch vụ 1").click();
  const totals = await page.getByTestId("einvoice-draft-totals").innerText();
  check(
    `B2 VAT ${vat}%: tổng thanh toán ${expected}`,
    totals.includes(expected),
    totals,
  );
  await page.screenshot({ path: GUIDE + "04-nhap-tay.png" });
  const submit = form.getByRole("button", { name: "Tạo nháp", exact: true });
  await submit.click();
  await form.getByText("E2E chặn gửi Viettel").waitFor({ timeout: 10000 });
  await submit.click();
  await page.waitForTimeout(500);
  check(
    "B3 gửi lại dùng cùng mã form",
    posts.length === 2 && posts[0].documentId === posts[1].documentId,
    JSON.stringify(posts.map((p) => p.documentId)),
  );
  await form.getByRole("button", { name: "Hủy", exact: true }).click();

  // ---------- C. Từ phiếu garage ----------
  await page.getByTestId("einvoice-draft-create").click();
  await page.getByText("Từ phiếu garage", { exact: true }).click();
  await page.getByTestId("einvoice-case-picker").waitFor({ timeout: 10000 });
  await page.getByLabel("Chọn phiếu dịch vụ").click();
  const option = page.getByRole("option").first();
  await option.waitFor({ timeout: 20000 });
  await option.click();
  await page
    .getByTestId("garage-case-einvoice-panel")
    .waitFor({ timeout: 20000 });
  await page.waitForTimeout(1500);
  check("C1 chọn phiếu thì hiện khối hóa đơn nháp của phiếu", true);
  await page.screenshot({ path: SHOTS + "invoice-drafts-garage.png" });
  await page.keyboard.press("Escape");

  // ---------- D. Cập nhật nháp nhập tay (không bấm gửi) ----------
  const manual = body.items.find((i) => i.manual && i.status === "SENT");
  if (manual) {
    const row = page.locator("tbody tr", { hasText: manual.documentCode });
    await row.first().locator("td").nth(2).click({ button: "right" });
    const replace = page.getByRole("menuitem", {
      name: "Cập nhật nháp",
      exact: true,
    });
    await replace.waitFor({ timeout: 8000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: GUIDE + "06-menu-dong.png" });
    await replace.click();
    const box = page.getByRole("dialog");
    await box
      .getByRole("button", { name: "Đã xóa, tạo nháp mới", exact: true })
      .waitFor({ timeout: 10000 });
    check(
      "D1 hộp cập nhật điền sẵn người mua và nhắc xóa nháp cũ",
      (await box.locator('input[name="name"]').inputValue()) ===
        manual.manual.buyer.name &&
        (await box.innerText()).includes("Viettel không cho sửa nháp từ ERP"),
    );
    await page.waitForTimeout(700);
    await page.screenshot({ path: GUIDE + "07-cap-nhat-nhap.png" });
  } else console.log("SKIP  D: không có nháp nhập tay nào đang ở SInvoice");
  check("Không có lỗi JavaScript", errors.length === 0, errors.join(" | "));
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page
    .screenshot({ path: SHOTS + "invoice-drafts-error.png" })
    .catch(() => {});
} finally {
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
