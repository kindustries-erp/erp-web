// E2E nút lọc Kỳ của Sao kê & sổ quỹ, Hóa đơn và hai drawer đối soát (KINDU-6971), trên API thật.
// Số dòng và tổng tiền so với SQL đọc riêng. Chỉ đọc và tải file, không sửa chứng từ; cấu hình bảng của
// tài khoản thử được trả lại ở cuối. Chỉ demo/dev, KHÔNG production.
// Trả về trang lưu đồ e2e/.artifacts/period-filter-finance/index.html.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import { readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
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
import { FLOWS } from "./period-filter-finance.flows.mjs";
import { readBook } from "./reconciliation-workbook-helpers.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "period-filter-finance",
  title: "Chọn Kỳ ở Sao kê, Hóa đơn và file đối soát",
  web: WEB,
  flows: FLOWS,
  dataNote: "Chỉ xem và tải file, không sửa dữ liệu.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const PREFS = "/api/v2/table-preferences";
const CASHFLOW = "/api/v2/cashflow-vouchers-management";
const INVOICES = "/api/v2/invoices";
const ITEMS = "/api/v2/invoices/lines/items";
const BANK = "v2-cashflow-management-bank";
const TABLES = [
  BANK,
  "v2-cashflow-management-cash",
  "erp-invoices-table-IN",
  "finance-invoice-items-IN",
];
const EMPTY = {
  columns: { visibility: {}, order: [], sizing: {} },
  views: { customViews: [] },
};

const pad = (n) => String(n).padStart(2, "0");
const monthOf = (offset) => {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const key = `${first.getFullYear()}-${pad(first.getMonth() + 1)}`;
  return {
    from: `${key}-01`,
    to: `${key}-${last}`,
    year: first.getFullYear(),
    button: `Tháng ${first.getMonth() + 1}`,
    label: `Tháng ${pad(first.getMonth() + 1)}/${first.getFullYear()}`,
  };
};
const [NOW, LAST] = [monthOf(0), monthOf(-1)];

// ---------- Số đối chiếu, đọc thẳng DB ----------
const { Client } = createRequire(
  new URL("../../erp-api/package.json", import.meta.url),
)("pg");
const db = new Client({
  connectionString: readFileSync(
    new URL("../../erp-api/.env", import.meta.url),
    "utf8",
  )
    .match(/^DATABASE_URL=(.*)$/m)[1]
    .replace(/["']/g, "")
    .trim(),
});
await db.connect();
const dbName = (await db.query("SELECT current_database() AS name")).rows[0]
  .name;
if (/prod/i.test(dbName)) throw new Error("Không chạy trên DB production");
console.log(`DB đối chiếu: ${dbName}`);
const one = async (sql, args) => {
  const row = (await db.query(sql, args)).rows[0];
  return { count: Number(row.count), total: Number(row.total ?? 0) };
};
const cashSql = ({ from, to }) =>
  one(
    `SELECT count(*), sum(credit_amount - debit_amount) AS total FROM cashflow_vouchers_management
     WHERE NOT is_deleted AND source_type = 'BANK' AND trans_date BETWEEN $1 AND $2`,
    [from, to],
  );
// 4 = bị thay thế, 6 = đã hủy: có trong danh sách nhưng không cộng vào tổng
const invoiceSql = ({ from, to }, direction = "IN") =>
  one(
    `SELECT count(*), sum(total_amount) FILTER (WHERE COALESCE(tax_invoice_status, 0) NOT IN (4, 6)) AS total
     FROM finance_invoices WHERE NOT is_deleted AND direction = $3 AND invoice_date BETWEEN $1 AND $2`,
    [from, to, direction],
  );

const call = apiCall(await apiLogin(EMAIL));
const setPrefs = async (id, prefs) => {
  const r = await call("PATCH", `${PREFS}/${encodeURIComponent(id)}`, prefs);
  if (r.status >= 300) throw new Error(`Lưu cấu hình ${id}: ${r.status}`);
};
const prefs = (await call("GET", PREFS)).body;
const all = (prefs?.data ?? prefs).items ?? [];
const saved = TABLES.map((id) => all.find((x) => x.tableId === id));
const session = await openBrowser({ email: EMAIL });
const errors = [];
let page;
let part = "A";
const check = (label, ok, detail) => flow.check(part, label, ok, detail);

const seen = (locator) => locator.locator("visible=true").first();
const pinned = (key) => seen(page.getByTestId(`pinned-filter-${key}`));
const pop = () => page.locator("[data-radix-popper-content-wrapper]").last();
const mask = () =>
  page.addStyleTag({
    content: `main tbody td:nth-child(n+3), main tfoot td, main li, main [class*="xcluded"] { filter: blur(6px) !important; }`,
  });
/** Làm một thao tác rồi trả về lần tải danh sách do thao tác đó gọi. */
const listAfter = async (path, act, accept = () => true) => {
  const wait = page.waitForResponse((r) => {
    const url = new URL(r.url());
    return (
      r.request().method() === "GET" &&
      url.pathname === path &&
      accept(url.searchParams)
    );
  });
  const [res] = await Promise.all([wait, act()]);
  const body = await res.json();
  const data = body.data ?? body;
  const params = new URL(res.url()).searchParams;
  return {
    status: res.status(),
    ranges: JSON.parse(params.get("date_ranges") ?? "{}"),
    params,
    count: data.pagination?.total,
    sum: (key) => Number(data.summaries?.[key]?.total ?? NaN),
  };
};
const goto = (url) => () =>
  page.goto(`${WEB}${url}`, { waitUntil: "domcontentloaded" });
const isMonth = (ranges, month) =>
  ranges.periodDate?.from === month.from &&
  ranges.periodDate?.to === month.to &&
  Object.keys(ranges).length === 1;
const inMonth = (month) => (q) =>
  (q.get("date_ranges") ?? "").includes(month.from);
const near = (a, b) => Math.abs(a - b) < 1;
/** Mở popup Kỳ và lùi năm nếu tháng trước thuộc năm trước. */
const openMonths = async (trigger, month) => {
  await trigger.click();
  await pop().getByText(String(NOW.year), { exact: true }).waitFor();
  if (month.year !== NOW.year)
    await pop().getByRole("button", { name: "Năm trước" }).click();
  return pop().getByRole("button", { name: month.button, exact: true });
};
const download = async (path, button) => {
  const request = page.waitForRequest(
    (r) => r.method() === "POST" && new URL(r.url()).pathname === path,
  );
  const [file, sent] = await Promise.all([
    page.waitForEvent("download", { timeout: 60000 }),
    request,
    button.click(),
  ]);
  const target = `${SHOTS}period-filter-finance-tai-ve.xlsx`;
  await file.saveAs(target);
  const wb = await readBook(target);
  rmSync(target);
  return { wb, sent: sent.postDataJSON(), name: file.suggestedFilename() };
};
const iso = (value) =>
  value instanceof Date
    ? value.toISOString().slice(0, 10)
    : String(value ?? "").slice(0, 10);
/** Các hàng dữ liệu có ngày ở cột 2: mã chứng từ và ngày. */
const dated = (wb, sheet) => {
  const out = new Map();
  wb.getWorksheet(sheet).eachRow((row) => {
    const day = iso(row.getCell(2).value);
    if (/^\d{4}-\d\d-\d\d$/.test(day))
      out.set(String(row.getCell(1).value), day);
  });
  return out;
};
const within = (rows, { from, to }) =>
  [...rows.values()].every((day) => day >= from && day <= to);

try {
  for (const id of TABLES) await setPrefs(id, EMPTY);
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(25000);
  page.on("pageerror", (e) => errors.push(e.message));

  // ---------- A. Sao kê ----------
  const cashNow = await cashSql(NOW);
  const cashLast = await cashSql(LAST);
  let res = await listAfter(CASHFLOW, goto("/cashflow-management?tab=bank"));
  await pinned("periodDate").waitFor();
  await seen(page.locator("main tbody tr td:nth-child(3)")).waitFor();
  await mask();
  check(
    "Mở Sao kê: Kỳ là tháng này",
    isMonth(res.ranges, NOW) &&
      (await pinned("periodDate").innerText()).includes(NOW.label),
    JSON.stringify(res.ranges),
  );
  check(
    "Tháng này: số dòng và dòng tổng bằng số đọc riêng từ dữ liệu",
    res.count === cashNow.count && near(res.sum("signedAmount"), cashNow.total),
    `${res.count} và ${cashNow.count} dòng`,
  );
  await flow.shot(
    page,
    "A",
    "open",
    [
      [
        seen(page.getByRole("tab", { name: /Sao kê ngân hàng/ })),
        "Bấm tab Sao kê ngân hàng",
      ],
    ],
    { show: [pinned("periodDate")] },
  );
  const lastButton = await openMonths(
    pinned("periodDate").getByRole("button").first(),
    LAST,
  );
  await flow.shot(page, "A", "month", [
    [pinned("periodDate"), "Bấm Kỳ"],
    [lastButton, `Chọn ${LAST.button}`],
  ]);
  res = await listAfter(CASHFLOW, () => lastButton.click(), inMonth(LAST));
  check(
    "Tháng trước: số dòng và dòng tổng bằng số đọc riêng từ dữ liệu",
    isMonth(res.ranges, LAST) &&
      res.count === cashLast.count &&
      near(res.sum("signedAmount"), cashLast.total),
    `${res.count} và ${cashLast.count} dòng`,
  );
  res = await listAfter(CASHFLOW, () =>
    page.reload({ waitUntil: "domcontentloaded" }),
  );
  check("Tải lại trang: giữ tháng đã chọn", isMonth(res.ranges, LAST));
  await seen(page.locator("main tbody tr td:nth-child(3)")).waitFor();
  await mask();
  const clear = pinned("periodDate").getByRole("button", {
    name: /^Gỡ bộ lọc/,
  });
  await flow.shot(page, "A", "all", [[clear, "Bấm x trên Kỳ"]]);
  res = await listAfter(
    CASHFLOW,
    () => clear.click(),
    (q) => !q.get("date_ranges") || q.get("date_ranges") === "{}",
  );
  check(
    "Bấm x: hiện mọi tháng",
    res.count > cashNow.count,
    `${res.count} dòng`,
  );

  res = await listAfter(
    CASHFLOW,
    goto(
      `/cashflow-management?tab=bank&bank.dr=transDate:${LAST.from},${LAST.to}`,
    ),
  );
  check(
    "Link có sẵn khoảng ngày: giữ nguyên, không thêm Kỳ, cùng kết quả với Kỳ tháng đó",
    !res.ranges.periodDate &&
      res.ranges.transDate?.from === LAST.from &&
      res.count === cashLast.count,
    JSON.stringify(res.ranges),
  );
  check(
    "Lọc khoảng ngày thì bộ lọc Ngày hiện trên hàng dù chưa ghim",
    await pinned("transDate").isVisible(),
  );
  const accounts = (await call("GET", `${CASHFLOW}/bank-accounts`)).body;
  const accountId = (accounts.data ?? accounts)[0].id;
  res = await listAfter(
    CASHFLOW,
    goto(`/cashflow-management?tab=bank&bankAccount=${accountId}`),
  );
  check(
    "Link chọn sẵn tài khoản: đúng tài khoản và vẫn lọc tháng này",
    res.params.get("bankAccountId") === accountId && isMonth(res.ranges, NOW),
  );
  res = await listAfter(
    CASHFLOW,
    goto("/cashflow-management?tab=cash"),
    (q) => q.get("sourceType") === "CASH",
  );
  check("Sổ quỹ cũng mở ở tháng này", isMonth(res.ranges, NOW));

  // ---------- B. Hóa đơn ----------
  part = "B";
  const invNow = await invoiceSql(NOW);
  const invLast = await invoiceSql(LAST);
  const outNow = await invoiceSql(NOW, "OUT");
  res = await listAfter(INVOICES, goto("/invoices-finance?tab=in"));
  await seen(page.locator("main tbody tr td:nth-child(3)")).waitFor();
  await mask();
  check(
    "Mở Hóa đơn mua vào: tháng này, số dòng và tổng tiền bằng số đọc riêng",
    isMonth(res.ranges, NOW) &&
      res.count === invNow.count &&
      near(res.sum("totalAmount"), invNow.total),
    `${res.count} và ${invNow.count} hóa đơn`,
  );
  const invoiceMonth = await openMonths(
    pinned("periodDate").getByRole("button").first(),
    LAST,
  );
  await flow.shot(page, "B", "month", [
    [pinned("periodDate"), "Bấm Kỳ"],
    [invoiceMonth, `Chọn ${LAST.button}`],
  ]);
  res = await listAfter(INVOICES, () => invoiceMonth.click(), inMonth(LAST));
  check(
    "Tháng trước: số hóa đơn và tổng tiền bằng số đọc riêng",
    res.count === invLast.count && near(res.sum("totalAmount"), invLast.total),
    `${res.count} và ${invLast.count} hóa đơn`,
  );
  const items = seen(
    page.getByRole("tab", { name: "Theo mặt hàng", exact: true }),
  );
  res = await listAfter(ITEMS, () => items.click());
  const lines = (
    await call(
      "GET",
      `/api/v2/invoices/lines?${new URLSearchParams({
        direction: "IN",
        pageSize: "1",
        summary_keys: "totalAmount",
        date_ranges: JSON.stringify({
          invoiceDate: { from: NOW.from, to: NOW.to },
        }),
      })}`,
    )
  ).body;
  check(
    "Theo mặt hàng: mở ở tháng này, tổng tiền bằng tổng các dòng hàng có ngày lập trong tháng",
    isMonth(res.ranges, NOW) &&
      near(
        res.sum("totalAmount"),
        Number((lines.data ?? lines).summaries.totalAmount.total),
      ),
    `${res.count} mặt hàng`,
  );
  await seen(page.locator("main tbody tr td:nth-child(3)")).waitFor();
  await flow.shot(page, "B", "items", [[items, "Bấm Theo mặt hàng"]]);
  res = await listAfter(
    INVOICES,
    goto("/invoices-finance?tab=out"),
    (q) => q.get("direction") === "OUT",
  );
  check(
    "Hóa đơn bán ra: mở ở tháng này, đủ số hóa đơn",
    isMonth(res.ranges, NOW) && res.count === outNow.count,
    `${res.count} và ${outNow.count} hóa đơn`,
  );

  // ---------- C. Hai drawer ----------
  part = "C";
  const excel = () => page.getByRole("button", { name: "Tải file Excel" });
  await goto("/cashflow-garage")();
  await page.getByTestId("garage-cashflow-create-menu").click();
  await page
    .getByRole("button", { name: "Đối soát thu chi & hóa đơn" })
    .last()
    .click();
  const month = page.getByRole("button", { name: /^Kỳ: Tháng/ });
  await month.waitFor();
  await page.addStyleTag({
    content:
      "main tbody td, main tfoot td, main li, main [data-testid*=kpi], main [data-testid*=summary], main canvas, main svg text, main h2, main h3 { filter: blur(7px) !important; }",
  });
  check(
    "Đối soát phiếu dịch vụ: chọn sẵn Theo tháng, tháng này",
    (await month.getAttribute("aria-label"))?.includes(NOW.label) ||
      (await month.innerText()).includes(NOW.label),
  );
  const drawerMonth = await openMonths(month, LAST);
  await flow.shot(page, "C", "garage", [
    [month, "Bấm ô tháng"],
    [drawerMonth, `Chọn ${LAST.button}`],
  ]);
  await drawerMonth.click();
  await page.getByText(/^File lấy dữ liệu từ/).waitFor();
  await flow.shot(page, "C", "garage", [[excel(), "Bấm Tải file Excel"]]);
  const garage = await download(
    "/api/v2/cashflow-garage/reconciliation/export",
    excel(),
  );
  const [bankRows, inRows] = [
    dated(garage.wb, "Sao kê"),
    dated(garage.wb, "HĐ đầu vào"),
  ];
  check(
    "File đối soát phiếu dịch vụ: đúng trọn tháng, đủ sao kê và hóa đơn mua vào của tháng",
    garage.sent.dateFrom === LAST.from &&
      garage.sent.dateTo === LAST.to &&
      within(bankRows, LAST) &&
      within(inRows, LAST) &&
      inRows.size === invLast.count &&
      bankRows.size >= cashLast.count,
    `${garage.name}: ${bankRows.size} sao kê, ${inRows.size} hóa đơn vào`,
  );

  await goto("/cashflow-management?tab=bank")();
  await pinned("periodDate").waitFor();
  await page.getByTestId("cashflow-actions-menu").click();
  await page.getByRole("button", { name: "Đối chiếu" }).last().click();
  const custom = page.getByRole("tab", { name: "Tùy chỉnh" });
  await custom.waitFor();
  await mask();
  await flow.shot(page, "C", "custom", [[custom, "Bấm Tùy chỉnh"]]);
  await custom.click();
  const range = page.getByRole("button", { name: "Khoảng ngày" });
  const text = (day) => day.split("-").reverse().join("/");
  check(
    "Đối chiếu sao kê, Tùy chỉnh: điền sẵn khoảng của tháng đang chọn",
    (await range.innerText()).includes(`${text(NOW.from)} đến ${text(NOW.to)}`),
  );
  await range.click();
  const day = (n) =>
    page
      .locator("[data-v2-date-panel]")
      .locator("button")
      .filter({ hasText: new RegExp(`^${n}$`) })
      .first();
  await day(15).waitFor();
  await flow.shot(page, "C", "custom", [
    [range, "Bấm ô khoảng ngày"],
    [day(15), "Chọn ngày cuối, ở đây là ngày 15"],
  ]);
  await day(15).click();
  const half = { from: NOW.from, to: `${NOW.from.slice(0, 8)}15` };
  await page
    .getByText(`File lấy dữ liệu từ ${text(half.from)} đến ${text(half.to)}`)
    .waitFor();
  const finance = await download(
    "/api/v2/netoff-flow-finance/reconciliation/export",
    excel(),
  );
  const rows = dated(finance.wb, "Đối chiếu");
  const halfSql = await cashSql(half);
  check(
    "File đối chiếu sao kê: chỉ có giao dịch trong khoảng ngày, đủ số giao dịch",
    finance.sent.dateFrom === half.from &&
      finance.sent.dateTo === half.to &&
      within(rows, half) &&
      rows.size === halfSql.count,
    `${rows.size} và ${halfSql.count} giao dịch`,
  );

  // ---------- Điện thoại ----------
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [where, url] of [
    ["A", "/cashflow-management?tab=bank"],
    ["B", "/invoices-finance?tab=in"],
  ]) {
    part = where;
    await goto(url)();
    await pinned("periodDate").waitFor();
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    check(
      "Điện thoại: có nút Kỳ tháng này, trang không tràn ngang",
      (await pinned("periodDate").innerText()).includes(NOW.label) && over <= 0,
      `tràn ${over}px`,
    );
  }
  part = "C";
  await goto("/cashflow-garage")();
  await page.getByTestId("garage-cashflow-create-menu").click();
  await page
    .getByRole("button", { name: "Đối soát thu chi & hóa đơn" })
    .last()
    .click();
  await month.waitFor();
  await page.waitForTimeout(600);
  const boxes = await Promise.all(
    [page.getByRole("tab", { name: "Tùy chỉnh" }), month, excel()].map((x) =>
      x.boundingBox(),
    ),
  );
  check(
    "Điện thoại: hai nút, ô tháng và nút tải xếp dọc, không đè nhau",
    boxes.every((b) => b.x >= 0 && b.x + b.width <= 390) &&
      boxes.every((b, i) => !i || b.y >= boxes[i - 1].y + boxes[i - 1].height),
  );
  part = "A";
  check("Không có lỗi JavaScript", errors.length === 0, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message);
  await flow.shotError(page);
} finally {
  await session.browser.close();
  await db.end();
  for (const [i, id] of TABLES.entries())
    await setPrefs(id, {
      columns: saved[i]?.columns ?? EMPTY.columns,
      views: saved[i]?.views ?? EMPTY.views,
    });
}
process.exit(await flow.finish());
