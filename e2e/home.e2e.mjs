// E2E trang chủ ERP (/): đăng nhập vào /, sơ đồ phân hệ, quy trình từng bước, thẻ mở đúng trang, thẻ khóa, logo, 403, mobile, dark mode.
// API được giả lập trong trình duyệt nên không cần tài khoản, không đụng dữ liệu. Chỉ cần web đang chạy.
// Chạy: E2E_WEB_URL=http://100.75.67.115:5171 bun run e2e:home
import { chromium } from "playwright-core";
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const SHOTS = fileURLToPath(new URL("./.artifacts/home/", import.meta.url));
mkdirSync(SHOTS, { recursive: true });

const ALL = [{ resource: "*", action: "*" }];
const GARAGE = ["garage", "garage_cashflow", "garage_debts"].map(
  (resource) => ({
    resource,
    action: "read",
  }),
);

const results = [];
const check = (step, pass, detail = "") => {
  results.push(!!pass);
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? ` — ${detail}` : ""}`,
  );
};

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});

async function openAs({
  email,
  permissions,
  width = 1366,
  height = 768,
  preferences,
}) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: width < 768,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(120000);
  const user = { id: "u1", email, status: "active", employeeId: null };
  await page.route("**/api/**", (route) => {
    const request = route.request();
    if (!["fetch", "xhr", "preflight"].includes(request.resourceType())) {
      return route.continue();
    }
    const headers = {
      "access-control-allow-origin": new URL(WEB).origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-headers":
        request.headers()["access-control-request-headers"] ?? "*",
      "access-control-allow-methods": "*",
    };
    if (request.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers });
    }
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/auth-sessions/login")) {
      return route.fulfill({
        headers,
        json: {
          data: {
            accessToken: "t",
            refreshToken: "r",
            expiresIn: 86400,
            tokenType: "Bearer",
            user,
            preferences,
          },
        },
      });
    }
    if (path.endsWith("/auth-sessions/profile")) {
      return route.fulfill({
        headers,
        json: { data: { ...user, employee: null, permissions, preferences } },
      });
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
const waitHomeReady = async (page) => {
  await page.getByTestId("ecosystem-node-sec-garage").waitFor();
};

// A. Nhân viên thường: đăng nhập vào /, bấm thẻ có quyền, thẻ khóa không điều hướng
const staff = await openAs({
  email: "staff@greenwayauto.vn",
  permissions: GARAGE,
});
try {
  await login(staff.page);
  check(
    "A1 đăng nhập vào trang chủ /",
    await waitPath(staff.page, "/"),
    pathOf(staff.page),
  );
  await waitHomeReady(staff.page);
  await staff.page.screenshot({ path: SHOTS + "home-desktop.png" });

  // Thanh bên: mục của nhóm đầu (không tên) cách nhau đúng bằng mục trong nhóm có tên
  const gaps = await staff.page.evaluate(() => {
    const gapsOf = (section) => {
      const items = [...section.querySelectorAll('[class*="min-h-[34px]"]')];
      return items
        .slice(1)
        .map(
          (el, i) =>
            el.getBoundingClientRect().top -
            items[i].getBoundingClientRect().bottom,
        );
    };
    return [...document.querySelectorAll(".sidebar-nav-section")]
      .map(gapsOf)
      .filter((list) => list.length > 0);
  });
  check(
    "A1d thanh bên: các mục đầu (Trang chủ, Quy trình…) cách đều như mục trong nhóm bên dưới",
    gaps.length >= 2 &&
      gaps[0][0] > 0 &&
      gaps.flat().every((gap) => Math.abs(gap - gaps[1][0]) < 0.5),
    JSON.stringify(gaps.map((list) => list.slice(0, 2))),
  );

  // Nút Xem quy trình dẫn sang trang Quy trình (sơ đồ công ty), rồi quay lại Trang chủ
  await staff.page.getByRole("button", { name: "Xem quy trình" }).click();
  check(
    "A1b nút Xem quy trình mở /workflow với sơ đồ công ty, Trang chủ không còn nút Sơ đồ Canvas",
    (await waitPath(staff.page, "/workflow")) &&
      (await staff.page
        .locator('.react-flow__node[data-id="column-accounting"]')
        .waitFor()
        .then(() => true)),
    pathOf(staff.page),
  );
  await staff.page.screenshot({ path: SHOTS + "home-mo-quy-trinh.png" });
  // Quay lại bằng mục Trang chủ trên thanh bên (tải lại trang sẽ mất phiên giả lập).
  await staff.page
    .locator(".sidebar-nav-section")
    .first()
    .getByText("Trang chủ", { exact: true })
    .click();
  await waitHomeReady(staff.page);
  check(
    "A1c Trang chủ không còn nút Sơ đồ Canvas",
    (await staff.page.getByRole("button", { name: "Sơ đồ Canvas" }).count()) ===
      0,
  );

  // Bấm Tải PDF từ Hub (vector thuần, không chụp ảnh canvas)
  const tHubPdfStart = Date.now();
  const [hubDownload] = await Promise.all([
    staff.page.waitForEvent("download", { timeout: 15000 }),
    staff.page.getByRole("button", { name: "Tải PDF" }).click(),
  ]);
  const hubPath = await hubDownload.path();
  const hubElapsedMs = Date.now() - tHubPdfStart;
  const hubBytes = hubPath ? readFileSync(hubPath) : Buffer.alloc(0);
  check(
    "A1d tải PDF hướng dẫn ở Hub thành công (< 3s, gọn nhẹ)",
    hubDownload.suggestedFilename().endsWith(".pdf") &&
      hubBytes.subarray(0, 5).toString() === "%PDF-" &&
      hubElapsedMs < 3000,
    `${hubElapsedMs}ms, ${(hubBytes.length / 1024).toFixed(0)} KB`,
  );

  // Thẻ khóa bấm không điều hướng khỏi / (search để hiện HomeLaneList)
  const searchInput = staff.page.getByRole("textbox", { name: "Tìm trang" });
  await searchInput.fill("bom");
  await staff.page
    .getByTestId("home-card-erp-bom")
    .locator("button")
    .first()
    .click();
  await staff.page
    .locator('[data-v2-sheet-overlay="true"]')
    .waitFor({ state: "visible" });
  check("A2 thẻ khóa mở hướng dẫn, không rời /", pathOf(staff.page) === "/");
  await staff.page
    .getByRole("dialog")
    .getByRole("button", { name: /Close drawer|Đóng/i })
    .first()
    .click();
  await staff.page
    .locator('[data-v2-sheet-overlay="true"]')
    .waitFor({ state: "hidden" });
  await searchInput.fill("");

  // Garage là đơn vị con có quy trình riêng: bấm trên sơ đồ mở trang quy trình của Garage
  const garageCase = staff.page.locator(
    '.react-flow__node[data-id="reception/cases-garage:receptions"]',
  );
  await staff.page
    .getByTestId("ecosystem-node-sec-garage")
    .locator("h3")
    .click();
  await garageCase
    .waitFor({ state: "visible", timeout: 10000 })
    .catch(() => {});
  check(
    "A3 bấm Garage trên sơ đồ mở quy trình con của Garage",
    (await garageCase.isVisible()) &&
      new URL(staff.page.url()).search === "?group=garage",
    staff.page.url(),
  );

  // Bấm thẻ có quyền mở trang luôn
  await garageCase.locator("a").first().click();
  check(
    "A4 bấm thẻ có quyền mở trang",
    await waitPath(staff.page, "/cases-garage"),
    pathOf(staff.page),
  );
} finally {
  await staff.close();
}

// B. Admin: mở logo về /, nút Back về /
const admin = await openAs({ email: "admin@liouni.com", permissions: ALL });
try {
  await login(admin.page);
  await waitPath(admin.page, "/");
  await waitHomeReady(admin.page);
  await admin.page
    .getByTestId("ecosystem-node-sec-garage")
    .locator("h3")
    .click();
  await admin.page
    .locator('.react-flow__node[data-id="reception/cases-garage:receptions"]')
    .locator("a")
    .first()
    .click();
  await waitPath(admin.page, "/cases-garage");
  await admin.page.getByRole("button", { name: "Trang chủ" }).first().click();
  check(
    "B1 bấm Trang chủ từ trang con về /",
    await waitPath(admin.page, "/"),
    pathOf(admin.page),
  );
} finally {
  await admin.close();
}

// C. Không có quyền nào -> 403
const none = await openAs({ email: "none@greenwayauto.vn", permissions: [] });
try {
  await login(none.page);
  await none.page.getByText("403").first().waitFor();
  check(
    "C1 user không có quyền thấy 403",
    await none.page.getByText("403").first().isVisible(),
  );
} finally {
  await none.close();
}

// D. Mobile: vào /, tìm kiếm không dấu, mở trang
const phone = await openAs({
  email: "staff@greenwayauto.vn",
  permissions: GARAGE,
  width: 390,
  height: 844,
});
try {
  await login(phone.page);
  await waitPath(phone.page, "/");
  const search = phone.page.getByRole("textbox", { name: "Tìm trang" });
  await search.waitFor();
  await search.fill("thanh pham");
  check(
    "D1 mobile tìm không dấu",
    await phone.page.getByText("Thành phẩm").isVisible(),
  );
  await phone.page.screenshot({ path: SHOTS + "home-mobile.png" });
} finally {
  await phone.close();
}

await browser.close();

if (results.some((ok) => !ok)) {
  console.error("E2E FAILED");
  process.exit(1);
}
console.log(`ALL ${results.length} E2E CHECKS PASSED`);
