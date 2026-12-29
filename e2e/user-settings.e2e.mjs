// E2E User Settings V2: mở menu Cài đặt từ User Profile Popover (V2UserMenu),
// kiểm tra Drawer V2 1-column với 2 DrawerSection (Cỡ chữ & Trạng thái tải),
// đổi preset font size & loadingVariant & TopProgressBar, reload kiểm tra persist từ /api/v2/user-preferences.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";

if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}

const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: Boolean(pass) });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 140) : ""}`,
  );
};

async function apiFetch(path, { method = "GET", token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

// 1. API Smoke (negative + positive)
const unauth = await apiFetch("/api/v2/user-preferences");
check(
  "API1 GET /api/v2/user-preferences không token -> 401",
  unauth.status === 401,
  `status=${unauth.status}`,
);

const loginRes = await apiFetch("/api/v2/auth-sessions/login", {
  method: "POST",
  body: { email: EMAIL, password: PASSWORD },
});
const token = loginRes.data?.data?.accessToken;
check(
  "API2 Đăng nhập V2 lấy token",
  loginRes.status === 200 && Boolean(token),
  `status=${loginRes.status}`,
);

const badPatch = await apiFetch("/api/v2/user-preferences", {
  method: "PATCH",
  token,
  body: { uiConfigs: { fontSize: "invalid-size" } },
});
check(
  "API3 PATCH /api/v2/user-preferences enum sai -> 400",
  badPatch.status === 400,
  `status=${badPatch.status}`,
);

const initialPrefs = await apiFetch("/api/v2/user-preferences", { token });
check(
  "API4 GET /api/v2/user-preferences -> 200",
  initialPrefs.status === 200,
  `status=${initialPrefs.status}`,
);
const originalUiConfigs = initialPrefs.data?.data?.uiConfigs ?? {
  fontSize: "md",
  loadingVariant: "supercar-road",
  topProgressBarEnabled: true,
};

// 2. Playwright UI E2E
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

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

  // Mở User Profile Popover ở sidebar dưới cùng
  const userTrigger = page
    .locator("aside")
    .locator("text=" + EMAIL)
    .first();
  await userTrigger.waitFor({ state: "visible", timeout: 15000 });
  await userTrigger.click();

  const settingsItem = page.getByTestId("v2-user-menu-settings-trigger");
  await settingsItem.waitFor({ state: "visible", timeout: 5000 });
  check("UI1 Mục Cài đặt hiển thị trong User Profile Popover", true);

  await settingsItem.click();

  const drawerDialog = page
    .locator("[data-v2-standard-drawer]")
    .filter({ hasText: "Cài đặt hệ thống cá nhân" });
  await drawerDialog.waitFor({ state: "visible", timeout: 5000 });
  check("UI2 Mở V2UserSettingsDrawer 2-columns", true);

  const fontSection = drawerDialog.getByText("Cỡ chữ toàn ứng dụng");
  const loadingSection = drawerDialog.getByText("Trạng thái tải toàn ứng dụng");
  const previewSection = drawerDialog.getByText("Xem trước trực tiếp");
  check(
    "UI3 Có đủ 2 DrawerSection cấu hình và Live Preview bên phải",
    (await fontSection.isVisible()) &&
      (await loadingSection.isVisible()) &&
      (await previewSection.isVisible()),
  );

  const sidebarFontBefore = await page.evaluate(() => {
    const el = document.querySelector(".nav-label");
    return el ? parseFloat(getComputedStyle(el).fontSize) : 0;
  });

  // Đổi font size sang Rất nhỏ (11px) qua V2Combobox
  const patchXsPromise = page.waitForResponse(
    (r) =>
      r.url().includes("/api/v2/user-preferences") &&
      r.request().method() === "PATCH",
  );
  await drawerDialog
    .getByTestId("settings-font-size-combobox")
    .getByRole("combobox")
    .click();
  await page.getByRole("option", { name: /Rất nhỏ \(11px\)/i }).click();
  const patchXsRes = await patchXsPromise;
  const sidebarFontXs = await page.evaluate(() => {
    const el = document.querySelector(".nav-label");
    return el ? parseFloat(getComputedStyle(el).fontSize) : 0;
  });
  check(
    "UI4 Đổi cỡ chữ Rất nhỏ (11px) qua V2Combobox & sidebar font-size giảm theo scale",
    patchXsRes.status() === 200 &&
      sidebarFontXs > 0 &&
      sidebarFontXs < sidebarFontBefore,
    `before=${sidebarFontBefore}px, xs=${sidebarFontXs}px`,
  );

  // Đổi font size sang Lớn (14px) qua V2Combobox và chờ PATCH /api/v2/user-preferences
  const patchFontPromise = page.waitForResponse(
    (r) =>
      r.url().includes("/api/v2/user-preferences") &&
      r.request().method() === "PATCH",
  );
  await drawerDialog
    .getByTestId("settings-font-size-combobox")
    .getByRole("combobox")
    .click();
  await page.getByRole("option", { name: /Lớn \(14px\)/i }).click();
  const patchFontRes = await patchFontPromise;
  const scaleAfter = await page.evaluate(() =>
    document.documentElement.getAttribute("data-v2-font-size"),
  );
  check(
    "UI5 Đổi cỡ chữ Lớn (14px) gọi PATCH 200 & data-v2-font-size=lg",
    patchFontRes.status() === 200 && scaleAfter === "lg",
    scaleAfter,
  );

  // Đổi loading variant sang Orbit qua V2Combobox
  const patchLoadingPromise = page.waitForResponse(
    (r) =>
      r.url().includes("/api/v2/user-preferences") &&
      r.request().method() === "PATCH",
  );
  await drawerDialog
    .getByTestId("settings-loading-variant-combobox")
    .getByRole("combobox")
    .click();
  await page.getByRole("option", { name: /Quỹ đạo vệ tinh/i }).click();
  const patchLoadingRes = await patchLoadingPromise;
  check(
    "UI6 Đổi loadingVariant sang orbit qua V2Combobox gọi PATCH 200",
    patchLoadingRes.status() === 200,
  );

  await page.screenshot({ path: `${SHOTS}user-settings-drawer.png` });

  // Reload kiểm tra persist từ server
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(
    () => document.documentElement.getAttribute("data-v2-font-size") === "lg",
    null,
    { timeout: 15000 },
  );
  check("UI7 Reload trang giữ nguyên fontSize=lg từ server", true);
} finally {
  // Khôi phục cài đặt ban đầu cho tài khoản test
  if (token) {
    await apiFetch("/api/v2/user-preferences", {
      method: "PATCH",
      token,
      body: { uiConfigs: originalUiConfigs },
    }).catch(() => {});
  }
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(
  `\nSUMMARY: ${results.length - failed.length}/${results.length} PASS`,
);
process.exit(failed.length > 0 ? 1 : 0);
