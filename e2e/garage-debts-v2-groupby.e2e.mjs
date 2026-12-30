// E2E bộ chọn "Xem theo" trang công nợ garage V2 (/cashflow-garage, trước là /garage-debts-v2), plan garage-debts-v2 Story 2, mục 4.1.1.
// G1. Mặc định Xem theo Xe, URL không có groupBy.
// G2. Tổng quan: chọn Khách hàng → analytics gọi groupBy=customer, URL ghi groupBy=customer; tải lại vẫn giữ.
// G3. Phải thu và Phải trả: đổi Xe → Khách hàng → Đối tượng, mỗi lần bảng tải lại trang 1 đúng groupBy;
//     tổng còn nợ (summaries.balanceAmount) không đổi theo cách gộp.
// G4. Theo khách hàng: bấm dòng đầu mở drawer, chi tiết gọi groupBy=customer; đóng drawer rồi đổi sang Đối tượng.
// G5. Xuất Excel theo khách hàng: body gửi groupBy=customer.
// G7. Phải trả xem theo Đối tượng: có dòng "Vật tư kho" và NCC gia công đứng tên KGara (plan Story 3).
// G6. Mobile 390x844: nút cao ≥ 44px, chọn Đối tượng qua bottom sheet, không tràn ngang.
// Chỉ đọc dữ liệu (không tạo phiếu). Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-debts-v2-groupby
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveWebUrl } from "./e2e-ports.mjs";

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
const LABELS = { vehicle: "Xe", customer: "Khách hàng", party: "Đối tượng" };
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
const shot = (page, name) =>
  page
    .screenshot({ path: `${SHOTS}debts-groupby-${name}.png` })
    .catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}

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
/** Chờ GET `${BASE}${path}` thỏa điều kiện trên query string. */
const response = (page, path, pred = () => true) =>
  page.waitForResponse(
    (r) =>
      r.request().method() === "GET" &&
      new URL(r.url()).pathname === `${BASE}${path}` &&
      pred(new URL(r.url()).searchParams),
    { timeout: 20000 },
  );
const body = async (res) => {
  const j = await res.json();
  return j?.data && !Array.isArray(j.data) ? j.data : j;
};
const openPage = async (page, search = "") => {
  await page.goto(
    `${WEB}/cashflow-garage?tab=overview${search ? "&" + search.slice(1) : ""}`,
    {
      waitUntil: "domcontentloaded",
    },
  );
  await page.getByTestId("debts-overview-tab").waitFor();
};
const selectTab = async (page, name) => {
  const trigger = page.getByTestId("v2-tab-bar-mobile-trigger").first();
  if (await trigger.isVisible().catch(() => false)) await trigger.click();
  await page.getByRole("tab", { name }).click();
};
const selectButton = (page) => page.getByTestId("debt-group-by-select");
/** Mở "Xem theo" rồi chọn cách gộp; menu (desktop) hoặc bottom sheet (mobile) render cuối body. */
const pickGroupBy = async (page, key) => {
  // Tổng quan dùng nút trong khối Công nợ; tab bảng dùng popover "Hiển thị".
  await page
    .getByRole("button", { name: /^\s*Xem theo/ })
    .locator("visible=true")
    .first()
    .click();
  await page
    .getByText(LABELS[key], { exact: true })
    .locator("visible=true")
    .last()
    .click();
};
const groupByOfUrl = (page) => new URL(page.url()).searchParams.get("groupBy");

const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
});
const page = await uiLogin(desktop);

try {
  await step("G1 mặc định Xem theo Xe", page, async () => {
    await openPage(page);
    const btn = selectButton(page);
    check(
      "G1 mặc định Xem theo Xe, URL không có groupBy",
      (await btn.getAttribute("data-value")) === "vehicle" &&
        (await btn.innerText()).includes("Xe") &&
        groupByOfUrl(page) === null,
      await btn.innerText(),
    );
  });

  await step("G2 Tổng quan theo khách hàng", page, async () => {
    const analytics = response(
      page,
      "/overview",
      (q) => q.get("groupBy") === "customer",
    );
    await pickGroupBy(page, "customer");
    const res = await analytics;
    check(
      "G2 analytics groupBy=customer, URL ghi groupBy=customer",
      res.ok() && groupByOfUrl(page) === "customer",
      `status=${res.status()} url=${page.url()}`,
    );
    await shot(page, "G2-overview-customer");
    const again = response(
      page,
      "/overview",
      (q) => q.get("groupBy") === "customer",
    );
    await page.reload({ waitUntil: "domcontentloaded" });
    await again;
    check(
      "G2 tải lại vẫn Xem theo Khách hàng",
      (await selectButton(page).getAttribute("data-value")) === "customer",
    );
  });

  for (const [tabName, path] of [
    ["Phải thu", "/customers"],
    ["Phải trả", "/suppliers"],
  ]) {
    await step(
      `G3 ${tabName}: tổng không đổi theo cách gộp`,
      page,
      async () => {
        await openPage(page);
        const totals = {};
        const rows = {};
        for (const key of ["vehicle", "customer", "party"]) {
          const listed = response(
            page,
            path,
            (q) => q.get("groupBy") === key && q.get("page") === "1",
          );
          if (key === "vehicle") await selectTab(page, tabName);
          else await pickGroupBy(page, key);
          const data = await body(await listed);
          totals[key] = Math.round(
            Number(data?.summaries?.balanceAmount?.total ?? NaN),
          );
          rows[key] = data?.pagination?.total ?? data?.total ?? 0;
          // Đợi bảng vẽ xong trước khi đổi tiếp.
          await page.waitForTimeout(400);
        }
        await shot(page, `G3-${path.slice(1)}-party`);
        const same =
          Number.isFinite(totals.vehicle) &&
          totals.vehicle === totals.customer &&
          totals.vehicle === totals.party;
        check(
          `G3 ${tabName}: tổng còn nợ bằng nhau theo xe/khách/đối tượng`,
          same,
          `tổng ${JSON.stringify(totals)} số dòng ${JSON.stringify(rows)}`,
        );
        await pickGroupBy(page, "vehicle");
      },
    );
  }

  await step("G4 drawer theo khách hàng", page, async () => {
    await openPage(page, "?groupBy=customer");
    const listed = response(
      page,
      "/customers",
      (q) => q.get("groupBy") === "customer",
    );
    await selectTab(page, "Phải thu");
    await listed;
    const detail = response(
      page,
      "/customers/cases",
      (q) => q.get("groupBy") === "customer" && Boolean(q.get("groupKey")),
    );
    await page
      .locator("tbody tr")
      .locator("visible=true")
      .first()
      .getByRole("button")
      .first()
      .click();
    const res = await detail;
    await page.getByTestId("debt-group-drawer").waitFor();
    check(
      "G4 mở drawer khách, chi tiết groupBy=customer",
      res.ok(),
      res.status(),
    );
    await shot(page, "G4-drawer-customer");
    // Drawer che nút "Xem theo" (đúng thiết kế): đóng drawer rồi mới đổi cách xem.
    await page.keyboard.press("Escape");
    await page
      .getByTestId("debt-group-drawer")
      .waitFor({ state: "detached", timeout: 5000 });
    await pickGroupBy(page, "party");
    check(
      "G4 đóng drawer rồi đổi sang Đối tượng",
      groupByOfUrl(page) === "party",
    );
  });

  await step("G5 xuất Excel theo khách hàng", page, async () => {
    await openPage(page, "?groupBy=customer");
    const listed = response(
      page,
      "/customers",
      (q) => q.get("groupBy") === "customer",
    );
    await selectTab(page, "Phải thu");
    await listed;
    await page.getByTestId("debts-garage-export").click();
    const dialog = page
      .getByRole("dialog")
      .filter({ hasText: "Xuất Excel công nợ garage" });
    await dialog.waitFor();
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
    check(
      "G5 xuất Excel gửi groupBy=customer",
      res.ok() && sent.groupBy === "customer",
      `status=${res.status()} body=${JSON.stringify(sent)}`,
    );
    await page.keyboard.press("Escape");
  });

  await step("G7 phải trả theo đối tượng: Vật tư kho + NCC", page, async () => {
    await openPage(page, "?groupBy=party");
    const listed = response(
      page,
      "/suppliers",
      (q) => q.get("groupBy") === "party" && q.get("page") === "1",
    );
    await selectTab(page, "Phải trả");
    const data = await body(await listed);
    const keys = (data?.items ?? []).map((r) => r.groupKey);
    await page.locator("tbody tr").locator("visible=true").first().waitFor();
    const table = await page
      .locator("tbody")
      .locator("visible=true")
      .first()
      .innerText();
    await shot(page, "G7-suppliers-party");
    check(
      "G7 bảng có dòng Vật tư kho, không hiện mã giữ chỗ",
      keys.includes("SUPPLIER|VAT_TU_KHO")
        ? table.includes("Vật tư kho") &&
            !/VAT_TU_KHO|_CHUA_XAC_DINH/.test(table)
        : !/VAT_TU_KHO|_CHUA_XAC_DINH/.test(table),
      `nhóm=${keys.length} có VAT_TU_KHO=${keys.includes("SUPPLIER|VAT_TU_KHO")}`,
    );
    const ncc = keys.filter(
      (k) => k.startsWith("SUPPLIER|") && !/VAT_TU_KHO|_CHUA_XAC_DINH/.test(k),
    );
    check("G7 có NCC gia công tách riêng", ncc.length > 0, `${ncc.length} NCC`);
  });

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const m = await uiLogin(mobile);
  await step("G6 mobile", m, async () => {
    await openPage(m);
    const box = await selectButton(m).boundingBox();
    const analytics = response(
      m,
      "/overview",
      (q) => q.get("groupBy") === "party",
    );
    await pickGroupBy(m, "party");
    await analytics;
    const overflow = await m.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    await shot(m, "G6-mobile-party");
    check(
      "G6 mobile: nút ≥ 44px, chọn Đối tượng, không tràn ngang",
      (box?.height ?? 0) >= 44 && groupByOfUrl(m) === "party" && !overflow,
      `cao=${box?.height} url=${groupByOfUrl(m)} overflow=${overflow}`,
    );
  });
  await mobile.close();
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
