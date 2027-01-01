// E2E bảng hóa đơn V2 (/invoices-finance): link cũ /invoices-v2 tự chuyển, 4 cột riêng (số, ký hiệu, đối tác,
// MST), bộ cột của 3 chế độ xem, lọc Số HĐ không còn giá trị ghép,
// menu chọn dòng có Phân loại (mở rồi hủy), tìm nhanh còn một Nhật ký chung. Chỉ đọc. Chỉ demo/dev, KHÔNG production.
// Chạy: E2E_API_URL=... E2E_WEB_URL=... bun run e2e:invoices-finance-table
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import { findWorkingMonth } from "./e2e-working-month.mjs";

requireEnv();
const { state, check } = makeChecker();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const working = await findWorkingMonth(apiCall(await apiLogin(ADMIN)));
const { browser, page } = await openBrowser({ email: ADMIN });
await working.apply(page);
await page.setViewportSize({ width: 1920, height: 1000 });

const IDENTITY = ["Ngày lập", "Số HĐ", "Ký hiệu HĐ", "Đối tác", "MST"];
const VIEWS = {
  "Tổng quan": [
    ...IDENTITY.filter((name) => name !== "Ký hiệu HĐ"),
    "PDF gốc",
    "Tiền hàng",
    "(−) Chiết khấu",
    "Tiền trước thuế",
    "(+) Tiền thuế",
    "Tổng tiền",
    "(±) Điều chỉnh",
    "Sau điều chỉnh",
    "Trạng thái HĐ",
    "Hạch toán",
    "Chi nhánh",
  ],
  "Kiểm toán / Đối soát": [
    ...IDENTITY,
    "PDF gốc",
    "Phân loại",
    "Tài khoản",
    "Tổng tiền",
    "(±) Điều chỉnh",
    "Sau điều chỉnh",
    "Đã thu/chi",
    "Còn lại",
    "Thu/chi vượt",
    "Trạng thái HĐ",
    "Hạch toán",
    "Lệnh thanh toán",
    "Biển số",
    "Chi nhánh",
    "Ghi chú",
  ],
  "Thuế & Kê khai": [
    ...IDENTITY,
    "Tiền trước thuế",
    "Thuế suất",
    "(+) Tiền thuế",
    "Tổng tiền",
    "Trạng thái HĐ",
    "PDF gốc",
    "Chi nhánh",
    "Ghi chú",
  ],
};
const OUT_ONLY = ["Lệnh thanh toán", "Biển số"];
const rows = () => page.locator("table tbody tr").filter({ hasText: /\d/ });
const ready = async () => {
  await rows().first().waitFor({ timeout: 40000 });
  await page.waitForTimeout(1200);
};
const heads = async () =>
  (await page.locator("table thead th").allTextContents())
    .map((text) => text.trim())
    .filter((text) => text && !["STT", "#"].includes(text));
const pickView = async (label) => {
  await page
    .locator('button[aria-haspopup="dialog"][aria-label*="hế độ xem"]')
    .first()
    .click();
  await page.getByRole("option", { name: label }).first().click();
  await page.waitForTimeout(800);
};

try {
  for (const old of ["/invoices-v2", "/erp-invoices-v2"]) {
    await page.goto(`${WEB}${old}?tab=out&out.status=new`, {
      waitUntil: "domcontentloaded",
    });
    await ready();
    const url = new URL(page.url());
    check(
      `A1 ${old} chuyển sang /invoices-finance, giữ tab và bộ lọc`,
      url.pathname === "/invoices-finance" &&
        url.searchParams.get("tab") === "out" &&
        url.searchParams.get("out.status") === "new",
      url.pathname + url.search,
    );
  }

  for (const tab of ["in", "out"]) {
    await page.goto(`${WEB}/invoices-finance?tab=${tab}`, {
      waitUntil: "domcontentloaded",
    });
    await ready();
    for (const [view, all] of Object.entries(VIEWS)) {
      await pickView(view);
      const expected = all.filter(
        (n) => tab === "out" || !OUT_ONLY.includes(n),
      );
      const got = await heads();
      check(
        `B1 ${tab} ${view}: đúng cột, đúng thứ tự`,
        JSON.stringify(got) === JSON.stringify(expected),
        got.join(" | "),
      );
      // Số, MST, ký hiệu phải đọc được đủ, không bị cắt
      const cut = await page.evaluate(
        (names) => {
          const ths = [...document.querySelectorAll("table thead th")];
          const at = names.map((n) =>
            ths.findIndex((th) => th.textContent.trim() === n),
          );
          return [...document.querySelectorAll("table tbody tr")].flatMap(
            (tr) =>
              at
                .filter((i) => i >= 0)
                .flatMap((i) =>
                  [...(tr.children[i]?.querySelectorAll("span,button") ?? [])]
                    .filter((el) => el.scrollWidth > el.clientWidth + 1)
                    .filter((el) => getComputedStyle(el).overflow !== "visible")
                    .map((el) => el.textContent),
                ),
          );
        },
        ["Số HĐ", "Ký hiệu HĐ", "MST"],
      );
      check(
        `B2 ${tab} ${view}: số, ký hiệu, MST không bị cắt`,
        cut.length === 0,
        cut.slice(0, 4).join(", "),
      );
      const headCut = await page.evaluate(() =>
        [...document.querySelectorAll("table thead th span")]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent),
      );
      check(
        `B3 ${tab} ${view}: tiêu đề cột không bị cắt`,
        headCut.length === 0,
        [...new Set(headCut)].join(", "),
      );
      const name = ["overview", "audit", "tax"][
        Object.keys(VIEWS).indexOf(view)
      ];
      await page.screenshot({
        path: `${SHOTS}invoices-finance-${tab}-${name}.png`,
      });
    }
  }

  // Hai chiều nhớ riêng: bán ra đang ở Thuế, mua vào chọn Kiểm toán. Chờ cấu hình đồng bộ lên server (0,5 giây).
  await page.goto(`${WEB}/invoices-finance?tab=in`, {
    waitUntil: "domcontentloaded",
  });
  await ready();
  await pickView("Kiểm toán / Đối soát");
  await page.waitForTimeout(1200);
  for (const [tab, own, other] of [
    ["out", "Thuế suất", "Đã thu/chi"],
    ["in", "Đã thu/chi", "Thuế suất"],
  ]) {
    await page.goto(`${WEB}/invoices-finance?tab=${tab}`, {
      waitUntil: "domcontentloaded",
    });
    await ready();
    const names = await heads();
    check(
      `B4 tải lại, tab ${tab} vẫn giữ chế độ xem của mình`,
      names.includes(own) && !names.includes(other),
    );
  }

  // Thuế suất hiện và lọc theo phần trăm, dù dữ liệu lưu 0.08 hay 8
  await page.goto(
    `${WEB}/invoices-finance?tab=out&out.cf=${encodeURIComponent('{"vatRate":["8"]}')}`,
    { waitUntil: "domcontentloaded" },
  );
  await ready();
  const vatAt = (
    await page.locator("table thead th").allTextContents()
  ).findIndex((h) => h.trim() === "Thuế suất");
  const rates = (
    await rows()
      .locator(`td:nth-child(${vatAt + 1})`)
      .allTextContents()
  ).map((v) => v.trim());
  check(
    "D0 lọc thuế suất 8% ra đúng dòng, ô hiện 8%",
    rates.length > 1 && rates.every((v) => v === "8%"),
    `${rates.length} dòng: ${[...new Set(rates)].join(", ")}`,
  );

  const options = page.waitForResponse(
    (r) =>
      /\/api\/v2\/invoices\/column-options/.test(r.url()) &&
      new URL(r.url()).searchParams.get("column") === "invoiceNo",
    { timeout: 20000 },
  );
  await page
    .locator("table thead th", { hasText: "Số HĐ" })
    .getByRole("button")
    .first()
    .click();
  const body = await (await options).json();
  const items = body.items ?? body.data?.items ?? [];
  const values = items.map((i) => (typeof i === "string" ? i : i.value));
  check(
    "D1 bộ lọc Số HĐ chỉ có số, không ghép ký hiệu",
    values.length > 0 && values.every((v) => !String(v).includes(":::")),
    values.slice(0, 5).join(", "),
  );
  await pickView("Tổng quan").catch(() => {});

  // Chọn dòng: Phân loại nằm trong menu của ô đã chọn, không còn nút riêng trên đầu trang
  await page.goto(`${WEB}/invoices-finance?tab=in`, {
    waitUntil: "domcontentloaded",
  });
  await ready();
  for (const at of [0, 1, 2]) {
    await rows().nth(at).getByRole("checkbox").first().click();
  }
  const chip = page.getByRole("button", { name: /3/ }).filter({
    hasText: "(3)",
  });
  await chip.first().waitFor({ timeout: 10000 });
  check(
    "E1 chọn 3 dòng: không còn nút Phân loại riêng trên đầu trang",
    (await page.getByRole("button", { name: /^Phân loại \(/ }).count()) === 0,
  );
  await chip.first().click();
  const categorize = page.getByText("Phân loại hóa đơn", { exact: true });
  await categorize.first().waitFor({ timeout: 10000 });
  check(
    "E2 menu chọn dòng có Phân loại và So sánh",
    (await page.getByText("So sánh hóa đơn", { exact: true }).count()) > 0,
  );
  await page.screenshot({ path: SHOTS + "invoices-finance-bulk-menu.png" });
  await categorize.first().click();
  check(
    "E3 bấm Phân loại mở hộp chọn cho đúng 3 hóa đơn",
    await page
      .getByText("Phân loại hóa đơn (3)", { exact: true })
      .first()
      .waitFor({ timeout: 10000 })
      .then(() => true)
      .catch(() => false),
  );
  await page.screenshot({ path: SHOTS + "invoices-finance-bulk-modal.png" });
  await page.getByRole("button", { name: "Hủy", exact: true }).last().click();

  // Tìm nhanh chỉ còn một Nhật ký chung và mở bản mới
  await page.keyboard.press("Control+k");
  await page.waitForTimeout(600);
  await page.keyboard.type("nhật ký chung");
  await page.waitForTimeout(1500);
  const found = page.locator(
    "text=/^Nhật ký chung( \\(v2\\))?$/ >> visible=true",
  );
  await page.screenshot({ path: SHOTS + "invoices-finance-quick-search.png" });
  const names = (await found.allTextContents()).map((v) => v.trim());
  check(
    "E4 tìm nhanh không còn Nhật ký chung (v2)",
    names.length > 0 && names.every((v) => v === "Nhật ký chung"),
    names.join(" | "),
  );
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page
    .screenshot({ path: SHOTS + "invoices-finance-error.png" })
    .catch(() => {});
} finally {
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
