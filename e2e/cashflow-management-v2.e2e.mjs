// E2E Sao kê & sổ quỹ V2 (/cashflow-management), plan cashflow-management-ui-v2 mục 4.1.2.
// A. Mở trang: 2 tab, bảng có dòng. B. Lọc cột Liên kết HĐ = Chưa link gửi đúng bộ lọc.
// C. Mở một dòng chưa link, gắn hóa đơn gợi ý → drawer và bảng hiện hóa đơn. D. Sửa ghi chú rồi trả lại.
// C3. Tab Chứng từ liên kết hiện hóa đơn vừa gắn, bấm vào thì mở drawer hóa đơn V2.
// E. Gỡ link qua hộp xác nhận, hóa đơn biến mất khỏi sơ đồ. F. Tab Sổ quỹ tải được. G. Mobile 390x844: trang và drawer không tràn ngang.
// CÓ GHI DB: chỉ chạy trên DB dev/test. Link và ghi chú thử được trả lại ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:cashflow-management-v2
import { chromium } from "playwright-core";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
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
const LINKS = "/api/v2/cashflow-links-flow-finance";
const PAGE_URL = `${WEB}/cashflow-management`;
const NOTE = "[E2E] ghi chú thử";
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
const shot = (page, name) =>
  page
    .screenshot({ path: `${SHOTS}cashflow-management-v2-${name}.png` })
    .catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.slice(0, 2));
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
const api = async (method, path, body, headers = {}) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  return { status: res.status, data: json?.data ?? json };
};
const detail = async (id) => (await api("GET", `${BASE}/${id}`)).data;

// Dòng ngân hàng chưa link, có gợi ý hóa đơn và mã giao dịch không trùng.
const unlinked = encodeURIComponent(
  JSON.stringify({ linkStatus: ["UNLINKED"] }),
);
const candidates =
  (
    await api(
      "GET",
      `${BASE}?sourceType=BANK&pageSize=100&column_filters=${unlinked}`,
    )
  ).data?.items ?? [];
let target = null;
let suggestion = null;
for (const row of candidates) {
  if (!row.referenceNumber) continue;
  if (
    candidates.filter((r) => r.referenceNumber === row.referenceNumber).length >
    1
  )
    continue;
  const found = await api(
    "GET",
    `${LINKS}/vouchers/${row.id}/invoice-suggestions?limit=10`,
  );
  if (found.data?.items?.length) {
    target = row;
    suggestion = found.data.items[0];
    break;
  }
}
check("A0 có dòng chưa link kèm gợi ý", Boolean(target), target?.voucherCode);
if (!target) process.exit(1);
const original = await detail(target.id);

// ---------- UI ----------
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
const listResponse = (page, pred = () => true) =>
  page.waitForResponse(
    (r) =>
      r.request().method() === "GET" &&
      new URL(r.url()).pathname === BASE &&
      pred(new URL(r.url())),
    { timeout: 20000 },
  );
const overflowX = (page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );

const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
});
const page = await uiLogin(desktop);
// Bảng mở ở "tháng này": đứng ở ngày của dòng thử thì mới thấy nó
const now = new Date(`${String(target.transDate).slice(0, 10)}T10:00`);
await page.clock.setFixedTime(now);
const drawer = page.getByTestId("cashflow-management-drawer");
/** Tab con Liên kết gồm hóa đơn tra cứu và sơ đồ chứng từ (chỉ gọi API khi mở). */
const openLinks = (target = page) =>
  target.getByRole("tab", { name: /^Liên kết/ }).click();
const graphCards = drawer.getByTestId("v2-trace-node-card");
const invoiceName = suggestion.invoiceNo || suggestion.code;
const invoiceCard = graphCards.filter({ hasText: invoiceName });
const row = page
  .locator("tbody tr", { hasText: target.referenceNumber })
  .first();

try {
  await step("A1 trang có 2 tab và dòng dữ liệu", page, async () => {
    const wait = listResponse(page);
    await page.goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" });
    await wait;
    await page.getByRole("tab", { name: /Sao kê ngân hàng/ }).waitFor();
    await page.getByRole("tab", { name: /Sổ quỹ/ }).waitFor();
    await page.locator("tbody tr").first().waitFor();
    await shot(page, "list");
    check("A1 trang có 2 tab và dòng dữ liệu", true);
  });

  await step("B1 lọc Chưa link", page, async () => {
    // Cột hóa đơn nằm ở chế độ Đối soát hóa đơn (KINDU-6917)
    await page.getByRole("button", { name: "Chế độ xem", exact: true }).click();
    await page.getByText("Đối soát hóa đơn", { exact: true }).last().click();
    const header = page.locator("thead th", { hasText: "Liên kết HĐ" });
    await header.scrollIntoViewIfNeeded();
    await header.getByRole("button").last().click();
    const wait = listResponse(page, (u) =>
      (u.searchParams.get("column_filters") ?? "").includes("UNLINKED"),
    );
    await page.getByText("Chưa link", { exact: true }).last().click();
    const apply = page.getByRole("button", { name: /^(Áp dụng|Lọc)$/ });
    if (await apply.count()) await apply.last().click();
    const res = await wait;
    check("B1 lọc Chưa link", res.ok(), res.status());
    await shot(page, "filter");
    await page.keyboard.press("Escape");
  });

  await step("C1 gắn hóa đơn gợi ý", page, async () => {
    const box = page.getByPlaceholder(/^Tìm số tiền, số hóa đơn/);
    const wait = listResponse(
      page,
      (u) => u.searchParams.get("search") === target.referenceNumber,
    );
    await box.first().fill(target.referenceNumber);
    await wait;
    await row.click();
    await drawer.waitFor();
    // Mở sơ đồ trước khi gắn để C3 kiểm được việc tải lại, không phải lần tải đầu.
    await openLinks();
    await graphCards.first().waitFor();
    const shownBefore = await invoiceCard.count();
    check("C0 sơ đồ chưa có hóa đơn", shownBefore === 0, shownBefore);
    const posted = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" && r.url().includes("/invoice-links"),
    );
    await drawer
      .getByRole("button", { name: `Gắn ${invoiceName}`, exact: true })
      .first()
      .click();
    const res = await posted;
    await drawer.getByRole("button", { name: /^Gỡ liên kết/ }).waitFor();
    await shot(page, "linked");
    const linked = (await detail(target.id)).linkedInvoices;
    check(
      "C1 gắn hóa đơn gợi ý",
      res.ok() && linked.length === 1 && linked[0].kind === "LINK",
      `${res.status()} ${linked.length}`,
    );
  });

  await step("C3 sơ đồ hiện hóa đơn và mở drawer V2", page, async () => {
    await openLinks();
    await invoiceCard.first().waitFor();
    await shot(page, "graph");
    const opened = page.waitForResponse(
      (r) =>
        r.request().method() === "GET" &&
        new URL(r.url()).pathname ===
          `/api/v2/invoices/${suggestion.invoiceId}`,
    );
    await invoiceCard.first().getByLabel("Mở chi tiết chứng từ").click();
    const res = await opened;
    const dialogs = page.getByRole("dialog");
    await dialogs.nth(1).waitFor();
    await shot(page, "graph-invoice");
    const text = await dialogs.last().innerText();
    check(
      "C3 sơ đồ hiện hóa đơn và mở drawer V2",
      res.ok() && text.includes(invoiceName),
      res.status(),
    );
  });

  await step("D1 sửa ghi chú", page, async () => {
    await page.goto(`${PAGE_URL}?open=${target.id}`, {
      waitUntil: "domcontentloaded",
    });
    await drawer.waitFor();
    await page
      .getByRole("button", { name: /chế độ chỉnh sửa/ })
      .last()
      .click();
    await drawer.getByRole("textbox", { name: "Ghi chú" }).fill(NOTE);
    const patched = page.waitForResponse(
      (r) => r.request().method() === "PATCH",
    );
    // Hủy/Lưu nằm ở footer, ngoài thân drawer.
    await page
      .getByRole("dialog")
      .last()
      .getByRole("button", { name: "Lưu", exact: true })
      .click();
    const res = await patched;
    // Ghi chú nằm ở cột phải, ngoài cột chính của drawer.
    await page.getByTestId("cashflow-drawer-side").getByText(NOTE).waitFor();
    check(
      "D1 sửa ghi chú",
      res.ok() && (await detail(target.id)).note === NOTE,
      res.status(),
    );
  });

  await step("C2 bảng hiện hóa đơn đã link", page, async () => {
    await page.goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" });
    await page.locator("tbody tr").first().waitFor();
    const box = page.getByPlaceholder(/^Tìm số tiền, số hóa đơn/);
    await box.first().fill(target.referenceNumber);
    await row.getByText("Đã link").waitFor();
    check("C2 bảng hiện hóa đơn đã link", true);
  });

  await step("E1 gỡ link qua hộp xác nhận", page, async () => {
    await row.click();
    await drawer.waitFor();
    await openLinks();
    await invoiceCard.first().waitFor();
    await drawer.getByRole("button", { name: /^Gỡ liên kết/ }).click();
    const deleted = page.waitForResponse(
      (r) => r.request().method() === "DELETE",
    );
    await page.getByRole("button", { name: "Gỡ", exact: true }).click();
    const res = await deleted;
    await drawer.getByText("Chưa gắn hóa đơn nào").waitFor();
    check(
      "E1 gỡ link qua hộp xác nhận",
      res.ok() && (await detail(target.id)).linkedInvoices.length === 0,
      res.status(),
    );
    await graphCards.first().waitFor();
    await invoiceCard.first().waitFor({ state: "detached" });
    check("E2 sơ đồ hết hóa đơn vừa gỡ", true);
  });

  await step("F1 tab Sổ quỹ", page, async () => {
    const wait = listResponse(
      page,
      (u) => u.searchParams.get("sourceType") === "CASH",
    );
    await page.goto(`${PAGE_URL}?tab=cash`, { waitUntil: "domcontentloaded" });
    const res = await wait;
    await shot(page, "cash");
    check("F1 tab Sổ quỹ", res.ok(), res.status());
  });

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const m = await uiLogin(mobile);
  await m.clock.setFixedTime(now);
  await step("G1 mobile: trang và drawer", m, async () => {
    const wait = listResponse(m);
    await m.goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" });
    await wait;
    await m.waitForTimeout(800);
    const pageOverflow = await overflowX(m);
    await shot(m, "mobile-list");
    await m.goto(`${PAGE_URL}?open=${target.id}`, {
      waitUntil: "domcontentloaded",
    });
    await m.getByTestId("cashflow-management-drawer").waitFor();
    await m.waitForTimeout(500);
    let drawerOverflow = await overflowX(m);
    await shot(m, "mobile-drawer");
    await openLinks(m);
    await m.getByTestId("v2-trace-node-card").first().waitFor();
    drawerOverflow ||= await overflowX(m);
    await shot(m, "mobile-graph");
    check(
      "G1 mobile: trang và drawer",
      !pageOverflow && !drawerOverflow,
      `trang=${pageOverflow} drawer=${drawerOverflow}`,
    );
  });
  await mobile.close();
} finally {
  const now = await detail(target.id);
  for (const invoice of now.linkedInvoices) {
    if (invoice.kind === "LINK") {
      await api(
        "DELETE",
        `${LINKS}/vouchers/${target.id}/invoice-links/${invoice.invoiceId}`,
        undefined,
        { "Idempotency-Key": randomUUID() },
      );
    }
  }
  if (now.note !== original.note) {
    await api("PATCH", `${BASE}/${target.id}`, { note: original.note });
  }
  const after = await detail(target.id);
  check(
    "Z trả dữ liệu thử",
    after.note === original.note &&
      after.linkedInvoices.length === original.linkedInvoices.length,
  );
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
