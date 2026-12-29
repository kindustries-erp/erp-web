// E2E Chi phí vận hành Garage V2, plan operating-expenses-garage-v2 mục 4.1.2.
// Từ KINDU-6044 là tab `opex` của Thu chi & công nợ (/cashflow-garage?tab=opex); /garage-opex chuyển hướng về đó.
// A. Tải trang, dòng tổng, lọc theo nhóm chi phí (Giá vốn).
// B. Tạo chi phí qua drawer (có lặp tháng 2 kỳ sau) → API trải đủ 3 kỳ.
// C. Sửa số tiền dòng lặp → hộp chọn phạm vi "Kỳ này và các kỳ sau" → 3 kỳ cùng số tiền.
// D. Nhân đôi qua menu dòng → dòng mới không lặp. E. Xóa qua hộp xác nhận → xóa mềm.
// F. Xuất Excel bảng kê theo bộ lọc hiện tại → job hoàn tất. G. Mobile 390x844: trang và drawer tạo dùng được.
// Chỉ chạy trên DB dev/test/staging. Dữ liệu tạo ra được xóa mềm ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:operating-expenses-garage
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { focusTableSearch } from "./v2-table-helpers.mjs";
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
const BASE = "/api/v2/operating-expenses-garage";
const TAG = `E2E-OPEX-${Date.now().toString(36)}`;
const YEAR = new Date().getFullYear() + 2;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}opex-${name}.png` }).catch(() => {});
/** Nhóm chi phí là bộ lọc nhanh trong nút "Nhóm chi phí" trên thanh công cụ (trước là tab). */
async function pickCostGroup(page, label) {
  await page.getByRole("button", { name: "Nhóm chi phí" }).first().click();
  await page
    .getByRole("listbox", { name: "Nhóm chi phí" })
    .getByText(label, { exact: true })
    .click();
}
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}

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
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};
/** Các dòng của lần chạy này (theo tên có TAG), sắp theo kỳ. */
const ownRows = async () =>
  (
    (
      await api(
        "GET",
        `${BASE}?page=1&pageSize=100&search=${encodeURIComponent(TAG)}&sort=periodStart`,
      )
    ).data?.items ?? []
  ).filter((r) => r.categoryName?.includes(TAG));
const poll = async (fn, ok, ms = 15000) => {
  const end = Date.now() + ms;
  let value = await fn();
  while (!ok(value) && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 700));
    value = await fn();
  }
  return value;
};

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
      new URL(r.url()).pathname === BASE &&
      pred(new URL(r.url())),
    { timeout: 20000 },
  );

/** Ô nhập của một trường drawer theo nhãn (nhãn có thể kèm dấu *). */
const drawerField = (page, label) =>
  page
    .getByTestId("opex-garage-drawer")
    .locator(
      `xpath=.//label[normalize-space(text())="${label}"]/parent::*//*[self::input or self::textarea]`,
    )
    .first();
const pickOption = async (page, combobox, name) => {
  await combobox.click();
  await page.getByRole("option", { name }).first().click();
};
const drawerSave = (page) =>
  page.getByRole("button", { name: "Lưu", exact: true }).last();
const searchList = async (page, text) => {
  const wait = listResponse(page, (u) => u.searchParams.get("search") === text);
  await (await focusTableSearch(page)).fill(text);
  await wait;
  await page.waitForTimeout(500);
};

const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  acceptDownloads: true,
});
const page = await uiLogin(desktop);

try {
  // A. Trang, dòng tổng, tab nhóm chi phí.
  await step("A1 mở trang và có dữ liệu", page, async () => {
    const first = listResponse(page);
    await page.goto(`${WEB}/garage-opex`, { waitUntil: "domcontentloaded" });
    const body = await (await first).json();
    // KINDU-6044: URL cũ chuyển sang tab Chi phí vận hành của Thu chi & công nợ.
    await page.waitForURL(/cashflow-garage\?.*tab=opex/);
    await page.getByTestId("opex-garage-create").waitFor();
    check(
      "A0 /garage-opex chuyển sang tab Chi phí vận hành của Thu chi & công nợ",
      (await page
        .getByRole("tab", { name: "Chi phí vận hành" })
        .first()
        .getAttribute("aria-selected")) === "true",
      page.url(),
    );
    const rows = await page.locator("tbody tr").count();
    check(
      "A1 mở trang và có dữ liệu",
      rows > 0 && body.summaries && "amount" in body.summaries,
      `rows=${rows} total=${body.pagination?.total}`,
    );
  });

  await step("A2 tab Giá vốn lọc đúng nhóm", page, async () => {
    const wait = listResponse(
      page,
      (u) => u.searchParams.get("costGroup") === "COGS",
    );
    await pickCostGroup(page, "Giá vốn");
    const body = await (await wait).json();
    const items = body.items ?? [];
    const allCogs = items.every((r) => r.costGroup === "COGS");
    const panel = page.getByRole("tabpanel");
    await panel
      .locator("tbody tr")
      .nth(items.length - 1)
      .waitFor();
    const cells = await panel
      .locator("tbody tr td:nth-child(3)")
      .allInnerTexts();
    const uiOk = cells.every((c) => !c.trim() || c.includes("Giá vốn"));
    check(
      "A2 tab Giá vốn lọc đúng nhóm",
      allCogs && uiOk,
      `items=${items.length} ui=${cells.join("|")}`,
    );
    await pickCostGroup(page, "Tất cả");
  });

  // B. Tạo có lặp tháng: kỳ 01/YEAR, lặp đến 03/YEAR.
  await step("B1 tạo chi phí có lặp tháng", page, async () => {
    await page.getByTestId("opex-garage-create").click();
    const drawer = page.getByTestId("opex-garage-drawer");
    await drawer.waitFor();
    const period = drawer.getByTestId("opex-period-select");
    await pickOption(
      page,
      period.getByRole("combobox", { name: "Tháng" }),
      "1",
    );
    await pickOption(
      page,
      period.getByRole("combobox", { name: "Năm" }),
      String(YEAR),
    );
    const category = drawer
      .locator(
        `xpath=.//label[normalize-space(text())="Loại chi phí"]/parent::*`,
      )
      .getByRole("combobox")
      .first();
    await pickOption(page, category, "Chi phí vận hành · Khác");
    await drawerField(page, "Nội dung").fill(`${TAG} điện thoại`);
    await drawerField(page, "Số tiền").fill("1,500,000");
    await drawerField(page, "Số tiền OJ").fill("500000");
    await drawer.getByTestId("opex-recurring-switch").click();
    const until = drawer.getByTestId("opex-recurrence-until");
    await pickOption(page, until.getByRole("combobox", { name: "Tháng" }), "3");
    await pickOption(
      page,
      until.getByRole("combobox", { name: "Năm" }),
      String(YEAR),
    );
    const created = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" && new URL(r.url()).pathname === BASE,
    );
    await drawerSave(page).click();
    const res = await created;
    const rows = await poll(ownRows, (r) => r.length >= 3);
    const periods = rows.map((r) => r.period).join(",");
    check(
      "B1 tạo chi phí có lặp tháng",
      res.status() === 201 &&
        rows.length === 3 &&
        rows.every((r) => r.amount === "1500000.00" && r.source === "NATIVE") &&
        rows[0].costGroup === "OPEX",
      `status=${res.status()} periods=${periods}`,
    );
  });

  // C. Sửa dòng đầu, chọn "Kỳ này và các kỳ sau".
  await step("C1 sửa dòng lặp cho kỳ này và các kỳ sau", page, async () => {
    await searchList(page, TAG);
    const row = page.locator("tbody tr", { hasText: `01/${YEAR}` }).first();
    await row.getByRole("button", { name: "Chỉnh sửa" }).click();
    await page.getByTestId("opex-garage-drawer").waitFor();
    await drawerField(page, "Số tiền").fill("1800000");
    await drawerSave(page).click();
    await page.getByText("Kỳ này và các kỳ sau").click();
    const applied = page.waitForResponse((r) =>
      r.url().includes("/apply-recurring"),
    );
    await page.getByTestId("opex-recurring-confirm").click();
    const res = await applied;
    const rows = await poll(ownRows, (r) =>
      r.every((x) => x.amount === "1800000.00"),
    );
    check(
      "C1 sửa dòng lặp cho kỳ này và các kỳ sau",
      res.status() < 300 &&
        rows.length === 3 &&
        rows.every((x) => x.amount === "1800000.00"),
      rows.map((r) => `${r.period}:${r.amount}`).join(","),
    );
  });

  // D. Nhân đôi dòng kỳ 02 qua menu "Thao tác khác".
  await step("D1 nhân đôi qua menu dòng", page, async () => {
    await page.keyboard.press("Escape");
    await searchList(page, TAG);
    const row = page.locator("tbody tr", { hasText: `02/${YEAR}` }).first();
    await row.getByRole("button", { name: "Thao tác khác" }).click();
    await page.getByRole("menuitem", { name: "Nhân đôi" }).click();
    await page.getByTestId("opex-garage-drawer").waitFor();
    await drawerField(page, "Nội dung").fill(`${TAG} bản sao`);
    const created = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" && new URL(r.url()).pathname === BASE,
    );
    await drawerSave(page).click();
    const res = await created;
    const rows = await poll(ownRows, (r) => r.length >= 4);
    const copy = rows.find((r) => r.categoryName === `${TAG} bản sao`);
    check(
      "D1 nhân đôi qua menu dòng",
      res.status() === 201 &&
        copy &&
        copy.period === `02/${YEAR}` &&
        !copy.recurrenceType &&
        copy.amount === "1800000.00",
      copy
        ? `${copy.period} ${copy.amount} lặp=${copy.recurrenceType}`
        : "không thấy bản sao",
    );
  });

  // E. Xóa bản sao qua hộp xác nhận.
  await step("E1 xóa qua hộp xác nhận", page, async () => {
    await searchList(page, `${TAG} bản sao`);
    const row = page.locator("tbody tr", { hasText: `${TAG} bản sao` }).first();
    await row.getByRole("button", { name: "Thao tác khác" }).click();
    await page.getByRole("menuitem", { name: "Xóa" }).click();
    const dialog = page
      .getByRole("dialog")
      .filter({ hasText: "Xóa khoản chi phí" });
    await dialog.waitFor();
    const removed = page.waitForResponse(
      (r) => r.request().method() === "DELETE" && r.url().includes(BASE),
    );
    await dialog
      .getByRole("button", { name: /Xóa|Xác nhận/ })
      .last()
      .click();
    const res = await removed;
    const rows = await poll(ownRows, (r) => r.length === 3);
    check(
      "E1 xóa qua hộp xác nhận",
      res.status() < 300 &&
        rows.every((r) => r.categoryName !== `${TAG} bản sao`),
      `status=${res.status()} còn=${rows.length}`,
    );
  });

  // F. Xuất Excel theo bộ lọc hiện tại.
  await step("F1 xuất Excel bảng kê", page, async () => {
    await searchList(page, TAG);
    await page.getByTestId("opex-garage-export").click();
    const dialog = page
      .getByRole("dialog")
      .filter({ hasText: "Xuất Excel bảng kê chi phí" });
    await dialog.waitFor();
    const filterMode = dialog.getByText(/Theo filter|Theo bộ lọc/).first();
    if (await filterMode.isVisible().catch(() => false))
      await filterMode.click();
    const started = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        r.url().includes(`${BASE}/export/excel/background`),
    );
    await dialog
      .getByRole("button", { name: "Xuất Excel", exact: true })
      .last()
      .click();
    const res = await started;
    const job = (await res.json())?.data ?? {};
    const jobId = job.id ?? job.jobId;
    const done = await poll(
      async () =>
        (
          await api(
            "GET",
            `${BASE}/export/excel/background/history?page=1&pageSize=10`,
          )
        ).data,
      (d) =>
        (d?.items ?? d?.data?.items ?? []).some(
          (j) => j.id === jobId && /COMPLETED|DONE|SUCCESS/i.test(j.status),
        ),
      30000,
    );
    const item = (done?.items ?? done?.data?.items ?? []).find(
      (j) => j.id === jobId,
    );
    check(
      "F1 xuất Excel bảng kê",
      res.status() < 300 && item && /COMPLETED|DONE|SUCCESS/i.test(item.status),
      `status=${res.status()} job=${item?.status ?? "?"}`,
    );
    await page.keyboard.press("Escape");
  });

  // G. Mobile 390x844.
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const m = await uiLogin(mobile);
  await step("G1 mobile: trang và drawer tạo", m, async () => {
    await m.goto(`${WEB}/garage-opex`, { waitUntil: "domcontentloaded" });
    await m.waitForURL(/cashflow-garage\?.*tab=opex/);
    await m.getByTestId("opex-garage-create").waitFor();
    await m.getByTestId("opex-garage-create").click();
    await m.getByTestId("opex-garage-drawer").waitFor();
    const saveVisible = await drawerSave(m).isVisible();
    const overflow = await m.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    await shot(m, "mobile-create");
    check(
      "G1 mobile: trang và drawer tạo",
      saveVisible && !overflow,
      `overflowX=${overflow}`,
    );
  });
  await mobile.close();
} finally {
  for (const r of await ownRows()) await api("DELETE", `${BASE}/${r.id}`);
  const left = await ownRows();
  check("Z dọn dữ liệu E2E (xóa mềm)", left.length === 0, `còn ${left.length}`);
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
