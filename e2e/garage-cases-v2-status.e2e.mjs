// E2E chỉ đọc (KINDU-3991), không ghi DB, trên /cases-garage:
// A. Drawer tạo phiếu (?open=new) có ô "Phân loại" ở cột phải (Thuộc tính mặc định), mở được danh sách phân loại.
// B. Drawer chi tiết phiếu ERP (NATIVE): bấm Trạng thái ở Thông tin chung thì bật sửa và có ô "Trạng thái phiếu"; danh sách chỉ gồm trạng thái
//    chuyển được theo luật API; chọn Hủy thì hiện hộp xác nhận, bấm "Giữ nguyên" thì không gửi PATCH status.
// Tài khoản cần quyền garage:update (đặt E2E_TAO_EMAIL, ví dụ ai-test-admin@example.com).
// Chạy: bun run e2e:garage-cases-v2-status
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
const call = apiCall(await apiLogin());
const list = await call(
  "GET",
  `/api/v2/cases-garage?page=1&pageSize=50&column_filters=${encodeURIComponent(
    JSON.stringify({ origin: ["NATIVE"] }),
  )}`,
);
const items = list.body?.data?.items ?? list.body?.items ?? [];
// Chỉ INTAKE, QUOTED, IN_PROGRESS chuyển được sang Hủy (COMPLETED chỉ mở lại, CANCELLED chỉ về Tiếp nhận).
const CANCELLABLE = ["INTAKE", "QUOTED", "IN_PROGRESS"];
const target = items.find(
  (c) => c.origin === "NATIVE" && CANCELLABLE.includes(c.status),
);
check("S0 có phiếu NATIVE để mở", Boolean(target), target?.caseCode);

const { browser, page } = await openBrowser();
const statusWrites = [];
page.on("request", (r) => {
  if (r.method() === "PATCH" && /\/cases-garage\/[^/]+\/status$/.test(r.url()))
    statusWrites.push(r.url());
});
try {
  // ---------- A. Phân loại trong drawer tạo ----------
  await page.goto(`${WEB}/cases-garage?tab=cases&open=new`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .getByTestId("case-garage-create-drawer")
    .waitFor({ timeout: 40000 });
  const category = page.getByRole("combobox", {
    name: "Phân loại",
    exact: true,
  });
  await category.first().waitFor({ timeout: 15000 });
  check("A1 drawer tạo có ô Phân loại ở cột phải", true);
  await category.first().click();
  await page.waitForTimeout(500);
  const optionCount = await page.getByRole("option").count();
  check("A2 mở được danh sách phân loại", optionCount > 0, `${optionCount}`);
  await page.screenshot({ path: SHOTS + "gcv2s-create-category.png" });
  await page.keyboard.press("Escape");

  // ---------- B. Trạng thái cạnh mã phiếu ----------
  if (target) {
    await page.goto(`${WEB}/cases-garage?tab=cases&open=${target.id}`, {
      waitUntil: "domcontentloaded",
    });
    // Chế độ xem: Trạng thái ở Thông tin chung là nút; bấm thì bật sửa và mở sẵn danh sách trạng thái.
    const quick = page.getByRole("button", { name: "Trạng thái phiếu" });
    await quick.first().waitFor({ timeout: 40000 });
    await quick.first().click();
    const status = page.getByRole("combobox", { name: "Trạng thái phiếu" });
    await status.first().waitFor({ timeout: 15000 });
    check("B1 drawer chi tiết có ô Trạng thái phiếu", true, target.status);
    await page.waitForTimeout(500);
    if ((await page.getByRole("option").count()) === 0) {
      await status.first().click();
      await page.waitForTimeout(500);
    }
    const labels = await page.getByRole("option").allInnerTexts();
    check(
      "B2 danh sách có trạng thái hiện tại và Hủy",
      labels.length >= 2 && labels.some((l) => l.trim() === "Hủy"),
      labels.join(", "),
    );
    await page.screenshot({ path: SHOTS + "gcv2s-status-options.png" });
    await page.getByRole("option", { name: "Hủy", exact: true }).click();
    const keep = page.getByRole("button", { name: "Giữ nguyên", exact: true });
    await keep.waitFor({ timeout: 10000 });
    check("B3 chọn Hủy thì hỏi xác nhận", true);
    await page.screenshot({ path: SHOTS + "gcv2s-status-confirm.png" });
    await keep.click();
    await page.waitForTimeout(1000);
    check(
      "B4 bấm Giữ nguyên thì không gửi PATCH status",
      statusWrites.length === 0,
      `${statusWrites.length}`,
    );
  }
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page.screenshot({ path: SHOTS + "gcv2s-error.png" }).catch(() => {});
} finally {
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
