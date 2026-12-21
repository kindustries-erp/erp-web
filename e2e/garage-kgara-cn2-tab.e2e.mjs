// E2E KINDU-5733: tab "KGara CN2" (/cases-garage?tab=kgara-cn2) tách phiếu sync TK2 (GN-*) khỏi
// tab Phiếu dịch vụ, và nút "Đồng bộ KGara CN2" mở drawer chọn kỳ.
// Chỉ đọc. KHÔNG gọi KGara thật: mọi POST đồng bộ bị chặn ở trình duyệt và tính là FAIL.
// Phần "TK2 bật" giả lập `sync/status.enabledAccounts=['OJ']` ở trình duyệt, vì API dev có thể chưa đặt
// KGARA_SYNC_ACCOUNTS; API vẫn là nơi chặn thật (smoke erp-api garage-kgara-sync-off kiểm phần đó).
// Ảnh: e2e/.artifacts/garage-kgara-cn2-tab/.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL.
// Chạy: bun run e2e:garage-kgara-cn2-tab
import { mkdirSync } from "node:fs";
import {
  SHOTS,
  WEB,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const OUT = `${SHOTS}garage-kgara-cn2-tab/`;
mkdirSync(OUT, { recursive: true });
const { state, check } = makeChecker();
const { browser, page } = await openBrowser({ email: EMAIL });

const CODE = /G[NR]-PDV\d{4}-\d+/;
const CN2_BUTTON = "Đồng bộ KGara CN2";
const DETAIL_SYNC = /Đồng bộ chi tiết từ KGara/;

// Chặn mọi lệnh đồng bộ: không được để lọt request nào tới KGara.
const syncCalls = [];
await page.route(/\/api\/v[12]\/.*sync/i, async (route) => {
  const req = route.request();
  if (req.method() === "POST") {
    syncCalls.push(new URL(req.url()).pathname);
    return route.abort();
  }
  return route.fallback();
});

let ojEnabled = false;
await page.route(/\/api\/v2\/cases-garage\/sync\/status/, async (route) => {
  if (!ojEnabled) return route.fallback();
  const res = await route.fetch();
  const json = await res.json();
  const body = json.data
    ? { ...json, data: { ...json.data, enabledAccounts: ["OJ"] } }
    : { ...json, enabledAccounts: ["OJ"] };
  return route.fulfill({ response: res, json: body });
});

let shotNo = 0;
const shot = async (name) => {
  shotNo += 1;
  await page.screenshot({
    path: `${OUT}${String(shotNo).padStart(2, "0")}-${name}.png`,
  });
};
const open = async (path) => {
  await page.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
  await page
    .locator("table tbody tr:visible")
    .first()
    .waitFor({ timeout: 45000 });
  await page.waitForTimeout(2000);
};
const codes = async () =>
  (await page.locator("table tbody tr:visible").allInnerTexts())
    .map((t) => t.match(CODE)?.[0])
    .filter(Boolean);
const step = async (name, run) => {
  try {
    await run();
  } catch (e) {
    check(`${name}: chạy được`, false, e?.message);
    await shot("loi");
  }
  await page.keyboard.press("Escape").catch(() => {});
};

try {
  await step("Tab KGara CN2", async () => {
    await open("/cases-garage?tab=kgara-cn2");
    const tab = page.getByRole("tab", { name: /^KGara CN2/ });
    check("Có tab KGara CN2", (await tab.count()) > 0);
    const found = await codes();
    check("Tab KGara CN2 có phiếu", found.length > 0, "bảng trống");
    check(
      "Tab KGara CN2 chỉ có mã GN-*",
      found.every((c) => c.startsWith("GN-")),
      found.filter((c) => !c.startsWith("GN-")).join(","),
    );
    check(
      "Tab KGara CN2 không có nút thêm phiếu",
      (await page
        .getByRole("button", { name: "Thêm phiếu dịch vụ" })
        .count()) === 0,
    );
    await shot("tab-kgara-cn2");
  });

  await step("Tab Phiếu dịch vụ", async () => {
    await open("/cases-garage?tab=cases");
    const found = await codes();
    check(
      "Tab Phiếu dịch vụ không có mã GN-*",
      !found.some((c) => c.startsWith("GN-")),
      found.filter((c) => c.startsWith("GN-")).join(","),
    );
    check(
      "Tab Phiếu dịch vụ không có nút đồng bộ CN2",
      (await page.getByRole("button", { name: CN2_BUTTON }).count()) === 0,
    );
    await shot("tab-phieu-dich-vu");
  });

  await step("TK2 bật: nút và drawer", async () => {
    ojEnabled = true;
    await open("/cases-garage?tab=kgara-cn2");
    const button = page.getByRole("button", { name: CN2_BUTTON }).first();
    await button.waitFor({ timeout: 20000 });
    check("TK2 bật: có nút Đồng bộ KGara CN2", await button.isVisible());
    await shot("tk2-bat-toolbar");
    await button.click();
    const title = page.getByText(CN2_BUTTON).nth(1);
    const opened = await title
      .waitFor({ timeout: 15000 })
      .then(() => true)
      .catch(() => false);
    check("TK2 bật: drawer đồng bộ CN2 mở được", opened);
    await page.waitForTimeout(1500); // chờ drawer trượt xong rồi mới chụp
    await shot("tk2-bat-drawer");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
  });

  await step("TK2 bật: chi tiết phiếu GN-*", async () => {
    await page
      .getByText(/GN-PDV\d{4}-\d+/)
      .locator("visible=true")
      .first()
      .click();
    const syncBtn = page.getByRole("button", { name: DETAIL_SYNC });
    const shown = await syncBtn
      .first()
      .waitFor({ timeout: 20000 })
      .then(() => true)
      .catch(() => false);
    check("Phiếu GN-* có nút đồng bộ lại", shown);
    await shot("tk2-bat-chi-tiet");
  });

  check(
    "Không gửi request đồng bộ nào",
    syncCalls.length === 0,
    syncCalls.join(" | "),
  );
} finally {
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nALL PASS");
process.exit(state.failed ? 1 : 0);
