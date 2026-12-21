// E2E Hệ thống tài khoản V2 (/settings-accounts): tạo → trùng mã → sửa → xóa một tài khoản thử,
// ô chọn tài khoản nhận đủ danh sách, API cũ chặn request không token.
// Có ghi DB (tạo rồi xóa mềm mã E2E-COA-<ts>). Chỉ staging/dev. Chạy: bun run e2e:chart-of-accounts
import {
  API,
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

const BASE = "/api/v2/chart-of-accounts-management";
const code = `E2E-COA-${Date.now()}`;
const name = "Tài khoản thử E2E";

requireEnv();
const { state, check } = makeChecker();
const call = apiCall(await apiLogin());
const options = async () => (await call("GET", `${BASE}/options`)).body.items;

const anonymous = await fetch(
  `${API}/api/v1/accounting-core/chart-of-accounts`,
);
check(
  "A1 API V1 không token trả 401",
  anonymous.status === 401,
  anonymous.status,
);
const before = await options();
check("A2 options trả hơn 50 tài khoản", before.length > 50, before.length);
for (const path of [
  "/api/v1/module-config/categories?moduleKey=INVOICE",
  "/api/v2/cases-garage?page=1&pageSize=5",
  "/api/v2/cases-garage/progress?page=1&pageSize=5",
  "/api/v2/invoices?page=1&pageSize=5",
]) {
  const res = await call("GET", path);
  check(`A3 ${path} trả 200`, res.status === 200, res.status);
}

const { browser, page } = await openBrowser();
const drawerTitle = (text) => page.getByText(text, { exact: true }).first();
const field = (label) => page.getByLabel(label, { exact: true }).last();
const save = () =>
  page.getByRole("button", { name: "Lưu", exact: true }).last().click();
const search = async (value) => {
  const box = page.locator("input[placeholder^='Tìm kiếm']").first();
  await box.fill(value);
  await page.waitForTimeout(1500);
};
const rowOf = (value) =>
  page.locator("table tbody tr").filter({ hasText: value }).first();
const rowAction = async (value, action) => {
  await rowOf(value).hover();
  const direct = rowOf(value).getByRole("button", {
    name: action,
    exact: true,
  });
  if (await direct.count()) return direct.first().click();
  // Thao tác nằm trong menu "..." ở cuối dòng
  await rowOf(value).getByRole("button").last().click();
  await page.getByText(action, { exact: true }).last().click();
};

try {
  await page.goto(`${WEB}/settings-accounts`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator("table tbody tr").first().waitFor({ timeout: 30000 });
  check("G1 trang tài khoản V2 có dữ liệu", true);

  await page
    .getByRole("button", { name: "Thêm tài khoản", exact: true })
    .click();
  await drawerTitle("Thêm tài khoản mới").waitFor({ timeout: 10000 });
  await field("Số tài khoản").fill(code);
  await field("Tên tài khoản").fill(name);
  await field("Loại").click();
  await page.getByRole("option", { name: "Chi phí", exact: true }).click();
  await field("Tài khoản mẹ").click();
  await page.keyboard.type("642");
  const parent = page.getByRole("option", { name: /^642 — / }).first();
  await parent.waitFor({ timeout: 10000 });
  await parent.click();
  await page.screenshot({ path: SHOTS + "coa-create.png" });
  await save();
  await page.waitForTimeout(1500);
  const created = (await options()).find((a) => a.accountCode === code);
  check("G2 tạo tài khoản có tài khoản mẹ", Boolean(created?.parentId));

  await search(code);
  check("G3 bảng tìm thấy tài khoản mới", (await rowOf(code).count()) > 0);

  await page
    .getByRole("button", { name: "Thêm tài khoản", exact: true })
    .click();
  await field("Số tài khoản").fill(code);
  await field("Tên tài khoản").fill(name);
  await field("Loại").click();
  await page.getByRole("option", { name: "Chi phí", exact: true }).click();
  const response = page.waitForResponse(
    (r) => r.url().includes(BASE) && r.request().method() === "POST",
  );
  await save();
  const duplicate = await response;
  const message = [(await duplicate.json()).message].flat().join("; ");
  await page.waitForTimeout(800);
  check("G4 trùng mã trả 409", duplicate.status() === 409, duplicate.status());
  check(
    "G5 thông báo lỗi của API hiện nguyên văn",
    (await page.getByText(message).count()) > 0,
    message,
  );
  await page.goto(`${WEB}/settings-accounts`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator("table tbody tr").first().waitFor({ timeout: 30000 });

  await search(code);
  await rowAction(code, "Xem chi tiết");
  await drawerTitle("Chi tiết tài khoản").waitFor({ timeout: 10000 });
  await page.waitForTimeout(800);
  check(
    "G6 drawer xem hiện tài khoản mẹ dạng mã — tên",
    (await page.getByText(/^642 — /).count()) > 0,
  );
  await page.screenshot({ path: SHOTS + "coa-view.png" });
  await page
    .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
    .click();
  await field("Tên tài khoản").fill(`${name} đã sửa`);
  await save();
  await page.waitForTimeout(1500);
  check(
    "G7 sửa tên tài khoản",
    (await options()).some(
      (a) => a.accountCode === code && a.accountName === `${name} đã sửa`,
    ),
  );

  await page.goto(`${WEB}/settings-accounts`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator("table tbody tr").first().waitFor({ timeout: 30000 });
  await search(code);
  await rowAction(code, "Xóa");
  await page.getByRole("button", { name: "Xóa", exact: true }).last().click();
  await page.waitForTimeout(1500);
  check(
    "G8 xóa tài khoản thử",
    !(await options()).some((a) => a.accountCode === code),
  );

  // Ô chọn tài khoản ngoài trang danh mục: drawer sao kê, không lưu
  await page.goto(`${WEB}/cashflow-legacy?tab=bank`, {
    waitUntil: "domcontentloaded",
  });
  const transaction = page.locator("table tbody tr").first();
  await transaction.waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
  await transaction.hover();
  await transaction
    .getByRole("button", { name: /Xem chi tiết|Chi tiết/ })
    .first()
    .click();
  await page.getByText("Chỉnh sửa", { exact: true }).first().click();
  await page.getByText("Hạch toán kế toán", { exact: true }).first().click();
  await page.getByRole("switch").first().click();
  await page.getByText("Chọn tài khoản", { exact: true }).first().click();
  await page.keyboard.type("642");
  await page.waitForTimeout(1000);
  const found = await page.getByText(/^642\d* - /).count();
  check("G9 ô chọn tài khoản ở sao kê có mã 642x", found > 0, found);
  await page.screenshot({ path: SHOTS + "coa-bank-dropdown.png" });
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page.screenshot({ path: SHOTS + "coa-error.png" }).catch(() => {});
} finally {
  // Dọn tài khoản thử nếu kịch bản dừng giữa chừng
  const left = (await options()).find((a) => a.accountCode === code);
  if (left) await call("DELETE", `${BASE}/${left.id}`);
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
