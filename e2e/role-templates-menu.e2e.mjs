// E2E vai trò mẫu, menu theo khung nhóm con và B03 trong Báo cáo tài chính (KINDU-6418..6422), trên API thật:
// A. Thêm vai trò từ mẫu Kế toán viên + chi nhánh Đào Trí, lưu, đối chiếu quyền qua API, mở lại đúng.
// B. B03 ở Báo cáo tài chính khớp API theo công ty và chi nhánh; link cũ chuyển hướng, giữ chi nhánh.
// C. Tài khoản chỉ có quyền sao kê: chỉ thấy B03. D. Menu: Kế toán, Garage, Đào Trí cùng khung.
// Trả về trang lưu đồ e2e/.artifacts/role-templates-menu/index.html (nội dung: role-templates-menu.flows.mjs);
// chỉ sửa lời thì chạy lại với E2E_FLOW_REBUILD=1, không mở trình duyệt vào ERP và không ghi DB.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH.
// Ghi DB: hai vai trò "E2E Mẫu <tag>", "E2E Sao kê <tag>" (xóa ở cuối) và tài khoản
// ai-test-saoke-<tag>@example.com (vô hiệu hóa ở cuối). Không chạy trên DB production.
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./role-templates-menu.flows.mjs";

const { state, check: log } = makeChecker();
const flow = createFlowPage({
  root: SHOTS,
  name: "role-templates-menu",
  title: "Vai trò mẫu, B03 và menu mới",
  web: WEB,
  flows: FLOWS,
  checker: { state, check: log },
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const tag = Date.now().toString().slice(-6);
const YEAR = new Date().getFullYear();
const B03 = "Lưu chuyển tiền tệ";
const LEDGER_TABS = ["Kết quả kinh doanh", "Cân đối phát sinh"];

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
  const page = await newSharpPage(session.browser, session.page);
  opened.push({ browser: session.browser, page });
  page.setDefaultTimeout(30000);
  return page;
};
const go = (page, path) =>
  page.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
/** Làm mờ số tiền: demo chép từ dữ liệu thật, trang lưu đồ ai trong mạng Tailscale cũng mở được. */
const maskAmounts = (page) =>
  page.addStyleTag({
    content: "td:nth-child(n+3){filter:blur(7px)!important}",
  });
const tab = (page, name) => page.getByRole("tab", { name });
/** Dòng 70 của B03 trên màn hình so với API cùng phạm vi. */
const compareB03 = async (page, flowKey, label, headers, as = call) => {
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
  flow.check(
    flowKey,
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
  const addRole = page.getByRole("button", { name: "Thêm vai trò" }).first();
  await addRole.waitFor();
  // Cột Người dùng là email nhân viên thật
  await page.getByRole("row").nth(1).waitFor();
  await page.addStyleTag({
    content: "td:nth-child(4){filter:blur(7px)!important}",
  });
  await flow.shot(page, "A", "open", [
    [null, "Mở Hệ thống, Quản lý truy cập, Phân quyền & Vai trò"],
    [addRole, "Bấm Thêm vai trò"],
  ]);
  await addRole.click();
  const picker = page.getByTestId("role-template-picker");
  await picker.waitFor();
  const templateBox = picker.getByRole("combobox", { name: "Vai trò mẫu" });
  await templateBox.click();
  await page.getByText("Kế toán viên", { exact: true }).first().waitFor();
  await flow.shot(page, "A", "template", [
    [templateBox, "Bấm ô Vai trò mẫu"],
    [page.getByRole("option", { name: /^Kế toán viên/ }), "Chọn Kế toán viên"],
  ]);
  await page.getByText("Kế toán viên", { exact: true }).first().click();
  flow.check(
    "A",
    "A1 chọn mẫu điền tên vai trò",
    await page
      .locator('input[value="Kế toán viên"]')
      .first()
      .waitFor()
      .then(() => true)
      .catch(() => false),
  );
  await flow.shot(page, "A", "fill", [], {
    show: [
      page.locator('input[value="Kế toán viên"]'),
      page.locator("textarea:visible"),
    ],
  });
  const branchBox = picker.getByLabel("Chi nhánh").first();
  await branchBox.click();
  const daoTri = page.getByRole("option", { name: /Đào Trí/ }).first();
  await daoTri.waitFor();
  await flow.shot(page, "A", "branch", [
    [branchBox, "Bấm ô Chi nhánh"],
    [daoTri, "Chọn Đào Trí"],
  ]);
  await daoTri.click();
  await picker.getByText("Chi nhánh", { exact: true }).click();
  flow.check(
    "A",
    "A2 nói rõ chi nhánh không áp cho quyền riêng của Garage",
    await seen(picker.getByText(/quyền riêng của Garage/)),
  );
  flow.check(
    "A",
    "A3 không còn nhóm Tài nguyên khác, tên quyền là tiếng Việt",
    !(await seen(page.getByText("Tài nguyên khác"), 1000)) &&
      (await page.getByText("Sales Orders").count()) === 0 &&
      (await seen(page.getByText("Đơn bán hàng", { exact: true }))),
  );
  const name = `E2E Mẫu ${tag}`;
  const nameId = await page
    .locator('input[value="Kế toán viên"]')
    .first()
    .evaluate((el) => (el.dataset.e2e = "role-name"));
  const nameInput = page.locator(`[data-e2e="${nameId}"]`);
  await nameInput.fill(name);
  const save = page.getByRole("button", { name: /^(Lưu|Thêm|Tạo)/ }).last();
  await flow.shot(page, "A", "save", [
    [nameInput, "Sửa tên vai trò nếu cần"],
    [save, "Bấm Lưu"],
  ]);
  await save.click();
  await picker.waitFor({ state: "detached" });
  // Mẫu HCNS chi nhánh: chưa chọn chi nhánh thì không lưu (chỉ thử rồi đóng, không ghi DB)
  await addRole.click();
  await templateBox.click();
  await page.getByText("HCNS chi nhánh", { exact: true }).first().click();
  let posted = 0;
  const countPost = (r) => {
    if (r.method() === "POST" && r.url().includes("/rbac-roles")) posted++;
  };
  page.on("request", countPost);
  await page
    .getByRole("button", { name: /^(Lưu|Thêm|Tạo)/ })
    .last()
    .click();
  await page.waitForTimeout(1000);
  page.off("request", countPost);
  flow.check(
    "A",
    "A3b mẫu HCNS chi nhánh chưa chọn chi nhánh thì không lưu được",
    posted === 0 &&
      (await picker
        .getByText("Vai trò này phải chọn ít nhất một chi nhánh.")
        .isVisible()),
  );
  await go(page, "/permission");
  await addRole.waitFor();
  const roles = dataOf(
    await call(
      "GET",
      `/api/v2/rbac-roles?page=1&pageSize=50&search=${encodeURIComponent(name)}`,
    ),
  );
  const role = (roles.items ?? roles).find((r) => r.name === name);
  flow.check("A", "A4 lưu được vai trò", Boolean(role));
  roleIds.push(role.id);
  const saved = dataOf(
    await call("GET", `/api/v2/rbac-roles/${role.id}/permissions`),
  ).permissions;
  const has = (resource, action) =>
    saved.some((p) => p.resource === resource && p.action === action);
  flow.check(
    "A",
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
  flow.check(
    "A",
    "A6 chi nhánh Đào Trí gắn vào hóa đơn, nhật ký, tài sản, đơn mua; không gắn vào khách hàng",
    scoped.length > 0 &&
      scoped.every((p) => branchesOf(p).join() === dt.id) &&
      saved
        .filter((p) => p.resource === "business_partners")
        .every((p) => !branchesOf(p).length),
  );
  await go(page, "/permission");
  const roleRow = page.getByRole("row").filter({ hasText: name });
  await page.getByPlaceholder(/Tìm/).first().fill(name);
  await roleRow.first().waitFor();
  await page.waitForTimeout(1000);
  await roleRow.first().hover();
  const view = roleRow.getByRole("button", { name: /Xem chi tiết/ }).last();
  await flow.shot(
    page,
    "A",
    "reopen",
    [[view, "Rê vào dòng, bấm hình con mắt để xem"]],
    { hover: roleRow.first() },
  );
  await view.click();
  flow.check(
    "A",
    "A7 mở lại thấy chi nhánh Đào Trí, không có ô chọn mẫu",
    (await seen(
      page.getByTestId("role-branch-scope-invoices").getByText(/Đào Trí/),
    )) && (await picker.count()) === 0,
  );
  await flow.shot(
    page,
    "A",
    "reopen",
    [
      [
        page.getByTestId("role-branch-scope-invoices"),
        "Xem chi nhánh dưới dòng Hóa đơn",
      ],
    ],
    { minWidth: 700 },
  );

  // ── B. B03 trong Báo cáo tài chính ──
  await go(page, "/financial-statements-finance");
  await tab(page, B03).waitFor();
  const sidebar = page.getByTestId("v2-sidebar");
  /** Mở nhóm con thứ `nth` trên menu, chụp cùng mục `item` trong nhóm. */
  const menuShot = async (key, node, nth, group, item, actions) => {
    const parent = sidebar.getByText(group, { exact: true }).nth(nth);
    await parent.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await parent.click();
    // Nhóm con mở ra ở cuối trang
    const child = page
      .getByText(item, { exact: true })
      .locator("visible=true")
      .last();
    await child.waitFor();
    await flow.shot(page, key, node, [
      [parent, actions[0]],
      [child, actions[1]],
    ]);
    return child;
  };
  const closeMenu = async () => {
    await page.mouse.click(900, 20);
    await page.waitForTimeout(300);
  };
  await tab(page, B03).click();
  await page.getByTestId("b03-row-70").waitFor();
  await maskAmounts(page);
  await menuShot("B", "menu", 0, "Sổ sách & báo cáo", "Báo cáo tài chính", [
    "Bấm Sổ sách & báo cáo ở nhóm Kế toán",
    "Chọn Báo cáo tài chính",
  ]);
  await closeMenu();
  await flow.shot(
    page,
    "B",
    "tab",
    [[tab(page, B03), "Bấm Lưu chuyển tiền tệ"]],
    { minWidth: 700 },
  );
  await compareB03(page, "B", "B1 B03 toàn công ty khớp số hệ thống tính");
  flow.check(
    "B",
    "B2 tab B03 không có ô Sổ và công tắc chờ duyệt",
    !(await page
      .getByRole("combobox", { name: "Sổ", exact: true })
      .isVisible()
      .catch(() => false)) &&
      !(await page
        .getByText("Gồm chờ duyệt")
        .isVisible()
        .catch(() => false)),
  );
  await flow.shot(page, "B", "full", [
    [
      page.getByTestId("b03-row-70").locator("td").first(),
      "Xem tiền cuối kỳ ở dòng mã 70",
    ],
  ]);
  await go(
    page,
    `/cashflow-management?tab=b03&branch=${encodeURIComponent("ĐT02")}`,
  );
  await page.waitForURL(/financial-statements-finance/);
  const url = new URL(page.url());
  flow.check(
    "B",
    "B3 link B03 cũ sang Báo cáo tài chính, giữ chi nhánh",
    url.searchParams.get("tab") === "b03" &&
      url.searchParams.get("branch") === "ĐT02",
    url.pathname + url.search,
  );
  await compareB03(
    page,
    "B",
    "B4 B03 chi nhánh Đào Trí khớp số hệ thống tính",
    {
      "x-erp-branch-id": dt.id,
    },
  );
  await maskAmounts(page);
  await menuShot("B", "branch", 2, "Sổ sách & báo cáo", "Báo cáo tài chính", [
    "Bấm Sổ sách & báo cáo ở nhóm Đào Trí",
    "Chọn Báo cáo tài chính, rồi mở lại B03",
  ]);
  await go(page, "/cashflow-management");
  await page.getByRole("tab").first().waitFor();
  flow.check(
    "B",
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
    "B",
    "C1 chỉ có quyền sao kê vẫn xem được B03, đúng phần số họ được xem",
    undefined,
    apiCall(await apiLogin(email)),
  );
  flow.check(
    "B",
    "C1b báo rõ báo cáo chỉ gồm sao kê ngân hàng",
    await seen(clerk.getByRole("note")),
  );
  flow.check(
    "B",
    "C2 không thấy báo cáo từ bút toán",
    (await Promise.all(LEDGER_TABS.map((n) => tab(clerk, n).count()))).every(
      (n) => n === 0,
    ),
  );
  await maskAmounts(clerk);
  await flow.shot(
    clerk,
    "B",
    "partial",
    [[null, "Đọc dòng báo Báo cáo chưa đủ dưới tên trang"]],
    {
      show: [clerk.getByRole("heading", { name: /Báo cáo tài chính/ })],
      minWidth: 700,
    },
  );

  // ── D. Menu ──
  await go(page, "/financial-statements-finance?tab=b03");
  await page.getByTestId("b03-row-70").waitFor();
  await maskAmounts(page);
  const text = await sidebar.innerText();
  const order = ["KẾ TOÁN", "QUẢN TRỊ", "GARAGE", "ĐÀO TRÍ"].map((s) =>
    text.indexOf(s),
  );
  flow.check(
    "C",
    "D1 Kế toán, Quản trị đứng trước Garage, Đào Trí",
    order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1])),
    order.join(","),
  );
  const count = (s) => text.split(s).length - 1;
  flow.check(
    "C",
    "D2 ba nơi cùng nhóm con Tiền & công nợ, Sổ sách & báo cáo",
    count("Tiền & công nợ") === 3 && count("Sổ sách & báo cáo") === 3,
    `${count("Tiền & công nợ")}/${count("Sổ sách & báo cáo")}`,
  );
  const MONEY = ["Tiền & công nợ", "Sao kê & sổ quỹ"];
  const BOOKS = ["Sổ sách & báo cáo", "Nhật ký chung"];
  const places = [
    ["company-own", 0, "Thiết lập kế toán", "Hệ thống tài khoản"],
    ["company-money", 0, ...MONEY],
    ["company-books", 0, ...BOOKS],
    ["garage-own", 0, "Dịch vụ & khách hàng", "Hoạt động garage"],
    ["garage-money", 1, ...MONEY],
    ["garage-books", 1, ...BOOKS],
    ["daotri-own", 1, "Mua hàng & kho", "Phụ tùng Vinfast"],
    ["daotri-money", 2, ...MONEY],
    ["daotri-books", 2, ...BOOKS],
  ];
  for (const [node, nth, group, item] of places) {
    await menuShot("C", node, nth, group, item, [
      `Bấm ${group}`,
      `Chọn mục cần mở, ví dụ ${item}`,
    ]);
    await closeMenu();
  }
  flow.check(
    "C",
    "D3 mở được nhóm con ở cả ba nơi và thấy đúng mục bên trong",
    true,
    `${places.length} nhóm`,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await go(page, "/financial-statements-finance?tab=b03");
  await page.getByTestId("b03-row-70").waitFor();
  flow.check(
    "B",
    "D4 điện thoại: tab B03 không tràn trang",
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
  );
  await go(page, "/permission");
  await page.getByRole("button", { name: "Thêm vai trò" }).first().click();
  await picker.waitFor();
  await page.waitForTimeout(600);
  const box = await picker.boundingBox();
  flow.check(
    "A",
    "D5 điện thoại: ô chọn mẫu hiện ngay đầu biểu mẫu",
    Boolean(box) && box.y + box.height < 844,
    JSON.stringify(box),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(...opened.map((o) => o.page));
} finally {
  for (const id of roleIds) await call("DELETE", `/api/v2/rbac-roles/${id}`);
  if (userId)
    await call("POST", `/api/v2/users-management/${userId}/deactivate`);
  await Promise.all(opened.map((o) => o.browser.close()));
}
process.exit(await flow.finish());
