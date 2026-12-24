// E2E In báo giá phiếu dịch vụ garage: logo ở đầu bản in phải hiện, không bị vỡ ảnh.
// Logo trong Hồ sơ công ty lỗi hoặc trống thì phải dùng logo dự phòng (src/data/image.png).
// B1: mở phiếu DV mới nhất chưa hoàn thành (phiếu Hoàn thành không còn mục báo giá), bấm "In báo giá" rồi chọn "Báo giá sửa chữa".
// B2: trong khung in của react-to-print (#printWindow), ảnh logo tải được (naturalWidth > 0).
// Chỉ đọc, không ghi DB. Hộp thoại in bị chặn bằng window.print rỗng.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-case-print-logo
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"} ${step}${detail ? ` - ${detail}` : ""}`,
  );
};

const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("B0 đăng nhập API", Boolean(token));
const list = await (
  await fetch(`${API}/api/v2/cases-garage?pageSize=100&sort=-issuedAt`, {
    headers: { Authorization: `Bearer ${token}` },
  })
).json();
const code = (list.data ?? list).items?.find(
  (c) => c.status !== "COMPLETED" && !c.separateInvoiceLines,
)?.caseCode;
check("B0b có phiếu DV để in", Boolean(code), code);
if (!code) process.exit(1);

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
try {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
  });
  // Chặn hộp thoại in ở mọi frame (kể cả iframe in của react-to-print).
  await context.addInitScript(() => {
    window.print = () => {};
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
  await page.goto(
    `${WEB}/cases-garage?tab=cases&open=${encodeURIComponent(code)}`,
  );

  // exact: "Thông tin báo giá" trên thanh tiến độ cũng chứa chuỗi "in báo giá".
  await page
    .getByRole("button", { name: "In báo giá", exact: true })
    .first()
    .click();
  await page.getByText("Báo giá sửa chữa", { exact: true }).last().click();
  const frame = page.frameLocator("#printWindow");
  const logo = frame.locator("[data-testid=garage-print-header] img");
  await logo.waitFor({ state: "attached" });
  // Chờ ảnh tải xong (thành công hoặc lỗi) rồi đọc kích thước thật.
  const info = await logo.evaluate(
    (img) =>
      new Promise((resolve) => {
        const done = () =>
          resolve({ src: img.getAttribute("src"), width: img.naturalWidth });
        if (img.complete) done();
        else {
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        }
      }),
  );
  check("B1 khung in có logo ở đầu trang", Boolean(info.src), info.src);
  check(
    "B2 logo tải được, không vỡ ảnh",
    info.width > 0,
    `naturalWidth=${info.width}`,
  );
  if (info.width <= 0)
    await page.screenshot({ path: `${SHOTS}print-logo.png` });
} catch (err) {
  check("Luồng in báo giá", false, err instanceof Error ? err.message : err);
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass).length;
console.log(`${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
