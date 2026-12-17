// E2E chọn dòng và tổng dòng đã chọn trên bảng công nợ garage V2 (/cashflow-garage, trước là /garage-debts-v2).
// S1. Phải thu chưa chọn dòng: chưa có chip "Đã chọn".
// S2. Chọn một dòng: chip hiện "Đã chọn 1".
// S3. Bấm chip: popover có tiêu đề "Tổng 1 dòng đã chọn" và dòng "Còn nợ".
// S4. Chọn thêm dòng: chip hiện "Đã chọn 2".
// S5. Sang Phải trả: lựa chọn của Phải thu không được mang sang.
// Chỉ đọc dữ liệu (không tạo phiếu). Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: node e2e/garage-debts-v2-selection.e2e.mjs (cần web và API đang chạy)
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
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
const shot = (page, name) =>
  page
    .screenshot({ path: `${SHOTS}debts-selection-${name}.png` })
    .catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}

const chipLocator = (page) =>
  page.getByRole("button", { name: "Xem tổng các dòng đã chọn" });
const rowCheckbox = (page, index) => page.getByRole("checkbox").nth(index);

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(25000);

  await step("A0 đăng nhập và mở trang công nợ", page, async () => {
    await page.goto(`${WEB}/cashflow-garage`, {
      waitUntil: "domcontentloaded",
    });
    await page.fill("input[type=email]", EMAIL);
    await page.fill("input[type=password]", PASSWORD);
    await page.click("button[type=submit]");
    await page.waitForFunction(
      () => !document.querySelector("input[type=password]"),
      null,
      {
        timeout: 30000,
      },
    );
    await page.getByRole("tab", { name: "Phải thu" }).click();
    await page.getByRole("checkbox").nth(1).waitFor();
  });

  await step("S1 Phải thu chưa chọn dòng: không có chip", page, async () => {
    check(
      "S1 Phải thu chưa chọn dòng: không có chip",
      (await chipLocator(page).count()) === 0,
    );
  });

  await step("S2 chọn một dòng: chip hiện Đã chọn 1", page, async () => {
    await rowCheckbox(page, 1).click();
    const chip = chipLocator(page);
    await chip.waitFor();
    const text = (await chip.textContent()) ?? "";
    check(
      "S2 chọn một dòng: chip hiện Đã chọn 1",
      text.includes("Đã chọn 1"),
      text,
    );
  });

  await step(
    "S3 bấm chip: popover liệt kê tổng dòng đã chọn",
    page,
    async () => {
      await chipLocator(page).click();
      const title = page.getByText("Tổng 1 dòng đã chọn");
      await title.waitFor();
      const hasBalance = await page
        .getByText("Tổng phải thu", { exact: true })
        .first()
        .isVisible();
      check("S3 bấm chip: popover liệt kê tổng dòng đã chọn", hasBalance);
      await page.keyboard.press("Escape");
    },
  );

  await step("S4 chọn thêm dòng: chip hiện Đã chọn 2", page, async () => {
    await rowCheckbox(page, 2).click();
    const chip = chipLocator(page);
    await page.getByText("Đã chọn 2").first().waitFor();
    const text = (await chip.textContent()) ?? "";
    check(
      "S4 chọn thêm dòng: chip hiện Đã chọn 2",
      text.includes("Đã chọn 2"),
      text,
    );
  });

  await step("S5 sang Phải trả: lựa chọn không mang sang", page, async () => {
    await page.getByRole("tab", { name: "Phải trả" }).click();
    await page.getByRole("checkbox").nth(1).waitFor();
    await page.waitForTimeout(500);
    check(
      "S5 sang Phải trả: lựa chọn không mang sang",
      (await chipLocator(page).count()) === 0,
    );
  });

  await context.close();
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
