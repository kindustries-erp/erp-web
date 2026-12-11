// E2E Personal Spreadsheets (/spreadsheet-personal):
// Đăng nhập, mở /spreadsheet-personal từ menu CÁ NHÂN, nhập số kiểu VN & công thức =SUM(A1:A2),
// Enter/mũi tên theo Excel không cuộn trang, giữ nháp khi rời trang rồi quay lại,
// lưu bảng tính, F5 tải lại theo ?id=, xuất Excel (.xlsx) qua menu "Tệp" và dọn dữ liệu test.
// Kiểm thêm: khối lệnh 2 x 44px, sheet bar 44px, khoảng cách tới navbar = tới footer,
// nền/viền vùng quét A1:B2, đường lưới dark theme theo token --border.
import { chromium } from "playwright-core";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";
import { runSpreadsheetOpsChecks } from "./spreadsheet-personal-ops.mjs";
import { runSpreadsheetFixChecks } from "./spreadsheet-personal-fixes.mjs";
import { runSpreadsheetStory7Checks } from "./spreadsheet-personal-story7.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const EMAIL = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const PASSWORD = process.env.E2E_PASSWORD;
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";

if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox"],
  });
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();

  try {
    await page.goto(`${WEB}/login`, { waitUntil: "domcontentloaded" });
    await page.fill('input[type="email"], input[name="email"]', EMAIL);
    await page.fill('input[type="password"], input[name="password"]', PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => !url.pathname.includes("/login"), {
      timeout: 15000,
    });

    // Slug cũ /personal-spreadsheets (LEGACY_SLUGS) vẫn mở trang bảng tính.
    // Shell chưa chuẩn hóa thanh địa chỉ cho LEGACY_SLUGS nên chỉ kiểm trang mở đúng.
    await page.goto(`${WEB}/personal-spreadsheets`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector('[data-cell="A1"]', { timeout: 10000 });
    console.log(
      "PASS  legacy /personal-spreadsheets opens the spreadsheet page",
    );

    await page.goto(`${WEB}/spreadsheet-personal`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector('[data-cell="A1"]', { timeout: 10000 });
    console.log("PASS  loaded /spreadsheet-personal");

    // Khối lệnh 2 dòng 44px, sheet bar 44px, khoảng cách tới navbar = tới footer
    const layout = await page.evaluate(() => {
      const box = (el) => el?.getBoundingClientRect();
      const rows = [...document.querySelectorAll("[data-command-row]")].map(
        (el) => box(el).height,
      );
      const bar = box(document.querySelector('[data-command-bar="true"]'));
      const tabs = box(document.querySelector('[data-sheet-tabs-bar="true"]'));
      const content = box(document.querySelector(".app-content"));
      return {
        rows,
        tabsH: tabs?.height,
        topGap: bar && content ? bar.top - content.top : null,
        bottomGap: tabs && content ? content.bottom - tabs.bottom : null,
      };
    });
    if (
      layout.rows.length !== 2 ||
      layout.rows.some((h) => Math.round(h) !== 44)
    ) {
      throw new Error(
        `Command rows must be 2 x 44px, got ${JSON.stringify(layout.rows)}`,
      );
    }
    if (Math.round(layout.tabsH) !== 44)
      throw new Error(`Sheet bar height ${layout.tabsH}`);
    if (
      layout.topGap == null ||
      Math.abs(layout.topGap - layout.bottomGap) > 1
    ) {
      throw new Error(
        `Uneven gaps: top ${layout.topGap}, bottom ${layout.bottomGap}`,
      );
    }
    console.log(
      `PASS  command bar 2x44px, sheet bar 44px, gaps top ${layout.topGap}px = bottom ${layout.bottomGap}px`,
    );

    // Quét A1:B2: ô trong vùng có nền tô + viền mép, ô ngoài vùng thì không
    const centerOf = async (ref) => {
      const b = await page.locator(`[data-cell="${ref}"]`).boundingBox();
      if (!b) throw new Error(`Missing ${ref} box`);
      return [b.x + b.width / 2, b.y + b.height / 2];
    };
    await page.mouse.move(...(await centerOf("A1")));
    await page.mouse.down();
    await page.mouse.move(...(await centerOf("B2")));
    await page.mouse.up();
    const rangeStyle = await page.evaluate(() => {
      const cs = (ref) =>
        getComputedStyle(document.querySelector(`[data-cell="${ref}"]`));
      return {
        b2Bg: cs("B2").backgroundImage,
        b2Shadow: cs("B2").boxShadow,
        c3Bg: cs("C3").backgroundImage,
      };
    });
    if (rangeStyle.b2Bg === "none" || rangeStyle.b2Bg === rangeStyle.c3Bg) {
      throw new Error(
        `Range A1:B2 not highlighted: ${JSON.stringify(rangeStyle)}`,
      );
    }
    if (!rangeStyle.b2Shadow || rangeStyle.b2Shadow === "none") {
      throw new Error("Range edge (box-shadow) missing on B2");
    }
    console.log("PASS  range A1:B2 tinted with edge outline, C3 untouched");

    // Dark theme: đường lưới theo token --border, không trùng màu chữ (trắng)
    // Bật class "dark" tạm thời (store theme tự áp màu qua MutationObserver), không đổi cài đặt user.
    const startedDark = await page.evaluate(() =>
      document.documentElement.classList.contains("dark"),
    );
    if (!startedDark)
      await page.evaluate(() => document.documentElement.classList.add("dark"));
    await page.waitForTimeout(200);
    const gridColors = await page.evaluate(() => {
      const cs = getComputedStyle(document.querySelector('[data-cell="C3"]'));
      return { border: cs.borderRightColor, text: cs.color };
    });
    if (!startedDark) {
      await page.evaluate(() =>
        document.documentElement.classList.remove("dark"),
      );
    }
    if (gridColors.border === gridColors.text) {
      throw new Error(`Dark grid line equals text color: ${gridColors.border}`);
    }
    console.log(
      `PASS  dark grid line ${gridColors.border} != text ${gridColors.text}`,
    );

    // Enter title, numbers with VN formatting, and =SUM(A1:A2)
    const sheetTitle = `E2E Sheet ${Date.now()}`;
    const titleInput = page.locator('input[aria-label="Bảng tính cá nhân"]');
    await titleInput.fill(sheetTitle);

    const formulaInput = page.locator('input[placeholder*="=SUM"]');
    await page.click('[data-cell="A1"]');
    await formulaInput.fill("1.234,5");
    await formulaInput.press("Enter");

    await page.click('[data-cell="A2"]');
    await formulaInput.fill("1,000.5");
    await formulaInput.press("Enter");

    await page.click('[data-cell="A3"]');
    await formulaInput.fill("=SUM(A1:A2)");
    await formulaInput.press("Enter");

    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-cell="A3"]')
          ?.textContent?.includes("2235"),
      { timeout: 5000 },
    );
    console.log("PASS  smart number parsing + =SUM(A1:A2) = 2235");

    // Inline formula autocomplete + point-and-click drag range on B3
    await page.dblclick('[data-cell="B3"]');
    const inlineInput = page.locator('[data-cell-editor="true"]');
    await inlineInput.fill("=SU");
    await page.waitForSelector('[data-formula-assist="true"]', {
      timeout: 3000,
    });
    await inlineInput.press("Tab");
    const a1Box = await page.locator('[data-cell="A1"]').boundingBox();
    const a2Box = await page.locator('[data-cell="A2"]').boundingBox();
    if (!a1Box || !a2Box) throw new Error("Missing A1 or A2 bounding box");
    await page.mouse.move(
      a1Box.x + a1Box.width / 2,
      a1Box.y + a1Box.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      a2Box.x + a2Box.width / 2,
      a2Box.y + a2Box.height / 2,
    );
    await page.mouse.up();
    const liveVal = await inlineInput.inputValue();
    if (!liveVal.includes("A1:A2")) {
      throw new Error(
        `Expected point-and-click drag to insert A1:A2, got: ${liveVal}`,
      );
    }
    await page.keyboard.type(")");
    await page.keyboard.press("Enter");
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-cell="B3"]')
          ?.textContent?.includes("2235"),
      { timeout: 5000 },
    );
    console.log(
      "PASS  inline autocomplete (Tab) + point-and-click drag range A1:A2",
    );

    // Ctrl+R fill right (B3 -> C3) & Ctrl+D fill down (B3 -> B4)
    const b3Box = await page.locator('[data-cell="B3"]').boundingBox();
    const c3Box = await page.locator('[data-cell="C3"]').boundingBox();
    const b4Box = await page.locator('[data-cell="B4"]').boundingBox();
    if (!b3Box || !c3Box || !b4Box) throw new Error("Missing B3/C3/B4 box");
    await page.mouse.move(
      b3Box.x + b3Box.width / 2,
      b3Box.y + b3Box.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      c3Box.x + c3Box.width / 2,
      c3Box.y + c3Box.height / 2,
    );
    await page.mouse.up();
    await page.keyboard.press("Control+r");
    await page.waitForFunction(
      () =>
        Boolean(
          document.querySelector('[data-cell="C3"]')?.textContent?.trim(),
        ),
      { timeout: 3000 },
    );

    await page.mouse.move(
      b3Box.x + b3Box.width / 2,
      b3Box.y + b3Box.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      b4Box.x + b4Box.width / 2,
      b4Box.y + b4Box.height / 2,
    );
    await page.mouse.up();
    await page.keyboard.press("Control+d");
    await page.waitForFunction(
      () =>
        Boolean(
          document.querySelector('[data-cell="B4"]')?.textContent?.trim(),
        ),
      { timeout: 3000 },
    );

    // Ctrl+ArrowDown jump from A1 to A3
    await page.click('[data-cell="A1"]');
    await page.keyboard.press("Control+ArrowDown");
    await page.waitForFunction(
      () =>
        document
          .querySelector("[data-formula-bar]")
          ?.textContent?.includes("A3"),
      { timeout: 3000 },
    );
    console.log("PASS  Excel shortcuts (Ctrl+R, Ctrl+D, Ctrl+ArrowDown)");

    // Gõ trong ô rồi Enter: focus về lưới, mũi tên chỉ di chuyển ô, trang không cuộn
    await page.dblclick('[data-cell="E1"]');
    await page.keyboard.type("x");
    await page.keyboard.press("Enter");
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.waitForFunction(
      () =>
        document
          .querySelector("[data-formula-bar]")
          ?.textContent?.includes("E4"),
      { timeout: 3000 },
    );
    const focusOnGrid = await page.evaluate(() =>
      Boolean(
        document.activeElement?.closest('[data-spreadsheet-grid="true"]'),
      ),
    );
    const scrollAfter = await page.evaluate(() => window.scrollY);
    if (!focusOnGrid) throw new Error("Focus left the grid after Enter");
    if (scrollAfter !== scrollBefore) {
      throw new Error(
        `Page scrolled on ArrowDown: ${scrollBefore} -> ${scrollAfter}`,
      );
    }
    console.log(
      "PASS  Enter then ArrowDown x2 -> E4, grid keeps focus, no page scroll",
    );

    // Rời sang trang ERP khác rồi quay lại: dữ liệu chưa lưu còn nguyên (nháp sessionStorage)
    await page.waitForTimeout(600);
    await page.goto(`${WEB}/`, { waitUntil: "domcontentloaded" });
    await page.goto(`${WEB}/spreadsheet-personal`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-cell="A3"]')
          ?.textContent?.includes("2235"),
      { timeout: 10000 },
    );
    if ((await titleInput.inputValue()) !== sheetTitle) {
      throw new Error("Draft title was not restored");
    }
    console.log("PASS  unsaved draft restored after leaving and returning");

    // Save workbook (exact button match so it doesn't click "Danh sách đã lưu")
    const saveResponsePromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/v2/spreadsheet-personal") &&
        res.request().method() === "POST",
      { timeout: 10000 },
    );
    await page.getByRole("button", { name: "Lưu", exact: true }).click();
    const saveRes = await saveResponsePromise;
    if (!saveRes.ok()) {
      const bodyText = await saveRes.text().catch(() => "");
      throw new Error(`Save API failed: ${saveRes.status()} ${bodyText}`);
    }
    await page.waitForSelector('text="Đã lưu"', { timeout: 5000 });
    console.log("PASS  saved workbook to backend");

    // F5 không còn nháp: tải lại workbook từ server theo ?id=
    await page.waitForFunction(
      () => new URL(location.href).searchParams.has("id"),
      null,
      {
        timeout: 5000,
      },
    );
    const savedUrl = page.url();
    // Tab mới có sessionStorage trống (reload cùng tab sẽ ghi lại nháp lúc pagehide),
    // nên workbook bắt buộc tải từ GET /api/v2/spreadsheet-personal/:id.
    const fresh = await context.newPage();
    const freshGet = fresh.waitForResponse(
      (res) =>
        /\/api\/v2\/spreadsheet-personal\/[0-9a-f-]{36}/.test(res.url()) &&
        res.request().method() === "GET",
      { timeout: 15000 },
    );
    await fresh.goto(savedUrl, { waitUntil: "domcontentloaded" });
    if (!(await freshGet).ok())
      throw new Error("GET by id via new route failed");
    await fresh.waitForFunction(
      () =>
        document
          .querySelector('[data-cell="A3"]')
          ?.textContent?.includes("2235"),
      { timeout: 10000 },
    );
    const freshTitle = await fresh
      .locator('input[aria-label="Bảng tính cá nhân"]')
      .inputValue();
    if (freshTitle !== sheetTitle) {
      throw new Error("Workbook title not loaded from server in a fresh tab");
    }
    await fresh.close();
    console.log(
      "PASS  fresh tab loads saved workbook via GET /api/v2/spreadsheet-personal/:id",
    );

    await page.evaluate(() => sessionStorage.clear());
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-cell="A3"]')
          ?.textContent?.includes("2235"),
      { timeout: 10000 },
    );
    if ((await titleInput.inputValue()) !== sheetTitle) {
      throw new Error("Workbook title not reloaded from ?id=");
    }
    console.log(
      "PASS  reload loads saved workbook via ?id= :",
      new URL(savedUrl).search,
    );

    // Export Excel qua menu "Tệp"
    await page.getByRole("button", { name: "Tệp", exact: true }).click();
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 15000 }),
      page
        .locator("[data-v2-dropdown-panel]")
        .getByRole("button", { name: "Xuất Excel" })
        .click(),
    ]);
    if (!download.suggestedFilename().endsWith(".xlsx")) {
      throw new Error(
        `Unexpected download filename: ${download.suggestedFilename()}`,
      );
    }
    console.log("PASS  exported .xlsx:", download.suggestedFilename());

    // Thao tác kiểu Excel (chạy sau khi lưu vì chèn dòng làm dời A3)
    await runSpreadsheetOpsChecks(page);
    await runSpreadsheetFixChecks(page);
    await runSpreadsheetStory7Checks(page, context);

    // Cleanup created test workbook via API
    const loginRes = await fetch(`${API}/api/v2/auth-sessions/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    });
    const loginData = await loginRes.json();
    const token = loginData?.accessToken || loginData?.data?.accessToken;
    if (token) {
      const listRes = await fetch(
        `${API}/api/v2/spreadsheet-personal?search=${encodeURIComponent(sheetTitle)}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const listData = await listRes.json();
      for (const item of listData.items ?? []) {
        await fetch(`${API}/api/v2/spreadsheet-personal/${item.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        await fetch(`${API}/api/v2/spreadsheet-personal/${item.id}/permanent`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      console.log("PASS  cleaned up E2E test workbook");
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("FAIL ", err);
  process.exit(1);
});
