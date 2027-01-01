// E2E gọn thanh công cụ V2 (KINDU-6990): ba nút hóa đơn, ô tìm kiếm 160px, ô tài khoản, cột Ngày và Mã giao dịch ở Sao kê.
// Chỉ đọc: cấu hình bảng đã lưu của tài khoản thử được bỏ qua ngay trên trình duyệt, không ghi lên máy chủ.
// Nhãn "(legacy)" chỉ hiện với quản trị viên thật nên kiểm bằng unit test. Chỉ demo/dev, KHÔNG production.
// Trả về trang lưu đồ e2e/.artifacts/toolbar-compact-v2/index.html.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { findWorkingMonth } from "./e2e-working-month.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./toolbar-compact-v2.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "toolbar-compact-v2",
  title: "Thanh công cụ gọn ở Hóa đơn và Sao kê",
  web: WEB,
  flows: FLOWS,
  dataNote: "Chỉ xem, không sửa dữ liệu.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const WIDTH = 160;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const working = await findWorkingMonth(apiCall(await apiLogin(EMAIL)));
const session = await openBrowser({ email: EMAIL });
const errors = [];
let page;
let part = "A";
const check = (label, ok, detail) => flow.check(part, label, ok, detail);

/** Tab cũ vẫn nằm ẩn trong trang nên chỉ lấy bảng đang hiện. */
const rowCell = () =>
  page
    .locator("main tbody tr td:nth-child(4)")
    .filter({ visible: true })
    .first();
const goto = async (url) => {
  await page.goto(`${WEB}${url}`, { waitUntil: "domcontentloaded" });
  await rowCell().waitFor({ timeout: 60000 });
};
const mask = (from) =>
  page.addStyleTag({
    content: `main tbody td:nth-child(n+${from}), main tfoot td, main [class*="xcluded"] { filter: blur(6px) !important; }`,
  });
const widthOf = async (locator) =>
  Math.round((await locator.boundingBox())?.width ?? 0);
const search = () =>
  page
    .locator("main input[aria-keyshortcuts]")
    .filter({ visible: true })
    .first();
const searchBox = () => search().locator("xpath=..");
const viewTab = (name) =>
  page.getByRole("tab", { name, exact: true }).filter({ visible: true });
/** Tên các nút cách xem đang hiện chữ. */
const shownLabels = async () => {
  const names = ["Theo hóa đơn", "Theo dòng hàng", "Theo mặt hàng"];
  const widths = await Promise.all(names.map((n) => widthOf(viewTab(n))));
  return names.filter((_, i) => widths[i] > 60);
};
/** Độ rộng ô tìm kiếm trước và sau khi bấm vào. */
const searchWidths = async () => {
  const before = await widthOf(searchBox());
  await search().click();
  await page.waitForTimeout(400);
  return [before, await widthOf(searchBox())];
};
const fixed = ([a, b]) => a === WIDTH && b === WIDTH;

try {
  page = await newSharpPage(session.browser, session.page);
  await working.apply(page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  // Dùng độ rộng cột mặc định, không đụng cấu hình đã lưu
  await page.route("**/table-preferences**", async (route) => {
    if (route.request().method() !== "GET") return route.abort();
    const response = await route.fetch();
    const body = await response.json();
    const data = body.data ?? body;
    if (Array.isArray(data.items)) data.items = [];
    return route.fulfill({ response, json: body });
  });
  await page.addInitScript(() =>
    localStorage.removeItem("v2_table_preferences"),
  );

  // ---------- A. Hóa đơn ----------
  await goto("/invoices-finance?tab=in");
  await mask(3);
  check(
    "Tiêu đề trang là Hóa đơn",
    (await page
      .getByRole("heading", { name: "Hóa đơn", exact: true })
      .count()) > 0,
  );
  check(
    "Mở trang: chỉ Theo hóa đơn có chữ",
    (await shownLabels()).join() === "Theo hóa đơn",
    (await shownLabels()).join(", "),
  );
  await viewTab("Theo dòng hàng").hover();
  await page
    .getByRole("tooltip")
    .filter({ hasText: "Theo dòng hàng" })
    .first()
    .waitFor();
  check("Rê chuột vào biểu tượng thì hiện tên", true);
  await flow.shot(page, "A", "invoices", [
    [viewTab("Theo dòng hàng"), "Bấm biểu tượng danh sách"],
  ]);
  await viewTab("Theo dòng hàng").click();
  await page.waitForURL(/tab=in-lines/);
  await rowCell().waitFor();
  await page.waitForTimeout(600);
  check(
    "Bấm sang Theo dòng hàng: chữ chuyển theo",
    (await shownLabels()).join() === "Theo dòng hàng",
    (await shownLabels()).join(", "),
  );
  await page.mouse.move(700, 850);
  await flow.shot(page, "A", "lines", [
    [viewTab("Theo dòng hàng"), "Nút đang chọn có chữ"],
  ]);
  const invoiceWidths = await searchWidths();
  check(
    "Hóa đơn: ô tìm kiếm 160px, bấm vào không đổi",
    fixed(invoiceWidths),
    invoiceWidths.join(" và "),
  );

  // ---------- B. Sao kê ----------
  part = "B";
  await goto("/cashflow-management?tab=bank");
  await mask(5);
  const account = page
    .getByRole("combobox", { name: "Tài khoản ngân hàng" })
    .filter({ visible: true })
    .first();
  check(
    "Ô tài khoản rộng 160px, chữ gợi ý hiện trọn",
    (await widthOf(account)) === WIDTH &&
      (await account
        .locator("span")
        .first()
        .evaluate((e) => e.scrollWidth <= e.clientWidth)),
    `${await widthOf(account)}px, ${(await account.innerText()).trim()}`,
  );
  const column = async (title) =>
    page
      .locator("main table")
      .filter({ visible: true })
      .first()
      .evaluate((table, name) => {
        const heads = [...table.querySelectorAll("thead th")];
        const at = heads.findIndex(
          (th) => th.innerText.trim().toLowerCase() === name,
        );
        return [...table.querySelectorAll("tbody tr")]
          .map((row) => row.children[at])
          .filter(Boolean)
          .map((cell) => ({
            text: cell.innerText.trim(),
            width: Math.round(cell.getBoundingClientRect().width),
            cut: [cell, ...cell.querySelectorAll("*")].some(
              (e) => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1,
            ),
          }));
      }, title);
  const dates = await column("ngày");
  const oneLine = /^\d{2}\/\d{2}\/\d{4}( \d{2}:\d{2})?$/;
  check(
    "Ngày giờ nằm trên một dòng, không bị cắt",
    dates.length > 0 &&
      dates.every((d) => oneLine.test(d.text) && !d.cut) &&
      dates.some((d) => d.text.includes(":")),
    `${dates.length} dòng, cột ${dates[0]?.width}px`,
  );
  const codes = (await column("mã giao dịch")).filter(
    (c) => c.text.length <= 18,
  );
  const longest = Math.max(...codes.map((c) => c.text.length));
  check(
    "Mã giao dịch tới 18 ký tự hiện trọn",
    codes.length > 0 && longest === 18 && codes.every((c) => !c.cut),
    `${codes.length} mã, dài nhất ${longest} ký tự, cột ${codes[0]?.width}px`,
  );
  await flow.shot(page, "B", "bank", [
    [account, "Ô tài khoản rộng bằng ô tìm kiếm"],
    [searchBox(), "Bấm vào ô tìm kiếm"],
  ]);
  const bankWidths = await searchWidths();
  check(
    "Sao kê: ô tìm kiếm 160px, bấm vào không đổi",
    fixed(bankWidths),
    bankWidths.join(" và "),
  );
  await flow.shot(page, "B", "search", [[searchBox(), "Ô không giãn"]]);
  await page
    .locator("main thead th")
    .nth(2)
    .focus()
    .catch(() => {});
  await search().blur();
  await page.keyboard.press("Control+f");
  check(
    "Ctrl F đưa con trỏ vào ô tìm kiếm",
    await search().evaluate((e) => e === document.activeElement),
  );
  await search().fill("khongcodongnao");
  await page.getByRole("button", { name: "Xóa tìm kiếm" }).first().click();
  check("Nút xóa từ khóa chạy", (await search().inputValue()) === "");

  // ---------- Bảng V2 khác cùng thành phần ----------
  for (const [name, url] of [
    ["Phiếu dịch vụ garage", "/cases-garage?tab=cases"],
    ["Thu chi garage", "/cashflow-garage?tab=vouchers"],
    ["Tệp đính kèm", "/file-attachments"],
  ]) {
    await goto(url);
    const widths = await searchWidths();
    check(`${name}: ô tìm kiếm cũng 160px`, fixed(widths), widths.join(" và "));
  }

  await page.setViewportSize({ width: 390, height: 844 });
  for (const [name, url] of [
    ["Hóa đơn", "/invoices-finance?tab=in"],
    ["Sao kê", "/cashflow-management?tab=bank"],
  ]) {
    await page.goto(`${WEB}${url}`, { waitUntil: "domcontentloaded" });
    await page
      .getByText("Tìm kiếm & Bộ lọc")
      .filter({ visible: true })
      .first()
      .waitFor();
    await page.waitForTimeout(1500);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    check(
      `Điện thoại, ${name}: trang không tràn ngang`,
      over <= 0,
      `tràn ${over}px`,
    );
    if (name === "Hóa đơn")
      check(
        "Điện thoại: ba nút thu gọn, chỉ nút đang chọn có chữ",
        (await shownLabels()).join() === "Theo hóa đơn",
      );
  }
  check("Không có lỗi JavaScript", errors.length === 0, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message);
  await flow.shotError(page);
} finally {
  await session.browser.close();
}
process.exit(await flow.finish());
