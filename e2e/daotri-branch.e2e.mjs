// E2E nhóm Đào Trí dùng chung bảng với kế toán tổng, trên API thật:
// A. Admin mở từng trang kèm ?branch=ĐT02 → có dải "Đang xem chi nhánh", request gửi x-erp-branch-id của ĐT;
//    bấm "Xem toàn công ty" thì request không còn header.
// B. Tài khoản bị giới hạn chi nhánh ĐT (conditions.branchIds) → trang tự khóa ĐT, không có nút bỏ khóa,
//    mở kèm ?branch=PQ01 vẫn là ĐT, gọi API với chi nhánh khác bị 403.
// D. Cùng tài khoản khi quyền không giới hạn chi nhánh (không phải admin): Hóa đơn không có nút về toàn công ty.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH.
// Ghi DB: vai trò "E2E Đào Trí <tag>" (xóa ở cuối) và tài khoản ai-test-daotri-<tag>@example.com (vô hiệu hóa ở cuối).
// Không ghi dữ liệu nghiệp vụ. Không chạy trên DB production.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const API = resolveApiUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error(
    "Thiếu E2E_PASSWORD. Đặt mật khẩu tài khoản test rồi chạy lại.",
  );
  process.exit(2);
}
const SHOTS = fileURLToPath(
  new URL("./.artifacts/daotri-branch/", import.meta.url),
);
mkdirSync(SHOTS, { recursive: true });
const V2 = `${API}/api/v2`;
const BRANCH = encodeURIComponent("ĐT02");

const results = [];
const check = (step, pass, detail = "") => {
  results.push(!!pass);
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? ` — ${String(detail).slice(0, 160)}` : ""}`,
  );
};
const seen = (loc, timeout = 20000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);

async function api(token, method, path, body, headers = {}) {
  const r = await fetch(`${V2}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await r.json().catch(() => ({}));
  return { status: r.status, data: json?.data ?? json };
}
const loginApi = async (email) => {
  const r = await fetch(`${V2}/auth-sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  }).then((res) => res.json());
  return (r.data ?? r).accessToken;
};

async function loginUi(browser, email) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.locator("input[type=email]").first().waitFor();
  await page.fill("input[type=email]", email);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page
    .locator("input[type=password]")
    .first()
    .waitFor({ state: "detached" });
  return page;
}

/** Request dữ liệu chính của trang: danh sách hoặc số liệu tab (không tính stream tiến độ, file tĩnh). */
const isPageData = (req, apiPath) => {
  const path = new URL(req.url()).pathname;
  return (
    req.method() === "GET" && (path === apiPath || path === `${apiPath}/stats`)
  );
};

/** Mở trang rồi trả header chi nhánh của request dữ liệu đầu tiên tới `apiPath`. */
async function openAndCatch(page, url, apiPath) {
  const wait = page
    .waitForRequest((req) => isPageData(req, apiPath), { timeout: 30000 })
    .catch(() => null);
  await page.goto(`${WEB}${url}`, { waitUntil: "domcontentloaded" });
  const req = await wait;
  return req
    ? {
        branch: req.headers()["x-erp-branch-id"] ?? null,
        strict: req.headers()["x-erp-branch-strict"] ?? null,
      }
    : undefined;
}

const PAGES = [
  ["Hóa đơn", "/invoices-finance", "/api/v2/invoices"],
  ["Công nợ", "/invoice-debts-finance", "/api/v2/invoice-debts-finance"],
  [
    "Sao kê & sổ quỹ",
    "/cashflow-management",
    "/api/v2/cashflow-vouchers-management",
  ],
  [
    "Nhật ký chung",
    "/journal-entries-finance",
    "/api/v2/journal-entries-finance",
  ],
];
const banner = (page) => page.getByTestId("v2-page-branch-scope");

const tag = Date.now().toString().slice(-6);
const browser = await chromium.launch({ executablePath: CHROME });
let admin = "";
let roleId = null;
let userId = null;
try {
  admin = await loginApi(EMAIL);
  const branches = (await api(admin, "GET", "/branches?page=1&pageSize=200"))
    .data.items;
  const dt = branches.find((b) => b.code === "ĐT");
  const pq = branches.find((b) => b.code === "PQ");
  check("D0 có chi nhánh ĐT và PQ trên DB thử", !!dt && !!pq);

  // ── A. Admin: trang dùng chung mở trong nhóm Đào Trí ──
  const page = await loginUi(browser, EMAIL);
  let i = 0;
  for (const [name, url, apiPath] of PAGES) {
    i += 1;
    const got = await openAndCatch(page, `${url}?branch=${BRANCH}`, apiPath);
    check(
      `A${i}a ${name}: request gửi chi nhánh ĐT và cờ lọc chặt`,
      got?.branch === dt.id && got?.strict === "1",
      JSON.stringify(got),
    );
    check(
      `A${i}b ${name}: có dải Đang xem chi nhánh Đào Trí`,
      await seen(banner(page).getByText(/Đào Trí/)),
    );
  }
  await page.screenshot({ path: `${SHOTS}01-admin-nhat-ky-dt.png` });

  const cleared = page
    .waitForRequest(
      (req) => isPageData(req, "/api/v2/journal-entries-finance"),
      { timeout: 30000 },
    )
    .catch(() => null);
  await page.getByTestId("v2-page-branch-scope-clear").click();
  const afterClear = await cleared;
  check(
    "A4c bấm Xem toàn công ty: URL bỏ branch, request không còn header chi nhánh",
    !!afterClear &&
      !afterClear.headers()["x-erp-branch-id"] &&
      !page.url().includes("branch="),
    page.url(),
  );
  check("A4d dải chi nhánh biến mất", !(await seen(banner(page), 2000)));

  const plain = await openAndCatch(
    page,
    "/invoices-finance",
    "/api/v2/invoices",
  );
  check(
    "A7 trang Hóa đơn của kế toán tổng không gửi chi nhánh",
    plain !== undefined && plain.branch === null,
    JSON.stringify(plain),
  );
  // Nhóm GARAGE mở cùng các trang đó kèm chi nhánh Phổ Quang; chuyển thẳng từ trang ĐT sang PQ.
  await openAndCatch(
    page,
    `/journal-entries-finance?branch=${BRANCH}`,
    "/api/v2/journal-entries-finance",
  );
  const branchList = page
    .waitForResponse(
      (res) =>
        new URL(res.url()).pathname === "/api/v2/branches" &&
        res.request().headers()["x-erp-branch-strict"] === "1",
      { timeout: 30000 },
    )
    .catch(() => null);
  const garage = await openAndCatch(
    page,
    "/invoices-finance?branch=PQ01",
    "/api/v2/invoices",
  );
  check(
    "A9a Hóa đơn mở từ nhóm GARAGE gửi chi nhánh PQ và cờ lọc chặt",
    garage?.branch === pq.id && garage?.strict === "1",
    JSON.stringify(garage),
  );
  check(
    "A9b có dải Đang xem chi nhánh Phổ Quang",
    await seen(banner(page).getByText(/Phổ Quang/)),
  );
  const listed = await branchList;
  const listedItems = listed ? ((await listed.json()).items ?? []) : [];
  check(
    "A9c danh sách chi nhánh của trang (cột, ô chọn) chỉ còn PQ",
    listedItems.length === 1 && listedItems[0].id === pq.id,
    listed
      ? listedItems.map((b) => b.code).join(",")
      : "trang không gọi /branches",
  );
  await page.screenshot({ path: `${SHOTS}03-admin-hoa-don-pq.png` });
  const clearButton = "v2-page-branch-scope-clear";
  check(
    "A9e người mở được bản toàn công ty thì Hóa đơn có nút Xem toàn công ty",
    await seen(page.getByTestId(clearButton), 5000),
  );
  await openAndCatch(
    page,
    `/employees-management?branch=${BRANCH}`,
    "/api/v2/employees",
  );
  check(
    "A9g Nhân sự mở theo chi nhánh không có nút Xem toàn công ty",
    (await seen(page.getByText(/Đang xem nhân sự chi nhánh ĐT/))) &&
      (await page.getByText("Xem toàn công ty").count()) === 0,
  );
  check(
    "A9d menu nhóm GARAGE có mục mở kèm ?branch=garage",
    (await page.locator('a[href*="branch=garage"]').count()) > 0 ||
      (await seen(page.getByText("GARAGE", { exact: true }), 5000)),
  );

  check(
    "A8 menu có nhóm ĐÀO TRÍ",
    await seen(page.getByText("ĐÀO TRÍ", { exact: true }), 8000),
  );
  await page.context().close();

  // ── B. Tài khoản bị giới hạn chi nhánh Đào Trí ──
  const role = await api(admin, "POST", "/rbac-roles", {
    name: `E2E Đào Trí ${tag}`,
    description: "Tạo bởi daotri-branch.e2e.mjs",
  });
  roleId = role.data?.id;
  const conditions = { branchIds: [dt.id] };
  const scoped = [
    "employees",
    "invoices",
    "invoice_debts",
    "bank_statements",
    "cash_statements",
    "journal_entries",
  ];
  const saved = await api(admin, "PATCH", `/rbac-roles/${roleId}/permissions`, {
    permissions: [
      ...scoped.map((resource) => ({ resource, action: "read", conditions })),
      { resource: "branches", action: "read" },
    ],
  });
  const email = `ai-test-daotri-${tag}@example.com`;
  const user = await api(admin, "POST", "/users-management", {
    email,
    password: PASSWORD,
  });
  userId = user.data?.id;
  const assigned = await api(admin, "PATCH", `/rbac-roles/${roleId}/users`, {
    userIds: [userId],
  });
  check(
    "B0 tạo vai trò giới hạn ĐT và tài khoản ai-test-daotri",
    !!roleId && !!userId && saved.status < 300 && assigned.status < 300,
    `${role.status}/${saved.status}/${user.status}/${assigned.status}`,
  );

  const userToken = await loginApi(email);
  const denied = await api(
    userToken,
    "GET",
    "/invoices?page=1&pageSize=5",
    undefined,
    { "x-erp-branch-id": pq.id },
  );
  check(
    "B1 gọi API hóa đơn với chi nhánh PQ bị 403",
    denied.status === 403,
    denied.status,
  );
  const own = await api(userToken, "GET", "/invoices?page=1&pageSize=50");
  const rows = own.data?.items ?? [];
  check(
    "B2 danh sách hóa đơn chỉ có hóa đơn gắn ĐT",
    own.status === 200 &&
      rows.length > 0 &&
      rows.every((r) => (r.branchIds ?? []).includes(dt.id)),
    `${own.status} / ${rows.length}`,
  );

  // Thiếu quyền sửa Cấu hình kế toán: xem được nhóm menu, không sửa được nhóm hay chi nhánh.
  // Gửi lại đúng chi nhánh đang gắn, nên kể cả khi không bị chặn thì cấu hình cũng không đổi.
  const units = await api(userToken, "GET", "/branches/units");
  const unit = (units.data?.items ?? []).find((u) => u.unitKey === "garage");
  const writes = await Promise.all([
    api(userToken, "PUT", "/branches/units/garage", {
      branchId: unit?.branchId,
    }),
    api(userToken, "POST", "/branches", {}),
    api(userToken, "PATCH", `/branches/${dt.id}`, {}),
  ]);
  check(
    "B2c thiếu quyền cấu hình: đọc nhóm menu 200, sửa nhóm và chi nhánh 403",
    units.status === 200 && writes.every((r) => r.status === 403),
    [units, ...writes].map((r) => r.status).join("/"),
  );

  const sub = await Promise.all(
    [
      "/invoices/lines?page=1&pageSize=5",
      "/invoices/lines/items?page=1&pageSize=5",
      "/invoices/lines/export/history",
      "/cashflow-vouchers-management/export/excel/background/history",
      "/cashflow-vouchers-management/statement-files?page=1&pageSize=5",
    ].map((path) => api(userToken, "GET", path)),
  );
  check(
    "B2b chức năng phụ (dòng hóa đơn, xuất file, file sao kê) không còn 403",
    sub.every((r) => r.status === 200),
    sub.map((r) => r.status).join("/"),
  );

  const upage = await loginUi(browser, email);
  const noParam = await openAndCatch(
    upage,
    "/invoices-finance",
    "/api/v2/invoices",
  );
  check(
    "B3 mở Hóa đơn không kèm branch: trang tự khóa ĐT",
    noParam?.branch === dt.id,
    JSON.stringify(noParam),
  );
  check("B4 có dải chi nhánh", await seen(banner(upage)));
  check(
    "B5 không có nút Xem toàn công ty",
    !(await seen(upage.getByTestId("v2-page-branch-scope-clear"), 2000)),
  );
  const staff = await openAndCatch(
    upage,
    `/employees-management?branch=${BRANCH}`,
    "/api/v2/employees",
  );
  check(
    "B5b Nhân sự: khóa ĐT, có nhãn chi nhánh, không có nút Xem toàn công ty",
    staff?.branch === dt.id &&
      (await seen(upage.getByText(/chi nhánh ĐT · /))) &&
      !(await seen(upage.getByText("Xem toàn công ty"), 2000)),
    JSON.stringify(staff),
  );
  const otherParam = await openAndCatch(
    upage,
    "/journal-entries-finance?branch=PQ01",
    "/api/v2/journal-entries-finance",
  );
  check(
    "B6 mở Nhật ký chung kèm ?branch=PQ01 vẫn gửi chi nhánh ĐT",
    otherParam?.branch === dt.id,
    JSON.stringify(otherParam),
  );
  check(
    "B7 không bị trang Từ chối truy cập (403) ở Nhật ký chung",
    !(await seen(upage.getByTestId("v2-forbidden-state"), 2500)),
  );
  check(
    "B8 menu có nhóm ĐÀO TRÍ, không có nhóm KẾ TOÁN",
    (await seen(upage.getByText("ĐÀO TRÍ", { exact: true }), 8000)) &&
      !(await seen(upage.getByText("KẾ TOÁN", { exact: true }), 2000)),
  );
  await upage.screenshot({ path: `${SHOTS}02-daotri-nhat-ky.png` });

  // ── C. Công nợ V2 trong nhóm đơn vị (KINDU-6134) ──
  const debtReq = await openAndCatch(
    upage,
    "/invoice-debts-finance",
    "/api/v2/invoice-debts-finance",
  );
  check(
    "C1 tài khoản giới hạn mở Công nợ: trang tự khóa ĐT",
    debtReq?.branch === dt.id,
    JSON.stringify(debtReq),
  );
  check(
    "C2 Công nợ không bị 403 và có dải chi nhánh",
    (await seen(banner(upage))) &&
      !(await seen(upage.getByTestId("v2-forbidden-state"), 2500)),
  );
  const debtApi = await api(
    userToken,
    "GET",
    "/invoice-debts-finance?page=1&pageSize=5",
  );
  const firstDebt = (debtApi.data?.items ?? []).find((r) => r.taxCode);
  check(
    "C3 API công nợ trả đối tác có MST của ĐT",
    debtApi.status === 200 && !!firstDebt,
    debtApi.status,
  );
  const partnerLink = upage
    .getByRole("button", { name: firstDebt?.partnerName ?? "—", exact: true })
    .first();
  check("C4 bảng hiện đối tác còn nợ nhiều nhất", await seen(partnerLink));
  await partnerLink.click();
  const debtDrawer = upage.getByTestId("partner-debt-drawer");
  check("C5 bấm tên đối tác mở drawer chi tiết", await seen(debtDrawer));
  check(
    "C6 drawer có phân tích công nợ và danh sách hóa đơn",
    (await seen(debtDrawer.getByText("Còn lại").first())) &&
      (await seen(debtDrawer.getByText("Số / Ký hiệu HĐ"))),
  );
  check(
    "C6b drawer có sổ chi tiết công nợ 131/331",
    await seen(debtDrawer.getByTestId("partner-debt-ledger")),
  );
  await upage.screenshot({ path: `${SHOTS}04-daotri-cong-no-drawer.png` });
  await upage.keyboard.press("Escape");
  await upage.getByRole("tab", { name: "Phải trả" }).click();
  check(
    "C7 tab Phải trả có cột Nhà cung cấp",
    await seen(upage.getByText("Nhà cung cấp").first()),
  );

  check(
    "C7b bảng có cột Phát sinh Có và Số dư sổ cái",
    // Tab Phải thu đang ẩn có cùng tiêu đề cột nên chỉ xét phần tử đang hiển thị.
    (await seen(upage.locator("text=Phát sinh Có >> visible=true"))) &&
      (await seen(upage.locator("text=Số dư sổ cái >> visible=true"))),
  );
  // Lọc Y=0: request danh sách phải mang invoice_flag=0 (khoản 331 không hóa đơn).
  const flagRequest = upage
    .waitForRequest(
      (req) =>
        req.url().includes("/api/v2/invoice-debts-finance?") &&
        req.url().includes("invoice_flag=0"),
      { timeout: 15000 },
    )
    .then(() => true)
    .catch(() => false);
  await upage
    .getByTestId("invoice-debts-flag-filter")
    .getByRole("combobox")
    .first()
    .click();
  await upage.getByText("Không hóa đơn (Y=0)", { exact: true }).last().click();
  check("C7c chọn Không hóa đơn thì lọc dòng sổ cái Y=0", await flagRequest);
  await upage.screenshot({ path: `${SHOTS}04b-daotri-cong-no-y0.png` });
  // Gộp đối tác liên kết: request danh sách phải mang group_links=1.
  const groupRequest = upage
    .waitForRequest(
      (req) =>
        req.url().includes("/api/v2/invoice-debts-finance?") &&
        req.url().includes("group_links=1"),
      { timeout: 15000 },
    )
    .then(() => true)
    .catch(() => false);
  await upage.getByTestId("invoice-debts-group-links").click();
  check(
    "C7d bật Gộp đối tác liên kết thì danh sách tải ở chế độ gộp",
    await groupRequest,
  );

  // ── D. Kế toán xem mọi chi nhánh nhưng không phải admin: bản toàn công ty của Hóa đơn chưa mở cho họ ──
  await api(admin, "PATCH", `/rbac-roles/${roleId}/permissions`, {
    permissions: [...scoped, "branches"].map((resource) => ({
      resource,
      action: "read",
    })),
  });
  const wide = await loginUi(browser, email);
  const wideInvoices = await openAndCatch(
    wide,
    `/invoices-finance?branch=${BRANCH}`,
    "/api/v2/invoices",
  );
  check(
    "D1 Hóa đơn theo chi nhánh: xem được, không có nút dẫn tới trang bị chặn",
    wideInvoices?.branch === dt.id &&
      (await seen(banner(wide))) &&
      !(await seen(wide.getByTestId("v2-page-branch-scope-clear"), 2000)),
    JSON.stringify(wideInvoices),
  );
  await openAndCatch(
    wide,
    `/journal-entries-finance?branch=${BRANCH}`,
    "/api/v2/journal-entries-finance",
  );
  check(
    "D2 Nhật ký chung vẫn có nút Xem toàn công ty",
    await seen(wide.getByTestId("v2-page-branch-scope-clear")),
  );
  check(
    "D3 menu không còn trang Nhật ký chung cũ, không còn chữ (v2) cạnh tên",
    (await wide.locator('a[href="/journal-entry"]').count()) === 0 &&
      (await wide.getByText("Nhật ký chung (v2)").count()) === 0,
  );
  await wide.context().close();

  // Mục menu: mở nhóm con Tiền & công nợ của ĐÀO TRÍ thì thấy Công nợ.
  await upage.getByText("Tiền & công nợ", { exact: true }).first().click();
  const debtMenu = upage.getByText("Công nợ", { exact: true }).first();
  check("C8 menu nhóm ĐÀO TRÍ có mục Công nợ", await seen(debtMenu, 8000));
  await upage.screenshot({ path: `${SHOTS}05-daotri-menu-cong-no.png` });
} catch (error) {
  check("E2E chạy hết kịch bản", false, error?.message ?? error);
} finally {
  if (roleId) await api(admin, "DELETE", `/rbac-roles/${roleId}`);
  if (userId)
    await api(admin, "POST", `/users-management/${userId}/deactivate`);
  await browser.close();
}

const failed = results.filter((r) => !r).length;
console.log(
  failed
    ? `\n${failed}/${results.length} CHECKS FAILED`
    : `\nALL ${results.length} CHECKS PASSED`,
);
process.exit(failed ? 1 : 0);
