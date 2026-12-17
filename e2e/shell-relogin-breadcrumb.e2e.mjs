// E2E shell (chỉ đọc): đăng nhập không chớp 404, breadcrumb mở mục cùng cấp.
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
const PROFILE_DELAY_MS = 1500;

// Ghi lại mọi lần mã lỗi "404" từng được gắn vào DOM, kể cả chỉ trong một khung hình.
await page.addInitScript(() => {
  const isErrorCode = (el) =>
    el.childElementCount === 0 && el.textContent?.trim() === "404";
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if ([node, ...node.querySelectorAll("*")].some(isErrorCode)) {
          sessionStorage.setItem("e2e-seen-404", location.pathname);
        }
      }
    }
  }).observe(document, { childList: true, subtree: true });
});
// Làm chậm profile để lộ mọi khoảng trống giữa "có token" và "có quyền".
await page.route("**/profile", async (route) => {
  if (!["fetch", "xhr"].includes(route.request().resourceType())) {
    return route.continue();
  }
  await new Promise((resolve) => setTimeout(resolve, PROFILE_DELAY_MS));
  return route.continue();
});

const seen404 = () =>
  page.evaluate(() => sessionStorage.getItem("e2e-seen-404"));
const reset404 = () =>
  page.evaluate(() => sessionStorage.removeItem("e2e-seen-404"));
async function checkNoFlash(step) {
  const where = await seen404();
  check(step, where === null, where === null ? "" : `404 chớp ở ${where}`);
  await reset404();
}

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

const cascade = page.getByTestId("v2-breadcrumb-cascade");
const levelItems = cascade.locator("[data-testid^=breadcrumb-level-item-]");
const childItems = page
  .getByTestId("breadcrumb-level-children")
  .locator("[data-testid^=top-nav-mega-item-]");

/** Mở một cấp có mục con và đọc hai cột. */
async function openLevel(index) {
  await crumbs.locator("button").nth(index).click();
  await cascade.waitFor({ timeout: 5000 });
  await page.waitForTimeout(400);
  const current = cascade.locator(
    "[data-testid^=breadcrumb-level-item-][aria-current=true]",
  );
  return {
    siblings: await levelItems.count(),
    current: (await current.innerText()).trim(),
    expanded: await current.getAttribute("aria-expanded"),
    children: await childItems.allInnerTexts(),
  };
}

async function closeMenu(target = menu) {
  await page.keyboard.press("Escape");
  await target.waitFor({ state: "detached", timeout: 5000 });
}

try {
  await page.goto(`${WEB}/users-management`, { waitUntil: "domcontentloaded" });
  await submitLogin();
  check(
    "A1 đăng nhập tại trang con mở đúng trang, không 404",
    pathname() === "/users-management" && !(await is404()),
    pathname(),
  );

  await checkNoFlash("F1 đăng nhập tại trang con không chớp 404");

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

  await checkNoFlash("F2 đăng nhập tại / không chớp 404");

  await page.reload({ waitUntil: "domcontentloaded" });
  await crumbs.waitFor({ timeout: 30000 });
  await page.waitForTimeout(2500);
  await checkNoFlash("F3 tải lại trang khi đang đăng nhập không chớp 404");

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

  await checkNoFlash("F4 đăng nhập lại sau hết phiên không chớp 404");

  const labels = await crumbs.locator("button").allInnerTexts();
  check(
    "B1 breadcrumb có 3 cấp bấm được",
    labels.length === 3,
    labels.join(" > "),
  );
  const section = await openLevel(0);
  await shot("crumb-section");
  check(
    "B2 cấp phân hệ mở các phân hệ cùng cấp, đang đứng ở đúng phân hệ",
    section.siblings >= 5 &&
      section.current === labels[0].trim() &&
      section.expanded === "true" &&
      section.children.length >= 2,
    JSON.stringify(section),
  );
  await levelItems.first().hover();
  await page.waitForTimeout(300);
  const hovered = await childItems.allInnerTexts();
  await shot("crumb-section-hover");
  check(
    "B2b rê sang phân hệ khác thì cột phải đổi theo",
    hovered.join() !== section.children.join(),
    hovered.slice(0, 4).join(", "),
  );
  await closeMenu(cascade);
  const group = await openLevel(1);
  await shot("crumb-group");
  check(
    "B3 cấp nhóm mở các mục cùng cấp trong phân hệ",
    group.siblings >= 2 &&
      group.current === labels[1].trim() &&
      group.children.some((t) => t.trim() === labels[2].trim()),
    JSON.stringify(group),
  );
  const cascadeBox = await cascade.boundingBox();
  await closeMenu(cascade);
  check(
    "B4 Esc đóng popover, popover nằm trong màn hình",
    !(await cascade.isVisible()) &&
      cascadeBox.x >= 0 &&
      cascadeBox.y >= 0 &&
      cascadeBox.x + cascadeBox.width <= 1440,
    JSON.stringify(cascadeBox),
  );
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
