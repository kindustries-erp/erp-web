// E2E Đã TT, Còn phải TT, Thu dư trên báo giá và quyết toán (KINDU-6557). CÓ GHI DB (chỉ dev/demo): tự tạo ba
// phiếu dịch vụ thử (xe bảo hiểm, xe thường, xe bảo hiểm nhiều dòng) và hai phiếu thu, cuối lượt hủy phiếu thu,
// xóa phiếu dịch vụ và khách thử. So từng ô của bản in A4 với file Excel, đếm trang A4 của phiếu dài.
// Trả về trang lưu đồ e2e/.artifacts/garage-case-print-payment/index.html (lời: garage-case-print-payment.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import { randomUUID } from "node:crypto";
import * as XLSX from "xlsx";
import {
  API,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./garage-case-print-payment.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-case-print-payment",
  title: "Đã trả, còn phải trả, thu dư trên bản in",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const CASES = "/api/v2/cases-garage";
const VOUCHERS = "/api/v2/cashflow-garage/vouchers";
const PAID_LABELS = ["Đã TT", "Còn phải TT", "Thu dư"];
const tag = String(Date.now()).slice(-6);
const token = await apiLogin();
const call = apiCall(token);
const send = async (method, path, body) => {
  const r = await call(method, path, body, {
    "Idempotency-Key": randomUUID(),
  });
  if (r.status >= 400)
    throw new Error(`${method} ${path} -> ${r.status} ${r.body?.message}`);
  return r.body?.data ?? r.body;
};
const cases = [];
const vouchers = [];

const job = (productName, unitPrice) => ({
  productTypeCode: "DV",
  productName,
  unitName: "Công",
  quantity: 1,
  unitPrice,
  taxRate: 8,
});
async function createCase(suffix, services, extra = {}) {
  const c = await send("POST", CASES, {
    licensePlate: `IN${suffix}-${tag}`,
    customerName: `Khách thử bản in ${suffix}`,
    customerPhone: `09${String(Date.now() + cases.length).slice(-8)}`,
    services,
    ...extra,
  });
  cases.push(c);
  for (const status of ["IN_PROGRESS", "COMPLETED"])
    await send("PATCH", `${CASES}/${c.id}/status`, { status });
  return c;
}
/** Thu tiền phần khách, cho phép dư. */
async function collect(c, amount) {
  const lines = await send("GET", `${VOUCHERS}/case-debt-lines?caseId=${c.id}`);
  const line = lines.find(
    (l) => l.direction === "RECEIVABLE" && l.partyType === "CUSTOMER",
  );
  if (!line) throw new Error(`${c.caseCode}: chưa có khoản nợ của khách`);
  const v = await send("POST", VOUCHERS, {
    voucherType: "RECEIPT",
    status: "PAID",
    amount,
    transDate: new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date()),
    paymentMethod: "Tiền mặt",
    paymentContent: "2. Tất toán",
    partnerName: "E2E bản in",
    note: `E2EPRINT${tag}`,
    caseSplits: [
      {
        caseId: c.id,
        amount,
        debtLines: [
          {
            partyType: line.partyType,
            partyKey: line.partyKey,
            amount,
            acceptOver: true,
          },
        ],
      },
    ],
  });
  vouchers.push(v.id);
}
const insurance = (deductibleAmount) => ({
  payerName: "Công ty Bảo hiểm E2E",
  quote: {
    wantsInvoice: true,
    insuranceSplitWithTax: true,
    isInsuranceVehicle: true,
    insurerName: "Công ty Bảo hiểm E2E",
    deductibleAmount,
  },
});

/** Các dòng thanh toán của file Excel: nhãn → số, bỏ ô trống. */
async function excelRows(c, kind) {
  const res = await fetch(`${API}${CASES}/${c.id}/export/${kind}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const book = XLSX.read(Buffer.from(await res.arrayBuffer()));
  const rows = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], {
    header: 1,
  });
  return Object.fromEntries(
    rows.flatMap((row) => {
      const cells = row.filter(
        (v) => v !== null && v !== undefined && v !== "",
      );
      const at = cells.findIndex((v) => PAID_LABELS.includes(v));
      return at < 0 ? [] : [[cells[at], cells.slice(at + 1).map(Number)]];
    }),
  );
}
const numberOf = (text) => Number(text.replace(/[.,\s]/g, ""));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const session = await openBrowser();
const errors = [];
let page;
const trigger = () => page.getByRole("button", { name: /In báo giá/ }).first();

async function openCase(c) {
  await page.goto(
    `${WEB}/cases-garage?tab=cases&open=${encodeURIComponent(c.caseCode)}`,
    { waitUntil: "domcontentloaded" },
  );
  // Danh sách phía sau ngăn là dữ liệu thật: làm mờ. Chặn hộp thoại in để không treo headless.
  await page.addStyleTag({
    content: `main tbody td, main tfoot td { filter: blur(7px) !important; }
      [data-testid="garage-case-print-frame"] td { filter: none !important; }`,
  });
  await page.evaluate(() => {
    window.print = () => {};
    new MutationObserver((records) => {
      for (const r of records)
        for (const n of r.addedNodes)
          if (n instanceof HTMLIFrameElement)
            n.addEventListener("load", () => {
              if (n.contentWindow)
                n.contentWindow.print = () => {
                  // Giữ doctype như tài liệu thật, thiếu thì bảng sai cỡ chữ và đếm trang sai.
                  window.__printedHtml = `<!DOCTYPE html>${n.contentDocument.documentElement.outerHTML}`;
                };
            });
    }).observe(document.body, { childList: true, subtree: true });
  });
  await trigger().waitFor();
}
const menuItem = (label) => page.getByText(label, { exact: true }).last();
/** Khung bản in vốn ẩn: hiện ra để chụp và đọc, chụp xong ẩn lại. */
const showSheet = (visible) =>
  page.evaluate((show) => {
    const frame = document.querySelector(
      '[data-testid="garage-case-print-frame"]',
    );
    frame.style.cssText = show
      ? "display:block;position:fixed;inset:0;z-index:99999;overflow:auto;background:#fff;padding:24px;color:#000"
      : "display:none";
  }, visible);
async function printSheet(label, testId) {
  await menuItem(label).click();
  const sheet = page.getByTestId(testId);
  await sheet.waitFor({ state: "attached" });
  await page.waitForTimeout(400);
  await showSheet(true);
  return sheet;
}
const splitRows = (sheet) =>
  sheet.getByTestId("print-settlement-split").evaluate(
    (table, labels) =>
      Object.fromEntries(
        [...table.querySelectorAll("tbody tr")]
          .map((tr) => [...tr.children].map((td) => td.textContent.trim()))
          .filter(([label]) => labels.includes(label))
          .map(([label, ...values]) => [label, values]),
      ),
    PAID_LABELS,
  );
/** Khối tổng của mẫu báo giá xe thường: nhãn → [số]. */
const totalRows = (totals) =>
  totals.evaluate((dl) =>
    Object.fromEntries(
      [...dl.children].map((row) => [
        row.querySelector("dt").textContent.replace(":", "").trim(),
        [Number(row.querySelector("dd").textContent.replace(/,/g, ""))],
      ]),
    ),
  );
const asNumbers = (rows) =>
  Object.fromEntries(
    Object.entries(rows).map(([label, values]) => [
      label,
      values.map(numberOf),
    ]),
  );

/** Xuất PDF A4 đúng tài liệu mà lệnh in vừa gửi ra máy in, rồi đếm trang. */
async function pageCount() {
  await page.waitForFunction(() => window.__printedHtml, null, {
    timeout: 15000,
  });
  const html = await page.evaluate(() => window.__printedHtml);
  const tab = await page.context().newPage();
  await tab.setContent(html, { waitUntil: "load" });
  const pdf = await tab.pdf({ preferCSSPageSize: true, format: "A4" });
  await tab.close();
  return {
    pdf,
    pages: (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length,
  };
}

try {
  const insured = await createCase(
    "BH",
    [job("Sơn cửa trước trái", 2_500_000), job("Sơn cản sau", 1_500_000)],
    insurance(2_000_000),
  );
  const plain = await createCase("TT", [job("Bảo dưỡng định kỳ", 2_300_000)], {
    quote: { wantsInvoice: true },
  });
  const long = await createCase(
    "DAI",
    Array.from({ length: 24 }, (_, i) =>
      job(`Sơn chi tiết số ${i + 1}`, 200_000),
    ),
    insurance(1_000_000),
  );
  await collect(insured, 2_420_000);
  await collect(plain, 2_505_600);

  page = await newSharpPage(session.browser, session.page, {
    width: 1440,
    height: 900,
  });
  page.setDefaultTimeout(30000);
  page.on("pageerror", (e) => errors.push(e.message));

  // ---------- A. Xe bảo hiểm ----------
  await openCase(insured);
  await flow.shot(page, "A", "menu", [
    [null, "Mở phiếu dịch vụ cần in"],
    [trigger(), "Bấm In báo giá"],
  ]);
  await trigger().click();
  await menuItem("Quyết toán lệnh").waitFor();
  await flow.shot(
    page,
    "A",
    "menu",
    [[menuItem("Quyết toán lệnh"), "Chọn Quyết toán lệnh"]],
    { show: [menuItem("Xuất Excel quyết toán")] },
  );
  const want = {
    "Đã TT": [0, 2_420_000, 0, 2_420_000],
    "Còn phải TT": [0, 0, 2_160_000, 2_160_000],
    "Thu dư": [0, 260_000, 0, 260_000],
  };
  for (const [node, label, testId, kind] of [
    [
      "settlement",
      "Quyết toán lệnh",
      "garage-insurance-settlement-print-sheet",
      "insurance-settlement",
    ],
    [
      "quote",
      "Báo giá sửa chữa",
      "garage-repair-quote-print-sheet",
      "repair-quote",
    ],
  ]) {
    if (node === "quote") await trigger().click();
    const sheet = await printSheet(label, testId);
    const rows = asNumbers(await splitRows(sheet));
    // Báo giá xe bảo hiểm bản in dừng ở Tổng cộng; file Excel báo giá vẫn có ba dòng.
    const isQuote = node === "quote";
    flow.check(
      "A",
      isQuote
        ? `${label}: bản in dừng ở Tổng cộng, không có Đã TT, Còn phải TT, Thu dư`
        : `${label}: tiền dư của khách và số bảo hiểm còn nợ ghi riêng`,
      same(rows, isQuote ? {} : want),
      JSON.stringify(rows),
    );
    const excel = await excelRows(insured, kind);
    flow.check(
      "A",
      `${label}: file Excel đúng số đã trả, còn phải trả, thu dư từng bên`,
      same(excel, want),
      JSON.stringify(excel),
    );
    const table = sheet.getByTestId("print-settlement-split");
    await table.scrollIntoViewIfNeeded();
    await flow.shot(
      page,
      "A",
      node,
      [
        [
          null,
          isQuote
            ? "Bảng cuối dừng ở dòng Tổng cộng"
            : "Đọc ba dòng Đã TT, Còn phải TT, Thu dư ở cuối bảng",
        ],
      ],
      { show: [table] },
    );
    await showSheet(false);
  }

  // ---------- B. Xe thường ----------
  await openCase(plain);
  await trigger().click();
  await menuItem("Báo giá sửa chữa").waitFor();
  await flow.shot(
    page,
    "B",
    "menu",
    [
      [trigger(), "Bấm In báo giá"],
      [menuItem("Báo giá sửa chữa"), "Chọn Báo giá sửa chữa"],
    ],
    {},
  );
  const quote = await printSheet(
    "Báo giá sửa chữa",
    "garage-repair-quote-print-sheet",
  );
  const totals = quote.getByTestId("print-quote-totals");
  const printed = await totalRows(totals);
  const paid = Object.fromEntries(PAID_LABELS.map((l) => [l, printed[l]]));
  flow.check(
    "B",
    "Khách trả dư: Còn phải TT là 0, có dòng Thu dư 21.600",
    same(paid, {
      "Đã TT": [2_505_600],
      "Còn phải TT": [0],
      "Thu dư": [21_600],
    }),
    JSON.stringify(printed),
  );
  const plainExcel = await excelRows(plain, "repair-quote");
  flow.check(
    "B",
    "File Excel cùng số với bản in",
    same(plainExcel, paid),
    JSON.stringify(plainExcel),
  );
  await totals.scrollIntoViewIfNeeded();
  await flow.shot(
    page,
    "B",
    "quote",
    [[null, "Đọc Đã TT, Còn phải TT và Thu dư ở góc phải"]],
    { show: [totals] },
  );
  await showSheet(false);
  await trigger().click();
  const plainSettlement = await printSheet(
    "Quyết toán lệnh",
    "garage-insurance-settlement-print-sheet",
  );
  const plainRows = await totalRows(
    plainSettlement.getByTestId("print-quote-totals"),
  );
  flow.check(
    "B",
    "Quyết toán lệnh xe thường: cùng mẫu và số với báo giá, Excel khớp",
    same(plainRows, printed) &&
      same(await excelRows(plain, "insurance-settlement"), paid),
    JSON.stringify(plainRows),
  );
  await showSheet(false);

  // ---------- Phiếu dài ----------
  await openCase(long);
  await trigger().click();
  const longSheet = await printSheet(
    "Quyết toán lệnh",
    "garage-insurance-settlement-print-sheet",
  );
  const longRows = asNumbers(await splitRows(longSheet));
  flow.check(
    "A",
    "Phiếu chưa thu: còn lại đủ từng bên, không có dòng Thu dư",
    longRows["Đã TT"].every((v) => v === 0) &&
      longRows["Còn phải TT"][1] + longRows["Còn phải TT"][2] ===
        longRows["Còn phải TT"][3] &&
      longRows["Còn phải TT"][3] === 5_184_000 &&
      !longRows["Thu dư"],
    JSON.stringify(longRows),
  );
  const { pages, pdf } = await pageCount();
  if (process.env.E2E_KEEP_PDF)
    (await import("node:fs")).writeFileSync(process.env.E2E_KEEP_PDF, pdf);
  flow.check(
    "A",
    "Phiếu 24 dòng in đủ 2 trang A4, không mất phần cuối",
    pages === 2,
    pages,
  );
  flow.check(
    "A",
    "Trang không báo lỗi JavaScript",
    !errors.length,
    errors.join(" | "),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(page);
} finally {
  await session.browser.close();
  const left = [];
  const clean = (path, method = "DELETE") =>
    send(method, path).catch((e) => left.push(e.message));
  for (const id of vouchers) await clean(`${VOUCHERS}/${id}/cancel`, "POST");
  for (const c of cases) {
    await clean(`${CASES}/${c.id}`);
    if (c.customerId) await clean(`/api/v2/customers-garage/${c.customerId}`);
  }
  flow.check("A", "Dọn hết dữ liệu thử", !left.length, left.join(" | "));
}
process.exit(await flow.finish());
