// E2E thứ tự cột chế độ xem Đối soát ở Phiếu dịch vụ garage (KINDU-6850). Không sửa phiếu nào; cấu hình bảng của
// tài khoản thử được trả lại ở cuối. Trả về trang lưu đồ e2e/.artifacts/garage-audit-columns/index.html.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH.
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./garage-audit-columns.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-audit-columns",
  title: "Cột chế độ xem Đối soát",
  web: WEB,
  flows: FLOWS,
  dataNote: "Chỉ xem phiếu, không sửa dữ liệu.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const PREFS = "/api/v2/table-preferences";
const [MAIN, OJ] = ["v2-garage-cases-table", "v2-garage-cases-oj-table"];
/** Thứ tự mặc định của Đối soát trước KINDU-6850, đúng như bảng đã lưu lên máy chủ. */
const OLD_ORDER =
  "caseDate caseCode licensePlate vehicleModelName completedAt periodDate customer voucherCustomerName statusName classification exclusionRules chassisNumber manufactureYear payerName branchName createdAt updatedAt customerReceivableAmount insurerReceivableAmount totalAmountWithTax outstandingAmount overCollectedAmount payablePartsAmount payableOutsourceAmount payableCommissionAmount payableOtherAmount costProgress remainingPayable overPaidAmount invoiceNumbers einvoices hasInvoice revenue cost profit margin partsAmount serviceAmount discountAmount preTaxAmount vatAmount vehicleBrandName dataWarnings".split(
    " ",
  );
const IDENTITY = [
  "Số chứng từ",
  "Ngày tiếp nhận",
  "Biển số xe",
  "Dòng xe",
  "Ngày kết thúc",
  "Khách hàng",
];
const LEAD = ["Trạng thái", "Thuế GTGT", "Số hóa đơn", ...IDENTITY];
const TAIL = ["HĐ Viettel", "Hãng xe", "Cảnh báo"];
const HIDDEN = [
  ..."periodDate voucherCustomerName classification exclusionRules chassisNumber".split(
    " ",
  ),
  ..."manufactureYear payerName branchName createdAt updatedAt revenue cost".split(
    " ",
  ),
  ..."profit margin partsAmount serviceAmount discountAmount preTaxAmount vatAmount".split(
    " ",
  ),
];
// Tiêu đề bảng hiện chữ hoa bằng CSS nên so không phân biệt hoa thường.
const line = (list) => list.join("|").toLowerCase();
const same = (a, b) => line(a) === line(b);
const check = (label, ok, detail) => flow.check("A", label, ok, detail);

const call = apiCall(await apiLogin(EMAIL));
const readPrefs = async () => {
  const { body } = await call("GET", PREFS);
  return (body?.data ?? body).items ?? [];
};
const writePrefs = async (id, prefs) => {
  const r = await call("PATCH", `${PREFS}/${encodeURIComponent(id)}`, prefs);
  if (r.status >= 400) throw new Error(`Lưu cấu hình bảng: HTTP ${r.status}`);
};
const EMPTY = {
  columns: { order: [], visibility: {}, sizing: {} },
  views: { customViews: [] },
};
const before = await readPrefs();
const audit = (order, hidden = []) => ({
  columns: {
    order,
    visibility: Object.fromEntries(
      order.map((key) => [key, ![...HIDDEN, ...hidden].includes(key)]),
    ),
    sizing: {},
  },
  views: { customViews: [], activeKey: "audit" },
});

const session = await openBrowser({ email: EMAIL });
const errors = [];
let page;
const headers = async () =>
  (await page.locator("main thead tr").first().locator("th").allInnerTexts())
    .map((text) => text.replace(/\s+/g, " ").trim())
    .filter((text) => text && text !== "#");
/** Mở trang với cấu hình bảng đã lưu sẵn, cả trên máy chủ lẫn trong trình duyệt. */
async function open(tab, id, prefs) {
  await writePrefs(id, prefs);
  await page.evaluate(
    (tables) =>
      localStorage.setItem(
        "v2_table_preferences",
        JSON.stringify({ state: { tables, migrationVersion: 1 }, version: 0 }),
      ),
    { [id]: prefs },
  );
  await page.goto(`${WEB}/cases-garage?tab=${tab}`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator("main tbody tr").nth(1).waitFor();
  await page.addStyleTag({
    content: `main tbody td:nth-child(n+5), main tfoot td, main li { filter: blur(6px) !important; }`,
  });
}
/** 9 cột đầu của vài dòng, đủ để thấy thứ tự mà chữ trong ảnh vẫn đọc được. */
const headCells = () => [
  page.locator("main thead th").nth(1),
  page.locator("main thead th").nth(6),
  page.locator("main tbody tr").nth(3).locator("td").nth(1),
];
const viewButton = () => page.getByRole("button", { name: "Chế độ xem" });
const viewOption = (name) => page.getByRole("option", { name }).first();
async function pickView(name) {
  await viewButton().click();
  await viewOption(name).click();
  await page.waitForTimeout(400);
}
const waitFilter = (accept) =>
  page.waitForResponse(
    (r) =>
      r.request().method() === "GET" &&
      new URL(r.url()).pathname === "/api/v2/cases-garage" &&
      accept(new URL(r.url()).searchParams.get("column_filters") ?? ""),
    { timeout: 20000 },
  );

try {
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${WEB}/cases-garage?tab=cases`, {
    waitUntil: "domcontentloaded",
  });

  await open("cases", MAIN, audit(OLD_ORDER, ["vehicleModelName"]));
  const moved = await headers();
  check(
    "Bảng đang để Đối soát, chưa tự kéo cột: tự nhận thứ tự mới, cột Dòng xe đã ẩn vẫn ẩn",
    same(
      moved.slice(0, 8),
      LEAD.filter((label) => label !== "Dòng xe"),
    ) && !line(moved).includes("dòng xe"),
    moved.join(", "),
  );

  const dragged = [OLD_ORDER[1], OLD_ORDER[0], ...OLD_ORDER.slice(2)];
  await open("cases", MAIN, audit(dragged));
  const kept = await headers();
  check(
    "Bảng đã tự kéo cột: giữ nguyên thứ tự của người dùng",
    same(kept.slice(0, 3), ["Số chứng từ", "Ngày tiếp nhận", "Biển số xe"]),
    kept.join(", "),
  );
  await flow.shot(page, "A", "old", [[null, "Đọc các cột từ trái sang"]], {
    show: headCells(),
    caption: "Thứ tự cũ",
  });

  await viewButton().click();
  await flow.shot(page, "A", "pick", [
    [viewButton(), "Bấm Chế độ xem"],
    [viewOption(/Đối soát/), "Chọn Đối soát"],
  ]);
  await viewOption(/Đối soát/).click();
  await page.waitForTimeout(400);
  const now = await headers();
  check(
    "Chọn Đối soát: Thuế GTGT, Số hóa đơn ngay sau Trạng thái, rồi tới các cột nhận diện",
    same(now.slice(0, 9), LEAD),
    now.join(", "),
  );
  check(
    "Đủ 24 cột như trước, cuối bảng là HĐ Viettel, Hãng xe, Cảnh báo",
    now.length === 24 && same(now.slice(-3), TAIL),
    `${now.length} cột`,
  );
  await flow.shot(page, "A", "pick", [[null, "Đọc ba cột đầu"]], {
    show: headCells(),
    caption: "Thứ tự mới",
  });

  const vat = page.locator("main thead th", { hasText: "Thuế GTGT" }).first();
  const vatFilter = vat.locator("button[data-active]");
  await vat.hover();
  await vatFilter.click();
  const yes = page
    .locator("[data-radix-popper-content-wrapper]")
    .getByText("Có VAT", { exact: true })
    .first();
  await yes.waitFor();
  await flow.shot(page, "A", "filter", [
    [vatFilter, "Bấm bộ lọc ở cột Thuế GTGT"],
    [yes, "Chọn Có VAT"],
  ]);
  const filtered = waitFilter((q) => q.includes("YES"));
  await yes.click();
  const apply = page.getByRole("button", { name: "Áp dụng" });
  if (await apply.count()) await apply.click();
  const url = new URL((await filtered).url());
  // Có VAT + Không VAT phải ra đủ số phiếu khi không lọc cột này
  const totalOf = async (columnFilters) => {
    if (columnFilters) url.searchParams.set("column_filters", columnFilters);
    else url.searchParams.delete("column_filters");
    const { body } = await call("GET", `${url.pathname}${url.search}`);
    return Number((body.data ?? body).pagination.total);
  };
  const [withVat, withoutVat, all] = await Promise.all(
    ['{"hasInvoice":["YES"]}', '{"hasInvoice":["NO"]}', null].map(totalOf),
  );
  const shown = page.locator("main").getByText(new RegExp(`/ ${withVat}$`));
  await shown.first().waitFor();
  check(
    "Lọc Có VAT ở vị trí mới: danh sách ra đúng số phiếu có thuế",
    withVat > 0 && withVat + withoutVat === all,
    `${withVat} có, ${withoutVat} không, ${all} tổng`,
  );
  await page.keyboard.press("Escape");

  for (const name of [/Tổng quan/, /Hiệu quả kinh doanh/]) {
    await pickView(name);
    const list = await headers();
    check(
      `${name.source}: thứ tự không đổi, khớp các cột nhận diện của Đối soát`,
      same(list.slice(0, 7), ["Trạng thái", ...IDENTITY]),
      list.join(", "),
    );
  }

  await open("oj", OJ, EMPTY);
  await pickView(/Đối soát/);
  const oj = await headers();
  check(
    "Tab Phiếu dịch vụ OJ: cùng thứ tự, không có cột HĐ Viettel",
    same(oj.slice(0, 9), LEAD) && !line(oj).includes("hđ viettel"),
    oj.join(", "),
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${WEB}/cases-garage?tab=cases`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator("main li, main article").first().waitFor();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check("Điện thoại: danh sách mở được, không tràn ngang", overflow <= 0);
  check("Không có lỗi JavaScript", errors.length === 0, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message);
  await flow.shotError(page);
} finally {
  await session.browser.close();
  for (const id of [MAIN, OJ]) {
    const old = before.find((x) => x.tableId === id);
    await writePrefs(id, {
      columns: old?.columns ?? EMPTY.columns,
      views: old?.views ?? EMPTY.views,
    });
  }
}
process.exit(await flow.finish());
