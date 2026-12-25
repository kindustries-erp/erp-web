// E2E nhân bản phiếu dịch vụ Garage V2 (/cases-garage), KINDU-4719.
// A. Tạo phiếu gốc NATIVE qua API (2 hạng mục, chẩn đoán, ngày tiếp nhận).
// B. Mở drawer chi tiết phiếu gốc, bấm "Nhân bản" ở chân drawer: URL có cloneFrom, drawer "Phiếu dịch vụ mới"
//    ghi "Nhân bản từ phiếu <mã>", biển số và chẩn đoán điền sẵn, đủ 2 dòng.
// C. Bấm Lưu: POST /cases-garage tạo phiếu mới (mã GR-PDVYYMM-XXXX kế tiếp, không Copy), API khớp khách, xe, chẩn đoán, 2 hạng mục,
//    không chép ngày tiếp nhận.
// D. Menu chuột phải trên dòng của bảng có "Nhân bản" và mở cùng form điền sẵn (đóng, không lưu).
// `finally` xóa mềm phiếu gốc và phiếu nhân bản. Chỉ chạy trên DB dev/test/staging.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-cases-clone
import { chromium } from "playwright-core";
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
const TAG = `E2E${Date.now().toString(36).toUpperCase()}`;
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}gcclone-${name}.png` }).catch(() => {});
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
let branchId = "";
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(branchId ? { "x-erp-branch-id": branchId } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};
const unwrap = (res) => res.data?.data ?? res.data;
const detailOf = async (id) =>
  unwrap(await api("GET", `/api/v2/cases-garage/${id}`));
const activeLines = (record) =>
  (record?.services ?? [])
    .filter((l) => !l.externalDeletedAt)
    .sort((a, b) => a.lineNumber - b.lineNumber);

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
});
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
await page.waitForTimeout(1500);
branchId = (
  (await page.evaluate(() =>
    localStorage.getItem("erp-app.currentBranchId"),
  )) ?? ""
).replace(/^"|"$/g, "");

const PLATE = `${TAG}-SRC`;
const DIAGNOSIS = `${TAG} chẩn đoán`;
let sourceId = null;
let sourceCode = null;
let cloneId = null;
const field = (label) =>
  page.locator(`[aria-label="${label}"]:visible`).first();
const createDrawer = () => page.getByTestId("case-garage-create-drawer");
// Thanh tiến độ trên đầu drawer: 3 bước (khách hàng & xe, hạng mục, hóa đơn + bảo hiểm + báo giá gộp cùng hàng).
const progressNav = async () => {
  const nav = page.locator('nav[aria-label="Tiến độ phiếu"]:visible').first();
  await nav.waitFor({ timeout: 15000 });
  const items = await nav
    .locator("[data-section-nav-item]")
    .evaluateAll((els) =>
      els.map((e) => e.getAttribute("aria-label") || e.textContent || ""),
    );
  return items;
};
const navOk = (items) =>
  items.length === 3 &&
  /khách hàng & xe/i.test(items[0]) &&
  /báo giá/i.test(items[2]);
// Chẩn đoán, ngày tiếp nhận nằm trong drawer "Thông tin khác" mở đè lên phiếu.
const more = page.getByTestId("garage-case-entry-more");
const openMoreInfo = async () => {
  await createDrawer()
    .getByRole("button", { name: /^Thông tin khác(?!h)/ })
    .click();
  await more.waitFor();
};
const closeMoreInfo = async () => {
  await page.getByRole("button", { name: "Xong", exact: true }).last().click();
  await more.waitFor({ state: "hidden" });
};

try {
  // ---------- A. Phiếu gốc ----------
  const created = await api("POST", "/api/v2/cases-garage", {
    licensePlate: PLATE,
    customerName: `${TAG} khách`,
    customerPhone: "84900000002",
    diagnosis: DIAGNOSIS,
    receivedAt: "2026-12-01T01:00:00.000Z",
    services: [
      {
        productName: `${TAG} công`,
        productTypeCode: "DV",
        quantity: 1,
        unitPrice: 500000,
        taxRate: 10,
      },
      {
        productName: `${TAG} phụ tùng`,
        productTypeCode: "PT",
        quantity: 2,
        unitPrice: 150000,
        taxRate: 10,
      },
    ],
  });
  const source = unwrap(created);
  sourceId = source?.id ?? null;
  sourceCode = source?.caseCode ?? null;
  check("A1 tạo phiếu gốc NATIVE qua API", Boolean(sourceId), sourceCode);
  if (!sourceId) throw new Error("Không tạo được phiếu gốc");

  // ---------- B. Nhân bản từ drawer chi tiết ----------
  await step("B nhân bản từ drawer chi tiết", page, async () => {
    await page.goto(`${WEB}/cases-garage?tab=cases&open=${sourceId}`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByTestId("garage-case-entry-view")
      .first()
      .waitFor({ timeout: 40000 });
    const detailNav = await progressNav();
    check(
      "B0 drawer chi tiết: thanh tiến độ 3 bước, gộp section cùng hàng",
      navOk(detailNav),
      detailNav.join(" | "),
    );
    await page.getByRole("button", { name: "Nhân bản", exact: true }).click();
    await page.waitForURL(/cloneFrom=/);
    check(
      "B1 URL mở form tạo kèm cloneFrom",
      page.url().includes(`open=new`) &&
        page.url().includes(`cloneFrom=${sourceId}`),
    );
    await createDrawer().waitFor({ timeout: 30000 });
    const subtitle = await page
      .getByText(`Nhân bản từ phiếu ${sourceCode}`)
      .count();
    check("B2 tiêu đề ghi nhân bản từ phiếu gốc", subtitle > 0, sourceCode);
    const plate = await field("Biển số xe").inputValue();
    check("B3 biển số điền sẵn", plate === PLATE, plate);
    const createNav = await progressNav();
    check(
      "B3b drawer tạo phiếu có thanh tiến độ 3 bước",
      navOk(createNav),
      createNav.join(" | "),
    );
    await openMoreInfo();
    const diagnosis = await field("Chẩn đoán").inputValue();
    check("B4 chẩn đoán điền sẵn", diagnosis === DIAGNOSIS, diagnosis);
    const receivedAt = await field("Ngày tiếp nhận")
      .inputValue()
      .catch(() => "");
    check("B5 không chép ngày tiếp nhận", !receivedAt, receivedAt);
    await closeMoreInfo();
    const names = [];
    for (const n of [1, 2])
      names.push(await field(`Tên SP-DV ${n}`).inputValue());
    check(
      "B6 đủ 2 hạng mục điền sẵn",
      names.every((name) => name.startsWith(TAG)),
      names.join(),
    );
  });

  // ---------- C. Lưu ----------
  await step("C lưu phiếu nhân bản", page, async () => {
    const response = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        /\/api\/v2\/cases-garage$/.test(new URL(r.url()).pathname),
    );
    await page.getByRole("button", { name: "Lưu", exact: true }).click();
    const res = await response;
    const body = await res.json();
    cloneId = (body?.data ?? body)?.id ?? null;
    check("C1 POST /cases-garage tạo phiếu mới", res.ok() && !!cloneId);
    const clone = await detailOf(cloneId);
    check(
      "C2 phiếu mới có mã khác phiếu gốc",
      clone?.caseCode && clone.caseCode !== sourceCode,
      clone?.caseCode,
    );
    // KINDU-5060: mã GR-PDVYYMM-XXXX, số kế tiếp, không hậu tố Copy.
    const seq = (code) => /^GR-PDV(\d{4})-(\d{4})$/.exec(code ?? "") ?? null;
    const [src, cl] = [seq(sourceCode), seq(clone?.caseCode)];
    check(
      "C2b mã nhân bản đúng chuẩn GR-PDVYYMM-XXXX, số lớn hơn phiếu gốc, không có Copy",
      !!src &&
        !!cl &&
        src[1] === cl[1] &&
        Number(cl[2]) > Number(src[2]) &&
        !/copy/i.test(clone?.caseCode ?? ""),
      `${sourceCode} → ${clone?.caseCode}`,
    );
    check(
      "C3 khách, xe, chẩn đoán khớp phiếu gốc",
      clone?.licensePlate === PLATE &&
        clone?.customerPhone === "84900000002" &&
        clone?.diagnosis === DIAGNOSIS,
    );
    const lines = activeLines(clone);
    check(
      "C4 đủ 2 hạng mục, đúng SL và đơn giá",
      lines.length === 2 &&
        Number(lines[1].quantity) === 2 &&
        Number(lines[1].unitPrice) === 150000,
      lines.length,
    );
    check(
      "C5 không chép ngày tiếp nhận",
      !clone?.receivedAt,
      clone?.receivedAt,
    );
    await page.waitForURL(new RegExp(`open=${cloneId}`), { timeout: 15000 });
    check("C6 lưu xong mở phiếu vừa tạo", true);
  });

  // ---------- D. Menu dòng ----------
  await step("D nhân bản từ menu dòng", page, async () => {
    await page.goto(`${WEB}/cases-garage?tab=cases&cases.page=1`, {
      waitUntil: "domcontentloaded",
    });
    const search = page
      .locator(
        'input[type="search"]:visible, input[placeholder*="Tìm"]:visible',
      )
      .first();
    await search.fill(sourceCode);
    // Chờ bảng lọc xong (chỉ còn dòng phiếu gốc) rồi mới chuột phải; menu chưa mở thì thử lại.
    const row = page.locator("tbody tr", { hasText: sourceCode }).first();
    await row.waitFor({ timeout: 30000 });
    await page.waitForFunction(
      () => document.querySelectorAll("tbody tr").length <= 3,
      null,
      { timeout: 15000 },
    );
    await page.waitForTimeout(800);
    const cloneItem = page
      .getByRole("menuitem", { name: "Nhân bản", exact: true })
      .first();
    for (let i = 0; i < 3; i++) {
      await row.locator("td").nth(2).click({ button: "right" });
      const opened = await cloneItem
        .waitFor({ state: "visible", timeout: 4000 })
        .then(() => true)
        .catch(() => false);
      if (opened) break;
      await page.keyboard.press("Escape");
    }
    await cloneItem.click();
    await page.waitForURL(new RegExp(`cloneFrom=${sourceId}`));
    await createDrawer().waitFor({ timeout: 30000 });
    const plate = await field("Biển số xe").inputValue();
    check("D1 menu dòng mở form nhân bản điền sẵn", plate === PLATE, plate);
  });
} catch (err) {
  check("Lỗi ngoài dự kiến", false, err instanceof Error ? err.message : err);
} finally {
  for (const id of [cloneId, sourceId].filter(Boolean))
    await api("DELETE", `/api/v2/cases-garage/${id}`);
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
