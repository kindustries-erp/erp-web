// E2E tab con "Bảng kê HHDV" trong drawer hóa đơn V2 (/invoices-finance), chỉ đọc: đúng đối tác và chiều,
// tổng từ server, lọc số âm, tìm kiếm, sắp xếp, lọc cột, phân trang, gạch ngang, mở hóa đơn, EN, mobile.
// HĐ mẫu: tự lấy HĐ mua vào mới nhất có MST ở API; đặt E2E_INVOICE_PARTNER_ID để chỉ định HĐ khác.
// Chạy: bun run e2e:invoice-partner-lines
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const { state, check } = makeChecker();
const call = apiCall(await apiLogin(ADMIN));
const get = async (path) => {
  const res = await call("GET", path);
  if (res.status !== 200) throw new Error(`${path}: ${res.status}`);
  return res.body.data ?? res.body;
};
const linesOf = (params) =>
  get(`/api/v2/invoices/lines?${new URLSearchParams(params)}`);

/** Đối tác có dòng chiết khấu, HĐ bị thay thế và nhiều trang: đủ mọi trường hợp cần nhìn. */
async function pickInvoice() {
  if (process.env.E2E_INVOICE_PARTNER_ID)
    return get(`/api/v2/invoices/${process.env.E2E_INVOICE_PARTNER_ID}`);
  const replaced = await get(
    `/api/v2/invoices?${new URLSearchParams({
      direction: "OUT",
      pageSize: "100",
      column_filters: JSON.stringify({ taxInvoiceStatus: ["4"] }),
    })}`,
  );
  const codes = new Map(
    replaced.items
      .filter((i) => i.buyerTaxCode)
      .map((i) => [i.buyerTaxCode, i]),
  );
  let best = null;
  for (const [code, invoice] of codes) {
    const { pagination } = await linesOf({
      direction: "OUT",
      partner_tax_code: code,
      pageSize: "1",
    });
    if (!best || pagination.total > best.total)
      best = { total: pagination.total, invoice };
  }
  if (!best) throw new Error("DB không có HĐ bán ra bị thay thế kèm MST");
  return best.invoice;
}

const invoice = await pickInvoice();
const scope = {
  direction: invoice.direction,
  partner_tax_code:
    invoice.direction === "OUT" ? invoice.buyerTaxCode : invoice.sellerTaxCode,
};
const all = await linesOf({
  ...scope,
  pageSize: "50",
  summary_keys: "preVatAmount,totalAmount",
});
console.log(
  `HĐ ${invoice.invoiceNo}: ${all.pagination.total} dòng cùng đối tác`,
);

const { browser, page } = await openBrowser({ email: ADMIN });
const drawer = () => page.locator('[role="dialog"]').last();
const rows = () => drawer().locator("table tbody tr");
const shot = (name) =>
  page.screenshot({ path: `${SHOTS}invoice-partner-lines-${name}.png` });
const isLines = (r) => /\/invoices\/lines\?/.test(r.url());
/** Làm một thao tác rồi trả về response của bảng kê do thao tác đó gọi. */
const after = async (act, match = () => true) => {
  const wait = page.waitForResponse(
    (r) => isLines(r) && match(new URL(r.url()).searchParams),
    { timeout: 30000 },
  );
  const [res] = await Promise.all([wait, act()]);
  return { status: res.status(), body: await res.json(), url: res.url() };
};
/** Chờ số dòng trên tiêu đề khối; quay về truy vấn cũ thì web dùng cache, không gọi lại API. */
const waitTotal = (total) =>
  drawer().getByText(`(${total})`, { exact: true }).first().waitFor();
const open = async () => {
  await page.goto(
    `${WEB}/invoices-finance?overlay=${encodeURIComponent(`invoice:${invoice.id}`)}`,
    { waitUntil: "domcontentloaded" },
  );
  const main = drawer()
    .getByRole("tab", { name: /Chi tiết theo|By supplier|By customer/ })
    .first();
  await main.waitFor({ timeout: 60000 });
  await main.click();
  return after(() =>
    drawer()
      .getByRole("tab", { name: /Bảng kê HHDV|Goods & services/ })
      .click(),
  );
};
const section = async (name, run) => {
  try {
    await run();
  } catch (e) {
    check(`${name} không lỗi bất ngờ`, false, e.message);
    await shot(`fail-${name}`).catch(() => {});
  }
};

await section("A", async () => {
  const first = await open();
  const params = new URL(first.url).searchParams;
  check(
    "A1 gọi API theo đúng MST và chiều",
    first.status === 200 &&
      params.get("partner_tax_code") === scope.partner_tax_code &&
      params.get("direction") === scope.direction,
  );
  check(
    "A2 tổng số dòng khớp API",
    first.body.pagination.total === all.pagination.total,
    first.body.pagination.total,
  );
  await rows().first().waitFor();
  const heads = (
    await drawer().locator("table thead th").allTextContents()
  ).join("|");
  check(
    "A3 đủ cột",
    [
      "Ngày lập",
      "Số / Ký hiệu HĐ",
      "Mã hàng",
      "Diễn giải",
      "ĐVT",
      "SL",
      "Đơn giá",
      "CK (−)",
      "Trước GTGT",
      "Thuế suất",
      "Thuế GTGT",
      "Thành tiền",
    ].every((h) => heads.includes(h)),
    heads,
  );
  const { excludedLines } = first.body.extraData;
  check(
    "A4 ghi chú số dòng đã loại khỏi tổng",
    excludedLines.count > 0 &&
      (await drawer()
        .getByText(new RegExp(`Tổng đã loại ${excludedLines.count} dòng`))
        .isVisible()),
    excludedLines.count,
  );
  await shot("desktop");
});

await section("B", async () => {
  const search = drawer().getByPlaceholder(/Tìm số HĐ, mã hàng/);
  const no = invoice.invoiceNo;
  const found = await after(
    () => search.fill(no),
    (p) => p.get("search") === no,
  );
  const own = found.body.items.filter((i) => i.invoiceId === invoice.id);
  check(
    "B1 tìm theo số HĐ ra dòng của HĐ bị thay thế",
    own.length > 0 && own.every((i) => i.isCounted === false),
    `${own.length} dòng`,
  );
  await drawer().locator("table tbody .line-through").first().waitFor();
  check("B2 dòng của HĐ bị thay thế gạch ngang", true);
  await shot("replaced");
  await search.fill("");
  await waitTotal(all.pagination.total);
  check("B3 xóa tìm kiếm thì hiện lại đủ dòng", true, all.pagination.total);
});

await section("C", async () => {
  const head = drawer()
    .locator("table thead th")
    .filter({ hasText: "Trước GTGT" })
    .first();
  const openFilter = async () => {
    await head.getByRole("button").first().click();
    await page.getByText("Bộ lọc nâng cao").waitFor();
  };
  await openFilter();
  await page.getByRole("button", { name: "Bằng (=)" }).click();
  await page.getByRole("button", { name: "Nhỏ hơn (<)" }).click();
  await page.getByRole("textbox", { name: "Giá trị", exact: true }).fill("0");
  await shot("filter");
  const filtered = await after(
    () => page.getByRole("button", { name: "Áp dụng", exact: true }).click(),
    (p) => (p.get("column_operators") ?? "").includes("preVatAmount"),
  );
  await waitTotal(filtered.body.pagination.total);
  const shown = await rows().first().innerText();
  check(
    "C0 lọc cột Trước GTGT nhỏ hơn 0 trên màn hình ra dòng âm",
    filtered.body.pagination.total > 0 &&
      filtered.body.items.every((i) => i.preVatAmount < 0) &&
      /[-−]\d/.test(shown),
    `${filtered.body.pagination.total} dòng`,
  );
  await shot("negative");
  await openFilter();
  await page.getByRole("button", { name: "Xóa bộ lọc", exact: true }).click();
  await waitTotal(all.pagination.total);
  await page.getByText("Bộ lọc nâng cao").waitFor({ state: "hidden" });

  const sorted = await linesOf({
    ...scope,
    sort: "preVatAmount",
    pageSize: "5",
  });
  const amounts = sorted.items.map((i) => i.preVatAmount);
  check(
    "C1 sắp xếp theo số đang hiển thị, số âm trước",
    amounts.every((v, i) => i === 0 || v >= amounts[i - 1]),
    amounts.join(),
  );
  const negative = await linesOf({
    ...scope,
    column_operators: JSON.stringify({
      preVatAmount: { operator: "lt", value: "0" },
    }),
  });
  check(
    "C2 lọc nhỏ hơn 0 chỉ ra dòng âm",
    negative.items.every((i) => i.preVatAmount < 0),
    negative.pagination.total,
  );
});

await section("D", async () => {
  if (all.pagination.totalPages < 2) return;
  const next = await after(
    () =>
      drawer()
        .getByRole("button", { name: /Trang sau|Trang tiếp|Next/i })
        .first()
        .click(),
    (p) => p.get("page") === "2",
  );
  check("D1 phân trang ở server", next.body.pagination.page === 2);
  const target = next.body.items.find((i) => i.invoiceId !== invoice.id);
  await drawer()
    .locator("table")
    .getByRole("button", { name: target.invoiceNo, exact: true })
    .first()
    .click();
  await page
    .getByText(new RegExp(`Hóa đơn (mua vào|bán ra): ${target.invoiceNo}`))
    .first()
    .waitFor({ timeout: 30000 });
  check("D2 bấm số hóa đơn mở hóa đơn của dòng", true, target.invoiceNo);
});

await section("E", async () => {
  // Ngôn ngữ đi theo phiên đăng nhập: sửa câu trả lời đọc, chặn lệnh lưu để không đổi tài khoản.
  const PROFILE = /\/api\/v2\/auth-sessions\/profile(\?|$)/;
  const PREFS = /\/api\/v2\/user-preferences(\?|$)/;
  await page.route(PROFILE, async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    const user = json.data ?? json;
    user.preferences = { ...user.preferences, language: "en" };
    return route.fulfill({ response, json });
  });
  await page.route(PREFS, (route) =>
    route.request().method() === "PATCH" ? route.abort() : route.continue(),
  );
  await open();
  await drawer()
    .getByText(/Totals exclude \d+ lines/)
    .waitFor();
  const text = await drawer().innerText();
  check(
    "E1 tiếng Anh: không còn nhãn tiếng Việt của bảng kê",
    !/Bảng kê HHDV|Diễn giải|Trước GTGT|Tổng đã loại/i.test(text),
  );
  await shot("en");
  await page.unroute(PROFILE);
});

await section("F", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open();
  await drawer()
    .getByText(/Tổng đã loại/)
    .first()
    .waitFor();
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  check("F1 mobile không tràn ngang", overflow <= 0, overflow);
  await shot("mobile");
});

await browser.close();
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
