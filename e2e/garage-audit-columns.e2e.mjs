// E2E chế độ xem Đối soát ở Phiếu dịch vụ garage (KINDU-6850, KINDU-6857): thứ tự cột, ô phải thu và phải trả
// hiện tổng và còn lại, dòng tổng, lọc tình trạng. Kiểm trên phiếu thật nhưng không sửa phiếu nào; ảnh dùng số
// liệu ví dụ (`sampleCases`). Cấu hình bảng của tài khoản thử được trả lại ở cuối. Trả về trang lưu đồ e2e/.artifacts/garage-audit-columns/index.html.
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
import { sampleCases, sampleOptions } from "./garage-audit-columns.sample.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-audit-columns",
  title: "Đối soát: tổng, còn lại và lọc tình trạng",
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
/** Mặc định của KINDU-6850: Thuế GTGT, Số hóa đơn ngay sau Trạng thái. */
const ORDER_6850 = [
  ..."statusName hasInvoice invoiceNumbers caseCode caseDate licensePlate vehicleModelName completedAt customer".split(
    " ",
  ),
  ..."customerReceivableAmount insurerReceivableAmount totalAmountWithTax outstandingAmount overCollectedAmount".split(
    " ",
  ),
  ..."payablePartsAmount payableOutsourceAmount payableCommissionAmount payableOtherAmount costProgress".split(
    " ",
  ),
  ..."remainingPayable overPaidAmount einvoices vehicleBrandName dataWarnings".split(
    " ",
  ),
].filter((key) => OLD_ORDER.includes(key));
const REST_6850 =
  "periodDate voucherCustomerName classification exclusionRules chassisNumber manufactureYear payerName branchName createdAt updatedAt partsAmount serviceAmount discountAmount preTaxAmount vatAmount revenue cost profit margin".split(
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
const LEAD = [
  "Trạng thái",
  ...IDENTITY,
  "Thuế GTGT",
  "Số hóa đơn",
  "Phải thu KH",
];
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
}
/** Bốn cột tiền có hai dòng: khóa cột, khóa lọc tình trạng, trường của API. */
const MONEY = [
  {
    key: "customerReceivableAmount",
    label: "Phải thu KH",
    status: "customerReceivableStatus",
    total: "customerReceivableAmount",
    balance: "customerOutstandingAmount",
    settled: "Đã thu đủ",
  },
  {
    key: "insurerReceivableAmount",
    label: "Phải thu BH",
    status: "insurerReceivableStatus",
    total: "insurerReceivableAmount",
    balance: "insurerOutstandingAmount",
    settled: "Đã thu đủ",
  },
  {
    key: "totalAmountWithTax",
    label: "Tổng phải thu",
    status: "receivableStatus",
    total: "totalAmountWithTax",
    balance: "outstandingAmount",
    settled: "Đã thu đủ",
  },
  {
    key: "costProgress",
    label: "Tổng phải trả",
    status: "payableStatus",
    total: "payableAmount",
    balance: "remainingPayable",
    settled: "Đã trả đủ",
  },
];
/** Ô làm tròn đồng, dòng tổng giữ hai số lẻ. */
const vnd = (n, digits = 0) =>
  n.toLocaleString("vi-VN", { maximumFractionDigits: digits });
const flat = (text) => text.replace(/\s+/g, " ").trim();
const expectedCell = (item, col) => {
  const [total, balance] = [item[col.total], item[col.balance] ?? null];
  if (!total) return null;
  const second =
    balance === null
      ? "Chưa hoàn thành"
      : balance <= 0
        ? col.settled
        : `Còn ${vnd(balance)}`;
  return [vnd(total), second];
};
const header = (key) => page.locator(`main th[data-column="${key}"]`).first();
/** Chữ của một cột ở mọi dòng đang hiện. */
const columnTexts = async (key) => {
  const index = await header(key).evaluate((th) => th.cellIndex);
  const cells = page.locator(`main tbody tr td:nth-child(${index + 1})`);
  return (await cells.allInnerTexts()).map(flat);
};
const isList = (r) =>
  r.request().method() === "GET" &&
  new URL(r.url()).pathname === "/api/v2/cases-garage";
/** Mở ô lọc của cột rồi mở danh sách tình trạng. */
async function openStatus(col) {
  await header(col.key).scrollIntoViewIfNeeded();
  await header(col.key).hover();
  const trigger = page
    .getByRole("button", { name: `Lọc cột ${col.label}`, exact: true })
    .locator("visible=true")
    .first();
  await trigger.click();
  const menu = page.getByRole("button", {
    name: col.status === "payableStatus" ? "Tình trạng chi" : "Tình trạng thu",
  });
  await menu.click();
  return { trigger, menu };
}
const viewButton = () => page.getByRole("button", { name: "Chế độ xem" });
const viewOption = (name) => page.getByRole("option", { name }).first();
async function pickView(name) {
  await viewButton().click();
  await viewOption(name).click();
  await page.waitForTimeout(400);
}
try {
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${WEB}/cases-garage?tab=cases`, {
    waitUntil: "domcontentloaded",
  });

  const withoutModel = LEAD.filter((label) => label !== "Dòng xe");
  for (const [name, order] of [
    ["trước 30/12", OLD_ORDER],
    ["KINDU-6850", [...ORDER_6850, ...REST_6850]],
  ]) {
    await open("cases", MAIN, audit(order, ["vehicleModelName"]));
    const moved = await headers();
    check(
      `Bảng để Đối soát theo thứ tự ${name}, chưa tự kéo cột: tự nhận bố cục mới, cột Dòng xe đã ẩn vẫn ẩn`,
      same(moved.slice(0, withoutModel.length), withoutModel) &&
        !/dòng xe|còn phải/.test(line(moved)),
      moved.join(", "),
    );
  }

  const dragged = [OLD_ORDER[1], OLD_ORDER[0], ...OLD_ORDER.slice(2)];
  await open("cases", MAIN, audit(dragged));
  const kept = await headers();
  check(
    "Bảng đã tự kéo cột: giữ nguyên bố cục của người dùng",
    same(kept.slice(0, 3), ["Số chứng từ", "Ngày tiếp nhận", "Biển số xe"]) &&
      line(kept).includes("còn phải thu"),
    kept.join(", "),
  );

  const loaded = page.waitForResponse(isList, { timeout: 20000 });
  await page.reload({ waitUntil: "domcontentloaded" });
  const list = await (await loaded).json();
  const { items, summaries } = list.data ?? list;
  await page.locator("main tbody tr").nth(1).waitFor();
  await pickView(/Đối soát/);
  const now = await headers();
  check(
    "Chọn Đối soát: cột nhận diện, Thuế GTGT, Số hóa đơn, rồi Phải thu KH",
    same(now.slice(0, LEAD.length), LEAD),
    now.join(", "),
  );
  check(
    "Không còn cột Còn phải thu, Còn phải trả; cuối bảng là HĐ Viettel, Hãng xe, Cảnh báo",
    now.length === 22 &&
      !line(now).includes("còn phải") &&
      same(now.slice(-3), TAIL),
    `${now.length} cột`,
  );
  for (const col of MONEY) {
    const texts = await columnTexts(col.key);
    const wrong = items.filter((item, i) => {
      const parts = expectedCell(item, col);
      return parts
        ? !parts.every((part) => texts[i]?.includes(part))
        : texts[i] !== "—";
    });
    check(
      `Ô ${col.label}: tổng và còn lại đúng số của API`,
      items.length > 0 && wrong.length === 0,
      `${items.length} dòng, ${wrong.length} dòng lệch`,
    );
    const index = await header(col.key).evaluate((th) => th.cellIndex);
    const foot = flat(
      await page.locator("main tfoot td").nth(index).innerText(),
    );
    const sub = summaries[col.balance]?.pageSubtotal;
    check(
      `Dòng tổng ${col.label}: có số còn lại đúng số của API`,
      typeof sub === "number" && foot.includes(`Còn ${vnd(sub, 2)}`),
      foot,
    );
  }

  const cases = [
    [MONEY[0], ["Chưa thu", "Thu một phần"], ["UNPAID", "PARTIAL"], /Còn /],
    [MONEY[1], ["Đã thu đủ"], ["PAID"], /Đã thu đủ/],
    [MONEY[2], ["Chưa hoàn thành"], ["NOT_COMPLETED"], /Chưa hoàn thành/],
    [MONEY[3], ["Trả một phần"], ["PARTIAL"], /Còn /],
  ];
  for (const [col, labels, values, pattern] of cases) {
    const { menu } = await openStatus(col);
    const answer = page.waitForResponse(
      (r) =>
        isList(r) &&
        JSON.stringify(
          JSON.parse(
            new URL(r.url()).searchParams.get("column_filters") ?? "{}",
          )[col.status] ?? [],
        ) === JSON.stringify(values),
      { timeout: 20000 },
    );
    for (const label of labels) {
      await page.getByRole("checkbox", { name: label, exact: true }).click();
      await page.waitForTimeout(500);
    }
    const body = await (await answer).json();
    const { pagination } = body.data ?? body;
    await page.waitForTimeout(500);
    const texts = await columnTexts(col.key);
    check(
      `Lọc ${col.label} theo ${labels.join(" và ")}: mọi dòng đều đúng tình trạng`,
      pagination.total > 0 && texts.every((text) => pattern.test(text)),
      `${pagination.total} phiếu`,
    );
    await menu.press("Escape");
    await page.keyboard.press("Escape");
    await page.goto(`${WEB}/cases-garage?tab=cases`, {
      waitUntil: "domcontentloaded",
    });
    await page.locator("main tbody tr").nth(1).waitFor();
  }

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
    same(oj.slice(0, LEAD.length), LEAD) && !line(oj).includes("hđ viettel"),
    oj.join(", "),
  );

  // Ảnh cho trang: số liệu ví dụ, không có dữ liệu của khách.
  await page.route(/\/api\/v2\/cases-garage\?/, sampleCases);
  await page.route(/\/api\/v2\/cases-garage\/column-options/, sampleOptions);
  await open("cases", MAIN, audit(dragged));
  const reveal = (key) =>
    header(key).evaluate((th) =>
      th.scrollIntoView({ inline: "start", block: "nearest" }),
    );
  await reveal("customerReceivableAmount");
  await flow.shot(
    page,
    "A",
    "old",
    [[header("outstandingAmount"), "Dò số còn lại ở cột riêng"]],
    {
      show: [header("customerReceivableAmount"), header("overCollectedAmount")],
    },
  );
  await viewButton().click();
  await flow.shot(page, "A", "pick", [
    [viewButton(), "Bấm Chế độ xem"],
    [viewOption(/Đối soát/), "Chọn Đối soát"],
  ]);
  await viewOption(/Đối soát/).click();
  await page.waitForTimeout(400);
  await reveal("hasInvoice");
  await flow.shot(
    page,
    "A",
    "read",
    [
      [header("hasInvoice"), "Xem thuế và số hóa đơn"],
      [header("customerReceivableAmount"), "Xem khách còn nợ bao nhiêu"],
      [header("insurerReceivableAmount"), "Xem bảo hiểm còn nợ bao nhiêu"],
    ],
    {
      show: [
        header("hasInvoice"),
        header("totalAmountWithTax"),
        page.locator("main tfoot td").nth(9),
      ],
    },
  );
  await reveal("payablePartsAmount");
  await flow.shot(
    page,
    "A",
    "read",
    [[header("costProgress"), "Xem còn phải trả bao nhiêu"]],
    { show: [header("payablePartsAmount"), header("overPaidAmount")] },
  );
  await reveal("hasInvoice");
  const { trigger } = await openStatus(MONEY[0]);
  const partial = page.getByRole("checkbox", {
    name: "Thu một phần",
    exact: true,
  });
  await flow.shot(page, "A", "filter", [
    [trigger, "Bấm bộ lọc ở cột Phải thu KH"],
    [partial, "Chọn tình trạng, được chọn nhiều mục"],
  ]);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.unroute(/\/api\/v2\/cases-garage\?/);
  await page.unroute(/\/api\/v2\/cases-garage\/column-options/);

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
