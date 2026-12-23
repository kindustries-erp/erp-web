// E2E đơn mua Garage có dòng "Dùng ngay" trên API thật:
// tạo và phát hành đơn qua API → mở đơn trên web → mục "Phiếu chi và bút toán" hiện số còn phải trả
// → "Xác nhận đã nhận" (không qua kho) → bút toán nhận hàng chờ duyệt → "Lập phiếu chi" → số còn phải trả giảm.
// Cấu hình qua biến môi trường (xem erp-web/.agents/skills/erp-e2e-playwright/SKILL.md):
//   E2E_WEB_URL, E2E_API_URL (mặc định suy từ PORT API trong erp-api/.env, xem e2e-ports.mjs)
//   E2E_PASSWORD     (BẮT BUỘC; không hardcode)
//   E2E_ADMIN_EMAIL  (mặc định ai-test-admin@example.com)
//   E2E_CHROME_PATH  (mặc định /usr/bin/google-chrome)
// Ghi DB: 1 đơn mua "E2E NCC dùng ngay UI", 1 lần xác nhận nhận hàng, 1 phiếu chi (hủy ở cuối). Không chạy trên DB production.
import { chromium } from "playwright-core";
import { randomUUID } from "node:crypto";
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
  new URL("./.artifacts/garage-order-payment/", import.meta.url),
);
mkdirSync(SHOTS, { recursive: true });
const V2 = `${API}/api/v2`;
const ORDERS = "/procurement-orders-garage";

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

let token = "";
async function call(method, path, body) {
  const r = await fetch(`${V2}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "Idempotency-Key": randomUUID(),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await r.json().catch(() => ({}));
  if (r.status >= 400) throw new Error(`${method} ${path} -> ${r.status}`);
  return json?.data ?? json;
}

const today = new Date().toLocaleDateString("sv-SE");
const browser = await chromium.launch({ executablePath: CHROME });
let orderId = null;
try {
  const login = await fetch(`${V2}/auth-sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  }).then((r) => r.json());
  token = (login.data ?? login).accessToken;

  const order = await call("POST", ORDERS, {
    orderDate: today,
    supplierName: "E2E NCC dùng ngay UI",
    remarks: "E2E garage-order-payment",
    lines: [
      {
        lineType: "EXPENSE",
        itemName: "E2E Găng tay bảo hộ",
        qtyOrdered: 2,
        unitPrice: 150000,
      },
    ],
  });
  orderId = order.id;
  await call("POST", `${ORDERS}/${order.id}/submit`, {});
  let detail = await call("GET", `${ORDERS}/${order.id}`);
  if (detail.status === "PENDING_APPROVAL")
    await call("POST", `${ORDERS}/${order.id}/approve`, {});
  await call("POST", `${ORDERS}/${order.id}/issue`, {});
  detail = await call("GET", `${ORDERS}/${order.id}`);
  check("P0 đơn mua có dòng Dùng ngay đã phát hành", detail.status === "ISSUED");

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.locator("input[type=email]").first().waitFor();
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page
    .locator("input[type=password]")
    .first()
    .waitFor({ state: "detached" });

  await page.goto(`${WEB}/garage-procurement?tab=orders&open=${order.id}`, {
    waitUntil: "domcontentloaded",
  });
  check(
    "P1 đơn mua mở kèm mục Phiếu chi và bút toán",
    await seen(page.getByText("Phiếu chi và bút toán")),
  );
  check(
    "P2 cột Loại hiện Dùng ngay",
    await seen(page.getByText("Dùng ngay", { exact: true })),
  );
  const postings = page.getByTestId("order-postings");
  check(
    "P3 đề nghị mua, đơn mua: chưa phát sinh bút toán",
    await seen(postings.getByText("Chưa phát sinh bút toán")),
  );
  await page.screenshot({ path: `${SHOTS}01-don-mua.png` });

  await page.getByRole("button", { name: "Xác nhận đã nhận" }).click();
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  check(
    "P4 xác nhận đã nhận sinh bút toán nhận hàng chờ duyệt",
    (await seen(postings.getByText(/Nhận hàng dùng ngay/))) &&
      (await seen(postings.getByText("Chờ duyệt"))),
  );
  detail = await call("GET", `${ORDERS}/${order.id}`);
  check(
    "P5 đơn nhận đủ mà không có phiếu nhập kho",
    detail.fulfillmentStatus === "FULL",
    detail.fulfillmentStatus,
  );
  await page.screenshot({ path: `${SHOTS}02-da-nhan.png` });

  await page.getByRole("button", { name: "Lập phiếu chi" }).click();
  const dialog = page
    .getByRole("dialog")
    .filter({ hasText: "Lập phiếu chi cho đơn mua" });
  check(
    "P6 modal lập phiếu chi điền sẵn số còn phải trả",
    await seen(dialog.getByText(/Còn phải trả: 300\.000/)),
  );
  await page.screenshot({ path: `${SHOTS}03-lap-phieu-chi.png` });
  await dialog.getByRole("button", { name: "Lập phiếu chi" }).click();
  await dialog.waitFor({ state: "detached" });
  const pay = await call("GET", `${ORDERS}/${order.id}/payments`);
  check(
    "P7 phiếu chi gắn đơn mua, còn phải trả về 0",
    pay.vouchers.length === 1 && pay.remainingAmount === 0,
    JSON.stringify(pay).slice(0, 150),
  );
  check(
    "P8 hết số phải trả thì khóa nút Lập phiếu chi",
    await page
      .getByRole("button", { name: "Lập phiếu chi" })
      .isDisabled()
      .catch(() => false),
  );
  await page.screenshot({ path: `${SHOTS}04-sau-phieu-chi.png` });
} catch (error) {
  check("E2E chạy hết kịch bản", false, error?.message ?? error);
} finally {
  // Dọn phiếu chi thử để không để lại khoản chờ chi trên DB test
  const left = orderId
    ? await call("GET", `${ORDERS}/${orderId}/payments`).catch(() => null)
    : null;
  for (const voucher of left?.vouchers ?? [])
    await call("POST", `/cashflow-garage/vouchers/${voucher.id}/cancel`, {
      note: "E2E dọn",
    }).catch(() => {});
  await browser.close();
}

const failed = results.filter((r) => !r).length;
console.log(
  failed
    ? `\n${failed}/${results.length} CHECKS FAILED`
    : `\nALL ${results.length} CHECKS PASSED`,
);
process.exit(failed ? 1 : 0);
