// E2E gợi ý biển số đã từng làm ở ô "Biển số xe" của drawer tạo phiếu dịch vụ (/cases-garage). Chỉ đọc, không lưu.
// A. Lấy một biển có dấu (`-`/`.`) qua `GET /api/v2/cases-garage/plate-suggest`, và phiếu gần nhất của biển đó.
// B. Gõ biển viết thường, bỏ dấu (ví dụ `51l906`): gọi `plate-suggest`, gợi ý hiện "Biển · Tên khách".
// C. Chọn gợi ý: gọi chi tiết phiếu cũ; ô "Biển số xe", "Khách hàng", "Mã khách hàng" điền theo phiếu cũ,
//    "Số km" và "Số km lần trước" vẫn trống (không chép km). Hủy drawer, không lưu.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH, E2E_API_URL, E2E_WEB_URL.
// Chạy: bun run e2e:garage-case-plate-suggest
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
  page.screenshot({ path: `${SHOTS}gcplate-${name}.png` }).catch(() => {});

const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const get = (path) =>
  fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then((r) => r.json());
const normalize = (v) => (v ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
let target = null;
for (const q of ["51", "30", "81", "29", "A"]) {
  const list = await get(`/api/v2/cases-garage/plate-suggest?q=${q}&limit=20`);
  target = (Array.isArray(list) ? list : []).find(
    (s) =>
      /[-.\s]/.test(s.licensePlate) &&
      s.customerName &&
      normalize(s.licensePlate).length >= 6,
  );
  if (target) break;
}
check("A1 có biển số có dấu để thử", Boolean(target), target?.licensePlate);
if (!target) process.exit(1);
const typedPlate = normalize(target.licensePlate).slice(0, 6).toLowerCase();
const previous = await get(`/api/v2/cases-garage/${target.caseId}`);
const prevRecord = previous.data ?? previous;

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
  // Ô ít nhập nằm trong drawer "Thông tin khác" mở đè lên phiếu.
  const more = page.getByTestId("garage-case-entry-more");
  const openMore = async () => {
    await drawer.getByRole("button", { name: /^Thông tin khác(?!h)/ }).click();
    await more.waitFor();
  };
  const closeMore = async () => {
    await page
      .getByRole("button", { name: "Xong", exact: true })
      .last()
      .click();
    await more.waitFor({ state: "hidden" });
  };
  const moreValue = (label) =>
    more.locator(`[aria-label="${label}"]`).first().inputValue();

  // B. gõ biển bỏ dấu → gợi ý
  const plate = field("Biển số xe");
  const suggestReq = page.waitForResponse(
    (r) =>
      r.url().includes("/cases-garage/plate-suggest") &&
      new URL(r.url()).searchParams.get("q") === typedPlate,
  );
  await plate.click();
  await plate.pressSequentially(typedPlate, { delay: 40 });
  const res = await suggestReq;
  check(
    "B1 gọi plate-suggest theo biển bỏ dấu",
    res.status() === 200,
    `q=${typedPlate}`,
  );
  const option = page
    .getByText(`${target.licensePlate} · ${target.customerName}`)
    .first();
  await option.waitFor({ timeout: 10000 });
  check("B2 hiện gợi ý Biển · Tên khách", true, target.licensePlate);
  await shot(page, "B-suggest");

  // C. chọn → điền từ phiếu cũ
  const detailReq = page.waitForResponse(
    (r) =>
      r.url().endsWith(`/api/v2/cases-garage/${target.caseId}`) &&
      r.request().method() === "GET",
  );
  await option.click();
  check("C0 tải chi tiết phiếu cũ", (await detailReq).status() === 200);
  await page.waitForTimeout(800);
  const plateVal = await plate.inputValue();
  const nameVal = await field("Khách hàng").inputValue();
  await openMore();
  const codeVal = await moreValue("Mã khách hàng");
  check(
    "C1 biển số theo phiếu cũ",
    plateVal === target.licensePlate.trim(),
    plateVal,
  );
  check(
    "C2 tên khách theo phiếu cũ",
    nameVal === (prevRecord.customerName ?? ""),
    nameVal,
  );
  check(
    "C3 mã khách theo phiếu cũ",
    codeVal === (prevRecord.customerCode ?? ""),
    codeVal,
  );
  const km = await moreValue("Số km");
  const prevKm = await moreValue("Số km lần trước");
  check("C4 không chép số km", km === "" && prevKm === "", `${km}|${prevKm}`);
  await shot(page, "C-picked");
  await closeMore();
} catch (err) {
  await shot(page, "error");
  check("lỗi không mong đợi", false, err instanceof Error ? err.message : err);
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
