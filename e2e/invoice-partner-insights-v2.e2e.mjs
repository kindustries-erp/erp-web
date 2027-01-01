// E2E drawer hóa đơn V2 (/invoices-finance), chỉ đọc: bảng kê HHDV theo mặt hàng, xuất Excel, phân tích
// công nợ theo đối tác, và tải ZIP file gốc qua route V2 (đếm trước, khóa khi quá 500 hóa đơn).
// Đối tác mẫu: đối tác bán ra có nhiều dòng hàng nhất trong 100 HĐ mới nhất; đặt E2E_INVOICE_PARTNER_ID
// để chỉ định HĐ khác. Chạy: bun run e2e:invoice-partner-insights
import { readFileSync } from "node:fs";
import JSZip from "jszip";
import XLSX from "xlsx";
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
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const { state, check } = makeChecker();
const call = apiCall(await apiLogin(ADMIN));
const get = async (path, params = {}) => {
  const res = await call("GET", `${path}?${new URLSearchParams(params)}`);
  if (res.status !== 200) throw new Error(`${path}: ${res.status}`);
  return res.body.data ?? res.body;
};
const SUM_KEYS = "quantity,preVatAmount,vatAmount,totalAmount";
const vn = (n) => Number(n).toLocaleString("vi-VN");
const near = (a, b) => Math.abs(a - b) < 0.01;

async function pickInvoice() {
  if (process.env.E2E_INVOICE_PARTNER_ID)
    return get(`/api/v2/invoices/${process.env.E2E_INVOICE_PARTNER_ID}`);
  const list = await get("/api/v2/invoices", {
    direction: "OUT",
    pageSize: "100",
    sort: "-invoiceDate",
  });
  const byCode = new Map(
    list.items.filter((i) => i.buyerTaxCode).map((i) => [i.buyerTaxCode, i]),
  );
  let best = null;
  for (const [code, invoice] of byCode) {
    const { pagination } = await get("/api/v2/invoices/lines", {
      direction: "OUT",
      partner_tax_code: code,
      pageSize: "1",
    });
    if (!best || pagination.total > best.total)
      best = { total: pagination.total, invoice };
  }
  if (!best) throw new Error("Không có HĐ bán ra kèm MST");
  return best.invoice;
}

const invoice = await pickInvoice();
const scope = {
  direction: invoice.direction,
  partner_tax_code:
    invoice.direction === "OUT" ? invoice.buyerTaxCode : invoice.sellerTaxCode,
};
const [lines, items, debt] = await Promise.all([
  get("/api/v2/invoices/lines", { ...scope, summary_keys: SUM_KEYS }),
  get("/api/v2/invoices/lines/items", { ...scope, summary_keys: SUM_KEYS }),
  get("/api/v2/invoices/partner-debt-analytics", scope),
]);
console.log(
  `HĐ ${invoice.invoiceNo}: ${lines.pagination.total} dòng, ${items.pagination.total} mặt hàng`,
);

const working = await findWorkingMonth(call);
const { browser, page } = await openBrowser({ email: ADMIN });
await working.apply(page);
const v1Calls = [];
page.on("request", (r) => {
  if (/\/api\/v1\/erp-invoices/.test(r.url())) v1Calls.push(r.url());
});
const drawer = () => page.locator('[role="dialog"]').last();
const shot = (name) =>
  page.screenshot({ path: `${SHOTS}invoice-partner-insights-${name}.png` });
const tab = (name) => drawer().getByRole("tab", { name });
const open = async () => {
  await page.goto(
    `${WEB}/invoices-finance?overlay=${encodeURIComponent(`invoice:${invoice.id}`)}`,
    { waitUntil: "domcontentloaded" },
  );
  const main = tab(/Chi tiết theo|By supplier|By customer/).first();
  await main.waitFor({ timeout: 60000 });
  await main.click();
};
const section = async (name, run) => {
  try {
    await run();
  } catch (e) {
    check(`${name} không lỗi bất ngờ`, false, e.message);
    await shot(`fail-${name}`).catch(() => {});
  }
};
const overflow = () =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );

await section("A", async () => {
  for (const key of SUM_KEYS.split(","))
    check(
      `A1 tổng ${key} của hai chế độ bằng nhau`,
      near(lines.summaries[key].total, items.summaries[key].total),
      `${lines.summaries[key].total} / ${items.summaries[key].total}`,
    );
  await open();
  await tab("Bảng kê HHDV").click();
  await drawer().getByText(`(${lines.pagination.total})`).first().waitFor();
  await tab("Theo mặt hàng").click();
  await drawer().getByText(`(${items.pagination.total})`).first().waitFor();
  const heads = (
    await drawer().locator("table thead th").allTextContents()
  ).join("|");
  check(
    "A2 đủ cột theo mặt hàng",
    ["Tên hàng", "ĐVT", "SL", "Đơn giá BQ", "Thành tiền", "Số dòng"].every(
      (h) => heads.includes(h),
    ),
    heads,
  );
  await drawer()
    .locator("table tbody")
    .getByText(vn(items.items[0].totalAmount), { exact: true })
    .first()
    .waitFor();
  check("A3 mặt hàng lớn nhất đứng đầu", true, items.items[0].description);
  await shot("items");
});

await section("B", async () => {
  await tab("Theo dòng").click();
  const word = (items.items[0].description ?? "").split(" ")[0];
  const searched = page.waitForResponse(
    (r) =>
      /\/invoices\/lines\?/.test(r.url()) &&
      new URL(r.url()).searchParams.get("search") === word,
  );
  await drawer()
    .getByPlaceholder(/Tìm số HĐ/)
    .fill(word);
  const onScreen = await (await searched).json();
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 60000 }),
    drawer().getByRole("button", { name: "Xuất Excel" }).click(),
  ]);
  const book = XLSX.read(readFileSync(await download.path()));
  check(
    "B1 file có hai sheet",
    book.SheetNames.join() === "Tổng quan HHDV,Bảng kê HHDV",
    `${download.suggestedFilename()}: ${book.SheetNames}`,
  );
  const numbers = XLSX.utils
    .sheet_to_json(book.Sheets["Bảng kê HHDV"], { header: 1 })
    .flat()
    .filter((v) => typeof v === "number");
  const total = onScreen.summaries.totalAmount.total;
  check(
    "B2 tổng thành tiền trong file bằng màn hình (theo tìm kiếm)",
    numbers.some((v) => near(v, total)),
    `${total}, "${word}" ${onScreen.pagination.total} dòng`,
  );
  // Đóng rồi mở lại, xuất cùng bộ lọc: server trả lại file vừa tạo.
  await open();
  await tab("Bảng kê HHDV").click();
  await drawer().getByText(`(${lines.pagination.total})`).first().waitFor();
  const [again] = await Promise.all([
    page.waitForEvent("download", { timeout: 60000 }),
    drawer().getByRole("button", { name: "Xuất Excel" }).click(),
  ]);
  const full = XLSX.read(readFileSync(await again.path()));
  const all = XLSX.utils
    .sheet_to_json(full.Sheets["Tổng quan HHDV"], { header: 1 })
    .flat()
    .filter((v) => typeof v === "number");
  check(
    "B3 file không lọc: sheet tổng quan khớp tổng của đối tác",
    all.some((v) => near(v, lines.summaries.totalAmount.total)),
    lines.summaries.totalAmount.total,
  );
});

await section("C", async () => {
  await tab("Phân tích công nợ").click();
  await drawer().getByTestId("debt-aging-buckets").waitFor();
  const text = await drawer().innerText();
  const { totals, aging, notes } = debt;
  check(
    "C1 thẻ tổng đúng số API",
    [totals.invoiced, totals.collected, totals.remaining].every((n) =>
      text.includes(vn(n)),
    ),
    `${totals.invoiced} / ${totals.collected} / ${totals.remaining}`,
  );
  const aged = Object.values(aging).reduce((s, n) => s + n, 0);
  check(
    "C2 tuổi nợ + giảm trừ chưa ghép = còn lại",
    near(aged + notes.unmatchedReduction.amount, totals.remaining),
    `${aged} + ${notes.unmatchedReduction.amount}`,
  );
  check(
    "C3 phải thu − đã thu + thu vượt − lệch ghép = còn lại",
    near(
      totals.invoiced -
        totals.collected +
        notes.overCollected.amount -
        notes.offsetImbalance,
      totals.remaining,
    ),
  );
  check(
    "C4 ghi chú chỉ hiện khoản có số",
    text.includes("chưa ghép với HĐ gốc") ===
      notes.unmatchedReduction.count > 0 &&
      text.includes("thu vượt giá trị") === notes.overCollected.count > 0,
  );
  await shot("debt");
  await drawer().getByRole("button", { name: "Xem dạng bảng" }).first().click();
  const rows = drawer()
    .getByRole("table", { name: "Biến động theo tháng" })
    .locator("tbody tr");
  const last = debt.months.at(-1);
  const lastRow = await rows.last().innerText();
  check(
    "C5 bảng theo tháng đủ tháng, số tháng cuối đúng",
    (await rows.count()) === debt.months.length &&
      [last.invoiced, last.collected, last.balance].every((n) =>
        lastRow.includes(vn(n)),
      ),
    lastRow.replace(/\s+/g, " "),
  );
  await shot("debt-table");
});

await section("D", async () => {
  await page.goto(`${WEB}/invoices-finance`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("invoices-sync-menu").click({ timeout: 60000 });
  const isPreview = (r) => r.url().endsWith("/files/zip/preview");
  const [first] = await Promise.all([
    page.waitForResponse(isPreview),
    page.getByRole("button", { name: "Xuất PDF", exact: true }).last().click(),
  ]);
  const base = first.request().postDataJSON();
  const [withXml] = await Promise.all([
    page.waitForResponse(isPreview),
    drawer().getByRole("switch", { name: "XML" }).click(),
  ]);
  const counted = await withXml.json();
  await drawer()
    .getByText(
      `${vn(counted.invoiceCount)} hóa đơn, ${vn(counted.invoicesWithFiles)} có file`,
    )
    .waitFor();
  check("D1 đếm trước hiện đúng số", true, JSON.stringify(counted));
  await shot("zip-preview");
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 300000 }),
    drawer().getByRole("button", { name: "Tải file ZIP" }).click(),
  ]);
  const zip = await JSZip.loadAsync(readFileSync(await download.path()));
  const names = Object.values(zip.files)
    .filter((f) => !f.dir)
    .map((f) => f.name);
  const report = names.includes("_FILE_LOI.txt")
    ? await zip.file("_FILE_LOI.txt").async("string")
    : "";
  const files = names.filter((n) => n !== "_FILE_LOI.txt");
  const named = files.filter((n) =>
    /^[^/]+ - [^/]+\/\d{8}_[^/]+\.(pdf|xml)$/.test(n),
  );
  const unreadable = (report.match(/không đọc được file/g) ?? []).length;
  check(
    "D2 file trong ZIP đúng tên, đủ số (kể cả file lỗi có ghi lại)",
    files.length > 0 &&
      named.length === files.length &&
      files.length + unreadable >= counted.fileCount,
    `${files.length} file, ${unreadable} không đọc được / ${counted.fileCount}`,
  );
  check(
    "D3 hóa đơn thiếu file được liệt kê",
    counted.invoicesWithFiles * 2 === counted.fileCount &&
      counted.invoicesWithFiles === counted.invoiceCount
      ? true
      : /hóa đơn không có file/.test(report),
    report.split("\n").length,
  );
  await drawer().waitFor({ state: "detached", timeout: 15000 });

  await page.getByTestId("invoices-sync-menu").click();
  await page
    .getByRole("button", { name: "Xuất PDF", exact: true })
    .last()
    .click();
  // Chọn quý gần nhất có hơn 500 hóa đơn (ô Quý có 3 quý cuối).
  const { now } = working;
  const quarters = [0, 1, 2].map((back) => {
    const start = new Date(
      now.getFullYear(),
      (Math.floor(now.getMonth() / 3) - back) * 3,
      1,
    );
    const year = start.getFullYear();
    const q = Math.floor(start.getMonth() / 3) + 1;
    const pad = (n) => String(n).padStart(2, "0");
    const end = new Date(year, q * 3, 0).getDate();
    return {
      label: `Quý ${q}/${year}`,
      date_from: `${year}-${pad(q * 3 - 2)}-01`,
      date_to: `${year}-${pad(q * 3)}-${end}`,
    };
  });
  let target = null;
  for (const { label, ...range } of quarters) {
    const res = await call("POST", "/api/v2/invoices/files/zip/preview", {
      types: ["pdf"],
      direction: base.direction,
      ...range,
    });
    if (res.body.overLimit) {
      target = { label, ...range };
      break;
    }
  }
  if (!target) throw new Error("Không có quý nào quá 500 hóa đơn");
  await drawer().getByRole("tab", { name: "Quý", exact: true }).click();
  const over = page.waitForResponse(
    (r) =>
      isPreview(r) && r.request().postDataJSON().date_from === target.date_from,
  );
  await drawer().getByRole("combobox").first().click();
  await page.getByRole("option", { name: target.label }).click();
  const big = await (await over).json();
  await drawer()
    .getByText(/tối đa 500 hóa đơn mỗi lần tải/)
    .waitFor();
  check(
    "D4 quá 500 hóa đơn thì khóa nút",
    big.overLimit &&
      (await drawer()
        .getByRole("button", { name: "Tải file ZIP" })
        .isDisabled()),
    big.invoiceCount,
  );
  await shot("zip-over");
  const direct = await call("POST", "/api/v2/invoices/files/zip", {
    ...base,
    date_from: "2020-01-01",
    date_to: "2030-12-31",
  });
  check("D5 gọi thẳng API quá giới hạn trả 400", direct.status === 400);
  check(
    "D6 không gọi route ZIP của V1",
    !v1Calls.some((u) => /bulk-download/.test(u)),
    v1Calls.length,
  );
});

await section("E", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open();
  await tab("Bảng kê HHDV").click();
  await tab("Theo mặt hàng").click();
  await drawer().getByText(`(${items.pagination.total})`).first().waitFor();
  check("E1 mobile: theo mặt hàng không tràn ngang", (await overflow()) <= 0);
  await shot("mobile-items");
  await tab("Phân tích công nợ").click();
  await drawer().getByTestId("debt-aging-buckets").waitFor();
  check("E2 mobile: phân tích không tràn ngang", (await overflow()) <= 0);
  await shot("mobile-debt");
  await page.setViewportSize({ width: 1440, height: 900 });
});

await section("F", async () => {
  // Đổi ngôn ngữ ở câu trả lời profile, chặn lệnh lưu để không sửa tài khoản.
  await page.route(/\/api\/v2\/auth-sessions\/profile(\?|$)/, async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    const user = json.data ?? json;
    user.preferences = { ...user.preferences, language: "en" };
    return route.fulfill({ response, json });
  });
  await page.route(/\/api\/v2\/user-preferences(\?|$)/, (route) =>
    route.request().method() === "PATCH" ? route.abort() : route.continue(),
  );
  await open();
  await tab("Debt analysis").click();
  await drawer().getByText("Monthly movement").first().waitFor();
  const text = await drawer().innerText();
  check(
    "F1 tiếng Anh: không còn nhãn tiếng Việt của phần phân tích",
    !/Phải thu|Đã thu|Còn lại|Tuổi nợ|Biến động|Cần xem lại|ngày/i.test(text),
  );
  await shot("debt-en");
});

await browser.close();
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
