// E2E shell (chỉ đọc): đăng nhập lại không rơi vào 404, popover breadcrumb.
// E2E_PASSWORD (bắt buộc), E2E_TAO_EMAIL (mặc định ai-test-tao@example.com, cần quyền xem quản lý người dùng).
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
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
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const pathname = () => new URL(page.url()).pathname;
const crumbs = page.locator("nav[aria-label=Breadcrumb]:visible").first();
const menu = page.getByTestId("v2-top-nav-mega-menu");
const shot = (name) => page.screenshot({ path: `${SHOTS}shell-${name}.png` });
const is404 = () => page.getByText("404", { exact: true }).first().isVisible();

async function submitLogin() {
  await page.locator("input[type=email]").first().waitFor({ timeout: 20000 });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await crumbs.waitFor({ timeout: 30000 });
  await page.waitForTimeout(2000);
}

async function openCrumb(index) {
  await crumbs.locator("button").nth(index).click();
  await menu.waitFor({ timeout: 5000 });
  return menu.locator("[data-testid^=top-nav-mega-item-]").count();
}

async function closeMenu() {
  await page.keyboard.press("Escape");
  await menu.waitFor({ state: "detached", timeout: 5000 });
}

try {
  await page.goto(`${WEB}/users-management`, { waitUntil: "domcontentloaded" });
  await submitLogin();
  check(
    "A1 đăng nhập tại trang con mở đúng trang, không 404",
    pathname() === "/users-management" && !(await is404()),
    pathname(),
  );

  // Đăng xuất chủ động từ menu người dùng
  await page.getByText(EMAIL, { exact: true }).first().click();
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await page
    .locator("input[type=password]")
    .first()
    .waitFor({ timeout: 20000 });
  check("A2 đăng xuất đưa URL về /", pathname() === "/", pathname());
  await submitLogin();
  check(
    "A3 đăng nhập lại sau đăng xuất không 404",
    !(await is404()) && pathname() !== "/",
    pathname(),
  );

  // Giả lập hết phiên ở trang con: xóa token và tab, giữ URL
  await page.goto(`${WEB}/users-management`, { waitUntil: "domcontentloaded" });
  await crumbs.waitFor({ timeout: 30000 });
  await page.evaluate(() => {
    const app = JSON.parse(localStorage.getItem("erp-app"));
    Object.assign(app.state, {
      isLoggedIn: false,
      openTabs: [],
      currentInstanceId: "",
    });
    localStorage.setItem("erp-app", JSON.stringify(app));
    localStorage.removeItem("erp-auth");
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await submitLogin();
  check(
    "A4 hết phiên ở /users-management, đăng nhập lại về đúng trang, không 404",
    pathname() === "/users-management" && !(await is404()),
    pathname(),
  );

  const labels = await crumbs.locator("button").allInnerTexts();
  check(
    "B1 breadcrumb có 3 cấp bấm được",
    labels.length === 3,
    labels.join(" > "),
  );
  const sectionCount = await openCrumb(0);
  await shot("crumb-section");
  check("B2 cấp phân hệ mở popover đủ mục", sectionCount >= 2, sectionCount);
  await closeMenu();
  const groupCount = await openCrumb(1);
  await shot("crumb-group");
  check(
    "B3 cấp nhóm mở popover mục con",
    groupCount >= 2 && groupCount <= sectionCount,
    groupCount,
  );
  await closeMenu();
  check("B4 Esc đóng popover", !(await menu.isVisible()));
  await openCrumb(2);
  await shot("crumb-page");
  const box = await menu.boundingBox();
  check(
    "B5 popover nằm trong màn hình",
    box && box.x >= 0 && box.y >= 0 && box.x + box.width <= 1440,
    JSON.stringify(box),
  );
  await menu
    .locator(
      "[data-testid^=top-nav-mega-item-]:not([data-testid$=users-management])",
    )
    .first()
    .click();
  await page.waitForTimeout(1500);
  check(
    "B6 chọn mục thì chuyển trang và đóng popover",
    pathname() !== "/users-management" &&
      !(await menu.isVisible()) &&
      !(await is404()),
    pathname(),
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${WEB}/users-management`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(4000);
  const mobileCrumb = page
    .locator("nav[aria-label=Breadcrumb]:visible button:visible")
    .last();
  if (await mobileCrumb.count()) {
    await mobileCrumb.click();
    await menu.waitFor({ timeout: 5000 });
    await page.waitForTimeout(600);
    await shot("crumb-mobile");
    check("C1 mobile: bấm breadcrumb mở menu", await menu.isVisible());
  } else {
    await shot("crumb-mobile");
    check(
      "C1 mobile: không có breadcrumb hiển thị (bỏ qua)",
      true,
      "layout mobile không hiện breadcrumb",
    );
  }
} catch (error) {
  await shot("error");
  check("Lỗi kịch bản", false, error.message);
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
