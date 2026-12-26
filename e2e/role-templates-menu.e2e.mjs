// E2E vai trò mẫu, menu theo khung nhóm con và B03 trong Báo cáo tài chính (KINDU-6418..6422), trên API thật:
// A. Thêm vai trò từ mẫu Kế toán viên + chi nhánh Đào Trí, lưu, đối chiếu quyền qua API, mở lại đúng.
// B. B03 ở Báo cáo tài chính khớp API theo công ty và chi nhánh; link cũ chuyển hướng, giữ chi nhánh.
// C. Tài khoản chỉ có quyền sao kê: chỉ thấy B03. D. Menu: Kế toán, Garage, Đào Trí cùng khung.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH.
// Ghi DB: hai vai trò "E2E Mẫu <tag>", "E2E Sao kê <tag>" (xóa ở cuối) và tài khoản
// ai-test-saoke-<tag>@example.com (vô hiệu hóa ở cuối). Không chạy trên DB production.
import { mkdirSync } from "node:fs";
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const DIR = `${SHOTS}role-templates-menu/`;
mkdirSync(DIR, { recursive: true });
const { state, check } = makeChecker();
const tag = Date.now().toString().slice(-6);
const YEAR = new Date().getFullYear();
const B03 = "Lưu chuyển tiền tệ";
const LEDGER_TABS = ["Cân đối phát sinh", "Kết quả kinh doanh"];

const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
const digits = (text) => {
  const n = Number(text.replace(/\D/g, "") || 0);
  return text.includes("(") ? -n : n;
};
const call = apiCall(await apiLogin(EMAIL));
const dataOf = (r) => r.body?.data ?? r.body;
const roleIds = [];
let userId;
const opened = [];
const login = async (email) => {
  const session = await openBrowser({ email });
  opened.push(session.browser);
  session.page.setDefaultTimeout(30000);
  return session.page;
};
const go = (page, path) =>
  page.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
const shot = (page, name) => page.screenshot({ path: `${DIR}${name}.png` });
const tab = (page, name) => page.getByRole("tab", { name });
/** Dòng 70 của B03 trên màn hình so với API cùng phạm vi. */
const compareB03 = async (page, label, headers, as = call) => {
  const report = dataOf(
    await as(
      "GET",
      `/api/v2/cashflow-vouchers-management/reports/b03?year=${YEAR}`,
      undefined,
      headers,
    ),
  );
  const row = page.getByTestId("b03-row-70");
  await row.waitFor();
  await page.waitForTimeout(800);
  const ui = await row.locator("td").last().innerText();
  const total = report.rows.find((r) => r.code === "70").total;
  check(
    label,
    Math.abs(digits(ui) - Math.round(total)) <= 1,
    `UI=${ui} API=${total}`,
  );
};

try {
  const branches = dataOf(
    await call("GET", "/api/v2/branches?page=1&pageSize=200"),
  ).items;
  const dt = branches.find((b) => b.code === "ĐT");

  // ── A. Vai trò mẫu ──
  const page = await login(EMAIL);
  await go(page, "/permission");
  await page.getByRole("button", { name: "Thêm vai trò" }).first().click();
  const picker = page.getByTestId("role-template-picker");
  await picker.waitFor();
  await shot(page, "01-them-vai-tro");
  await picker.getByRole("combobox", { name: "Vai trò mẫu" }).click();
  await page.getByText("Kế toán viên", { exact: true }).first().waitFor();
  await shot(page, "02-chon-mau");
  await page.getByText("Kế toán viên", { exact: true }).first().click();
  check(
    "A1 chọn mẫu điền tên vai trò",
    await page
      .locator('input[value="Kế toán viên"]')
      .first()
      .waitFor()
      .then(() => true)
      .catch(() => false),
  );
  await picker.getByLabel("Chi nhánh").first().click();
  await page
    .getByRole("option", { name: /Đào Trí/ })
    .first()
    .click();
  await picker.getByText("Chi nhánh", { exact: true }).click();
  check(
    "A2 nói rõ chi nhánh không áp cho quyền riêng của Garage",
    await seen(picker.getByText(/quyền riêng của Garage/)),
  );
  check(
    "A3 không còn nhóm Tài nguyên khác, tên quyền là tiếng Việt",
    !(await seen(page.getByText("Tài nguyên khác"), 1000)) &&
      (await page.getByText("Sales Orders").count()) === 0 &&
      (await seen(page.getByText("Đơn bán hàng", { exact: true }))),
  );
  await shot(page, "03-da-ap-mau");
  const name = `E2E Mẫu ${tag}`;
  await page.locator('input[value="Kế toán viên"]').first().fill(name);
  await page
    .getByRole("button", { name: /^(Lưu|Thêm|Tạo)/ })
    .last()
    .click();
  await picker.waitFor({ state: "detached" });
  const roles = dataOf(
    await call(
      "GET",
      `/api/v2/rbac-roles?page=1&pageSize=50&search=${encodeURIComponent(name)}`,
    ),
  );
  const role = (roles.items ?? roles).find((r) => r.name === name);
  check("A4 lưu được vai trò", Boolean(role));
  roleIds.push(role.id);
  const saved = dataOf(
    await call("GET", `/api/v2/rbac-roles/${role.id}/permissions`),
  ).permissions;
  const has = (resource, action) =>
    saved.some((p) => p.resource === resource && p.action === action);
  check(
    "A5 đúng quyền của mẫu: tạo hóa đơn, xem cấu hình; không duyệt, không xóa",
    has("invoices", "create") &&
      has("accounting_configs", "read") &&
      !saved.some((p) =>
        ["approve", "delete", "manage", "*"].includes(p.action),
      ),
    `${saved.length} quyền`,
  );
  const branchesOf = (p) => p.conditions?.branchIds ?? [];
  const scoped = saved.filter((p) =>
    [
      "invoices",
      "journal_entries",
      "fixed_assets",
      "procurement_orders",
    ].includes(p.resource),
  );
  check(
    "A6 chi nhánh Đào Trí gắn vào hóa đơn, nhật ký, tài sản, đơn mua; không gắn vào khách hàng",
    scoped.length > 0 &&
      scoped.every((p) => branchesOf(p).join() === dt.id) &&
      saved
        .filter((p) => p.resource === "business_partners")
        .every((p) => !branchesOf(p).length),
  );
  await go(page, "/permission");
  const roleRow = page.getByRole("row").filter({ hasText: name });
  await roleRow.first().hover();
  await roleRow
    .getByRole("button", { name: /Xem chi tiết/ })
    .first()
    .click();
  check(
    "A7 mở lại thấy chi nhánh Đào Trí, không có ô chọn mẫu",
    (await seen(
      page.getByTestId("role-branch-scope-invoices").getByText(/Đào Trí/),
    )) && (await picker.count()) === 0,
  );
  await shot(page, "04-mo-lai");

  // ── B. B03 trong Báo cáo tài chính ──
  await go(page, "/financial-statements-finance");
  await tab(page, B03).click();
  await compareB03(page, "B1 B03 toàn công ty khớp API");
  check(
    "B2 tab B03 không có ô Sổ và công tắc chờ duyệt",
    !(await page
      .getByRole("combobox", { name: "Sổ", exact: true })
      .isVisible()
      .catch(() => false)) &&
      !(await page
        .getByText("Gồm bút toán chờ duyệt")
        .isVisible()
        .catch(() => false)),
  );
  await shot(page, "05-b03");
  await go(
    page,
    `/cashflow-management?tab=b03&branch=${encodeURIComponent("ĐT02")}`,
  );
  await page.waitForURL(/financial-statements-finance/);
  const url = new URL(page.url());
  check(
    "B3 link B03 cũ sang Báo cáo tài chính, giữ chi nhánh",
    url.searchParams.get("tab") === "b03" &&
      url.searchParams.get("branch") === "ĐT02",
    url.pathname + url.search,
  );
  await compareB03(page, "B4 B03 chi nhánh Đào Trí khớp API", {
    "x-erp-branch-id": dt.id,
  });
  await go(page, "/cashflow-management");
  await page.getByRole("tab").first().waitFor();
  check(
    "B5 Sao kê & sổ quỹ không còn tab B03",
    (await page.getByRole("tab", { name: /B03/ }).count()) === 0,
  );

  // ── C. Người chỉ có quyền sao kê ──
  const bank = dataOf(
    await call("POST", "/api/v2/rbac-roles", { name: `E2E Sao kê ${tag}` }),
  );
  roleIds.push(bank.id);
  await call("PATCH", `/api/v2/rbac-roles/${bank.id}/permissions`, {
    permissions: [{ resource: "bank_statements", action: "read" }],
  });
  const email = `ai-test-saoke-${tag}@example.com`;
  userId = dataOf(
    await call("POST", "/api/v2/users-management", {
      email,
      password: process.env.E2E_PASSWORD,
    }),
  ).id;
  await call("PATCH", `/api/v2/rbac-roles/${bank.id}/users`, {
    userIds: [userId],
  });
  const clerk = await login(email);
  await go(clerk, "/financial-statements-finance");
  await compareB03(
    clerk,
    "C1 chỉ có quyền sao kê vẫn xem được B03, khớp API của chính họ",
    undefined,
    apiCall(await apiLogin(email)),
  );
  check(
    "C1b báo rõ báo cáo chỉ gồm sao kê ngân hàng",
    await seen(clerk.getByRole("note")),
  );
  check(
    "C2 không thấy báo cáo từ bút toán",
    (await Promise.all(LEDGER_TABS.map((n) => tab(clerk, n).count()))).every(
      (n) => n === 0,
    ),
  );
  await shot(clerk, "06-chi-co-sao-ke");

  // ── D. Menu ──
  const sidebar = page.getByTestId("v2-sidebar");
  const text = await sidebar.innerText();
  const order = ["KẾ TOÁN", "QUẢN TRỊ", "GARAGE", "ĐÀO TRÍ"].map((s) =>
    text.indexOf(s),
  );
  check(
    "D1 Kế toán, Quản trị đứng trước Garage, Đào Trí",
    order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1])),
    order.join(","),
  );
  const count = (s) => text.split(s).length - 1;
  check(
    "D2 ba nơi cùng nhóm con Tiền & công nợ, Sổ sách & báo cáo",
    count("Tiền & công nợ") === 3 && count("Sổ sách & báo cáo") === 3,
    `${count("Tiền & công nợ")}/${count("Sổ sách & báo cáo")}`,
  );
  const books = sidebar.getByText("Sổ sách & báo cáo", { exact: true });
  await books.last().scrollIntoViewIfNeeded();
  await books.last().click();
  check(
    "D3 mở nhóm con của Đào Trí thấy Nhật ký chung",
    (await seen(
      page.locator('a[href*="journal-entries-finance?branch="]:visible'),
    )) || (await seen(page.getByText("Nhật ký chung", { exact: true }))),
  );
  await shot(page, "07-menu");
  await page.setViewportSize({ width: 390, height: 844 });
  await go(page, "/financial-statements-finance?tab=b03");
  await page.getByTestId("b03-row-70").waitFor();
  check(
    "D4 điện thoại: tab B03 không tràn trang",
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
  );
  await shot(page, "08-dien-thoai-b03");
  await go(page, "/permission");
  await page.getByRole("button", { name: "Thêm vai trò" }).first().click();
  await picker.waitFor();
  await page.waitForTimeout(600);
  const box = await picker.boundingBox();
  check(
    "D5 điện thoại: ô chọn mẫu hiện ngay đầu biểu mẫu",
    Boolean(box) && box.y + box.height < 844,
    JSON.stringify(box),
  );
  await shot(page, "09-dien-thoai-mau");
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message ?? error);
  for (const [i, b] of opened.entries())
    await b
      .contexts()[0]
      ?.pages()[0]
      ?.screenshot({ path: `${DIR}loi-${i}.png` });
} finally {
  for (const id of roleIds) await call("DELETE", `/api/v2/rbac-roles/${id}`);
  if (userId)
    await call("POST", `/api/v2/users-management/${userId}/deactivate`);
  await Promise.all(opened.map((b) => b.close()));
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTẤT CẢ PASS");
process.exit(state.failed ? 1 : 0);
