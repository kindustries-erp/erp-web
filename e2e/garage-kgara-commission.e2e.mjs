// E2E hoa hồng KGara trên form phiếu chi V2 `/cashflow-garage?tab=vouchers`. CHỈ ĐỌC: không lưu phiếu nào.
// A. Nội dung chi có 6.1, 6.2, 6.3 ngay sau "6. Hoa hồng xưởng"; chọn 6.1 mà chưa gắn phiếu dịch vụ thì
//    nhắc bắt buộc và nút Lưu phiếu bị chặn (không có request ghi).
// Số hoa hồng theo đơn (HH chung, môi giới, giám định viên) trong drawer phiếu dịch vụ V2 chưa hiển thị
// ở drawer, nên kiểm ở smoke API `garage-kgara-commission` (trang V1 đã chuyển thành legacy chỉ xem).
// Env: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_WEB_URL/E2E_API_URL.
// Chỉ chạy trên staging/dev. Chạy: bun run e2e:garage-kgara-commission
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
if (/production/i.test(WEB) || /production/i.test(API)) {
  console.error("Không chạy trên production.");
  process.exit(2);
}
const ART = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(ART, { recursive: true });

const results = [];
const check = (name, ok, detail = "") => {
  results.push(Boolean(ok));
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : ` :: ${detail}`}`);
};

const browser = await chromium.launch({
  executablePath: process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
let writes = 0;
const writeUrls = [];
page.on("request", (req) => {
  if (
    req.url().includes("/api/") &&
    !["GET", "OPTIONS"].includes(req.method()) &&
    !/\/auth-sessions\/|\/app\/preferences/.test(req.url())
  ) {
    writes += 1;
    writeUrls.push(`${req.method()} ${new URL(req.url()).pathname}`);
  }
});

const drawer = () => page.getByTestId("garage-cashflow-drawer");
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
    // Escape sẽ đóng cả drawer nên bấm ra ngoài popover.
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

  await page.goto(`${WEB}/cashflow-garage?tab=vouchers`, {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  await page.getByTestId("garage-cashflow-create").click({ timeout: 60000 });
  await drawer().waitFor({ timeout: 15000 });
  await drawer().getByRole("radio", { name: "Chi", exact: true }).click();
  const contents = await chooseFrom("Chọn nội dung");
  const at = contents.indexOf("6. Hoa hồng xưởng");
  check(
    "A1 nội dung chi có 6.1, 6.2, 6.3 ngay sau 6. Hoa hồng xưởng",
    at >= 0 &&
      contents[at + 1] === "6.1. Hoa hồng môi giới" &&
      contents[at + 2] === "6.2. Hoa hồng giám định viên" &&
      contents[at + 3] === "6.3. Hoa hồng chung",
    contents.join("|"),
  );
  await chooseFrom("Chọn nội dung", "6.1. Hoa hồng môi giới");
  await drawer().getByPlaceholder("Nhập số tiền").click();
  await page.keyboard.type("1000");
  writes = 0;
  await page
    .getByRole("button", { name: "Lưu phiếu", exact: true })
    .last()
    .click();
  const blocked = await page
    .getByText("bắt buộc gắn phiếu dịch vụ")
    .first()
    .waitFor({ timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${ART}garage-kgara-commission-form.png` });
  check(
    "A2 chọn 6.1 rồi bấm Lưu khi chưa gắn phiếu dịch vụ: nhắc bắt buộc, không gửi request ghi",
    blocked && writes === 0,
    `báo=${blocked} ghi=${writes} ${writeUrls.join(", ")}`,
  );
} catch (e) {
  check("Ngoại lệ", false, e?.message);
  await page
    .screenshot({ path: `${ART}garage-kgara-commission-error.png` })
    .catch(() => {});
} finally {
  await browser.close();
}

const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
