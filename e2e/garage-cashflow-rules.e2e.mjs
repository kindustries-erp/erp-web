// E2E luật phiếu thu chi garage trên UI V2 `/cashflow-garage?tab=vouchers`.
// Kiểm: nội dung theo loại phiếu, "Chuyển khoản khác", chặn lưu khi thiếu phiếu dịch vụ và lý do,
// cột và bộ lọc quá hạn (cột ẩn mặc định, bật qua "Tùy chỉnh cột"). Chỉ chạy trên staging/dev.
// Env: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_WEB_URL/E2E_API_URL.
// Phiếu nền tạo qua API, không gắn phiếu dịch vụ; `finally` xóa phiếu đã tạo.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const API = resolveApiUrl();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const PASSWORD = process.env.E2E_PASSWORD;
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const ART = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(ART, { recursive: true });
const LIST_PATH = "/api/v1/greenway/cashflow-vouchers";

const results = [];
const check = (name, ok, detail = "") => {
  results.push(Boolean(ok));
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : ` :: ${detail}`}`);
};

const loginRes = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await loginRes.json()).data?.accessToken;
if (!token) {
  console.error(`login API -> ${loginRes.status}`);
  process.exit(1);
}
async function api(method, path, body) {
  const r = await fetch(`${API}${LIST_PATH}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const j = await r.json().catch(() => null);
  return { status: r.status, d: j?.data ?? j };
}

const dueDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Ho_Chi_Minh",
}).format(new Date(Date.now() - 100 * 86_400_000));
const created = await api("POST", "", {
  voucherType: "RECEIPT",
  paymentStatus: "EXPECTED",
  amount: 1000,
  transDate: dueDate,
  note: `SMOKE-RULES-E2E ${Date.now() % 100000}`,
});
const voucherId = created.d?.id;
const code = created.d?.voucherCode;
if (created.status !== 201 || !voucherId) {
  console.error(`Tạo phiếu nền thất bại: ${created.status}`);
  process.exit(1);
}
console.log(`[info] phiếu nền ${code}`);

const browser = await chromium.launch({
  executablePath: process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
let writes = 0;
page.on("request", (req) => {
  if (req.url().includes(LIST_PATH) && req.method() !== "GET") writes += 1;
});

const headers = async () =>
  (await page.locator("table:visible thead th").allInnerTexts()).map((s) =>
    s.replace(/\s+/g, " ").trim().toLowerCase(),
  );
const indexOfHeader = (list, name) =>
  list.findIndex((h) => h.startsWith(name.toLowerCase()));
const drawer = () => page.getByTestId("garage-cashflow-drawer");

async function openList() {
  await page.goto(`${WEB}/cashflow-garage?tab=vouchers`, {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  await page.locator("table:visible tbody tr").first().waitFor({
    timeout: 60000,
  });
}

/** Mở ô chọn trong drawer theo chữ đang hiện, trả về danh sách lựa chọn rồi chọn `pick`. */
async function chooseFrom(trigger, pick) {
  await drawer().locator("button", { hasText: trigger }).first().click();
  const listbox = page.getByRole("listbox").last();
  await listbox.waitFor({ timeout: 10000 });
  const options = (await listbox.getByRole("option").allInnerTexts()).map((s) =>
    s.trim(),
  );
  if (pick) {
    await listbox.getByRole("option", { name: pick, exact: true }).click();
  } else {
    // Popover đóng khi bấm ra ngoài; Escape sẽ đóng cả drawer nên không dùng.
    await drawer()
      .locator('[data-section-key="info"]')
      .getByText("Thông tin phiếu", { exact: true })
      .click();
  }
  await listbox.waitFor({ state: "hidden", timeout: 10000 });
  return options;
}

try {
  await page.goto(WEB, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 60000 },
  );

  // A. Form theo loại phiếu.
  await openList();
  const voucherHeaders = await headers();
  check(
    "A1 mặc định không có cột quá hạn",
    indexOfHeader(voucherHeaders, "Quá hạn") === -1,
    voucherHeaders.join("|"),
  );
  await page.getByTestId("garage-cashflow-create").click();
  await drawer().waitFor({ timeout: 15000 });

  const receiptContents = await chooseFrom("1. Thanh toán");
  check(
    "A2 phiếu thu: chỉ nội dung thu",
    receiptContents.includes("1. Thanh toán") &&
      !receiptContents.includes("3. Bảo hiểm thanh toán") &&
      !receiptContents.includes("4. HHBH"),
    receiptContents.join("|"),
  );
  const methods = await chooseFrom("Chuyển khoản");
  check(
    "A3 có phương thức Chuyển khoản khác, mặc định Chuyển khoản",
    methods.includes("Chuyển khoản khác"),
    methods.join("|"),
  );

  await drawer().getByPlaceholder("Nhập số tiền").click();
  await page.keyboard.type("1000");
  writes = 0;
  await page
    .getByRole("button", { name: "Lưu phiếu", exact: true })
    .last()
    .click();
  const blocked = await page
    .getByText("ghi lý do vào Ghi chú")
    .first()
    .waitFor({ timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  await page.waitForTimeout(1000);
  check(
    "A4 chưa gắn phiếu dịch vụ và chưa ghi lý do: chặn lưu, nhắc ghi lý do",
    blocked && writes === 0,
    `báo=${blocked} ghi=${writes}`,
  );

  await drawer().getByRole("radio", { name: "Chi", exact: true }).click();
  await page.waitForTimeout(500);
  check(
    "A5 đổi sang phiếu chi: bỏ nội dung sai loại",
    (await drawer().getByText("1. Thanh toán").count()) === 0,
  );
  const paymentContents = await chooseFrom("Chọn nội dung");
  check(
    "A6 phiếu chi: chỉ nội dung chi",
    paymentContents.includes("9. Phụ tùng / vật tư") &&
      !paymentContents.includes("1. Thanh toán"),
    paymentContents.join("|"),
  );
  await page.screenshot({ path: `${ART}garage-cashflow-rules-drawer.png` });

  // B. Cột và bộ lọc quá hạn (ẩn mặc định, bật qua menu cột).
  await openList();
  await page.getByRole("button", { name: "Tùy chỉnh cột" }).click();
  await page.getByText("Quá hạn", { exact: true }).last().click();
  await page.waitForTimeout(800);
  await page.keyboard.press("Escape");
  const shown = await headers();
  const overdueAt = indexOfHeader(shown, "Quá hạn");
  check(
    "B1 bật cột Quá hạn qua Tùy chỉnh cột, đứng sau Số tiền",
    overdueAt > 0 && overdueAt === indexOfHeader(shown, "Số tiền") + 1,
    shown.join("|"),
  );
  await page.screenshot({ path: `${ART}garage-cashflow-rules-forecast.png` });

  const filtered = page.waitForResponse(
    (r) =>
      r.url().includes("/cashflow-garage/vouchers?") &&
      decodeURIComponent(r.url()).includes("D90_PLUS"),
    { timeout: 40000 },
  );
  filtered.catch(() => null);
  await page.getByRole("button", { name: "Lọc cột Quá hạn" }).click();
  await page.getByText("Trên 90 ngày", { exact: true }).last().click();
  const apply = page.getByRole("button", { name: /^(Áp dụng|Lọc)$/ }).last();
  if (await apply.isVisible().catch(() => false)) await apply.click();
  const response = await filtered;
  const body = await response.json();
  const rows = body?.items ?? body?.data?.items ?? [];
  check(
    "B2 lọc Trên 90 ngày: API 200, mọi dòng quá hạn trên 90 ngày",
    response.status() === 200 &&
      rows.length > 0 &&
      rows.every(
        (r) =>
          (Date.now() - Date.parse(String(r.transDate).slice(0, 10))) /
            86_400_000 >
          90,
      ),
    `status=${response.status()} rows=${rows.length} mốc=${dueDate}`,
  );
} catch (e) {
  check("Ngoại lệ", false, e?.message);
  await page.screenshot({ path: `${ART}garage-cashflow-rules-fail.png` });
} finally {
  const del = await api("DELETE", `/${voucherId}`);
  check(
    "Z dọn phiếu E2E",
    del.status === 200 || del.status === 204,
    `status=${del.status}`,
  );
  await browser.close();
}

const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
