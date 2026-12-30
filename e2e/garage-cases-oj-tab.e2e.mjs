// E2E KINDU-5733 + KINDU-5774 + KINDU-5798 + KINDU-5811: phiếu OJ (/cases-garage?tab=oj, từ KINDU-6044 là một nguồn trong tab Phiếu dịch vụ) tách phiếu sync TK2 (GN-*)
// khỏi tab Phiếu dịch vụ, nút "Đồng bộ phiếu OJ từ KGara" mở drawer chọn kỳ; chế độ Tổng quan có
// bộ cột tiền kiểu KGara theo đúng thứ tự, ngày giờ trên một dòng; biển số, hãng xe, dòng xe tách riêng;
// khách hàng chỉ hiện tên, tên in trên phiếu là cột riêng; view Hiệu quả kinh doanh giữ cột lãi,
// Đối soát không còn cột lãi. KINDU-5811: Hãng xe (và Tên in trên phiếu) ngay trước Cảnh báo, ô Tổng
// phải thu hiện tổng và còn lại, lọc "Tình trạng thu" trong popover cột Tổng phải thu gửi `receivableStatus`. KINDU-5837:
// Tình trạng thu chọn nhiều (tick là lọc, menu vẫn mở); Đối soát có PT kho, Mua ngoài, Hoa hồng, Chi phí khác
// ngay trước Tổng phải trả, ô Tổng phải trả hiện tổng và còn lại. KINDU-5857: HQKD không có Tổng phải thu; nền cột tổng
// đậm hơn các cột khác trong nhóm thu/chi; nút Chế độ xem chỉ có tooltip khi tên bị cắt.
// Chỉ đọc. KHÔNG gọi KGara thật: mọi POST đồng bộ bị chặn ở trình duyệt và tính là FAIL.
// Phần "TK2 bật" giả lập `sync/status.enabledAccounts=['OJ']` ở trình duyệt, vì API dev có thể chưa đặt
// KGARA_SYNC_ACCOUNTS; API vẫn là nơi chặn thật (smoke erp-api garage-kgara-sync-off kiểm phần đó).
// Ảnh: e2e/.artifacts/garage-cases-oj-tab/.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL.
// Chạy: bun run e2e:garage-cases-oj-tab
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
const OUT = `${SHOTS}garage-cases-oj-tab/`;
mkdirSync(OUT, { recursive: true });
const { state, check } = makeChecker();
const { browser, page } = await openBrowser({ email: EMAIL });

const CODE = /G[NR]-PDV\d{4}-\d+/;
const OJ_BUTTON = "Đồng bộ phiếu OJ từ KGara";
const OVERVIEW_HEADERS = [
  "Trạng thái",
  "Số chứng từ",
  "Ngày tiếp nhận",
  "Biển số xe",
  "Dòng xe",
  "Ngày kết thúc",
  "Khách hàng",
  "Phân loại",
  "Tiền phụ tùng",
  "Tiền dịch vụ",
  "Chiết khấu",
  "Tiền chưa thuế",
  "Tiền thuế GTGT",
  "Tổng phải thu",
  "Hãng xe",
  "Tên in trên phiếu",
  "Cảnh báo",
];
const BUSINESS_HEADERS = [
  "Trạng thái",
  "Số chứng từ",
  "Ngày tiếp nhận",
  "Biển số xe",
  "Dòng xe",
  "Ngày kết thúc",
  "Khách hàng",
  "Phân loại",
  "Doanh thu",
  "Chi phí",
  "Lợi nhuận",
  "Biên LN",
  "Hãng xe",
  "Cảnh báo",
];
const AUDIT_HEADERS = [
  "Trạng thái",
  "Số chứng từ",
  "Ngày tiếp nhận",
  "Biển số xe",
  "Dòng xe",
  "Ngày kết thúc",
  "Khách hàng",
  "Thuế GTGT",
  "Số hóa đơn",
  "Phải thu KH",
  "Phải thu BH",
  "Tổng phải thu",
  "PT kho",
  "Mua ngoài",
  "Hoa hồng",
  "Chi phí khác",
  "Tổng phải trả",
  "Hãng xe",
  "Cảnh báo",
];
/** Ô thu chi hai dòng: số tổng, rồi còn lại, đã đủ hoặc chưa hoàn thành. */
const TWO_LINES =
  /^[\d.,]+\s*[₫đ]\s+(Còn [\d.,]+\s*[₫đ]|Đã (thu|trả) đủ|Chưa hoàn thành)/;
const HIDDEN_HEADERS = [
  "Doanh thu",
  "Chi phí",
  "Lợi nhuận",
  "Biên LN",
  "Còn phải thu",
  "Còn phải trả",
];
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
const up = (t) => t.replace(/\s+/g, " ").trim().toLocaleUpperCase("vi");
const headerTexts = async () =>
  (await page.locator("table thead th").allInnerTexts())
    .map(up)
    .filter(Boolean);
const hasHeader = (headers, h) => headers.some((x) => x.startsWith(up(h)));
// So cả tên cột: "Chi phí" không được khớp "Chi phí khác".
const hasExactHeader = (headers, h) => headers.includes(up(h));
// Cột theo đúng thứ tự (tên cột có thể là tiền tố của nhau, ví dụ "Tổng phải thu" và "Tổng phải trả").
const checkOrder = (view, headers, expected) => {
  const at = expected.map((h) => headers.findIndex((x) => x.startsWith(up(h))));
  check(
    `${view} có đủ cột`,
    at.every((i) => i >= 0),
    expected.filter((_, k) => at[k] < 0).join(","),
  );
  check(
    `${view} đúng thứ tự cột`,
    at.every((i, k) => k === 0 || i > at[k - 1]),
    headers.join(" | "),
  );
};
const selectView = async (name) => {
  await page.getByRole("button", { name: "Chế độ xem", exact: true }).click();
  await page.getByRole("option", { name }).first().click();
  await page.waitForTimeout(1500);
};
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
  await step("Tab Phiếu dịch vụ OJ", async () => {
    await open("/cases-garage?tab=oj");
    // KINDU-6044: phiếu OJ không còn chip riêng; chip Phiếu dịch vụ sáng và bộ chọn nguồn đang ở OJ.
    const source = page.getByRole("tablist", { name: "Nguồn phiếu" }).first();
    check(
      "Phiếu OJ là một nguồn của tab Phiếu dịch vụ, không có chip riêng",
      (await page.getByRole("tab", { name: /^Phiếu dịch vụ OJ/ }).count()) ===
        0 &&
        (await page
          .getByRole("tab", { name: /^\s*Phiếu dịch vụ/ })
          .first()
          .getAttribute("aria-selected")) === "true" &&
        (await source
          .getByRole("tab", { name: "OJ" })
          .getAttribute("aria-selected")) === "true",
    );
    await source.getByRole("tab", { name: "Garage" }).click();
    await page.waitForURL(/tab=cases/);
    check(
      "Bộ chọn nguồn đổi sang phiếu Garage rồi quay lại OJ",
      new URL(page.url()).searchParams.get("tab") === "cases",
      page.url(),
    );
    await page
      .getByRole("tablist", { name: "Nguồn phiếu" })
      .locator("visible=true")
      .first()
      .getByRole("tab", { name: "OJ" })
      .click();
    await page.waitForURL(/tab=oj/);
    await page.waitForTimeout(1500);
    const found = await codes();
    check("Tab OJ có phiếu", found.length > 0, "bảng trống");
    check(
      "Tab OJ chỉ có mã GN-*",
      found.every((c) => c.startsWith("GN-")),
      found.filter((c) => !c.startsWith("GN-")).join(","),
    );
    check(
      "Tab OJ không có nút thêm phiếu",
      (await page
        .getByRole("button", { name: "Thêm phiếu dịch vụ" })
        .count()) === 0,
    );
    await shot("tab-oj");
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
      "Tab Phiếu dịch vụ không có nút đồng bộ OJ",
      (await page.getByRole("button", { name: OJ_BUTTON }).count()) === 0,
    );
    await shot("tab-phieu-dich-vu");
  });

  await step("Tổng quan: thứ tự cột và ngày giờ một dòng", async () => {
    const headers = await headerTexts();
    checkOrder("Tổng quan", headers, OVERVIEW_HEADERS);
    check(
      "Tổng quan ẩn Doanh thu, Chi phí, Lợi nhuận, Biên LN",
      HIDDEN_HEADERS.every((h) => !hasHeader(headers, h)),
    );
    // Căn ô theo vị trí th thật (không lọc th trống của cột chọn dòng / cột đệm).
    const rawHeaders = (
      await page.locator("table thead tr").last().locator("th").allInnerTexts()
    ).map(up);
    const at = (h) => rawHeaders.findIndex((x) => x.startsWith(up(h)));
    const row = page.locator("table tbody tr:visible").first();
    const cells = await row.locator("td").allInnerTexts();
    const cellOf = (h) => (cells[at(h)] ?? "").trim();
    check(
      "Ô Biển số xe chỉ một dòng (không kèm số khung)",
      !cellOf("Biển số xe").includes("\n"),
      cellOf("Biển số xe"),
    );
    check(
      "Ô Khách hàng không kèm mã khách",
      !/\n|\bKH[-\w]*\d/.test(cellOf("Khách hàng")),
      cellOf("Khách hàng"),
    );
    const total = cellOf("Tổng phải thu");
    check(
      "Ô Tổng phải thu: tổng ở trên, còn lại ở dưới, không %",
      TWO_LINES.test(total) && !total.includes("%"),
      total,
    );
    const dates = (
      await page.locator("table tbody tr:visible td").allInnerTexts()
    )
      .map((t) => t.trim())
      .filter((t) => /^\d{2}\/\d{2}\/\d{4}/.test(t));
    check("Có ô ngày trong bảng", dates.length > 0);
    check(
      "Ngày và giờ cùng một dòng",
      dates.every((t) => !t.includes("\n")) &&
        dates.some((t) => /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(t)),
      dates.slice(0, 3).join(" | "),
    );
    await shot("tong-quan-cot");
  });

  await step(
    "Lọc Tình trạng thu (chọn nhiều) ở cột Tổng phải thu",
    async () => {
      const sent = page.waitForRequest(
        (req) =>
          /\/api\/v2\/cases-garage\?/.test(req.url()) &&
          decodeURIComponent(req.url()).includes(
            '"receivableStatus":["UNPAID","PARTIAL"]',
          ),
        { timeout: 20000 },
      );
      const trigger = page
        .getByRole("button", { name: "Lọc cột Tổng phải thu" })
        .locator("visible=true")
        .first();
      await trigger.click();
      await page.getByRole("button", { name: "Tình trạng thu" }).click();
      await page.getByRole("checkbox", { name: "Chưa thu" }).click();
      await page.waitForTimeout(800);
      await page.getByRole("checkbox", { name: "Thu một phần" }).click();
      check(
        "Tick Chưa thu + Thu một phần gửi receivableStatus=[UNPAID,PARTIAL]",
        await sent.then(() => true).catch(() => false),
      );
      check(
        "Menu tình trạng vẫn mở sau khi tick",
        await page.getByRole("checkbox", { name: "Đã thu đủ" }).isVisible(),
      );
      await page.waitForTimeout(2000);
      await shot("tinh-trang-thu-menu");
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(800);
      check(
        "Cột Tổng phải thu hiện đang lọc",
        (await trigger.getAttribute("data-active")) === "true",
      );
      await shot("tinh-trang-thu-loc");
      await page
        .getByRole("button", { name: /Xóa lọc cột Tổng phải thu/ })
        .locator("visible=true")
        .first()
        .click();
      await page.waitForTimeout(1500);
      check(
        "Xóa lọc cột gỡ luôn Tình trạng thu",
        (await trigger.getAttribute("data-active")) === "false",
      );
    },
  );

  await step("Hiệu quả kinh doanh và Đối soát", async () => {
    await selectView(/^Hiệu quả kinh doanh/);
    const business = await headerTexts();
    checkOrder("Hiệu quả kinh doanh", business, BUSINESS_HEADERS);
    check(
      "Hiệu quả kinh doanh không có Tổng phải thu",
      !hasExactHeader(business, "Tổng phải thu"),
      business.join(" | "),
    );
    await shot("hieu-qua-kinh-doanh");
    await selectView(/^Đối soát/);
    const audit = await headerTexts();
    check(
      "Đối soát không có cột lãi lỗ, Còn phải thu, Còn phải trả",
      HIDDEN_HEADERS.every((h) => !hasExactHeader(audit, h)),
      audit.join(" | "),
    );
    checkOrder("Đối soát", audit, AUDIT_HEADERS);
    const viewButton = page
      .getByRole("button", { name: "Chế độ xem", exact: true })
      .first();
    await viewButton.hover();
    await page.waitForTimeout(900);
    check(
      "Nút Chế độ xem tên đủ thì không có tooltip",
      (await page.locator('[role="tooltip"]:visible').count()) === 0,
    );
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);
    const raw = (
      await page.locator("table thead tr").last().locator("th").allInnerTexts()
    ).map(up);
    const payableAt = raw.findIndex((x) => x === up("Tổng phải trả"));
    const payableCells = [];
    for (const tr of await page.locator("table tbody tr:visible").all()) {
      const cells = await tr.locator("td").allInnerTexts();
      if (cells.length > payableAt) payableCells.push(cells[payableAt].trim());
    }
    check(
      "Ô Tổng phải trả: tổng ở trên, còn lại ở dưới, không %",
      payableAt >= 0 &&
        payableCells.length > 0 &&
        payableCells.every((t) => t === "—" || TWO_LINES.test(t)),
      payableCells.slice(0, 5).join(" | "),
    );
    const bgOf = async (header) => {
      const at = raw.findIndex((x) => x === up(header));
      if (at < 0) return null;
      return page
        .locator("table tbody tr:visible")
        .first()
        .locator("td")
        .nth(at)
        .evaluate((el) => getComputedStyle(el).backgroundColor);
    };
    for (const [total, part] of [
      ["Tổng phải thu", "Phải thu KH"],
      ["Tổng phải trả", "PT kho"],
    ]) {
      const [a, b] = [await bgOf(total), await bgOf(part)];
      check(`Nền ${total} khác nền ${part}`, a && b && a !== b, `${a} | ${b}`);
    }
    await shot("doi-soat");
    await selectView(/^Tổng quan/);
  });

  await step("TK2 bật: nút và drawer", async () => {
    ojEnabled = true;
    await open("/cases-garage?tab=oj");
    const button = page.getByRole("button", { name: OJ_BUTTON }).first();
    await button.waitFor({ timeout: 20000 });
    check("TK2 bật: có nút Đồng bộ phiếu OJ", await button.isVisible());
    await shot("tk2-bat-toolbar");
    await button.click();
    const title = page.getByText(OJ_BUTTON).nth(1);
    const opened = await title
      .waitFor({ timeout: 15000 })
      .then(() => true)
      .catch(() => false);
    check("TK2 bật: drawer đồng bộ OJ mở được", opened);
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
