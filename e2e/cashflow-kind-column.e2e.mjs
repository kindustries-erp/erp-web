// E2E cột Loại (Thu / Chi) ở Sao kê & sổ quỹ và vị trí cột Loại ở Thu chi garage (KINDU-6984), trên API thật.
// Số dòng và tổng so với SQL đọc riêng. Không sửa chứng từ; cấu hình bảng của tài khoản thử được trả lại ở cuối.
// Chỉ demo/dev, KHÔNG production. Không chạy song song với script khác ghi cấu hình cùng bảng.
// Trả về trang lưu đồ e2e/.artifacts/cashflow-kind-column/index.html.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import { readFileSync } from "node:fs";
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
import { FLOWS } from "./cashflow-kind-column.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "cashflow-kind-column",
  title: "Cột Loại ở Sao kê, Sổ quỹ và Thu chi garage",
  web: WEB,
  flows: FLOWS,
  dataNote: "Chỉ xem, không sửa dữ liệu.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const PREFS = "/api/v2/table-preferences";
const CASHFLOW = "/api/v2/cashflow-vouchers-management";
const VOUCHERS = "/api/v2/cashflow-garage/vouchers";
const BANK = "v2-cashflow-management-bank";
const TABLES = [
  BANK,
  "v2-cashflow-management-cash",
  "erp-cashflow-vouchers-garage-table",
];
const EMPTY = {
  columns: { visibility: {}, order: [], sizing: {} },
  views: { customViews: [] },
};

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
const now = new Date();
const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
const statementSql = async (type) => {
  const { rows } = await db.query(
    `SELECT count(*), sum(credit_amount - debit_amount) FILTER (WHERE status <> 'CANCELLED') AS total
     FROM cashflow_vouchers_management WHERE NOT is_deleted AND source_type = 'BANK' AND voucher_type = $1
       AND trans_date >= $2::date AND trans_date < $2::date + interval '1 month'`,
    [type, month],
  );
  return { count: Number(rows[0].count), total: Number(rows[0].total ?? 0) };
};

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

const pop = () => page.locator("[data-radix-popper-content-wrapper]").last();
/** Tiêu đề cột dữ liệu theo thứ tự đang hiện, bỏ ô chọn và STT. */
const headers = async () =>
  (await page.locator("main thead th").allInnerTexts())
    .map((x) => x.trim().toLowerCase())
    .filter((x) => x && x !== "#");
const starts = (list, want) => want.every((x, i) => list[i] === x);
/** Chữ của một cột trên các dòng đang hiện; `nth` là vị trí ô trong dòng, tính từ 1. */
const cells = async (nth) =>
  (
    await page.locator(`main tbody tr td:nth-child(${nth})`).allInnerTexts()
  ).map((x) => x.trim());
/** Cột 1 là ô chọn, cột 2 là STT; chỉ để rõ các cột đầu cần xem. */
const mask = (from) =>
  page.addStyleTag({
    content: `main tbody td:nth-child(n+${from}), main tfoot td, main [class*="xcluded"] { filter: blur(6px) !important; }`,
  });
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
  return {
    status: res.status(),
    items: data.items ?? [],
    count: data.pagination?.total,
    total: Number(data.summaries?.signedAmount?.total ?? NaN),
  };
};
const goto = (url) => () =>
  page.goto(`${WEB}${url}`, { waitUntil: "domcontentloaded" });
const kindFilter = () =>
  page.locator('thead button[aria-label="Lọc cột Loại"]');
const filterBy = (value) => (q) =>
  (q.get("column_filters") ?? "").includes(value);
const pickKind = async (label, value) => {
  if (!(await pop().isVisible())) await kindFilter().click();
  await pop().getByText(label, { exact: true }).first().click();
  return listAfter(
    CASHFLOW,
    () => pop().getByRole("button", { name: "Áp dụng" }).click(),
    filterBy(value),
  );
};
const viewButton = () =>
  page.getByRole("button", { name: "Chế độ xem", exact: true });

try {
  for (const id of TABLES) await setPrefs(id, EMPTY);
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));

  // ---------- A. Sao kê, Sổ quỹ ----------
  const [receipts, payments] = [
    await statementSql("RECEIPT"),
    await statementSql("PAYMENT"),
  ];
  let res = await listAfter(CASHFLOW, goto("/cashflow-management?tab=bank"));
  await page.locator("main tbody tr td:nth-child(4)").first().waitFor();
  await mask(5);
  check(
    "Mở Sao kê: Loại đứng đầu, rồi tới Ngày",
    starts(await headers(), ["loại", "ngày"]),
    (await headers()).slice(0, 4).join(", "),
  );
  const both = res.count;
  const kinds = await cells(3);
  check(
    "Mỗi dòng ghi Thu hoặc Chi, khớp với giao dịch",
    kinds.length > 0 &&
      kinds.every(
        (x, i) =>
          x === (res.items[i]?.voucherType === "PAYMENT" ? "Chi" : "Thu"),
      ),
    `${kinds.length} dòng`,
  );
  check(
    "Hàng bộ lọc vẫn là Kỳ, Mục đích, Cấn trừ",
    (
      await page
        .locator('[data-testid^="pinned-filter-"]')
        .evaluateAll((els) => els.map((e) => e.dataset.testid.slice(14)))
    ).join() === "periodDate,cashflowPurpose,netoffStatus",
  );
  await flow.shot(page, "A", "open", [
    [
      page.getByRole("tab", { name: /Sao kê ngân hàng/ }).first(),
      "Bấm tab Sao kê ngân hàng",
    ],
  ]);
  await kindFilter().click();
  await pop().getByText("Chi", { exact: true }).first().waitFor();
  check(
    "Bộ lọc Loại chỉ có Thu và Chi",
    (await pop().getByText("Thu", { exact: true }).count()) > 0 &&
      (await pop()
        .getByText(/^Dự (thu|chi)$/)
        .count()) === 0,
  );
  await flow.shot(page, "A", "filter", [
    [kindFilter(), "Bấm tiêu đề cột Loại"],
    [pop().getByText("Chi", { exact: true }).first(), "Chọn Chi"],
    [pop().getByRole("button", { name: "Áp dụng" }), "Bấm Áp dụng"],
  ]);
  res = await pickKind("Chi", "PAYMENT");
  check(
    "Lọc Chi: số dòng và tổng bằng số đọc riêng từ dữ liệu",
    res.count === payments.count && Math.abs(res.total - payments.total) < 1,
    `${res.count} và ${payments.count} dòng`,
  );
  await page.waitForTimeout(600);
  await flow.shot(page, "A", "paid", [[kindFilter(), "Loại đang lọc Chi"]]);
  await goto("/cashflow-management?tab=bank")();
  await page.locator("main tbody tr td:nth-child(4)").first().waitFor();
  // Bộ lọc nằm trên địa chỉ trang, mở lại địa chỉ gốc là hết lọc
  await mask(5);
  res = await pickKind("Thu", "RECEIPT");
  check(
    "Lọc Thu: số dòng và tổng bằng số đọc riêng từ dữ liệu",
    res.count === receipts.count && Math.abs(res.total - receipts.total) < 1,
    `${res.count} và ${receipts.count} dòng`,
  );
  check(
    "Số dòng Thu cộng Chi bằng lúc chưa lọc",
    receipts.count + payments.count === both,
    `${receipts.count} + ${payments.count} = ${both}`,
  );
  for (const name of ["Đối soát hóa đơn", "Tất cả cột"]) {
    await viewButton().click();
    await pop().getByText(name, { exact: true }).click();
    await pop().waitFor({ state: "hidden" });
    check(
      `Chế độ ${name}: Loại đứng đầu`,
      starts(await headers(), ["loại", "ngày"]),
    );
  }
  const cash = await listAfter(
    CASHFLOW,
    goto("/cashflow-management?tab=cash"),
    (q) => q.get("sourceType") === "CASH",
  );
  await page.locator("main thead th").nth(3).waitFor();
  check(
    "Sổ quỹ: Loại, Ngày, Sổ quỹ",
    cash.status === 200 && starts(await headers(), ["loại", "ngày", "sổ quỹ"]),
    (await headers()).slice(0, 3).join(", "),
  );
  const cashPaid = await call(
    "GET",
    `${CASHFLOW}?sourceType=CASH&pageSize=1&column_filters=${encodeURIComponent(JSON.stringify({ voucherType: ["PAYMENT"] }))}`,
  );
  const cashDb = await db.query(
    "SELECT count(*) FROM cashflow_vouchers_management WHERE NOT is_deleted AND source_type = 'CASH' AND voucher_type = 'PAYMENT'",
  );
  check(
    "Sổ quỹ lọc Chi: đúng số dòng trong dữ liệu",
    (cashPaid.body.data ?? cashPaid.body).pagination?.total ===
      Number(cashDb.rows[0].count),
    `${cashDb.rows[0].count} dòng`,
  );

  // Đã tự kéo thứ tự cột từ trước, lúc chưa có cột Loại. Trang chỉ nạp cấu hình từ máy chủ khi đăng nhập
  // nên đặt thẳng vào bản lưu trên trình duyệt.
  await page.evaluate(
    ([id, value]) => {
      const key = "v2_table_preferences";
      const store = JSON.parse(localStorage.getItem(key));
      store.state.tables[id] = value;
      localStorage.setItem(key, JSON.stringify(store));
    },
    [
      BANK,
      {
        ...EMPTY,
        columns: {
          ...EMPTY.columns,
          order: ["referenceNumber", "transDate", "signedAmount"],
        },
      },
    ],
  );
  await goto("/cashflow-management?tab=bank")();
  await page.locator("main tbody tr td:nth-child(4)").first().waitFor();
  const own = await headers();
  check(
    "Đã tự kéo thứ tự cột: giữ thứ tự đó, cột Loại vẫn có",
    starts(own, ["mã giao dịch", "ngày", "số tiền"]) && own.includes("loại"),
    own.slice(0, 5).join(", "),
  );
  await page.getByRole("button", { name: "Tùy chỉnh cột" }).first().click();
  await page
    .getByRole("button", { name: "Khôi phục", exact: true })
    .last()
    .click();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  check(
    "Bấm Khôi phục: về thứ tự mới, Loại đứng đầu",
    starts(await headers(), ["loại", "ngày"]),
    (await headers()).slice(0, 4).join(", "),
  );

  // ---------- B. Thu chi garage ----------
  part = "B";
  res = await listAfter(VOUCHERS, goto("/cashflow-garage?tab=vouchers"));
  await page.locator("main tbody tr td:nth-child(5)").first().waitFor();
  await mask(5);
  check(
    "Thu chi garage: Trạng thái, Loại, Mã phiếu, Ngày",
    starts(await headers(), ["trạng thái", "loại", "mã phiếu", "ngày"]),
    (await headers()).slice(0, 4).join(", "),
  );
  check(
    "Cột Loại khớp loại phiếu",
    (await cells(4)).every((x, i) => {
      const row = res.items[i];
      const side = row?.voucherType === "PAYMENT" ? "chi" : "thu";
      return (
        x.toLowerCase() === (row?.status === "EXPECTED" ? `dự ${side}` : side)
      );
    }),
  );
  await kindFilter().click();
  await pop().getByText("Dự thu", { exact: true }).first().waitFor();
  check(
    "Bộ lọc Loại vẫn đủ Thu, Chi, Dự thu, Dự chi",
    (await pop()
      .getByText(/^(Thu|Chi|Dự thu|Dự chi)$/)
      .count()) >= 4,
  );
  await page.keyboard.press("Escape");
  await flow.shot(page, "B", "open", [
    [page.getByRole("tab", { name: /^Thu chi/ }).first(), "Bấm tab Thu chi"],
  ]);

  await page.setViewportSize({ width: 390, height: 844 });
  for (const url of [
    "/cashflow-management?tab=bank",
    "/cashflow-garage?tab=vouchers",
  ]) {
    await goto(url)();
    await page.waitForTimeout(2500);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    check(
      `Điện thoại, ${url.includes("garage") ? "Thu chi garage" : "Sao kê"}: trang không tràn ngang`,
      over <= 0,
      `tràn ${over}px`,
    );
  }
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
