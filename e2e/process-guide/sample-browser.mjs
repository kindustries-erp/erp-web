// Mở ERP trong trình duyệt với API giả lập: không cần tài khoản, không có request nào tới API thật.
import { chromium } from "playwright-core";
import { SAMPLE_NOW, SAMPLE_USER, sampleResponse } from "./accounting.sample.mjs";

const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const PREFERENCES = { language: "vi" };

// Tắt hiệu ứng và con trỏ nhấp nháy: hai lần chụp cùng giao diện phải ra cùng một ảnh
const STILL = "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}";

/**
 * `missing` gom các đường dẫn chưa khai báo trong bộ mẫu để kịch bản báo ra.
 * `openFresh()` mở trang trong phiên riêng đã đăng nhập, không dính tab hay bộ lọc của trang khác.
 */
export async function openSampleBrowser(web, { viewport = { width: 1366, height: 820 }, scale = 2, permissions = [{ resource: "*", action: "*" }], touch = false } = {}) {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
  const missing = new Set();
  const user = { id: "u-mau", email: SAMPLE_USER, status: "ACTIVE", employeeId: null, fullName: "Kế toán mẫu" };

  const handle = (route) => {
    const request = route.request();
    if (!["fetch", "xhr", "preflight", "eventsource"].includes(request.resourceType())) return route.continue();
    const headers = {
      "access-control-allow-origin": new URL(web).origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-headers": request.headers()["access-control-request-headers"] ?? "*",
      "access-control-allow-methods": "*",
    };
    const url = new URL(request.url()), method = request.method();
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    // Kết nối mở mãi: 6 tab là hết số kết nối Chrome cho phép tới một máy chủ
    if (url.pathname.endsWith("/stream")) return route.abort();
    if (url.pathname.endsWith("/auth-sessions/login"))
      return route.fulfill({ headers, json: { data: { accessToken: "t", refreshToken: "r", expiresIn: 86400, tokenType: "Bearer", user, preferences: PREFERENCES } } });
    if (url.pathname.endsWith("/auth-sessions/profile"))
      return route.fulfill({ headers, json: { data: { ...user, employee: null, permissions, preferences: PREFERENCES } } });
    const hit = sampleResponse({ method, path: url.pathname, query: url.searchParams, netted: false });
    if (hit) return route.fulfill({ status: hit.status ?? 200, headers, json: hit.body });
    missing.add(`${method} ${url.pathname}`);
    return route.fulfill({ status: 503, headers, json: { message: "chưa có dữ liệu mẫu" } });
  };

  const newContext = async (more = {}) => {
    const context = await browser.newContext({
      viewport, deviceScaleFactor: scale, hasTouch: touch, locale: "vi-VN", timezoneId: "Asia/Ho_Chi_Minh",
      serviceWorkers: "block", reducedMotion: "reduce", ...more,
    });
    context.setDefaultTimeout(15_000);
    context.setDefaultNavigationTimeout(45_000); // web dev còn nguội mở trang chậm
    await context.clock.setFixedTime(SAMPLE_NOW);
    await context.route("**/api/**", handle);
    return context;
  };

  const context = await newContext();
  const page = await context.newPage();
  await page.goto(web, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.locator("input[type=email]").fill(SAMPLE_USER);
  await page.locator("input[type=password]").fill("mat-khau-mau");
  await page.locator("button[type=submit]").click();
  await page.locator("input[type=password]").waitFor({ state: "detached", timeout: 40_000 });
  await page.close();
  const storageState = await context.storageState();
  const openFresh = async () => {
    const fresh = await newContext({ storageState });
    await fresh.addInitScript((css) => {
      const add = () => document.head.append(Object.assign(document.createElement("style"), { textContent: css }));
      if (document.head) add();
      else document.addEventListener("DOMContentLoaded", add);
    }, STILL);
    return fresh.newPage();
  };
  return { browser, context, missing, openFresh };
}
