// E2E phiếu nhập ba trạng thái hóa đơn, tự khớp, thẻ kho và drawer bên phải (KINDU-6266, 6267, 6302), chụp ảnh từng bước.
// A. Nhập kho từ đơn mua ba món: không còn ô chọn hóa đơn, phiếu mở từ bên phải, cả ba món Chờ hóa đơn.
// B. Hóa đơn món 1 đúng số lượng, đúng giá: tự khớp.
// C. Hóa đơn món 2 lệch giá 4%: chỉ gợi ý, kế toán chọn phiếu nhập; nhập quá số lượng thì bị chặn.
// D. Món 3 không có hóa đơn: chốt ở tab Chờ hóa đơn, rồi chờ lại từ phiếu nhập.
// E. Thẻ kho món 1: chuyển chi nhánh 3, xuất 5; tổng nhập 10, tổng xuất 5, tồn 5.
// F. Phiếu thứ hai ba món, một hóa đơn ba dòng chưa gắn mã: chọn một lần cho cả phiếu, gỡ, chọn lại từ tab Chờ hóa đơn (KINDU-6285).
// Hóa đơn, phiếu điều chuyển và phiếu xuất dựng qua API; phần còn lại bấm trên giao diện.
// Kết quả xem được: `index.html` một file trong `e2e/.artifacts/garage-receipt-invoice/`.
// Cấu hình: E2E_WEB_URL, E2E_API_URL (suy từ PORT API, xem e2e-ports.mjs), E2E_PASSWORD (bắt buộc),
//   E2E_ADMIN_EMAIL, E2E_TAO_EMAIL, E2E_SUPPLIER_ID (nhà cung cấp có mã số thuế), E2E_CHROME_PATH.
// Kiểm 335 chỉ chạy khi API bật GARAGE_INVOICE_ACCRUAL_FROM (nhận biết qua bút toán của phiếu nhập).
// Ghi DB (không chạy trên production): 3 mã hàng, 2 đề nghị mua, 2 đơn mua, 2 phiếu nhập, 3 hóa đơn, 1 điều chuyển, 1 phiếu xuất.
// Dọn ở finally; còn lại đề nghị mua đã duyệt.
// Chạy: bun run e2e:garage-receipt-invoice
import {
  API,
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import {
  PART_GROUP,
  accountMap,
  revertNoInvoiceSteps,
  tidy,
} from "./garage-stock-helpers.mjs";
import { attachPrFile } from "./pr-attachment.mjs";
import { createTour } from "./tour-page.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const MAKER = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const SUPPLIER =
  process.env.E2E_SUPPLIER_ID ?? "02c760ca-2a7c-454b-9c52-28712653062b";
const tag = String(Date.now()).slice(-6);
const [OIL, PAD, BULB] = [
  { code: `E2ERI-LD-${tag}`, name: `Lọc dầu ${tag}`, qty: 10, price: 50000 },
  { code: `E2ERI-MP-${tag}`, name: `Má phanh ${tag}`, qty: 10, price: 100000 },
  { code: `E2ERI-BD-${tag}`, name: `Bóng đèn ${tag}`, qty: 10, price: 20000 },
];
const GOODS = [OIL, PAD, BULB];
const INV_OIL = `E2ERI${tag}1`;
const INV_PAD = `E2ERI${tag}2`;
const INV_ALL = `E2ERI${tag}3`;
const LEDGER = "/api/v2/inventory-movements-garage-invoice-ledger";
const RECEIPTS = "/api/v2/garage-goods-receipts";
const ORDERS = "/api/v2/procurement-orders-garage";
const REQUESTS = "/api/v2/procurement-requests-garage";
const TRANSFERS = "/api/v2/inventory-movements-garage-transfers";
const ISSUES = "/api/v2/inventory-movements-garage-issues";
const JOURNAL = "/api/v2/journal-entries-finance";
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
const vnd = (value) => Math.round(value).toLocaleString("vi-VN");

const FLOWS = {
  A: {
    title: "Nhập kho, chưa cần biết có hóa đơn hay không",
    intro:
      "Thủ kho chỉ ghi số lượng và đơn giá. Cột Hóa đơn là nhãn để xem, không phải ô để chọn. Hàng vừa nhập nằm ở trạng thái Chờ hóa đơn.",
  },
  B: {
    title: "Hóa đơn về đúng số lượng, đúng giá: phần mềm tự khớp",
    intro:
      "Phần mềm tự khớp khi cùng nhà cung cấp, cùng mã hàng, cùng số lượng, đơn giá lệch không quá 1% và chỉ có một phiếu nhập phù hợp.",
  },
  C: {
    title: "Hóa đơn lệch giá: kế toán chọn",
    intro:
      "Hóa đơn má phanh ghi 104.000 trong khi phiếu nhập ghi 100.000, lệch 4%. Phần mềm không tự quyết mà hiện gợi ý.",
  },
  D: {
    title: "Hàng không có hóa đơn",
    intro:
      "Chắc chắn không có hóa đơn thì kế toán chốt. Chốt nhầm vẫn đưa về chờ hóa đơn được.",
  },
  E: {
    title: "Thẻ kho không cộng hàng điều chuyển",
    intro:
      "Lọc dầu nhập 10, chuyển 3 sang chi nhánh khác, xuất dùng 5. Hàng chuyển đi vẫn là hàng của Garage nên không tính vào tổng nhập, tổng xuất.",
  },
  F: {
    title: "Một hóa đơn cho cả phiếu nhập",
    intro:
      "Phiếu nhập thứ hai có ba món, nhà cung cấp gửi một hóa đơn ba dòng, tên ghi khác tên trong kho. Kế toán chọn hóa đơn một lần, phần mềm xếp sẵn từng món.",
  },
};

let keySeq = 0;
const caller = (token) => {
  const raw = apiCall(token);
  return async (method, path, body) => {
    const r = await raw(method, path, body, {
      "idempotency-key": `e2e-rinv-${tag}-${++keySeq}`,
    });
    return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
  };
};
const adminToken = await apiLogin(EMAIL);
const makerToken = await apiLogin(MAKER);
const call = caller(adminToken);
const asMaker = caller(makerToken);
/** Dừng kịch bản ngay khi một bước dựng dữ liệu bị từ chối */
const must = async (label, request) => {
  const r = await request;
  if (!r.ok)
    throw new Error(
      `${label}: ${r.status} ${JSON.stringify(r.d)?.slice(0, 160)}`,
    );
  return r.d;
};
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
const poll = async (read, done, tries = 40) => {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
};

let receiptId = null;
let receiptNo = "";
let accrualOn = false;
/** Số dư 335 của lô: cộng mọi bút toán còn hiệu lực của phiếu nhập, hai hóa đơn và lần chốt */
const open335 = async () => {
  const ids = new Set();
  for (const text of [receiptNo, INV_OIL, INV_PAD]) {
    const list = await call(
      "GET",
      `${JOURNAL}?pageSize=50&search=${encodeURIComponent(text)}`,
    );
    for (const entry of list.d?.items ?? [])
      if (["PENDING", "POSTED"].includes(entry.status)) ids.add(entry.id);
  }
  let left = 0;
  for (const id of ids) {
    const entry = (await call("GET", `${JOURNAL}/${id}`)).d;
    for (const [code, [debit, credit]] of Object.entries(accountMap(entry)))
      if (code.startsWith("335")) left += credit - debit;
  }
  return left;
};
/** Bút toán ghi sau khi chứng từ lưu xong nên phải chờ; API tắt 335 thì bỏ qua */
const expect335 = async (name, want) => {
  if (!accrualOn) return;
  const left = await poll(open335, (value) => value === want);
  check(name, left === want, `còn ${left}`);
};

const tour = createTour({
  root: SHOTS,
  name: "garage-receipt-invoice",
  title: "Garage: phiếu nhập chờ hóa đơn, tự khớp hóa đơn",
  lead: "Một phiếu nhập ba món, mỗi món 10 cái: lọc dầu có hóa đơn đúng giá, má phanh có hóa đơn lệch giá, bóng đèn không có hóa đơn. Cuối trang là thẻ kho sau khi điều chuyển.",
  flows: FLOWS,
  checker: makeChecker(),
  readFacts: async () => ({
    label: "Sau bước này",
    items: [
      ...(await receiptLines()).map((line) => [
        line.itemName.replace(` ${tag}`, ""),
        STATUS[line.invoiceStatus] ?? line.invoiceStatus,
      ]),
      ...(accrualOn ? [["335 còn treo của phiếu", vnd(await open335())]] : []),
    ],
  }),
});
const { check } = tour;
const STATUS = {
  PENDING: "Chờ hóa đơn",
  INVOICED: "Đã có hóa đơn",
  NO_INVOICE: "Không có hóa đơn",
};
const receiptLines = async () =>
  (await call("GET", `${RECEIPTS}/${receiptId}`)).d?.lines ?? [];
const lineOf = async (item) =>
  (await receiptLines()).find((line) => line.itemCode === item.code);
const expectStatus = async (name, item, status) => {
  const line = await poll(
    () => lineOf(item),
    (value) => value?.invoiceStatus === status,
  );
  check(name, line?.invoiceStatus === status, line?.invoiceStatus);
};

const itemIds = [];
const invoiceIds = [];
const orderIds = [];
let firstReceiptId = null;
let secondReceiptId = null;
let transferId = null;
let issueId = null;

const { browser, page } = await openBrowser({ email: EMAIL });
await page.setViewportSize({ width: 1600, height: 900 });
const shot = (...args) => tour.shot(page, ...args);
const button = (name) => page.getByRole("button", { name, exact: true });
const tab = (name) => page.getByRole("tab", { name: new RegExp(name) }).first();
const rowOf = (text) =>
  page.locator("table tbody tr:visible").filter({ hasText: text }).first();
const search = async (text) => {
  const box = page.locator("input[placeholder^='Tìm kiếm']:visible").first();
  await box.waitFor({ timeout: 15000 });
  await box.fill(text);
};
const openStockTab = async (name, text) => {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab(name).waitFor({ timeout: 40000 });
  await tab(name).click();
  await search(text);
};
const openReceipt = async () => {
  await page.goto(`${WEB}/garage-stock-vouchers`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Nhập mua hàng").waitFor({ timeout: 40000 });
  await tab("Nhập mua hàng").click();
  await search(receiptNo);
  await rowOf(receiptNo).waitFor({ timeout: 30000 });
  await rowOf(receiptNo).getByRole("button").first().click();
  await receiptInvoices().waitFor({ timeout: 30000 });
};
const receiptInvoices = () => page.getByTestId("goods-receipt-invoices").last();
/** Drawer sát mép phải, cao gần hết màn hình; ở chế độ xem thông tin chung không quá hai hàng */
const checkFrame = async (name, { viewing = false, side = false } = {}) => {
  const dialog = page.getByRole("dialog").last();
  await page.waitForTimeout(400); // hết hiệu ứng trượt
  const box = await dialog.boundingBox();
  const { width, height } = page.viewportSize();
  const rows = await dialog
    .getByTestId("drawer-info-grid")
    .evaluateAll((grids) =>
      grids.map(
        (grid) =>
          new Set(
            [...grid.children].map((el) =>
              Math.round(el.getBoundingClientRect().top),
            ),
          ).size,
      ),
    );
  const hasSide =
    (await dialog.getByTestId("drawer-desktop-right-panel").count()) > 0;
  check(
    name,
    box &&
      width - box.x - box.width <= 40 &&
      box.height >= height * 0.9 &&
      hasSide === side &&
      (viewing ? rows.length === 1 && rows[0] <= 2 : true),
    JSON.stringify({ box, rows, hasSide }),
  );
};

/** Hóa đơn mua một dòng, đã gắn mã hàng (kế toán gắn một lần, các lần sau phần mềm nhớ) */
async function createInvoice(invoiceNo, item, unitPrice, partner) {
  const sum = item.qty * unitPrice;
  const invoice = await must(
    `hóa đơn ${invoiceNo}`,
    call("POST", "/api/v2/invoices", {
      invoiceNo,
      serialNo: "K26E2E",
      invoiceDate: today,
      direction: "IN",
      sellerName: partner.name,
      sellerTaxCode: partner.taxCode,
      buyerName: "E2E Garage",
      preVatAmount: sum,
      vatAmount: sum * 0.1,
      totalAmount: sum * 1.1,
      notes: `e2e garage-receipt-invoice ${tag}`,
      items: [
        {
          description: item.name,
          unit: "Cái",
          quantity: item.qty,
          unitPrice,
          preVatAmount: sum,
          vatRate: 10,
          vatAmount: sum * 0.1,
          totalAmount: sum * 1.1,
        },
      ],
    }),
  );
  invoiceIds.push(invoice.id);
  const link = await poll(
    async () =>
      (
        await call(
          "GET",
          `${LEDGER}/links?scope=all&pageSize=20&search=${invoiceNo}`,
        )
      ).d?.items?.[0],
    Boolean,
  );
  await must(
    `gắn mã ${item.code}`,
    call("PATCH", `${LEDGER}/links/${link?.id}`, { itemCode: item.code }),
  );
}

/** Đơn mua ba món đã phát hành: đề nghị, duyệt, lập đơn, gắn nhà cung cấp, phát hành */
async function createOrder(partner) {
  const request = await must(
    "đề nghị mua",
    asMaker("POST", REQUESTS, {
      requestDate: today,
      neededDate: today,
      title: `E2E phiếu nhập chờ hóa đơn ${tag}`,
      lines: GOODS.map((item) => ({
        lineType: "GOODS",
        itemCode: item.code,
        itemName: item.name,
        qtyRequested: item.qty,
        estUnitPrice: item.price,
      })),
    }),
  );
  await attachPrFile(API, { token: makerToken }, request.id);
  const approverId = JSON.parse(
    Buffer.from(adminToken.split(".")[1], "base64url").toString(),
  ).sub;
  await must(
    "gửi duyệt",
    asMaker("POST", `${REQUESTS}/${request.id}/submit`, { approverId }),
  );
  await must("duyệt", call("POST", `${REQUESTS}/${request.id}/approve`, {}));
  const approved = await must(
    "đọc đề nghị",
    call("GET", `${REQUESTS}/${request.id}`),
  );
  const order = await must(
    "đơn mua",
    asMaker("POST", ORDERS, {
      orderDate: today,
      requestId: request.id,
      lines: approved.lines.map((line) => ({
        lineType: line.lineType,
        itemCode: line.itemCode,
        itemName: line.itemName,
        qtyOrdered: Number(line.qtyRequested),
        unitPrice: Number(line.estUnitPrice),
        requestLineId: line.id,
      })),
    }),
  );
  orderIds.push(order.id);
  await must(
    "nhà cung cấp của đơn",
    call("PATCH", `${ORDERS}/${order.id}`, {
      supplierId: SUPPLIER,
      supplierName: partner.name,
    }),
  );
  // Đơn trong hạn mức được duyệt ngay khi gửi, chỉ còn phát hành
  await must(
    "gửi duyệt đơn",
    asMaker("POST", `${ORDERS}/${order.id}/submit`, {}),
  );
  await must("phát hành đơn", call("POST", `${ORDERS}/${order.id}/issue`, {}));
  return order;
}

try {
  // ---------- Dữ liệu nền: ba mã hàng, đơn mua đã phát hành ----------
  for (const item of GOODS) {
    const made = await must(
      `mã hàng ${item.code}`,
      call("POST", "/api/v2/items-garage", {
        itemCode: item.code,
        itemName: item.name,
        unit: "Cái",
        itemType: "PT",
        itemGroup: PART_GROUP,
      }),
    );
    itemIds.push(made.id);
  }
  const partner = await must(
    "nhà cung cấp thử",
    call("GET", `/api/v2/business-partners/${SUPPLIER}`),
  );
  const order = await createOrder(partner);

  // ---------- A. Nhập kho ----------
  await page.goto(`${WEB}/garage-stock-vouchers?fromOrder=${order.id}`, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(
    (name) =>
      [...document.querySelectorAll("input")].some((i) => i.value === name),
    BULB.name,
    { timeout: 40000 },
  );
  check(
    "A1 cột Hóa đơn chỉ để xem, không còn ô chọn",
    (await page.getByLabel("Hóa đơn 1", { exact: true }).count()) === 0 &&
      (await seen(page.getByText("Chờ hóa đơn", { exact: true }))),
  );
  await checkFrame("A2 phiếu nhập mở từ bên phải, một cột");
  await shot(
    "A",
    "phieu-nhap-moi",
    "Phiếu nhập từ đơn mua",
    "Phiếu mở từ bên phải, ba món điền sẵn theo đơn mua. Cột Hóa đơn ghi sẵn “Chờ hóa đơn”, thủ kho không phải chọn.",
  );
  const saved = page.waitForResponse(
    (r) => r.url().includes(RECEIPTS) && r.request().method() === "POST",
    { timeout: 30000 },
  );
  await button("Nhập kho").last().click();
  const body = await (await saved).json();
  receiptId = body?.data?.id ?? body?.id;
  firstReceiptId = receiptId;
  const receipt = await poll(
    async () => (await call("GET", `${RECEIPTS}/${receiptId}`)).d,
    (value) => value?.status === "POSTED",
  );
  receiptNo = receipt?.receiptNo ?? "";
  check(
    "A3 nhập kho xong, cả ba món chờ hóa đơn",
    receipt?.status === "POSTED" &&
      receipt.lines.length === 3 &&
      receipt.lines.every((line) => line.invoiceStatus === "PENDING"),
    JSON.stringify(receipt?.lines?.map((line) => line.invoiceStatus)),
  );
  accrualOn =
    (await poll(open335, (value) => value === 1700000, 20)) === 1700000;
  console.log(`[ENV] ghi treo 335: ${accrualOn ? "bật" : "tắt"}`);
  await openReceipt();
  await checkFrame(
    "A4 phiếu đã nhập: thông tin trong hai hàng, hóa đơn ở cột phải",
    { viewing: true, side: true },
  );
  await shot(
    "A",
    "phieu-cho-hoa-don",
    "Nhập kho xong, phiếu chờ hóa đơn",
    accrualOn
      ? "Khối “Hóa đơn của phiếu” liệt kê từng món. Kế toán đang treo 335 đúng giá trị phiếu: 500.000 + 1.000.000 + 200.000 = 1.700.000."
      : "Khối “Hóa đơn của phiếu” liệt kê từng món và cho biết món nào còn chờ hóa đơn.",
    { facts: true, focus: receiptInvoices() },
  );
  await openStockTab("Chờ hóa đơn", receiptNo);
  check(
    "A5 tab Chờ hóa đơn có đủ ba dòng của phiếu",
    (await seen(rowOf(BULB.code), 30000)) &&
      (await page
        .locator("table tbody tr:visible")
        .filter({ hasText: receiptNo })
        .count()) === 3,
  );
  await shot(
    "A",
    "tab-cho-hoa-don",
    "Danh sách hàng đang chờ hóa đơn",
    "Tồn kho Garage có thêm tab “Chờ hóa đơn”: hàng nào nhập rồi mà chưa có hóa đơn, chờ mấy ngày, giá trị bao nhiêu. Quá 30 ngày thì số ngày được tô nổi.",
  );

  // ---------- B. Tự khớp ----------
  await createInvoice(INV_OIL, OIL, OIL.price, partner);
  await expectStatus("B1 lọc dầu tự khớp hóa đơn", OIL, "INVOICED");
  check(
    "B2 cặp ghi là tự khớp",
    (await lineOf(OIL))?.matchedInvoices?.[0]?.matchedBy === "AUTO",
  );
  await expect335("B3 335 giảm đúng 500.000, còn 1.200.000", 1200000);
  await openReceipt();
  await shot(
    "B",
    "tu-khop",
    "Lọc dầu đã có hóa đơn",
    `Hóa đơn ${INV_OIL} ghi 10 cái, giá 50.000, trùng với phiếu nhập nên phần mềm tự khớp, không ai phải bấm. Dòng dưới món hàng cho biết số hóa đơn và ghi “tự khớp”.`,
    { facts: true, focus: receiptInvoices() },
  );

  // ---------- C. Lệch giá ----------
  await createInvoice(INV_PAD, PAD, 104000, partner);
  await new Promise((res) => setTimeout(res, 1500));
  check(
    "C1 lệch 4% thì không tự khớp",
    (await lineOf(PAD))?.invoiceStatus === "PENDING",
  );
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Ghép dòng hóa đơn").waitFor({ timeout: 40000 });
  await tab("Ghép dòng hóa đơn").click();
  await page.getByText("Hóa đơn đã ghép", { exact: true }).first().click();
  const scope = page.getByText("Mọi hóa đơn", { exact: true });
  if (await seen(scope, 5000)) await scope.last().click();
  // Bảng mặc định lọc hóa đơn chưa xong; bỏ lọc để thấy hóa đơn đã ghép mã hàng
  const clear = page
    .locator("button:visible", { hasText: /^\(\d+\)$/ })
    .first()
    .locator("xpath=following::button[1]");
  if (await seen(clear, 5000)) await clear.click();
  await search(INV_PAD);
  const suggested = rowOf(INV_PAD).getByText("Có gợi ý", { exact: true });
  check("C2 cột Phiếu nhập báo Có gợi ý", await seen(suggested, 30000));
  await suggested.scrollIntoViewIfNeeded();
  await shot(
    "C",
    "co-goi-y",
    "Dòng hóa đơn báo có gợi ý",
    "Ở tab “Ghép dòng hóa đơn”, cột “Phiếu nhập” của hóa đơn má phanh ghi “Có gợi ý”: có phiếu cùng nhà cung cấp, cùng mã hàng nhưng giá lệch.",
    { focus: suggested },
  );
  await suggested.click();
  const pickBox = page.getByRole("checkbox", { name: `Chọn ${receiptNo}` });
  check("C3 cửa sổ chọn có đúng phiếu nhập", await seen(pickBox));
  await pickBox.click();
  const qtyBox = page.getByLabel(`Số khớp ${receiptNo}`);
  await qtyBox.fill("12");
  await qtyBox.press("Tab");
  check(
    "C4 nhập 12 trong khi chỉ còn 10 thì báo lỗi và khóa nút Khớp",
    (await seen(page.getByRole("alert"), 5000)) &&
      (await button("Khớp").isDisabled()),
  );
  await shot(
    "C",
    "vuot-so-luong",
    "Nhập quá số lượng thì không khớp được",
    "Hóa đơn và phiếu nhập đều 10 cái, gõ 12 thì phần mềm báo vượt và khóa nút “Khớp”.",
  );
  await qtyBox.fill("10");
  await qtyBox.press("Tab");
  await shot(
    "C",
    "chon-phieu-nhap",
    "Kế toán chọn phiếu nhập",
    "Cột “Lệch giá” cho thấy phiếu nhập và hóa đơn chênh nhau bao nhiêu. Tích phiếu, kiểm số khớp rồi bấm “Khớp”.",
  );
  await button("Khớp").click();
  await expectStatus("C5 má phanh đã có hóa đơn", PAD, "INVOICED");
  await expect335("C6 335 giảm đúng 1.000.000, còn 200.000", 200000);
  await openReceipt();
  await shot(
    "C",
    "da-khop-tay",
    "Má phanh đã có hóa đơn",
    accrualOn
      ? "Cặp này ghi “kế toán chọn”. 335 tất toán đúng 1.000.000 như lúc nhập kho; phần hóa đơn cao hơn, 10 × 4.000 = 40.000, ghi vào giá vốn. 335 chỉ còn 200.000 của bóng đèn."
      : "Cặp này ghi “kế toán chọn” để phân biệt với cặp phần mềm tự khớp.",
    { facts: true, focus: receiptInvoices() },
  );

  // ---------- D. Không có hóa đơn ----------
  await openStockTab("Chờ hóa đơn", receiptNo);
  await rowOf(BULB.code).waitFor({ timeout: 30000 });
  check(
    "D1 chỉ còn bóng đèn chờ hóa đơn",
    (await page
      .locator("table tbody tr:visible")
      .filter({ hasText: receiptNo })
      .count()) === 1,
  );
  await rowOf(BULB.code).click({ button: "right" });
  await page.getByRole("menu").first().waitFor({ timeout: 10000 });
  await shot(
    "D",
    "menu-chot",
    "Còn lại bóng đèn",
    "Hai món kia đã rời danh sách. Bấm chuột phải vào dòng để chọn hóa đơn, chốt không có hóa đơn hoặc xem phiếu nhập. Nhiều dòng thì tích ô đầu dòng rồi chốt một lần.",
  );
  await page
    .getByRole("menuitem", { name: "Chốt không có hóa đơn", exact: true })
    .click();
  await page.getByText("Chốt không có hóa đơn?", { exact: true }).waitFor();
  await shot(
    "D",
    "xac-nhan-chot",
    "Hỏi lại trước khi chốt",
    "Hộp xác nhận nói rõ việc sẽ xảy ra: công nợ chuyển sang sổ không hóa đơn, hàng còn trong kho chuyển theo.",
  );
  await button("Chốt không có hóa đơn").last().click();
  await expectStatus("D2 bóng đèn không có hóa đơn", BULB, "NO_INVOICE");
  await expect335("D3 335 của phiếu về 0", 0);
  await openReceipt();
  await shot(
    "D",
    "da-chot",
    "Phiếu đã rõ cả ba món",
    accrualOn
      ? "Lọc dầu, má phanh đã có hóa đơn; bóng đèn không có hóa đơn. 335 của phiếu về 0, 200.000 tiền bóng đèn nằm ở công nợ sổ không hóa đơn."
      : "Lọc dầu, má phanh đã có hóa đơn; bóng đèn không có hóa đơn.",
    { facts: true, focus: receiptInvoices() },
  );
  await page.getByLabel(`Chờ lại hóa đơn ${BULB.code}`).click();
  await page.getByText("Chờ lại hóa đơn?", { exact: true }).waitFor();
  await button("Chờ lại hóa đơn").last().click();
  await expectStatus("D4 bỏ chốt thì chờ lại hóa đơn", BULB, "PENDING");
  await expect335("D5 335 quay lại 200.000", 200000);
  await seen(receiptInvoices().getByText("Chờ hóa đơn", { exact: true }));
  await shot(
    "D",
    "bo-chot",
    "Chốt nhầm thì đưa về chờ hóa đơn",
    "Bấm “Chờ lại hóa đơn” trên phiếu nhập: bóng đèn quay lại trạng thái chờ, sổ sách trở về như trước khi chốt.",
    { facts: true, focus: receiptInvoices() },
  );

  // ---------- E. Thẻ kho ----------
  const warehouses = (
    await must("kho", call("GET", "/api/v2/warehouses-garage?pageSize=100"))
  ).items.filter((w) => w.purpose === "MAIN");
  const home =
    warehouses.find((w) => w.branchId === receipt.branchId) ?? warehouses[0];
  const other = warehouses.find((w) => w.branchId !== home.branchId);
  const line = (qty) => ({
    itemCode: OIL.code,
    itemName: OIL.name,
    unit: "Cái",
    qty,
  });
  const transfer = await must(
    "điều chuyển",
    call("POST", TRANSFERS, {
      voucherDate: today,
      branchId: home.branchId,
      fromWarehouseId: home.id,
      toWarehouseId: other.id,
      toBranchId: other.branchId,
      remarks: `e2e garage-receipt-invoice ${tag}`,
      lines: [line(3)],
    }),
  );
  transferId = transfer.id;
  await must("gửi hàng", call("POST", `${TRANSFERS}/${transferId}/send`, {}));
  await must("nhận hàng", call("POST", `${TRANSFERS}/${transferId}/post`, {}));
  const issue = await must(
    "xuất kho",
    call("POST", ISSUES, {
      voucherDate: today,
      branchId: home.branchId,
      partnerName: "E2E",
      lines: [line(5)],
    }),
  );
  issueId = issue.id;
  await must("ghi sổ xuất", call("POST", `${ISSUES}/${issueId}/post`, {}));
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Chờ hóa đơn").waitFor({ timeout: 40000 });
  await search(OIL.code);
  await rowOf(OIL.code).waitFor({ timeout: 30000 });
  await rowOf(OIL.code).getByRole("button").first().click();
  const kpi = (key) => page.getByTestId(`stock-ledger-kpi-${key}`);
  await kpi("in").getByText("10", { exact: true }).waitFor({ timeout: 20000 });
  const totals = {};
  for (const key of ["in", "out", "balance"])
    totals[key] = (await kpi(key).innerText()).split("\n").pop().trim();
  check(
    "E1 thẻ kho: tổng nhập 10, tổng xuất 5, tồn 5",
    totals.in === "10" && totals.out === "5" && totals.balance === "5",
    JSON.stringify(totals),
  );
  await shot(
    "E",
    "the-kho",
    "Thẻ kho lọc dầu",
    `Hai dòng chuyển chi nhánh vẫn hiện để tra cứu nhưng không cộng vào tổng. Tổng nhập 10, tổng xuất 5, tồn cuối 5: 3 ở ${other.branchName}, 2 ở ${home.branchName}. Trước đây thẻ này ghi nhập 13, xuất 8.`,
  );

  // ---------- F. Một hóa đơn cho cả phiếu ----------
  const second = await must(
    "đọc đơn mua thứ hai",
    call("GET", `${ORDERS}/${(await createOrder(partner)).id}`),
  );
  const draft = await must(
    "phiếu nhập thứ hai",
    call("POST", RECEIPTS, {
      receiptDate: today,
      supplierId: SUPPLIER,
      supplierName: partner.name,
      branchId: second.branchId ?? undefined,
      garageProcurementOrderId: second.id,
      status: "DRAFT",
      lines: GOODS.map((item) => ({
        itemCode: item.code,
        itemName: item.name,
        unit: "Cái",
        qtyReceived: item.qty,
        unitCost: item.price,
        procurementOrderLineId: second.lines.find(
          (l) => l.itemCode === item.code,
        )?.id,
      })),
    }),
  );
  secondReceiptId = draft.id;
  await must(
    "nhập kho phiếu thứ hai",
    call("POST", `${RECEIPTS}/${draft.id}/post`, {}),
  );
  receiptId = draft.id;
  receiptNo = draft.receiptNo;
  const names = {
    [OIL.code]: `Lọc nhớt xe Vios ${tag}`,
    [PAD.code]: `Bố thắng trước ${tag}`,
    [BULB.code]: `Bóng H4 ${tag}`,
  };
  const priceOf = (item) => (item === PAD ? 104000 : item.price);
  const preVat = GOODS.reduce((n, item) => n + item.qty * priceOf(item), 0);
  const whole = await must(
    `hóa đơn ${INV_ALL}`,
    call("POST", "/api/v2/invoices", {
      invoiceNo: INV_ALL,
      serialNo: "K26E2E",
      invoiceDate: today,
      direction: "IN",
      sellerName: partner.name,
      sellerTaxCode: partner.taxCode,
      buyerName: "E2E Garage",
      preVatAmount: preVat,
      vatAmount: preVat * 0.1,
      totalAmount: preVat * 1.1,
      notes: `e2e garage-receipt-invoice ${tag}`,
      items: GOODS.map((item) => ({
        description: names[item.code],
        unit: "Cái",
        quantity: item.qty,
        unitPrice: priceOf(item),
        preVatAmount: item.qty * priceOf(item),
        vatRate: 10,
        vatAmount: item.qty * priceOf(item) * 0.1,
        totalAmount: item.qty * priceOf(item) * 1.1,
      })),
    }),
  );
  invoiceIds.push(whole.id);
  const groupRow = () => receiptInvoices().getByText(`Hóa đơn ${INV_ALL}`);
  const submitWhole = async () => {
    const sent = page.waitForResponse(
      (res) =>
        res.request().method() === "POST" &&
        res.url().includes(`/receipts/${receiptId}/invoices/${whole.id}`),
      { timeout: 30000 },
    );
    await button("Khớp").click();
    return (await sent).ok();
  };
  const allInvoiced = () =>
    poll(receiptLines, (lines) =>
      lines.every((line) => line.invoiceStatus === "INVOICED"),
    );
  await openReceipt();
  check(
    "F1 cả phiếu chỉ có một nút Chọn hóa đơn",
    (await button("Chọn hóa đơn").count()) === 1,
  );
  await shot(
    "F",
    "phieu-ba-mon",
    "Phiếu ba món đang chờ hóa đơn",
    "Nút “Chọn hóa đơn” nằm ở đầu khối, dùng cho cả phiếu.",
    { facts: true, focus: receiptInvoices() },
  );
  await button("Chọn hóa đơn").click();
  const best = page.getByRole("radio", { name: new RegExp(INV_ALL) });
  check(
    "F2 hóa đơn chưa gắn mã vẫn hiện, đứng đầu và được chọn sẵn",
    (await seen(best)) && (await best.isChecked()),
  );
  await shot(
    "F",
    "chon-hoa-don",
    "Chọn hóa đơn",
    `Danh sách gồm hóa đơn của đúng nhà cung cấp, hóa đơn ${INV_ALL} hợp nhiều món nhất nên được chọn sẵn. Hóa đơn chưa ai gắn mã hàng cũng có ở đây.`,
  );
  await button("Xem từng món").click();
  const lineBox = (item) =>
    page.getByRole("combobox", { name: `Dòng trên hóa đơn ${item.code}` });
  await lineBox(OIL).waitFor({ timeout: 20000 });
  check(
    "F3 lọc dầu và bóng đèn xếp sẵn, má phanh lệch giá để trống",
    (await lineBox(OIL).innerText()).includes(names[OIL.code]) &&
      (await lineBox(BULB).innerText()).includes(names[BULB.code]) &&
      (await lineBox(PAD).innerText()).includes("Không có trên hóa đơn"),
  );
  await lineBox(PAD).click();
  const padOption = page.getByRole("option", {
    name: new RegExp(names[PAD.code]),
  });
  await padOption.waitFor({ timeout: 10000 });
  await shot(
    "F",
    "chon-dong",
    "Món phần mềm chưa chắc thì tự chọn",
    "Lọc dầu và bóng đèn trùng số lượng, trùng giá nên đã xếp sẵn. Má phanh lệch giá nên để trống, kế toán chọn dòng “Bố thắng trước”.",
  );
  await padOption.click();
  check(
    "F4 báo lệch +4% và ba tên hàng mới sẽ nhớ",
    (await seen(page.getByText("+4%", { exact: true }), 5000)) &&
      (await seen(page.getByText(/sẽ được nhớ cho lần sau: 3/), 5000)),
  );
  await shot(
    "F",
    "xem-tung-mon",
    "Xem lại rồi khớp",
    "Đủ ba món trên một màn hình. Khớp xong thì tên trên hóa đơn được nhớ, hóa đơn sau cùng tên tự nhận ra mã hàng.",
  );
  check("F5 khớp một lần được cả phiếu", await submitWhole());
  const done = await allInvoiced();
  check(
    "F6 cả ba món đã có đúng một hóa đơn",
    done.length === 3 &&
      done.every(
        (line) =>
          line.invoiceStatus === "INVOICED" &&
          line.matchedInvoices?.[0]?.invoiceNo === INV_ALL,
      ),
    JSON.stringify(done.map((line) => line.invoiceStatus)),
  );
  await openReceipt();
  await groupRow().waitFor({ timeout: 20000 });
  check(
    "F7 khối hóa đơn gộp thành một dòng 3/3 món",
    await seen(receiptInvoices().getByText(/3\/3 món/), 5000),
  );
  await shot(
    "F",
    "da-khop-ca-phieu",
    "Phiếu gộp theo hóa đơn",
    "Một dòng cho hóa đơn, bên dưới là các món thuộc hóa đơn đó.",
    { facts: true, focus: receiptInvoices() },
  );
  await page.getByLabel(`Gỡ ${INV_ALL}`).click();
  await page
    .getByText("Gỡ hóa đơn khỏi phiếu nhập?", { exact: true })
    .waitFor();
  await button("Gỡ").last().click();
  const released = await poll(receiptLines, (lines) =>
    lines.every((line) => line.invoiceStatus === "PENDING"),
  );
  check(
    "F8 gỡ một lần thì cả ba món chờ lại",
    released.every((line) => line.invoiceStatus === "PENDING"),
  );
  await openStockTab("Chờ hóa đơn", receiptNo);
  await rowOf(PAD.code).waitFor({ timeout: 30000 });
  await rowOf(PAD.code).click({ button: "right" });
  await page
    .getByRole("menuitem", { name: "Chọn hóa đơn", exact: true })
    .click();
  await best.waitFor({ timeout: 20000 });
  await button("Xem từng món").click();
  await lineBox(PAD).waitFor({ timeout: 20000 });
  check(
    "F9 chọn lại từ tab Chờ hóa đơn: cả ba món đã xếp sẵn vì mã đã gắn",
    (await lineBox(PAD).innerText()).includes(names[PAD.code]) &&
      !(await button("Khớp").isDisabled()),
  );
  await lineBox(PAD).click();
  check(
    "F10 danh sách dòng hóa đơn nổi trên cửa sổ khi mở từ trang tồn kho",
    await padOption
      .click({ timeout: 5000 })
      .then(() => true)
      .catch(() => false),
  );
  await shot(
    "F",
    "chon-lai-tu-tab",
    "Chọn từ danh sách chờ cũng ra cùng cửa sổ",
    "Mã hàng đã gắn từ lần trước nên cả ba món xếp sẵn, kể cả món lệch giá.",
  );
  check("F11 khớp lại được", await submitWhole());
  check(
    "F12 phiếu lại đủ hóa đơn",
    (await allInvoiced()).every((line) => line.invoiceStatus === "INVOICED"),
  );
} catch (error) {
  check("Kịch bản chạy hết", false, error?.message ?? error);
  await tour.shotError(page);
} finally {
  await browser.close();
  const draftTransfer =
    transferId &&
    (await call("GET", `${TRANSFERS}/${transferId}`)).d?.status === "DRAFT";
  const draftIssue =
    issueId &&
    (await call("GET", `${ISSUES}/${issueId}`)).d?.status === "DRAFT";
  const undo = (label, path, id, draft) =>
    id
      ? [
          draft
            ? [`xóa ${label} nháp`, "DELETE", `${path}/${id}`]
            : [`hủy ${label}`, "POST", `${path}/${id}/cancel`, {}],
        ]
      : [];
  const receiptIds = [
    ...new Set([firstReceiptId, secondReceiptId].filter(Boolean)),
  ];
  await tidy({ call, check }, [
    ...(await revertNoInvoiceSteps(call, receiptIds)),
    ...undo("phiếu xuất", ISSUES, issueId, draftIssue),
    ...undo("điều chuyển", TRANSFERS, transferId, draftTransfer),
    ...invoiceIds.map((id) => [
      "xóa hóa đơn",
      "DELETE",
      `/api/v2/invoices/${id}`,
    ]),
    [
      "quét lại dòng hóa đơn",
      "POST",
      `${LEDGER}/links/rescan`,
      { dateFrom: today, dateTo: today },
    ],
    ...receiptIds.flatMap((id) => undo("phiếu nhập", RECEIPTS, id, false)),
    ...orderIds.map((id) => [
      "hủy đơn mua",
      "POST",
      `${ORDERS}/${id}/cancel`,
      { reason: "dọn e2e" },
    ]),
    ...itemIds.map((id) => [
      "xóa mã hàng",
      "DELETE",
      `/api/v2/items-garage/${id}`,
    ]),
  ]);
}
process.exit(tour.finish());
