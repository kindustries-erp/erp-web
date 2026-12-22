// E2E: KGara đã ngừng, không màn garage nào (V1 và V2) còn chỗ bấm đồng bộ; "Xuất Excel" vẫn tải được file.
// Chạy trên API chưa đặt KGARA_SYNC_ACCOUNTS. API bật TK2 (KGARA_SYNC_ACCOUNTS=OJ) thì bước tab Phiếu dịch vụ
// OJ đổi sang kiểm có đúng nút đồng bộ OJ (chi tiết ở garage-cases-oj-tab).
// Chỉ đọc. Ảnh: e2e/.artifacts/garage-kgara-sync-off/.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL.
// Chạy: bun run e2e:garage-kgara-sync-off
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
const OUT = `${SHOTS}garage-kgara-sync-off/`;
mkdirSync(OUT, { recursive: true });
const { state, check } = makeChecker();
const { browser, page } = await openBrowser({ email: EMAIL });

const syncCalls = [];
page.on("request", (r) => {
  const url = new URL(r.url());
  if (
    r.method() === "POST" &&
    /(greenway|cases-garage|kgara).*sync/i.test(url.pathname)
  )
    syncCalls.push(url.pathname);
});

// Tài khoản KGara API đang bật, đọc từ `sync/status` mà trang tự gọi.
let enabledAccounts = [];
page.on("response", async (res) => {
  if (!/\/api\/v2\/cases-garage\/sync\/status/.test(res.url())) return;
  const json = await res.json().catch(() => null);
  enabledAccounts = (json?.data ?? json)?.enabledAccounts ?? enabledAccounts;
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
  await page.waitForTimeout(6000);
};
// Nút, mục menu đang hiện có chữ "Đồng bộ" hoặc nhắc KGara kèm đồng bộ.
const syncControls = async () => {
  const texts = await page
    .locator("button:visible, [role='menuitem']:visible, a:visible")
    .allInnerTexts();
  // Tab "Lịch sử & Đồng bộ" chỉ xem nhật ký cũ, không phải nút chạy đồng bộ.
  return texts
    .filter((t) => /đồng bộ|sync/i.test(t) && !/^Lịch sử & đồng bộ/i.test(t))
    .map((t) => t.trim());
};
const noSync = async (screen) => {
  const found = await syncControls();
  check(
    `${screen}: không có nút đồng bộ`,
    found.length === 0,
    found.join(" | "),
  );
};
// Mở menu cạnh nút chính (nếu có) rồi kiểm lại.
const noSyncInMenus = async (screen) => {
  const triggers = page.locator("button[aria-haspopup]:visible");
  const count = await triggers.count();
  for (let i = 0; i < count; i++) {
    const trigger = triggers.nth(i);
    if (!(await trigger.isEnabled().catch(() => false))) continue;
    await trigger.click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(300);
    const found = await syncControls();
    if (found.length)
      check(
        `${screen}: menu ${i + 1} không có đồng bộ`,
        false,
        found.join(" | "),
      );
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
  }
  return count;
};
const exportWorks = async (screen, name = /^Xuất Excel( chi tiết)?$/) => {
  const button = page.getByRole("button", { name }).first();
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 45000 }).catch(() => null),
    button.click({ timeout: 10000 }).catch(() => null),
  ]);
  check(
    `${screen}: Xuất Excel tải được file`,
    Boolean(download),
    download?.suggestedFilename() ?? "không có file",
  );
};
// Nút "Xuất Excel" ở đầu trang mở bảng chọn báo cáo.
const exportOpens = async (screen) => {
  await page
    .getByRole("button", { name: "Xuất Excel", exact: true })
    .first()
    .click();
  const title = page.getByText("Xuất Excel báo cáo Garage").first();
  const opened = await title
    .waitFor({ timeout: 15000 })
    .then(() => true)
    .catch(() => false);
  check(`${screen}: Xuất Excel mở bảng chọn báo cáo`, opened);
};
const rowsReady = () =>
  page.locator("table tbody tr:visible").first().waitFor({ timeout: 45000 });
// Nút xem chi tiết (biểu tượng mắt) chỉ hiện khi rê chuột vào dòng.
const openFirstRow = async () => {
  await page.locator("table tbody tr:visible").first().hover();
  await page.locator("svg.lucide-eye:visible").first().click();
};
const step = async (screen, run) => {
  try {
    await run();
  } catch (e) {
    check(`${screen}: chạy được`, false, e?.message);
    await shot("loi");
  }
  await page.keyboard.press("Escape").catch(() => {});
};

try {
  await step("Tổng quan", async () => {
    await open("/garage-cases-legacy?tab=overview");
    await noSync("Tổng quan");
    await noSyncInMenus("Tổng quan");
    await shot("tong-quan");
    await exportOpens("Tổng quan");
    await shot("tong-quan-xuat-excel");
  });

  await step("Hoạt động garage", async () => {
    await open("/garage-cases-legacy?tab=overview");
    await page.getByRole("tab", { name: "Hoạt động garage" }).last().click();
    await rowsReady();
    await page.waitForTimeout(2000);
    await noSync("Hoạt động garage");
    await noSyncInMenus("Hoạt động garage");
    await shot("hoat-dong");
    await exportOpens("Hoạt động garage");
    await shot("hoat-dong-xuat-excel");
  });

  await step("Chi tiết phiếu", async () => {
    await open("/garage-cases-legacy?tab=overview");
    await page.getByRole("tab", { name: "Hoạt động garage" }).last().click();
    await rowsReady();
    await openFirstRow();
    const history = page.getByText("Lịch sử & Đồng bộ").first();
    await history.waitFor({ timeout: 30000 });
    await noSync("Chi tiết phiếu");
    await shot("chi-tiet-phieu");
    await history.click();
    await page.waitForTimeout(2000);
    await noSync("Tab lịch sử của phiếu");
    await shot("chi-tiet-phieu-lich-su");
  });

  await step("Bảng kê phụ tùng & công", async () => {
    await open("/garage-cases-legacy?tab=overview");
    await page.getByRole("tab", { name: "Bảng kê phụ tùng & công" }).click();
    await page.waitForTimeout(6000);
    await noSync("Bảng kê");
    await noSyncInMenus("Bảng kê");
    await shot("bang-ke");
    await exportWorks("Bảng kê");
  });

  await step("Công nợ, chi tiết khách", async () => {
    await open("/garage-debts-legacy?tab=receivables");
    await rowsReady();
    await noSync("Phải thu");
    const cell = page.locator("table tbody tr:visible td:nth-child(3)").first();
    const label = (await cell.innerText()).split("\n")[0].trim();
    const before = await page.getByText(label).count();
    await openFirstRow();
    await page.waitForTimeout(6000);
    check(
      "Chi tiết khách: đã mở",
      (await page.getByText(label).count()) > before,
      label,
    );
    await noSync("Chi tiết khách");
    await shot("chi-tiet-khach");
    await noSyncInMenus("Chi tiết khách");
  });

  await step("Garage V2", async () => {
    await open("/cases-garage");
    await noSync("Garage V2");
    await noSyncInMenus("Garage V2");
    await shot("v2-danh-sach");

    // Không khớp tab "Phiếu dịch vụ OJ".
    await page.getByRole("tab", { name: /^Phiếu dịch vụ(?! OJ)/ }).click();
    await page.waitForTimeout(3000);
    await rowsReady();
    await page
      .getByText(/G[NR]-PDV\d{4}-\d+/)
      .locator("visible=true")
      .first()
      .click();
    await page.waitForTimeout(5000);
    await noSync("Chi tiết phiếu V2");
    await shot("v2-chi-tiet");
    await noSyncInMenus("Chi tiết phiếu V2");
  });

  // KINDU-5733: tab Phiếu dịch vụ OJ chỉ có nút đồng bộ khi API bật TK2; API dev khóa hết thì không có.
  await step("Tab Phiếu dịch vụ OJ", async () => {
    await open("/cases-garage?tab=oj");
    await rowsReady();
    if (enabledAccounts.includes("OJ")) {
      const found = await syncControls();
      check(
        "Tab Phiếu dịch vụ OJ (TK2 bật): chỉ có nút đồng bộ OJ",
        found.length > 0 && found.every((t) => /phiếu OJ/i.test(t)),
        found.join(" | "),
      );
    } else {
      await noSync("Tab Phiếu dịch vụ OJ");
      await noSyncInMenus("Tab Phiếu dịch vụ OJ");
    }
    await shot("v2-oj");
  });

  check(
    "Không màn nào gửi request đồng bộ",
    syncCalls.length === 0,
    syncCalls.join(" | "),
  );
} finally {
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nALL PASS");
process.exit(state.failed ? 1 : 0);
