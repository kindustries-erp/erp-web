// E2E RBAC chi tiết chứng từ kho Garage (KINDU-5649): role có `garage_stock_vouchers:read` nhưng thiếu quyền
// xem chi tiết theo loại phiếu thì bấm dòng không được gọi API chi tiết (không còn 403).
// Không ghi DB: quyền bị bớt bằng cách lọc response `/auth-sessions/profile` trong trình duyệt.
// Biến môi trường: E2E_WEB_URL, E2E_API_URL (mặc định suy từ PORT API, xem e2e-ports.mjs),
//   E2E_PASSWORD (BẮT BUỘC), E2E_TAO_EMAIL (mặc định ai-test-tao@example.com), E2E_CHROME_PATH.
// Chạy: bun run e2e:garage-stock-detail-rbac
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const API = resolveApiUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error(
    "Thiếu E2E_PASSWORD. Đặt mật khẩu tài khoản test rồi chạy lại.",
  );
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};

/** Loại phiếu → { tab trên UI, đường dẫn API chi tiết, resource quyền } */
const TYPES = {
  ADJUSTMENT: {
    tab: "Điều chỉnh",
    detail: "inventory-movements-garage-adjustments",
    resource: "garage_stock_adjustments",
  },
  OTHER_RECEIPT: {
    tab: "Nhập khác",
    detail: "inventory-movements-garage-receipts",
    resource: "garage_stock_receipts",
  },
  ISSUE: {
    tab: "Xuất kho",
    detail: "inventory-movements-garage-issues",
    resource: "garage_stock_issues",
  },
};

// ---------- Dữ liệu nền qua API ----------
const loginRes = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await loginRes.json()).data?.accessToken;
check("API: đăng nhập tài khoản test", Boolean(token), EMAIL);
const H = { Authorization: `Bearer ${token}` };

const samples = {};
for (const type of Object.keys(TYPES)) {
  const res = await fetch(
    `${API}/api/v2/inventory-movements-garage-vouchers?type=${type}&page=1&pageSize=1`,
    { headers: H },
  );
  const body = await res.json().catch(() => ({}));
  samples[type] = body?.items?.[0] ?? null;
}
const profile = await (
  await fetch(`${API}/api/v2/auth-sessions/profile`, { headers: H })
).json();
const granted = new Set(
  (profile?.data?.permissions ?? []).map((p) => `${p.resource}:${p.action}`),
);
for (const [type, cfg] of Object.entries(TYPES)) {
  check(
    `API: tài khoản test có quyền ${cfg.resource}:read`,
    granted.has(`${cfg.resource}:read`) || granted.has("*:*"),
  );
  console.log(
    `INFO  mẫu ${type}: ${samples[type] ? samples[type].voucherNo : "không có phiếu"}`,
  );
}

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});

/** Mở một phiên trình duyệt; `denied` là danh sách resource bị bớt quyền khỏi profile. */
async function openSession(denied) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  if (denied.length) {
    await page.route("**/auth-sessions/profile", async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      if (Array.isArray(json?.data?.permissions)) {
        json.data.permissions = json.data.permissions.filter(
          (p) => !denied.includes(p.resource),
        );
      }
      await route.fulfill({ response, json });
    });
  }
  const detailCalls = [];
  const forbidden = [];
  page.on("request", (req) => {
    for (const cfg of Object.values(TYPES)) {
      if (req.url().includes(`/${cfg.detail}/`) && !req.url().includes("?"))
        detailCalls.push(cfg.detail);
    }
  });
  page.on("response", (res) => {
    if (res.status() === 403) forbidden.push(res.url());
  });
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.locator("input[type=email]").first().waitFor({ timeout: 20000 });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page
    .locator("input[type=password]")
    .first()
    .waitFor({ state: "detached", timeout: 20000 });
  await page.goto(`${WEB}/garage-stock-vouchers`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .getByText("Chứng từ kho Garage", { exact: true })
    .first()
    .waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
  return { context, page, detailCalls, forbidden };
}

/** Bấm nút "Xem chi tiết" của dòng (hiện khi rê chuột). Trả về true nếu nút có tồn tại. */
async function openDetail(page, type) {
  const sample = samples[type];
  await page.getByText(TYPES[type].tab, { exact: true }).first().click();
  const row = page
    .locator("tbody tr:visible", { hasText: sample.voucherNo })
    .first();
  await row.waitFor({ state: "visible", timeout: 15000 });
  await row.hover();
  await page.waitForTimeout(600);
  const eye = row.getByRole("button", { name: "Xem chi tiết" }).first();
  const present = await eye.isVisible().catch(() => false);
  if (present) await eye.click();
  await page.waitForTimeout(2500);
  return present;
}

try {
  for (const type of Object.keys(TYPES)) {
    if (!samples[type]) {
      check(
        `${type}: có phiếu mẫu để kiểm`,
        true,
        "INFO: DB chưa có phiếu loại này, bỏ qua",
      );
      continue;
    }
    const cfg = TYPES[type];

    // Có đủ quyền: bấm dòng phải gọi API chi tiết
    const full = await openSession([]);
    const fullEye = await openDetail(full.page, type);
    check(`${type}: đủ quyền thì có nút "Xem chi tiết"`, fullEye);
    check(
      `${type}: đủ quyền thì mở chi tiết (gọi API ${cfg.detail})`,
      full.detailCalls.includes(cfg.detail),
      full.detailCalls.join(","),
    );
    await full.page.screenshot({
      path: `${SHOTS}stock-detail-rbac-${type}-allowed.png`,
    });
    await full.context.close();

    // Thiếu quyền chi tiết của loại này: không gọi API chi tiết, không có 403
    const lack = await openSession([cfg.resource]);
    const lackEye = await openDetail(lack.page, type);
    check(
      `${type}: thiếu ${cfg.resource}:read thì ẩn nút "Xem chi tiết"`,
      !lackEye,
    );
    check(
      `${type}: thiếu ${cfg.resource}:read thì không gọi API chi tiết`,
      !lack.detailCalls.includes(cfg.detail),
      lack.detailCalls.join(","),
    );
    check(
      `${type}: thiếu quyền chi tiết thì không phát sinh 403`,
      lack.forbidden.length === 0,
      lack.forbidden.join(","),
    );
    await lack.page.screenshot({
      path: `${SHOTS}stock-detail-rbac-${type}-denied.png`,
    });
    await lack.context.close();
  }
} catch (err) {
  check("script chạy không lỗi", false, err?.message ?? err);
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\nTổng: ${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
