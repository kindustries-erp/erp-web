// Chụp trang lưu đồ của invoice-lines-v2.e2e.mjs. Bảng kê trả dữ liệu mẫu vì ai trong mạng Tailscale cũng mở được trang.
import { WEB } from "./file-attachments-helpers.mjs";
import { newSharpPage } from "./flow-page.mjs";

const VAT = 0.08;
const MINH_PHAT = ["Công ty TNHH Phụ tùng Minh Phát (mẫu)", "0100000001"];
const AN_KHANG = ["Công ty CP Vật tư An Khang (mẫu)", "0100000003"];
const month = new Date().toLocaleDateString("sv-SE").slice(0, 7);

const line = (
  i,
  day,
  no,
  [partner, taxCode],
  [itemCode, name, unit],
  qty,
  price,
) => ({
  id: `mau-${i}`,
  invoiceId: `mau-${no}`,
  invoiceNo: String(no),
  invoiceSeries: "C26MAU",
  invoiceDate: `${month}-${day}`,
  itemCode,
  description: name,
  unit,
  quantity: qty,
  unitPrice: price,
  discountAmount: 0,
  preVatAmount: qty * price,
  vatRate: "8%",
  vatAmount: qty * price * VAT,
  totalAmount: qty * price * (1 + VAT),
  lineKind: "NORMAL",
  isCounted: true,
  partner,
  taxCode,
  taxInvoiceStatus: 1,
  branchIds: [],
  branches: [],
});
const OIL = ["PT-LOCDAU", "Lọc dầu", "CÁI"];
const LINES = [
  line(1, "03", 214, AN_KHANG, OIL, 20, 85000),
  line(
    2,
    "03",
    214,
    AN_KHANG,
    ["PT-LOCGIO", "Lọc gió động cơ", "CÁI"],
    6,
    150000,
  ),
  line(3, "02", 207, MINH_PHAT, OIL, 10, 85000),
  line(
    4,
    "02",
    207,
    MINH_PHAT,
    ["PT-MAPHANH", "Má phanh trước", "BỘ"],
    2,
    640000,
  ),
  line(5, "01", 198, MINH_PHAT, OIL, 5, 90000),
];
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
const matching = (search) =>
  LINES.filter((l) =>
    l.description.toLowerCase().includes(search.toLowerCase()),
  );

const toItems = (rows) =>
  [...new Set(rows.map((row) => row.itemCode))].map((code) => {
    const own = rows.filter((row) => row.itemCode === code);
    return {
      id: code,
      itemCode: code,
      description: own[0].description,
      unit: own[0].unit,
      quantity: sum(own, "quantity"),
      averageUnitPrice: sum(own, "preVatAmount") / sum(own, "quantity"),
      preVatAmount: sum(own, "preVatAmount"),
      vatAmount: sum(own, "vatAmount"),
      totalAmount: sum(own, "totalAmount"),
      lineCount: own.length,
      invoiceDate: own[0].invoiceDate,
    };
  });

const useSampleData = (page) =>
  page.route(/\/api\/v2\/invoices\/lines(\/items)?\?/, (route) => {
    const url = new URL(route.request().url());
    const rows = matching(url.searchParams.get("search") ?? "");
    const items = url.pathname.endsWith("/items") ? toItems(rows) : rows;
    const keys = (url.searchParams.get("summary_keys") ?? "").split(",");
    const total = (key) =>
      key === "lineCount" ? rows.length : sum(rows, key) || 0;
    return route.fulfill({
      json: {
        items,
        pagination: {
          page: 1,
          pageSize: 20,
          total: items.length,
          totalPages: 1,
        },
        summaries: Object.fromEntries(
          keys.filter(Boolean).map((key) => [
            key,
            {
              total: total(key),
              pageSubtotal: total(key),
              cumulative: total(key),
            },
          ]),
        ),
        extraData: {
          excludedLines: { count: 0, invoiceCount: 0, totalAmount: 0 },
          unmatchedInvoices: 0,
        },
      },
    });
  });

export async function captureInvoiceLinesGuide({
  browser,
  page: loggedIn,
  flow,
}) {
  const page = await newSharpPage(browser, loggedIn);
  await page.setViewportSize({ width: 1440, height: 900 });
  const seen = (locator) => locator.locator("visible=true").first();
  const view = (name) => seen(page.getByRole("tab", { name, exact: true }));
  const row = (text) =>
    seen(page.locator("table tbody tr").filter({ hasText: text }));
  const search = () =>
    seen(
      page
        .getByRole("textbox", { name: /Tìm/ })
        .or(page.getByPlaceholder(/^Tìm (mã|số)/)),
    );
  try {
    await useSampleData(page);
    await page.goto(`${WEB}/invoices-finance?tab=in`, {
      waitUntil: "domcontentloaded",
    });
    await view("Theo mặt hàng").waitFor({ timeout: 60000 });
    const blur = await page.addStyleTag({
      content: "table tbody,table tfoot,[data-che]{filter:blur(8px)!important}",
    });
    await page.waitForTimeout(2500);
    // Tháng không có hóa đơn bị loại thì không có dòng này
    await page
      .getByText(/^Tổng đã loại/)
      .evaluateAll((nodes) =>
        nodes.forEach((node) => node.setAttribute("data-che", "")),
      );
    await flow.shot(page, "A", "switch", [
      [view("Theo mặt hàng"), "Bấm Theo mặt hàng"],
    ]);
    await view("Theo mặt hàng").click();
    await row("Lọc dầu").waitFor();
    await blur.evaluate((node) => node.remove());

    const period = seen(page.getByTestId("pinned-filter-periodDate"));
    await period.getByRole("button").first().click();
    const thisMonth = page
      .locator("[data-radix-popper-content-wrapper]")
      .last()
      .getByRole("button", {
        name: `Tháng ${new Date().getMonth() + 1}`,
        exact: true,
      });
    await thisMonth.waitFor();
    await flow.shot(page, "A", "period", [
      [period, "Bấm Kỳ"],
      [thisMonth, "Chọn tháng cần xem"],
    ]);
    await page.keyboard.press("Escape");

    await search().fill("lọc dầu");
    await row("Lọc gió").waitFor({ state: "detached" });
    await row("Lọc dầu")
      .getByText("3.240.000", { exact: true })
      .scrollIntoViewIfNeeded();
    await flow.shot(page, "A", "item", [
      [search(), "Gõ tên hàng"],
      [row("Lọc dầu").getByText("35", { exact: true }), "Đọc số lượng"],
      [
        row("Lọc dầu").getByText("3.240.000", { exact: true }),
        "Đọc thành tiền",
      ],
    ]);
    const itemText = await row("Lọc dầu").innerText();
    flow.check(
      "A",
      "Theo mặt hàng cộng đúng ví dụ: 35 cái, trước thuế 3.000.000",
      /\b35\b/.test(itemText) && itemText.includes("3.000.000"),
    );

    await view("Theo dòng hàng").click();
    await row("Lọc gió").waitFor();
    await search().fill("lọc dầu");
    await row("Lọc gió").waitFor({ state: "detached" });
    await flow.shot(page, "A", "lines", [
      [view("Theo dòng hàng"), "Bấm Theo dòng hàng"],
      [search(), "Gõ lại tên hàng"],
    ]);
    await flow.shot(page, "A", "open", [
      [
        row("207").getByText("Lọc dầu", { exact: true }),
        "Bấm vào dòng để mở hóa đơn",
      ],
      [
        seen(page.getByRole("button", { name: "Xuất Excel" })),
        "Hoặc bấm Xuất Excel",
      ],
    ]);
  } finally {
    await page.close();
  }
}
