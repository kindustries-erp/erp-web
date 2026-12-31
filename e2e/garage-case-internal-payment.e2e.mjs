// E2E Nội bộ thanh toán trên phiếu dịch vụ garage (KINDU-6928). CÓ GHI DB (chỉ dev/demo): tự tạo hai phiếu Báo giá
// (xe bảo hiểm, xe thường), cuối lượt xóa. "Phiếu cũ" và "đã có hóa đơn" mô phỏng ở trình duyệt, lệnh lưu là thật.
// Trả về trang lưu đồ e2e/.artifacts/garage-case-internal-payment/index.html (lời: ...flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
// E2E_WITH_DEBT=1: chuyển phiếu sang Hoàn thành để kiểm công nợ và chi phí.
import { randomUUID } from "node:crypto";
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
import { FLOWS } from "./garage-case-internal-payment.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-case-internal-payment",
  title: "Phiếu dịch vụ: Nội bộ thanh toán",
  web: WEB,
  flows: FLOWS,
  dataNote: "Phiếu trong ảnh là phiếu thử, đã xóa sau khi chạy.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const CASES = "/api/v2/cases-garage";
const LABEL = "Nội bộ thanh toán";
const tag = String(Date.now()).slice(-6);
const call = apiCall(await apiLogin());
const send = async (method, path, body) => {
  const r = await call(method, path, body, { "Idempotency-Key": randomUUID() });
  if (r.status >= 400)
    throw new Error(`${method} ${path} -> ${r.status} ${r.body?.message}`);
  return r.body?.data ?? r.body;
};
const cases = [];
async function createCase(suffix, quote) {
  const c = await send("POST", CASES, {
    licensePlate: `NB${suffix}-${tag}`,
    customerName: `Khách thử nội bộ ${suffix}`,
    customerPhone: `09${String(Date.now() + cases.length).slice(-8)}`,
    services: [
      {
        productTypeCode: "DV",
        productName: "Sơn thân vỏ (thử)",
        unitName: "Công",
        quantity: 1,
        unitPrice: 3_250_000,
        taxRate: 8,
      },
    ],
    quote: { wantsInvoice: true, discountAmount: 325_000, ...quote },
  });
  cases.push(c);
  return c;
}
const amounts = async (id) => {
  const d = await send("GET", `${CASES}/${id}`);
  return [
    d.totalAmountWithTax,
    d.vatAmount,
    d.insurerReceivableAmount,
    d.customerReceivableAmount,
  ].map(Number);
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const session = await openBrowser();
const errors = [];
let page;
/** Khác null: phiếu này hiện như phiếu cũ đã có hóa đơn. */
let legacyId = null;
const button = (name) =>
  page
    .getByRole("button", { name, exact: true })
    .locator("visible=true")
    .first();
const totals = () => page.getByTestId("garage-case-entry-totals").first();
const customer = () => totals().getByTestId("garage-case-entry-customer-pays");
const text = async (locator) =>
  (await locator.innerText()).replace(/\s+/g, " ");
const input = () =>
  page
    .getByTestId("garage-case-entry-quote")
    .first()
    .getByRole("textbox", { name: LABEL, exact: true });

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
              if (n.contentWindow) n.contentWindow.print = () => {};
            });
    }).observe(document.body, { childList: true, subtree: true });
  });
  await totals().waitFor({ timeout: 45000 });
}
const edit = async () => {
  await button("Chuyển sang chế độ chỉnh sửa").click();
  await button("Lưu thay đổi").waitFor();
};
const type = async (value) => {
  await input().click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type(String(value));
  await input().press("Tab");
};
const saved = () =>
  button("Chuyển sang chế độ chỉnh sửa").waitFor({ timeout: 30000 });
const showSheet = (visible) =>
  page.evaluate((show) => {
    document.querySelector(
      '[data-testid="garage-case-print-frame"]',
    ).style.cssText = show
      ? "display:block;position:fixed;inset:0;z-index:99999;overflow:auto;background:#fff;padding:24px;color:#000"
      : "display:none";
  }, visible);
async function printQuote() {
  await page
    .getByRole("button", { name: /In báo giá/ })
    .first()
    .click();
  await page.getByText("Báo giá sửa chữa", { exact: true }).last().click();
  const sheet = page.getByTestId("garage-repair-quote-print-sheet");
  await sheet.waitFor({ state: "attached" });
  await page.waitForTimeout(400);
  await showSheet(true);
  return sheet;
}

async function runInsured(c) {
  await openCase(c);
  await edit();
  await type(1_500_001);
  const over = page.getByText(/Không được lớn hơn phần khách trả trước thuế/);
  await over.first().waitFor();
  flow.check(
    "A",
    "Quá phần khách trả: báo mức cao nhất 1.500.000",
    (await text(over.first())).includes("1.500.000"),
  );
  await flow.shot(page, "A", "over", [
    [input(), "Nhập 1.500.001"],
    [button("Lưu thay đổi"), "Bấm Lưu thay đổi"],
  ]);
  await button("Lưu thay đổi").click();
  await page.waitForTimeout(1000);
  flow.check(
    "A",
    "Quá mức thì không lưu, vẫn ở chế độ sửa",
    await button("Lưu thay đổi").isVisible(),
  );

  await type(1_000_000);
  flow.check(
    "A",
    "Nhập lại số hợp lệ thì ô hết báo đỏ",
    (await input().getAttribute("aria-invalid")) === null &&
      !(await over.first().isVisible()),
  );
  await flow.shot(page, "A", "input", [[input(), "Nhập 1.000.000"]]);
  await customer().scrollIntoViewIfNeeded();
  await flow.shot(
    page,
    "A",
    "input",
    [[null, "Xem khung Khách hàng trả và Nội bộ thanh toán"]],
    { show: [customer()] },
  );
  const all = await text(totals());
  flow.check(
    "A",
    "Đang nhập: tổng phiếu 3.079.000, bảo hiểm 1.539.000, khách 540.000",
    ["3.079.000", "1.539.000", "154.000"].every((x) => all.includes(x)) &&
      (await text(customer())).includes("540.000"),
    all,
  );
  await flow.shot(page, "A", "save", [
    [button("Lưu thay đổi"), "Bấm Lưu thay đổi"],
  ]);
  await button("Lưu thay đổi").click();
  await saved();
  const got = await amounts(c.id);
  flow.check(
    "A",
    "Số lưu trên máy chủ khớp màn hình",
    same(got, [2_079_000, 154_000, 1_539_000, 540_000]),
    got.join(", "),
  );

  const split = (await printQuote()).getByTestId("print-settlement-split");
  const rows = await split.evaluate((el) =>
    [...el.querySelectorAll("tbody tr")].map((tr) =>
      [...tr.children]
        .slice(1)
        .map((td) => Number(td.textContent.replace(/[.,\s]/g, ""))),
    ),
  );
  flow.check(
    "A",
    "Bản in: cột nội bộ không có thuế, khách 540.000, tổng 3.079.000",
    same(rows.slice(0, 3), [
      [1_000_000, 500_000, 1_425_000, 2_925_000],
      [0, 40_000, 114_000, 154_000],
      [1_000_000, 540_000, 1_539_000, 3_079_000],
    ]),
    JSON.stringify(rows),
  );
  await split.scrollIntoViewIfNeeded();
  await flow.shot(
    page,
    "A",
    "print",
    [[null, "Bấm In báo giá, chọn Báo giá sửa chữa, đọc bảng cuối trang"]],
    { show: [split] },
  );
  await showSheet(false);
}

async function runLegacy(c) {
  legacyId = c.id;
  await openCase(c);
  flow.check(
    "B",
    "Phiếu cũ chỉ xem: khách trả vẫn 1.620.000",
    (await text(customer())).includes("1.620.000"),
  );
  await customer().scrollIntoViewIfNeeded();
  await flow.shot(
    page,
    "B",
    "view",
    [[null, "Mở phiếu, xem khung Khách hàng trả"]],
    { show: [customer()] },
  );
  await edit();
  flow.check(
    "B",
    "Mở sửa: hiện số mới 540.000, Lưu bấm được dù chưa đổi ô nào",
    (await text(customer())).includes("540.000") &&
      (await button("Lưu thay đổi").isEnabled()),
  );
  await customer().scrollIntoViewIfNeeded();
  await flow.shot(
    page,
    "B",
    "edit",
    [[button("Lưu thay đổi"), "Bấm Lưu thay đổi"]],
    { show: [customer()] },
  );
  const patches = [];
  page.on("request", (r) => {
    if (r.method() === "PATCH" && r.url().includes(c.id))
      patches.push(r.postDataJSON());
  });
  await button("Lưu thay đổi").click();
  const dialog = page
    .getByRole("dialog")
    .filter({ hasText: "Phiếu đã có hóa đơn" })
    .last();
  await dialog.waitFor();
  await dialog.getByRole("button", { name: "Xem lại" }).click();
  await page.waitForTimeout(500);
  flow.check("B", "Chọn Xem lại thì chưa lưu", patches.length === 0);
  await button("Lưu thay đổi").click();
  await dialog.waitFor();
  const confirm = dialog.getByRole("button", { name: "Vẫn lưu" });
  await flow.shot(page, "B", "warn", [[confirm, "Bấm Vẫn lưu"]]);
  legacyId = null;
  await confirm.click();
  await saved();
  flow.check(
    "B",
    "Vẫn lưu thì gửi lại đúng số nội bộ để máy chủ tính lại",
    same(patches, [{ quote: { generalCommissionAmount: 1_000_000 } }]),
    JSON.stringify(patches),
  );
}

async function runPlain(c) {
  await openCase(c);
  const list = (await printQuote()).getByTestId("print-quote-totals");
  const printed = await text(list);
  flow.check(
    "A",
    "Xe thường: báo giá có dòng Nội bộ thanh toán, Tổng cộng 2.079.000",
    printed.includes(LABEL) &&
      /1[.,]000[.,]000/.test(printed) &&
      /2[.,]079[.,]000/.test(printed),
    printed,
  );
  await showSheet(false);
  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await totals().evaluate(
    (el) => el.scrollWidth - el.clientWidth,
  );
  flow.check(
    "A",
    "Điện thoại: khối tổng không tràn ngang",
    overflow <= 1,
    overflow,
  );
}

async function runDebt(c) {
  for (const status of ["IN_PROGRESS", "COMPLETED"])
    await send("PATCH", `${CASES}/${c.id}/status`, { status });
  const lines = await send(
    "GET",
    `/api/v2/cashflow-garage/vouchers/case-debt-lines?caseId=${c.id}`,
  );
  const receivable = JSON.stringify(
    lines.filter((l) => l.direction === "RECEIVABLE"),
  );
  flow.check(
    "A",
    "Công nợ: khách 540.000, bảo hiểm 1.539.000",
    receivable.includes("540000") && receivable.includes("1539000"),
    receivable,
  );
  const gp = await send("GET", `${CASES}/${c.id}/gross-profit`);
  flow.check(
    "A",
    "Doanh thu 2.925.000, chi phí 1.000.000",
    Number(gp.revenue) === 2_925_000 && Number(gp.cost) === 1_000_000,
    `${gp.revenue}, ${gp.cost}`,
  );
}

try {
  const insured = await createCase("BH", {
    insuranceSplitWithTax: true,
    isInsuranceVehicle: true,
    insurerName: "Bảo hiểm E2E",
    deductibleAmount: 1_500_000,
  });
  const plain = await createCase("TT", { generalCommissionAmount: 1_000_000 });
  page = await newSharpPage(session.browser, session.page, {
    width: 1440,
    height: 900,
  });
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route(`**${CASES}/*`, async (route) => {
    const request = route.request();
    if (
      request.method() !== "GET" ||
      !legacyId ||
      !new URL(request.url()).pathname.endsWith(legacyId)
    )
      return route.fallback();
    const response = await route.fetch();
    const body = await response.json();
    const d = body.data ?? body;
    Object.assign(d, {
      totalAmountWithTax: 3_159_000,
      vatAmount: 234_000,
      customerReceivableAmount: 1_620_000,
      linkedInvoiceOutCount: 1,
    });
    delete d.quoteDetail.internalPaymentApplied;
    return route.fulfill({ response, json: body });
  });
  await runInsured(insured);
  await runLegacy(insured);
  await runPlain(plain);
  if (process.env.E2E_WITH_DEBT) await runDebt(insured);
  else
    console.log(
      "SKIP  Công nợ và chi phí khi Hoàn thành (đặt E2E_WITH_DEBT=1 để chạy)",
    );
  flow.check(
    "A",
    "Không có lỗi JavaScript",
    errors.length === 0,
    errors.join(" | "),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message);
  if (page) await flow.shotError(page);
} finally {
  for (const c of cases) {
    const r = await call("DELETE", `${CASES}/${c.id}`);
    if (r.status >= 400)
      console.log(`CHƯA XÓA phiếu thử ${c.caseCode} (${c.id}): ${r.status}`);
    // Tạo phiếu với số điện thoại mới sẽ sinh thêm hồ sơ khách.
    if (c.customerId) {
      const k = await call(
        "DELETE",
        `/api/v2/customers-garage/${c.customerId}`,
      );
      if (k.status >= 400)
        console.log(`CHƯA XÓA khách thử ${c.customerId}: ${k.status}`);
    }
  }
  await session.browser.close();
}
process.exit(await flow.finish());
