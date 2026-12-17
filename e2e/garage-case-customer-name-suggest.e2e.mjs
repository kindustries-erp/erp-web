// E2E gợi ý khách garage theo tên ở ô "Khách hàng" của drawer tạo phiếu dịch vụ (/cases-garage). Chỉ đọc, không lưu.
// A. Lấy một khách garage có thật qua API (`/api/v2/customers-garage`), có tên và SĐT.
// B. Mở drawer tạo phiếu, gõ 4 ký tự đầu tên vào "Khách hàng": gọi `GET /customers-garage/suggest?q=`,
//    khung gợi ý hiện "Tên · SĐT".
// C. Chọn gợi ý: ô "Khách hàng", "Số điện thoại", "Mã khách hàng" điền theo khách; badge "Khách cũ".
// D. Gõ đè tên khác: giữ mã khách đang gắn. Hủy drawer, không lưu.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH, E2E_API_URL, E2E_WEB_URL.
// Chạy: bun run e2e:garage-case-customer-name-suggest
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
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}gcname-${name}.png` }).catch(() => {});

const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const list = await fetch(`${API}/api/v2/customers-garage?page=1&pageSize=50`, {
  headers: { Authorization: `Bearer ${token}` },
}).then((r) => r.json());
const customer = (list.items ?? []).find(
  (c) => c.name?.trim().length >= 4 && /^84\d{9}$/.test(c.phone ?? ""),
);
check("A1 có khách garage để gợi ý", Boolean(customer), customer?.code);
if (!customer) process.exit(1);
const query = customer.name.trim().slice(0, 4);
const phoneLocal = customer.phone.slice(2);
const phoneShown = `+84 ${phoneLocal.slice(0, 3)} ${phoneLocal.slice(3, 6)} ${phoneLocal.slice(6)}`;

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const page = await (
  await browser.newContext({ viewport: { width: 1600, height: 1000 } })
).newPage();
page.setDefaultTimeout(25000);
try {
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 30000 },
  );
  await page.goto(`${WEB}/cases-garage?tab=cases&open=new`, {
    waitUntil: "domcontentloaded",
  });
  const drawer = page
    .locator('[role="dialog"]')
    .filter({ hasText: "Phiếu dịch vụ mới" })
    .first();
  await drawer.waitFor({ timeout: 40000 });
  const field = (label) => drawer.locator(`[aria-label="${label}"]`).first();

  // B. gõ tên → gọi suggest, hiện gợi ý
  const name = field("Khách hàng");
  const suggestReq = page.waitForResponse(
    (r) =>
      r.url().includes("/customers-garage/suggest") &&
      new URL(r.url()).searchParams.get("q") === query,
  );
  await name.click();
  await name.pressSequentially(query, { delay: 40 });
  const res = await suggestReq;
  check("B1 gọi suggest theo tên", res.status() === 200, `q=${query}`);
  const option = page.getByText(`${customer.name} · ${phoneShown}`).first();
  await option.waitFor({ timeout: 10000 });
  check("B2 hiện gợi ý Tên · SĐT", true, `${customer.name} · ${phoneShown}`);
  await shot(page, "B-suggest");

  // C. chọn gợi ý → điền đủ
  await option.click();
  await page.waitForTimeout(500);
  const nameVal = await name.inputValue();
  const phoneVal = await field("Số điện thoại").inputValue();
  const codeVal = await field("Mã khách hàng").inputValue();
  check("C1 tên khách điền theo gợi ý", nameVal === customer.name, nameVal);
  check(
    "C2 SĐT điền theo khách",
    phoneVal.replace(/\D/g, "") === phoneLocal,
    phoneVal,
  );
  check("C3 mã khách điền theo khách", codeVal === customer.code, codeVal);
  const existing = await drawer.getByText(/Khách cũ/).count();
  check("C4 badge Khách cũ", existing > 0);
  await shot(page, "C-picked");

  // D. gõ đè tên → giữ khách
  await name.fill("Tên in khác E2E");
  await page.waitForTimeout(500);
  check(
    "D1 gõ đè tên vẫn giữ mã khách đang gắn",
    (await field("Mã khách hàng").inputValue()) === customer.code,
  );
} catch (err) {
  await shot(page, "error");
  check("lỗi không mong đợi", false, err instanceof Error ? err.message : err);
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
