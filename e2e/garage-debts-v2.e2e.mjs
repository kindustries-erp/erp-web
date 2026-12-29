// E2E Công nợ garage V2 (/cashflow-garage, trước là /garage-debts-v2), plan garage-debts-v2 mục 4.1.3.
// A. Tải trang: tab Tổng quan, thẻ KPI và mốc thời gian.
// B. Tab Phải thu: mặc định "Còn nợ" (scope=outstanding); chọn "Tất cả" → scope=all, nhiều dòng hơn hoặc bằng.
// C. Bấm biển số mở drawer xe: thẻ thu/trả/chênh lệch, bảng phiếu.
// D. Tạo phiếu thu từ drawer (số tiền nhỏ) → POST 2xx, còn nợ của phiếu giảm đúng số tiền; `finally` hủy phiếu
//    và kiểm còn nợ trở lại như cũ.
// E. Xuất Excel Phải thu theo bộ lọc hiện tại → job hoàn tất.
// F. Mobile 390x844: tab Phải thu và drawer xe dùng được, không tràn ngang.
// Chỉ chạy trên DB dev/test/staging. Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-debts-v2
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { focusTableSearch } from "./v2-table-helpers.mjs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";
import {
  closeVoucherBalances,
  flowHeaders,
} from "./garage-voucher-helpers.mjs";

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
const BASE = "/api/v2/cashflow-garage/debts";
const VOUCHERS = "/api/v2/cashflow-garage/vouchers";
const AMOUNT = 1000;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}debts-${name}.png` }).catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}
const poll = async (fn, ok, ms = 15000) => {
  const end = Date.now() + ms;
  let value = await fn();
  while (!ok(value) && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 700));
    value = await fn();
  }
  return value;
};

// ---------- API ----------
const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...flowHeaders(method),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};
const groupCases = async (groupKey) =>
  (
    await api(
      "GET",
      `${BASE}/customers/cases?groupBy=vehicle&groupKey=${encodeURIComponent(groupKey)}&page=1&pageSize=200`,
    )
  ).data?.items ?? [];

/** Xe còn phải thu có phiếu gắn vụ việc, còn nợ của khách ≥ AMOUNT (để tạo phiếu thu thử). */
async function findTarget() {
  const list = await api(
    "GET",
    `${BASE}/customers?groupBy=vehicle&scope=outstanding&page=1&pageSize=50&sort=-balanceAmount`,
  );
  for (const g of list.data?.items ?? []) {
    if (!g.groupKey || g.groupKey.includes("case:")) continue;
    const row = (await groupCases(g.groupKey)).find(
      (r) =>
        r.caseId && r.balanceAmount >= AMOUNT && r.customerBalance >= AMOUNT,
    );
    if (row) return { group: g, row };
  }
  return null;
}
const target = await findTarget();
check(
  "A1 có xe còn phải thu để thử",
  Boolean(target),
  target ? `${target.group.groupKey} / ${target.row.caseCode}` : "",
);
const caseBalance = async () =>
  (await groupCases(target.group.groupKey)).find(
    (r) => r.caseId === target.row.caseId,
  )?.balanceAmount;
const createdVoucherIds = [];

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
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
const listResponse = (page, pred = () => true) =>
  page.waitForResponse(
    (r) =>
      r.request().method() === "GET" &&
      new URL(r.url()).pathname === `${BASE}/customers` &&
      pred(new URL(r.url())),
    { timeout: 20000 },
  );
const openPage = async (page) => {
  await page.goto(`${WEB}/cashflow-garage?tab=overview`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("debts-overview-tab").waitFor();
};
/** Chọn tab trang; trên mobile tab nằm trong sheet mở từ nút `v2-tab-bar-mobile-trigger`. */
const selectTab = async (page, name) => {
  const trigger = page.getByTestId("v2-tab-bar-mobile-trigger").first();
  if (await trigger.isVisible().catch(() => false)) await trigger.click();
  await page.getByRole("tab", { name }).click();
};
/** Mở tab Phải thu, lọc theo biển số, bấm biển số để mở drawer xe. */
const openVehicleDrawer = async (page) => {
  await Promise.all([listResponse(page), selectTab(page, "Phải thu")]);
  const searched = (u) =>
    u.searchParams.get("search") === target.group.groupKey;
  // Mobile: nút tìm kiếm mở sheet (tìm kiếm + nhóm lọc), bấm "Áp dụng" mới gửi.
  const mobileSearch = page.getByTestId("v2-table-mobile-search-filter-btn");
  if (await mobileSearch.isVisible().catch(() => false)) {
    await mobileSearch.click();
    // Placeholder ô tìm kiếm khác nhau theo bảng: lấy ô trong mục "Tìm kiếm" của sheet.
    await page
      .locator("section")
      .filter({
        has: page.getByRole("heading", { name: "Tìm kiếm", exact: true }),
      })
      .locator("input")
      .last()
      .fill(target.group.groupKey);
    await Promise.all([
      listResponse(page, searched),
      page.getByRole("button", { name: "Áp dụng" }).last().click(),
    ]);
  } else {
    await Promise.all([
      listResponse(page, searched),
      focusTableSearch(page).then((box) => box.fill(target.group.groupKey)),
    ]);
  }
  // Biển số là text thường; mở drawer bằng icon "Xem chi tiết" trong đúng dòng (desktop) hoặc thẻ (mobile).
  // Nút tìm kiếm mobile không nằm trong tbody/li nên không bị chọn nhầm.
  await page
    .locator("tbody tr, li")
    .filter({ hasText: target.group.groupKey })
    .getByRole("button", { name: "Xem chi tiết", exact: true })
    .locator("visible=true")
    .first()
    .click();
  await page.getByTestId("debt-group-drawer").waitFor();
  // Nội dung tab render ngoài phần tử drawer nên lấy theo testid của tab.
  const tab = page.getByTestId("debt-group-tab-RECEIVABLE");
  await tab.waitFor();
  return tab;
};

const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  acceptDownloads: true,
});
const page = await uiLogin(desktop);
const balanceBefore = target ? await caseBalance() : null;

try {
  // A. Tổng quan.
  await step("A2 trang mở tab Tổng quan, có thẻ KPI và mốc", page, async () => {
    const analytics = page.waitForResponse(
      (r) => new URL(r.url()).pathname === `${BASE}/overview`,
    );
    await openPage(page);
    const res = await analytics;
    await page.getByTestId("debt-horizon-grid").waitFor();
    await shot(page, "A-overview");
    check(
      "A2 trang mở tab Tổng quan, có thẻ KPI và mốc",
      res.ok() &&
        (await page.getByText("Thu chi & công nợ").first().isVisible()),
      `analytics ${res.status()}`,
    );
  });

  // B. Phải thu: Còn nợ / Tất cả.
  await step("B1 Phải thu mặc định Còn nợ", page, async () => {
    const first = listResponse(page);
    await page.getByRole("tab", { name: "Phải thu" }).click();
    const res = await first;
    const url = new URL(res.url());
    const toggle = page.getByRole("button", { name: "Xem theo" }).first();
    check(
      "B1 Phải thu mặc định Còn nợ",
      url.searchParams.get("scope") === "outstanding" &&
        url.searchParams.get("groupBy") === "vehicle" &&
        /Còn nợ/.test(await toggle.innerText()),
      url.search,
    );
    const outstanding = (await res.json())?.pagination?.total ?? 0;
    const all = listResponse(
      page,
      (u) => u.searchParams.get("scope") === "all",
    );
    await toggle.click();
    await page.getByRole("option", { name: /Tất cả/ }).click();
    const resAll = await all;
    const total = (await resAll.json())?.pagination?.total ?? 0;
    check(
      "B2 chọn Tất cả gửi scope=all, số dòng ≥ Còn nợ",
      resAll.ok() && total >= outstanding,
      `còn nợ ${outstanding}, tất cả ${total}`,
    );
    await shot(page, "B-scope");
  });

  // C. Drawer xe.
  await step("C1 mở drawer xe", page, async () => {
    if (!target) throw new Error("không có xe thử");
    await openPage(page);
    const drawer = await openVehicleDrawer(page);
    // Dữ liệu bảng tải sau khi tab mount: chờ có timeout thay vì isVisible() tức thời.
    const hasCase = await drawer
      .getByText(target.row.caseCode, { exact: true })
      .first()
      .waitFor({ state: "visible", timeout: 15000 })
      .then(() => true)
      .catch(() => false);
    await shot(page, "C-drawer");
    check("C1 mở drawer xe, thấy phiếu còn nợ", hasCase, target.row.caseCode);
  });

  // D. Tạo phiếu thu từ drawer.
  await step("D1 tạo phiếu thu từ drawer", page, async () => {
    if (!target) throw new Error("không có xe thử");
    const drawer = page.getByTestId("debt-group-tab-RECEIVABLE");
    const row = drawer
      .locator("tbody tr")
      .filter({ hasText: target.row.caseCode })
      .first();
    await row.hover();
    const direct = row.getByRole("button", { name: "Tạo phiếu thu" });
    if (await direct.isVisible().catch(() => false)) await direct.click();
    else {
      await row.getByRole("button", { name: "Thao tác khác" }).click();
      await page.getByRole("menuitem", { name: "Tạo phiếu thu" }).click();
    }
    // Drawer phiếu thu chi: phiếu DV và số tiền còn nợ điền sẵn, biển số của xe.
    const voucherDrawer = page
      .getByRole("dialog")
      .filter({ has: page.getByTestId("garage-cashflow-drawer") })
      .last();
    await voucherDrawer.waitFor();
    check(
      "D1a drawer phiếu thu chi có phiếu DV chọn sẵn",
      await voucherDrawer
        .getByTestId("garage-cashflow-drawer")
        .getByText(target.row.caseCode)
        .first()
        .isVisible(),
      target.row.caseCode,
    );
    const amountInput = voucherDrawer.getByPlaceholder("Nhập số tiền").first();
    await amountInput.click();
    await page.keyboard.press("Control+A");
    await page.keyboard.press("Backspace");
    await page.keyboard.type(String(AMOUNT));
    // Phiếu chia theo khoản nợ (KINDU-6519): số của khoản đang chọn phải khớp số tiền phiếu.
    await voucherDrawer
      .getByRole("textbox", { name: /^Số tiền cho / })
      .first()
      .click();
    await page.keyboard.press("Control+A");
    await page.keyboard.press("Backspace");
    await page.keyboard.type(String(AMOUNT));
    const saved = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        new URL(r.url()).pathname === VOUCHERS,
    );
    await voucherDrawer.getByRole("button", { name: "Lưu phiếu" }).click();
    const res = await saved;
    const body = await res.json().catch(() => ({}));
    const id = body?.data?.id;
    if (id) createdVoucherIds.push(id);
    const balancesShown = await closeVoucherBalances(page);
    check(
      "D1 POST phiếu thu trả 2xx",
      res.ok(),
      `${res.status()} ${body?.data?.voucherCode ?? ""}`,
    );
    check("D1b hiện công nợ sau khi ghi phiếu", balancesShown);
    const after = await poll(
      caseBalance,
      (b) =>
        typeof b === "number" && Math.abs(balanceBefore - AMOUNT - b) < 0.01,
    );
    check(
      "D2 còn nợ của phiếu giảm đúng số tiền",
      Math.abs(balanceBefore - AMOUNT - after) < 0.01,
      `trước ${balanceBefore}, sau ${after}`,
    );
    await shot(page, "D-voucher");
  });

  // E. Xuất Excel.
  await step("E1 xuất Excel Phải thu", page, async () => {
    await openPage(page);
    const first = listResponse(page);
    await page.getByRole("tab", { name: "Phải thu" }).click();
    await first;
    await page.getByTestId("debts-garage-export").click();
    const dialog = page
      .getByRole("dialog")
      .filter({ hasText: "Xuất Excel công nợ garage" });
    await dialog.waitFor();
    const kind = dialog.getByRole("radio", { name: /Phải thu/ });
    check("E1 drawer chọn sẵn Phải thu", await kind.isChecked());
    const started = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        new URL(r.url()).pathname === `${BASE}/export/customers`,
    );
    await dialog
      .getByRole("button", { name: "Xuất Excel", exact: true })
      .last()
      .click();
    const res = await started;
    const sent = JSON.parse(res.request().postData() ?? "{}");
    const job = (await res.json())?.data ?? {};
    const jobId = job.jobId ?? job.id;
    const done = await poll(
      async () =>
        (
          await api(
            "GET",
            `${BASE}/export/customers/history?page=1&pageSize=10`,
          )
        ).data,
      (d) =>
        (d?.items ?? d?.data?.items ?? []).some(
          (j) => j.id === jobId && /COMPLETED|DONE|SUCCESS/i.test(j.status),
        ),
      45000,
    );
    const item = (done?.items ?? done?.data?.items ?? []).find(
      (j) => j.id === jobId,
    );
    check(
      "E2 job xuất Phải thu hoàn tất, gửi scope và groupBy",
      res.ok() &&
        /COMPLETED|DONE|SUCCESS/i.test(item?.status ?? "") &&
        sent.scope === "outstanding" &&
        sent.groupBy === "vehicle",
      `status=${res.status()} job=${item?.status ?? "?"} body=${JSON.stringify(sent)}`,
    );
    await shot(page, "E-export");
    await page.keyboard.press("Escape");
  });

  // F. Mobile.
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const m = await uiLogin(mobile);
  await step("F1 mobile: tab Phải thu và drawer xe", m, async () => {
    if (!target) throw new Error("không có xe thử");
    await openPage(m);
    const overflowPage = await m.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    const drawer = await openVehicleDrawer(m);
    const tabVisible = await drawer.isVisible();
    const overflowDrawer = await m.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    await shot(m, "F-mobile");
    check(
      "F1 mobile: tab Phải thu và drawer xe",
      tabVisible && !overflowPage && !overflowDrawer,
      `overflow trang=${overflowPage} drawer=${overflowDrawer}`,
    );
  });
  await mobile.close();
} finally {
  for (const id of createdVoucherIds) {
    const res = await api("POST", `${VOUCHERS}/${id}/cancel`);
    check(`Z hủy phiếu thử ${id.slice(0, 8)}`, res.status < 300, res.status);
  }
  if (target && createdVoucherIds.length) {
    const restored = await poll(
      caseBalance,
      (b) => Math.abs(b - balanceBefore) < 0.01,
    );
    check(
      "Z còn nợ trở lại như trước khi thử",
      Math.abs(restored - balanceBefore) < 0.01,
      `trước ${balanceBefore}, sau hủy ${restored}`,
    );
  }
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
