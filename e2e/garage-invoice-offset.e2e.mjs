// E2E hóa đơn thay thế và bù phiếu nhập không hóa đơn (KINDU-6199) trên trang Tồn kho Garage.
// API phải chạy với `GARAGE_INVOICE_STOCK_FROM` đã đặt (ngày <= hôm nay).
// A. Tab "Ghép dòng hóa đơn": mở modal ghép, nhập mã hàng thực, bật "Thay cho hàng khác", chọn dòng phiếu nhập
//    không hóa đơn và số lượng bù, bấm Ghép: dòng mang cờ thay thế, có số bù; bảng hiện nhãn "Thay thế" và số phiếu nhập.
// B. Drawer phiếu nhập (`/garage-stock-vouchers?receipt=`) hiện khối "Hóa đơn bù cho phiếu nhập này".
// C. Mở lại modal, bỏ "Thay cho hàng khác", bấm Ghép: phần bù được gỡ.
// Cấu hình: E2E_WEB_URL, E2E_API_URL (mặc định suy từ PORT API, xem e2e-ports.mjs), E2E_PASSWORD (bắt buộc),
//   E2E_ADMIN_EMAIL (mặc định ai-test-admin@example.com), E2E_TAO_EMAIL (mặc định ai-test-tao@example.com), E2E_CHROME_PATH.
// Ghi DB (không chạy trên production): 1 mã hàng, 1 đề nghị mua, 1 đơn mua, 1 phiếu nhập không hóa đơn, 1 hóa đơn mua.
// Dọn ở finally: xóa mềm hóa đơn rồi quét lại (phần bù tự gỡ), hủy phiếu nhập, xóa mềm mã hàng.
// Chạy: bun run e2e:garage-invoice-offset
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
import { tidy } from "./garage-stock-helpers.mjs";
import { attachPrFile } from "./pr-attachment.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const MAKER = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const { state, check } = makeChecker();
const tag = String(Date.now()).slice(-8);
// NCC thử có sẵn trên demo (cùng hằng với garage-procurement), để phiếu nhập mang nhà cung cấp.
const SUPPLIER =
  process.env.E2E_SUPPLIER_ID ?? "02c760ca-2a7c-454b-9c52-28712653062b";
const ITEM = `E2EOF-${tag}`;
const INVOICE_NO = `E2EOF${tag}`;
const LINE = `E2E tên thay thế trên hóa đơn ${tag}`;
const LEDGER = "/api/v2/inventory-movements-garage-invoice-ledger";
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
let keySeq = 0;
const caller = (token) => {
  const raw = apiCall(token);
  return async (method, path, body) => {
    const r = await raw(method, path, body, {
      "idempotency-key": `e2e-invoffset-${tag}-${++keySeq}`,
    });
    return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
  };
};
const adminToken = await apiLogin(EMAIL);
const makerToken = await apiLogin(MAKER);
const call = caller(adminToken);
const asMaker = caller(makerToken);
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
async function poll(read, done, tries = 20) {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
}
const link = async () =>
  (
    await call(
      "GET",
      `${LEDGER}/links?scope=all&pageSize=50&search=${encodeURIComponent(INVOICE_NO)}`,
    )
  ).d?.items?.[0] ?? null;

let itemId = null;
let invoiceId = null;
let receiptId = null;

const { browser, page } = await openBrowser({ email: EMAIL });
const tab = (name) => page.getByRole("tab", { name: new RegExp(name) });
const rowOf = (text) =>
  page.locator("table tbody tr:visible").filter({ hasText: text }).first();
const search = async (text) => {
  const box = page.locator("input[placeholder^='Tìm kiếm']:visible");
  if (!(await seen(box, 3000)))
    await page
      .getByRole("button", { name: /Tìm kiếm/ })
      .locator("visible=true")
      .first()
      .click();
  await box.first().fill(text);
};
/** Bỏ bộ lọc trạng thái mặc định (Chờ ghép, Thiếu tồn) để thấy dòng đã ghi sổ: nút X ngay sau nút lọc */
const clearFilters = async () => {
  const clear = page
    .locator("button:visible", { hasText: /^\(\d+\)$/ })
    .first()
    .locator("xpath=following::button[1]");
  if (await seen(clear, 5000)) await clear.click();
};
const openModal = async (posted = false) => {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Ghép dòng hóa đơn").first().waitFor({ timeout: 40000 });
  await tab("Ghép dòng hóa đơn").first().click();
  await page.getByText("Hóa đơn đã ghép", { exact: true }).first().click();
  const allScope = page.getByText("Mọi hóa đơn", { exact: true });
  if (await seen(allScope, 5000)) await allScope.last().click();
  if (posted) await clearFilters();
  await search(INVOICE_NO);
  await rowOf(LINE).getByText(INVOICE_NO, { exact: true }).first().click();
  return page.getByLabel("Mã hàng trong danh mục");
};

try {
  // ---------- Dữ liệu nền qua API ----------
  const item = await call("POST", "/api/v2/items-garage", {
    itemCode: ITEM,
    itemName: `E2E hàng thực ${tag}`,
    unit: "Cái",
    itemType: "PT",
  });
  itemId = item.d?.id ?? null;
  const pr = await asMaker("POST", "/api/v2/procurement-requests-garage", {
    requestDate: today,
    neededDate: today,
    title: `E2E bù phiếu nhập ${tag}`,
    lines: [
      {
        lineType: "GOODS",
        itemCode: ITEM,
        itemName: `E2E hàng thực ${tag}`,
        qtyRequested: 4,
        estUnitPrice: 100000,
      },
    ],
  });
  const prId = pr.d?.id;
  await attachPrFile(API, { token: makerToken }, prId);
  // Id người duyệt lấy từ `sub` của token, không cần gọi thêm API.
  const approverId = JSON.parse(
    Buffer.from(adminToken.split(".")[1], "base64url").toString(),
  ).sub;
  await asMaker("POST", `/api/v2/procurement-requests-garage/${prId}/submit`, {
    approverId,
  });
  await call("POST", `/api/v2/procurement-requests-garage/${prId}/approve`, {});
  const prLines =
    (await call("GET", `/api/v2/procurement-requests-garage/${prId}`)).d
      ?.lines ?? [];
  const po = await call("POST", "/api/v2/procurement-orders-garage", {
    orderDate: today,
    requestId: prId,
    lines: prLines.map((l) => ({
      lineType: l.lineType,
      itemCode: ITEM,
      itemName: l.itemName,
      qtyOrdered: 4,
      unitPrice: 100000,
      requestLineId: l.id,
    })),
  });
  const poId = po.d?.id;
  await call("PATCH", `/api/v2/procurement-orders-garage/${poId}`, {
    supplierId: SUPPLIER,
  });
  await call("POST", `/api/v2/procurement-orders-garage/${poId}/submit`, {});
  await call("POST", `/api/v2/procurement-orders-garage/${poId}/approve`, {});
  await call("POST", `/api/v2/procurement-orders-garage/${poId}/issue`, {});
  const issued = (
    await call("GET", `/api/v2/procurement-orders-garage/${poId}`)
  ).d;
  const receipt = await call("POST", "/api/v2/garage-goods-receipts", {
    receiptDate: today,
    supplierId: issued?.supplierId,
    supplierName: issued?.supplierName ?? "E2E NCC",
    branchId: issued?.branchId ?? undefined,
    garageProcurementOrderId: poId,
    status: "DRAFT",
    lines: (issued?.lines ?? []).map((l) => ({
      itemCode: ITEM,
      itemName: l.itemName,
      unit: "Cái",
      qtyReceived: 4,
      unitCost: 100000,
      procurementOrderLineId: l.id,
      hasInvoice: false,
    })),
  });
  receiptId = receipt.d?.id ?? null;
  const receiptNo = receipt.d?.receiptNo;
  const posted = receiptId
    ? await call("POST", `/api/v2/garage-goods-receipts/${receiptId}/post`, {})
    : null;
  const invoice = await call("POST", "/api/v2/invoices", {
    invoiceNo: INVOICE_NO,
    serialNo: "K26E2E",
    invoiceDate: today,
    direction: "IN",
    sellerName: "E2E NCC xuất hóa đơn",
    buyerName: "E2E Garage",
    preVatAmount: 600000,
    vatAmount: 60000,
    totalAmount: 660000,
    notes: `e2e garage-invoice-offset ${tag}`,
    items: [
      {
        description: LINE,
        unit: "Cái",
        quantity: 5,
        unitPrice: 120000,
        preVatAmount: 600000,
        vatRate: 10,
        vatAmount: 60000,
        totalAmount: 660000,
      },
    ],
  });
  invoiceId = invoice.d?.id ?? null;
  check(
    "A0 dữ liệu nền: mã hàng, phiếu nhập không hóa đơn đã ghi sổ, hóa đơn mua",
    itemId && posted?.ok && invoiceId && (await link())?.status === "PENDING",
    `${item.status} ${pr.status} ${po.status} ${receipt.status} ${posted?.status} ${invoice.status}`,
  );

  // ---------- A. Ghép thay thế kèm bù ----------
  const codeInput = await openModal();
  check("A1 mở modal ghép từ số hóa đơn", await seen(codeInput));
  await codeInput.first().fill(ITEM);
  await page.getByTestId("invoice-substitute-switch").click();
  const offsetBox = page.getByTestId("invoice-substitute-offset");
  check(
    "A2 bật Thay cho hàng khác: hiện phần chọn phiếu nhập",
    await seen(offsetBox),
  );
  await offsetBox.getByRole("combobox").first().click();
  await page.getByText(new RegExp(receiptNo)).last().click();
  const qtyInput = page.getByLabel("Số lượng bù");
  const prefilled = (await seen(qtyInput))
    ? await qtyInput.first().inputValue()
    : null;
  check(
    "A3 chọn phiếu nhập: số bù điền sẵn 4 (trần)",
    prefilled === "4",
    prefilled,
  );
  await qtyInput.first().fill("9");
  const blocked = await page
    .getByRole("button", { name: "Ghép", exact: true })
    .isDisabled();
  check("A4 nhập vượt trần thì nút Ghép bị khóa", blocked);
  await qtyInput.first().fill("3");
  await page.screenshot({ path: SHOTS + "gio-modal.png" });
  await page.getByRole("button", { name: "Ghép", exact: true }).click();
  const linked = await poll(link, (l) => l?.offsetQty === 3);
  check(
    "A5 bấm Ghép: dòng mang cờ thay thế, bù 3 cho phiếu nhập",
    linked?.isSubstitute === true &&
      linked.offsetQty === 3 &&
      linked.offsetReceiptNo === receiptNo &&
      linked.itemCode === ITEM,
    JSON.stringify(linked),
  );
  await clearFilters();
  const row = rowOf(LINE);
  check(
    "A6 bảng hiện nhãn Thay thế và số phiếu nhập được bù",
    (await seen(row.getByText("Thay thế", { exact: true }))) &&
      (await seen(row.getByText(`${receiptNo} · 3`))),
  );
  await page.screenshot({ path: SHOTS + "gio-table.png" });
  // Bút toán hóa đơn: vế đảo ở sổ không hóa đơn ghi Nợ 331 đúng số đã ghi lúc nhập (3 × 100.000).
  // API nhật ký chưa trả đối tượng theo dòng; NCC trên dòng này do smoke garage-invoice-offset kiểm.
  await call("POST", "/api/v2/posting-flow-finance/sync", {
    scope: "INVOICE",
    dateFrom: today,
    dateTo: today,
    ids: [invoiceId],
  });
  // Mỗi bút toán thuộc một sổ: vế đảo nằm ở bút toán của sổ không hóa đơn, nên đọc mọi bút toán của hóa đơn.
  const entries = await poll(
    async () => {
      const list = await call(
        "GET",
        `/api/v2/journal-entries-finance?pageSize=50&search=${INVOICE_NO}`,
      );
      const hits = (list.d?.items ?? []).filter(
        (e) => e.sourceId === invoiceId,
      );
      return Promise.all(
        hits.map(
          async (e) =>
            (await call("GET", `/api/v2/journal-entries-finance/${e.id}`)).d,
        ),
      );
    },
    (list) => list.length > 1,
  );
  const entryLines = (entries ?? []).flatMap((e) => e.lines ?? []);
  const reversal = entryLines.find(
    (l) =>
      Number(l.debit) === 300000 && String(l.accountCode).startsWith("331"),
  );
  check(
    "A7 bút toán hóa đơn có vế đảo sổ không hóa đơn: Nợ 331 300.000",
    Boolean(reversal),
    JSON.stringify(entryLines.map((l) => [l.accountCode, l.debit, l.credit])),
  );

  // ---------- B. Phía phiếu nhập ----------
  await page.goto(`${WEB}/garage-stock-vouchers?receipt=${receiptId}`, {
    waitUntil: "domcontentloaded",
  });
  const offsets = page.getByTestId("goods-receipt-invoice-offsets");
  const shown = (await seen(offsets, 30000))
    ? await offsets.first().innerText()
    : "";
  check(
    "B1 drawer phiếu nhập hiện hóa đơn đang bù",
    shown.includes(INVOICE_NO) && shown.includes("bù 3"),
    shown,
  );
  await page.screenshot({ path: SHOTS + "gio-receipt.png" });

  // ---------- C. Bỏ thay thế: gỡ bù ----------
  await openModal(true);
  await page.getByTestId("invoice-substitute-switch").click();
  await page.getByRole("button", { name: "Ghép", exact: true }).click();
  const released = await poll(
    link,
    (l) => l && !l.offsetQty && !l.isSubstitute,
  );
  check(
    "C1 bỏ Thay cho hàng khác rồi Ghép: phần bù được gỡ",
    released && !released.isSubstitute && !released.offsetReceiptLineId,
    JSON.stringify(released),
  );
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page.screenshot({ path: SHOTS + "gio-error.png" }).catch(() => {});
} finally {
  await browser.close();
  // Món chỉ có trên hóa đơn do dòng thay thế tự tạo (tên mang tag của lần chạy)
  const invoiceOnly =
    (
      await call(
        "GET",
        `/api/v2/items-garage?invoiceOnly=only&pageSize=50&search=${tag}`,
      )
    ).d?.items ?? [];
  await tidy({ call, check }, [
    ...(invoiceId
      ? [
          ["hóa đơn", "DELETE", `/api/v2/invoices/${invoiceId}`],
          [
            "quét lại",
            "POST",
            `${LEDGER}/links/rescan`,
            { dateFrom: today, dateTo: today },
          ],
        ]
      : []),
    ...(receiptId
      ? [
          [
            "phiếu nhập",
            "POST",
            `/api/v2/garage-goods-receipts/${receiptId}/cancel`,
            {},
          ],
        ]
      : []),
    ...(itemId
      ? [["mã hàng", "DELETE", `/api/v2/items-garage/${itemId}`]]
      : []),
    ...invoiceOnly.map((item) => [
      "món trên hóa đơn",
      "DELETE",
      `/api/v2/items-garage/${item.id}`,
    ]),
  ]);
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
