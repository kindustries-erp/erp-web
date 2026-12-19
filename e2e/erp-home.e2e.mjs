// E2E trang chủ ERP: đăng nhập vào /home, thẻ mở đúng trang, thẻ khóa, tab cũ, logo, 403, mobile.
// API được giả lập trong trình duyệt nên không cần tài khoản, không đụng dữ liệu. Chỉ cần web đang chạy.
// Chạy: E2E_WEB_URL=http://localhost:5173 bun run e2e:erp-home
import { chromium } from "playwright-core";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const SHOTS = fileURLToPath(new URL("./.artifacts/erp-home/", import.meta.url));
mkdirSync(SHOTS, { recursive: true });

const ALL = [{ resource: "*", action: "*" }];
const GARAGE = ["garage", "garage_cashflow", "garage_debts"].map((resource) => ({
  resource,
  action: "read",
}));

const results = [];
const check = (step, pass, detail = "") => {
  results.push(!!pass);
  console.log(`${pass ? "PASS" : "FAIL"}  ${step}${detail ? ` — ${detail}` : ""}`);
};

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});

/** Mở một phiên trình duyệt mới với người dùng giả lập. */
async function openAs({ email, permissions, width = 1366, height = 768, preferences }) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 768 });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  // Lần tải đầu của dev server phải biên dịch cả app.
  page.setDefaultNavigationTimeout(120000);
  const user = { id: "u1", email, status: "active", employeeId: null };
  await page.route("**/api/**", (route) => {
    const request = route.request();
    if (!["fetch", "xhr", "preflight"].includes(request.resourceType())) return route.continue();
    const headers = {
      "access-control-allow-origin": new URL(WEB).origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-headers": request.headers()["access-control-request-headers"] ?? "*",
      "access-control-allow-methods": "*",
    };
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/auth-sessions/login")) {
      return route.fulfill({
        headers,
        json: { data: { accessToken: "t", refreshToken: "r", expiresIn: 86400, tokenType: "Bearer", user, preferences } },
      });
    }
    if (path.endsWith("/auth-sessions/profile")) {
      return route.fulfill({ headers, json: { data: { ...user, employee: null, permissions, preferences } } });
    }
    return route.fulfill({ status: 503, headers, json: { message: "e2e" } });
  });
  return { page, close: () => context.close() };
}

async function login(page, path = "/") {
  await page.goto(WEB + path, { waitUntil: "domcontentloaded" });
  await page.locator("input[type=email]").first().fill("e2e@example.com");
  await page.locator("input[type=password]").first().fill("e2e-password");
  await page.locator("button[type=submit]").first().click();
}

const pathOf = (page) => new URL(page.url()).pathname;
const waitPath = (page, path) =>
  page
    .waitForURL((url) => url.pathname === path, { timeout: 30000 })
    .then(() => true)
    .catch(() => false);
const cards = (page) => page.locator(".react-flow__node-workflow-card");
const waitCanvas = async (page) => {
  await cards(page).first().waitFor();
  // Mũi tên vẽ xong nghĩa là sơ đồ đã đo và định tuyến.
  await page.locator(".react-flow__edge").first().waitFor({ state: "attached" });
  await page.locator("[data-workspace-reveal]").first().waitFor({ state: "detached" });
};

try {
  // Nhân viên garage
  const staff = await openAs({ email: "staff@example.com", permissions: GARAGE });
  await login(staff.page);
  check("A1 đăng nhập vào trang chủ", await waitPath(staff.page, "/home"), pathOf(staff.page));
  await waitCanvas(staff.page);
  const total = await cards(staff.page).count();
  const locked = await cards(staff.page).locator("[role=img]").count();
  const links = await cards(staff.page).locator("a").count();
  check("A2 đủ thẻ, thẻ không có quyền bị khóa", locked + links === total && links > 0 && locked > links, `${links} mở, ${locked} khóa`);
  const zoom = await staff.page.evaluate(
    () => new DOMMatrix(getComputedStyle(document.querySelector(".react-flow__viewport")).transform).a,
  );
  check("A3 chữ đủ lớn khi mở ở 1366", zoom >= 0.7, `phóng ${Math.round(zoom * 100)}%`);
  await staff.page.screenshot({ path: `${SHOTS}staff-1366.png` });

  await cards(staff.page).locator("[role=img]").first().click();
  check("A4 bấm thẻ khóa không đi đâu", pathOf(staff.page) === "/home");
  await staff.page.keyboard.press("Escape");
  await cards(staff.page).locator('a[href="/garage-cases"]').click();
  check("A5 nhân viên tới bản đang dùng", await waitPath(staff.page, "/garage-cases"), pathOf(staff.page));

  await staff.page.goto(WEB, { waitUntil: "domcontentloaded" });
  check("A6 mở / khi còn tab cũ thì về tab đó", await waitPath(staff.page, "/garage-cases"), pathOf(staff.page));
  await staff.page.goto(`${WEB}/home`, { waitUntil: "domcontentloaded" });
  await waitCanvas(staff.page);
  const before = await staff.page.locator(".react-flow__viewport").evaluate((el) => el.style.transform);
  await staff.page.mouse.move(700, 500);
  await staff.page.mouse.wheel(0, 600);
  await staff.page
    .waitForFunction((old) => document.querySelector(".react-flow__viewport").style.transform !== old, before)
    .catch(() => undefined);
  const after = await staff.page.locator(".react-flow__viewport").evaluate((el) => el.style.transform);
  check("A7 cuộn chuột xem được phần dưới", before !== after, after);
  await staff.page.screenshot({ path: `${SHOTS}staff-scrolled.png` });
  // Đi bằng phím Tab tới thẻ ngoài khung: sơ đồ phải chạy theo.
  await staff.page.reload({ waitUntil: "domcontentloaded" });
  await waitCanvas(staff.page);
  const lastLink = staff.page.locator('.react-flow__node-workflow-card a[href="/spreadsheet-personal"]');
  await staff.page.locator('.react-flow__node-workflow-card a[href="/loans-tool"]').focus();
  // Mỗi thẻ có hai điểm dừng: thân thẻ rồi tới nút mở trang.
  await staff.page.keyboard.press("Tab");
  await staff.page.keyboard.press("Tab");
  await staff.page.waitForTimeout(300);
  const spot = await lastLink.boundingBox();
  const focused = await lastLink.evaluate((el) => el === document.activeElement);
  check("A8 phím Tab: thẻ đang chọn nằm trong màn hình", focused && spot.y > 160 && spot.y + spot.height < 715, `y=${Math.round(spot.y)}`);
  await staff.close();

  // ?redirect= được ưu tiên
  const deep = await openAs({ email: "staff@example.com", permissions: GARAGE });
  await login(deep.page, "/login?redirect=%2Fgarage-debts");
  check("B1 ?redirect= vẫn được ưu tiên", await waitPath(deep.page, "/garage-debts"), pathOf(deep.page));
  await deep.page.locator("aside button, aside a").first().waitFor();
  await deep.close();

  // Admin: từng thẻ mở đúng trang
  const admin = await openAs({ email: "admin@liouni.com", permissions: ALL, width: 1920, height: 1080 });
  await login(admin.page);
  await waitPath(admin.page, "/home");
  await waitCanvas(admin.page);
  await admin.page.screenshot({ path: `${SHOTS}admin-1920.png` });
  check("C1 admin không có thẻ khóa", (await cards(admin.page).locator("[role=img]").count()) === 0);
  const hrefs = await cards(admin.page).locator("a").evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  check("C2 admin tới bản v2", ["/cases-garage", "/customers-v2", "/invoices-v2"].every((href) => hrefs.includes(href)));
  const wrong = [];
  for (const href of hrefs) {
    // Thẻ ở cuối sơ đồ nằm ngoài màn hình: dùng bàn phím, cũng là đường dùng thật.
    await admin.page.locator(`.react-flow__node-workflow-card a[href="${href}"]`).focus();
    await admin.page.keyboard.press("Enter");
    const opened = await waitPath(admin.page, href.split("?")[0]);
    const notFound = await admin.page.getByText("404", { exact: true }).first().isVisible();
    if (!opened || notFound) wrong.push(`${href} → ${pathOf(admin.page)}${notFound ? " (404)" : ""}`);
    // Về trang chủ bằng logo, trừ trang cuối để thử nút Back.
    if (href === hrefs.at(-1)) break;
    await admin.page.getByText("Hệ thống ERP", { exact: true }).first().click();
    if (!(await waitPath(admin.page, "/home"))) wrong.push(`logo từ ${href}`);
    await cards(admin.page).first().waitFor();
  }
  check(`C3 ${hrefs.length} thẻ mở đúng trang bằng bàn phím, logo về trang chủ`, wrong.length === 0, wrong.join(", "));
  await admin.page.goBack();
  check("C4 nút Back về trang chủ", await waitPath(admin.page, "/home"), pathOf(admin.page));
  await admin.close();

  // Làm nổi, chuột phải, hướng dẫn, PDF
  const guide = await openAs({ email: "staff@example.com", permissions: GARAGE, width: 1366, height: 768 });
  await login(guide.page);
  await waitPath(guide.page, "/home");
  await waitCanvas(guide.page);
  const card = (id) => guide.page.locator(`.react-flow__node-workflow-card[data-id="${id}"]`);
  const selectCard = (id) => card(id).locator("button").first();
  /** Các thẻ không bị làm mờ. */
  const litCards = async () => {
    await guide.page.waitForTimeout(300);
    return cards(guide.page).evaluateAll((els) =>
      els
        .filter((el) => ![...el.querySelectorAll("*")].some((c) => c.style.opacity === "0.3"))
        .map((el) => el.dataset.id)
        .sort(),
    );
  };
  const litEdges = () =>
    guide.page
      .locator(".react-flow__edge")
      .evaluateAll((els) => els.filter((el) => ![...el.querySelectorAll("*")].some((c) => c.style.opacity === "0.12")).length);
  const menu = guide.page.getByRole("menu");
  const drawer = guide.page.getByRole("dialog");

  await selectCard("erp-sales-orders").click();
  const lit = await litCards();
  check(
    "G1 bấm thẻ: chỉ nổi thẻ đó và thẻ nối trực tiếp, không rời trang",
    lit.join() === "erp-customers,erp-inventory-vouchers,erp-invoices,erp-sales-orders" && pathOf(guide.page) === "/home",
    lit.join(", "),
  );
  const edgesOn = await litEdges();
  check("G2 chỉ nổi mũi tên của thẻ đang chọn", edgesOn === 3, `${edgesOn} mũi tên`);
  await guide.page.screenshot({ path: `${SHOTS}focus.png` });
  // Nút trên thanh công cụ là đường mở hướng dẫn cho máy không có chuột phải (iPad).
  const toolbarGuide = guide.page.getByRole("button", { name: "Xem hướng dẫn", exact: true });
  await toolbarGuide.click();
  await drawer.getByText("Các bước thao tác").waitFor();
  await drawer.getByRole("button", { name: /Thu nhỏ/ }).first().click();
  await drawer.getByText("Các bước thao tác").waitFor({ state: "hidden" });
  await toolbarGuide.click();
  await drawer.getByText("Các bước thao tác").waitFor();
  check("G16 nút hướng dẫn trên thanh công cụ; drawer đã thu nhỏ thì mở lại được", true);
  await guide.page.keyboard.press("Escape");
  await drawer.waitFor({ state: "detached" });
  const zoomNow = () =>
    guide.page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector(".react-flow__viewport")).transform).a);
  const opened = await zoomNow();
  await guide.page.getByRole("button", { name: "Phóng to" }).click();
  await guide.page.waitForFunction(
    (old) => new DOMMatrix(getComputedStyle(document.querySelector(".react-flow__viewport")).transform).a > old,
    opened,
  );
  await guide.page.waitForTimeout(400);
  await guide.page.getByRole("button", { name: "Vừa khung" }).click();
  await guide.page.waitForTimeout(400);
  const fitted = await zoomNow();
  check("G17 nút Vừa khung trả về mức phóng lúc mở", Math.abs(fitted - opened) < 0.01, `${fitted.toFixed(2)} / ${opened.toFixed(2)}`);
  await selectCard("erp-sales-orders").click();
  check("G3 bấm lại thì bỏ chọn", (await litCards()).length === total);

  await selectCard("erp-sales-orders").click({ button: "right" });
  await menu.waitFor();
  const entries = await menu.getByRole("menuitem").evaluateAll((els) => els.map((el) => `${el.textContent}:${el.disabled}`));
  check(
    "G4 chuột phải thẻ khóa: chỉ dùng được Xem hướng dẫn",
    entries.join() === "Xem hướng dẫn:false,Mở trang:true,Mở trong tab mới:true" && (await litCards()).length === 4,
    entries.join(", "),
  );
  await guide.page.screenshot({ path: `${SHOTS}menu.png` });
  await menu.getByRole("menuitem").first().click();
  await drawer.getByText("Các bước thao tác").waitFor();
  check("G5 drawer thẻ khóa: có hướng dẫn, tắt Mở trang", await drawer.getByRole("button", { name: "Mở trang" }).isDisabled());
  await guide.page.waitForTimeout(500);
  await guide.page.screenshot({ path: `${SHOTS}guide-drawer.png` });
  const pdfButton = drawer.getByRole("button", { name: "Tải PDF" });
  const pdfBox = await pdfButton.boundingBox();
  const drawerBox = await drawer.boundingBox();
  check(
    "G6 nút PDF ở góc dưới trái drawer",
    pdfBox.x - drawerBox.x < 60 && drawerBox.y + drawerBox.height - pdfBox.y - pdfBox.height < 60,
    `cách trái ${Math.round(pdfBox.x - drawerBox.x)}px`,
  );
  /** Bấm nút, lưu file tải về, trả tên, dung lượng, thời gian và số trang. */
  const download = async (button) => {
    const start = Date.now();
    const [file] = await Promise.all([guide.page.waitForEvent("download", { timeout: 240000 }), button.click()]);
    const path = `${SHOTS}${file.suggestedFilename()}`;
    await file.saveAs(path);
    const pages = (readFileSync(path, "latin1").match(/\/Type \/Page\b(?!s)/g) ?? []).length;
    return { name: file.suggestedFilename(), mb: statSync(path).size / 1e6, pages, seconds: (Date.now() - start) / 1000 };
  };
  const describe = (f) => `${f.name}, ${f.pages} trang, ${f.mb.toFixed(1)} MB, ${f.seconds.toFixed(1)} giây`;
  const one = await download(pdfButton);
  check("G7 PDF một quy trình", /^erp-workflow-erp-sales-orders-\d{8}\.pdf$/.test(one.name) && one.pages >= 1 && one.pages <= 4, describe(one));

  await drawer.getByRole("button", { name: "Khách hàng", exact: true }).click();
  await drawer.getByText("Danh bạ khách hàng dùng chung", { exact: false }).waitFor();
  check("G8 bấm bước trước thì drawer chuyển sang thẻ đó", true);
  await guide.page.keyboard.press("Escape");
  await drawer.waitFor({ state: "detached" });

  // Toàn màn hình: menu phải hiện trong khung, xem hướng dẫn thì thoát ra.
  await guide.page.getByRole("button", { name: "Toàn màn hình" }).click();
  await guide.page.waitForFunction(() => document.fullscreenElement !== null);
  await waitCanvas(guide.page);
  await selectCard("garage-cases").click({ button: "right" });
  await menu.waitFor();
  const inFrame = await menu.evaluate((el) => document.fullscreenElement?.contains(el) ?? false);
  await menu.getByRole("menuitem").first().click();
  await drawer.getByText("Các bước thao tác").waitFor();
  check("G9 toàn màn hình: menu hiện được, xem hướng dẫn thì thoát", inFrame && (await guide.page.evaluate(() => !document.fullscreenElement)));
  await guide.page.keyboard.press("Escape");
  await drawer.waitFor({ state: "detached" });

  // Bàn phím: Enter làm nổi, phím Menu mở menu và đưa focus vào mục đầu.
  await guide.page.locator(".react-flow__pane").click({ position: { x: 5, y: 5 } });
  await selectCard("garage-items").focus();
  await guide.page.keyboard.press("Enter");
  const byKey = await litCards();
  check("G10 phím Enter làm nổi thẻ", byKey.join() === "garage-items,garage-procurement", byKey.join(", "));
  await guide.page.keyboard.press("ContextMenu");
  await menu.waitFor();
  check("G11 phím Menu mở menu, focus ở mục đầu", (await guide.page.evaluate(() => document.activeElement?.textContent)) === "Xem hướng dẫn");
  await guide.page.keyboard.press("Escape");
  await selectCard("garage-debts").click({ button: "right" });
  const [tab] = await Promise.all([
    guide.page.context().waitForEvent("page"),
    menu.getByRole("menuitem", { name: "Mở trong tab mới" }).click(),
  ]);
  check("G12 mở trong tab mới, trang chủ giữ nguyên", tab.url().includes("/garage-debts") && pathOf(guide.page) === "/home", tab.url());
  await tab.close();

  const all = guide.page.getByRole("button", { name: "Tải PDF" });
  const allBox = await all.boundingBox();
  check("G13 nút PDF toàn sơ đồ ở góc trên bên phải", allBox.x > 1200 && allBox.y < 260, `x=${Math.round(allBox.x)}, y=${Math.round(allBox.y)}`);
  const litBefore = await litCards();
  const full = await download(all);
  check("G14 PDF toàn sơ đồ, dưới 30 MB", /^erp-workflow-toan-bo-\d{8}\.pdf$/.test(full.name) && full.pages > 5 && full.mb < 30, describe(full));
  check("G15 tải xong sơ đồ trở lại như trước", (await litCards()).join() === litBefore.join());
  await all.click();
  await guide.page.waitForTimeout(1500);
  await guide.page.locator("aside").getByText("Công nợ garage", { exact: true }).click();
  const warned = await guide.page
    .getByText("Không tạo được file PDF", { exact: false })
    .waitFor({ timeout: 60000 })
    .then(() => true, () => false);
  check("G18 rời trang khi đang tạo PDF thì có thông báo", warned);
  await guide.close();

  // Không có quyền nào
  const none = await openAs({ email: "none@example.com", permissions: [] });
  await login(none.page);
  await none.page.getByText("403").first().waitFor();
  check("D1 chưa có quyền nào thì vẫn là 403", pathOf(none.page) !== "/home", pathOf(none.page));
  await none.page.goto(`${WEB}/home`, { waitUntil: "domcontentloaded" });
  await none.page.getByText("403").first().waitFor();
  check("D2 mở thẳng /home cũng là 403", (await cards(none.page).count()) === 0);
  await none.close();

  // Điện thoại
  const phone = await openAs({ email: "staff@example.com", permissions: GARAGE, width: 390, height: 844 });
  await login(phone.page);
  await waitPath(phone.page, "/home");
  const row = phone.page.locator('a[href="/garage-cases"]').first();
  await row.waitFor();
  await phone.page.locator("[data-workspace-reveal]").first().waitFor({ state: "detached" });
  const box = await row.boundingBox();
  check("E1 mobile: danh sách, vùng chạm ≥ 44px", (box?.height ?? 0) >= 44, `${Math.round(box?.height ?? 0)}px`);
  const overflow = await phone.page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  check("E2 mobile không tràn ngang", !overflow);
  await phone.page.screenshot({ path: `${SHOTS}mobile-390.png` });
  const guideButton = phone.page.getByRole("button", { name: "Xem hướng dẫn BOM" });
  const guideBox = await guideButton.boundingBox();
  await guideButton.tap();
  await phone.page.getByRole("dialog").getByText("Các bước thao tác").waitFor();
  check("E4 mobile: nút hướng dẫn ≥ 44px, mở được cả thẻ khóa", guideBox.width >= 44 && guideBox.height >= 44, `${guideBox.width}×${guideBox.height}`);
  await phone.page.waitForTimeout(500);
  await phone.page.screenshot({ path: `${SHOTS}mobile-guide.png` });
  await phone.page.goto(`${WEB}/home`, { waitUntil: "domcontentloaded" });
  await row.waitFor();
  await phone.page.locator("[data-workspace-reveal]").first().waitFor({ state: "detached" });
  await row.tap();
  check("E3 mobile chạm là mở trang", await waitPath(phone.page, "/garage-cases"), pathOf(phone.page));
  await phone.close();

  // Nền tối, tiếng Anh
  const dark = await openAs({
    email: "admin@liouni.com",
    permissions: ALL,
    preferences: { theme: process.env.E2E_THEME ?? "modern-dark", language: "en" },
  });
  await login(dark.page);
  await waitPath(dark.page, "/home");
  await waitCanvas(dark.page);
  check("F1 tiếng Anh", await dark.page.getByText("Master data & setup").first().isVisible());
  await dark.page.screenshot({ path: `${SHOTS}admin-dark-en.png` });
  await dark.page.locator('[data-id="garage-cases"] button').first().click({ button: "right" });
  await dark.page.getByRole("menuitem", { name: "View guide" }).click();
  await dark.page.getByRole("dialog").getByText("The v2 page can create cases", { exact: false }).waitFor();
  check("F2 hướng dẫn tiếng Anh, admin thấy lưu ý bản v2", true);
  await dark.page.waitForTimeout(500);
  await dark.page.screenshot({ path: `${SHOTS}guide-dark-en.png` });
  await dark.close();
} catch (error) {
  check("Chạy trọn kịch bản", false, String(error).slice(0, 400));
} finally {
  await browser.close();
}

const failed = results.filter((pass) => !pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
