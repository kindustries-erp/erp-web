// E2E ba kịch bản kho garage (Đợt 2 `garage-stock-flow`), chụp ảnh từng bước cho tài liệu hướng dẫn.
// API phải chạy với `GARAGE_CASE_STOCK_ISSUE_FROM` và `GARAGE_INVOICE_STOCK_FROM` đã đặt (ngày <= hôm nay).
// 1. Mua hàng KHÔNG hóa đơn -> nhập kho -> phiếu dịch vụ: kho thật tăng rồi giảm, kho hóa đơn không đổi.
// 2. Mua hàng CÓ hóa đơn -> nhập kho -> ghép dòng hóa đơn mua -> phiếu dịch vụ -> hóa đơn bán gắn vào phiếu:
//    cả hai kho cùng tăng rồi cùng giảm.
// 3. Mua món C không hóa đơn và món D có hóa đơn -> phiếu dịch vụ dùng C -> hóa đơn bán ghi món D:
//    kho thật giảm C, kho hóa đơn giảm D (hai kho lệch nhau có chủ đích).
// 4. Hóa đơn ngoài garage không có chi nhánh: bút toán nằm ở tài khoản gốc, có cảnh báo, không duyệt được.
// Mỗi kịch bản kiểm thêm bút toán trên Nhật ký chung: đúng tài khoản con <gốc><chi nhánh><có/không hóa đơn>,
// đúng số tiền, Nợ = Có. Chứng từ garage không chọn chi nhánh nên phải về chi nhánh mặc định (PQ).
// Cần cấu hình sẵn: nhóm hàng E2E_ITEM_GROUP (mặc định PHU-TUNG) có tài khoản 1563/5113/632, các tài khoản
// 131, 156, 331, 511, 632 đã bật tách và sinh tài khoản con.
// Dựng qua API (UI chưa có hoặc ngoài phạm vi): mã hàng, đơn mua đã phát hành, phiếu dịch vụ, hóa đơn mua/bán
// (hóa đơn thật về qua đồng bộ Cổng Thuế). Làm trên UI và có ảnh: nhập kho từ đơn mua, chuyển phiếu sang Đang làm,
// ghép dòng hóa đơn, gắn hóa đơn vào phiếu, quét lại, xem tồn kho thật và kho hóa đơn.
// Ảnh: e2e/.artifacts/garage-stock-guide/s<kịch bản>-<bước>-<tên>.png
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_SUPPLIER_ID (NCC có sẵn),
//   E2E_KEEP_DATA=1 để giữ dữ liệu sau khi chạy (mặc định dọn ở finally).
// Ghi DB (không chạy trên production). Chạy: bun run e2e:garage-stock-scenarios
import { mkdirSync, writeFileSync } from "node:fs";
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import { PART_GROUP, journalKit, tidy } from "./garage-stock-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const SUPPLIER =
  process.env.E2E_SUPPLIER_ID ?? "02c760ca-2a7c-454b-9c52-28712653062b";
const KEEP = process.env.E2E_KEEP_DATA === "1";
const GUIDE = `${SHOTS}garage-stock-guide/`;
mkdirSync(GUIDE, { recursive: true });
const { state, check } = makeChecker();
const tag = String(Date.now()).slice(-6);
const LEDGER = "/api/v2/inventory-movements-garage-invoice-ledger";
const REAL = "/api/v2/inventory-movements-garage-ledger";
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
let keySeq = 0;
const rawCall = apiCall(await apiLogin(EMAIL));
const call = async (method, path, body) => {
  const r = await rawCall(method, path, body, {
    "idempotency-key": `e2e-scn-${tag}-${++keySeq}`,
  });
  return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
};
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
async function poll(read, done, tries = 30) {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
}

const created = {
  items: [],
  cases: [],
  customers: [],
  invoices: [],
  grs: [],
  orders: [],
  posted: [],
};
const summary = {};
const journal = journalKit({ call, check, poll });
/** Mã tài khoản con của chi nhánh mặc định garage: child("156", 0) -> "156010". */
const garageBranch = (await call("GET", "/api/v2/branches/garage-default")).d;
const branchNo = (
  (await call("GET", "/api/v2/branches?page=1&pageSize=500")).d?.items ?? []
).find((b) => b.id === garageBranch?.id)?.branchNo;
const child = (code, flag) => `${code}${branchNo}${flag}`;
check(
  "Chi nhánh mặc định garage có mã số",
  Boolean(garageBranch?.id && branchNo),
  `${garageBranch?.name} ${branchNo}`,
);

// ---------- API: dữ liệu nền và đọc số ----------
async function makeItem(code, name) {
  const r = await call("POST", "/api/v2/items-garage", {
    itemCode: code,
    itemName: name,
    unit: "Cái",
    itemType: "PT",
    itemGroup: PART_GROUP,
  });
  if (r.d?.id) {
    created.items.push(r.d.id);
    (summary.codes ??= []).push(code);
  }
  return r.ok;
}
/** Đơn mua đã phát hành (PR/PO không thuộc phạm vi hướng dẫn này). */
async function issuedOrder(lines) {
  const po = await call("POST", "/api/v2/procurement-orders-garage", {
    orderDate: today,
    supplierId: SUPPLIER,
    supplierName: "NCC E2E",
    lines: lines.map((l) => ({
      lineType: "GOODS",
      itemCode: l.code,
      itemName: l.name,
      qtyOrdered: l.qty,
      unitPrice: l.price,
    })),
  });
  if (po.d?.id) created.orders.push(po.d.id);
  await call(
    "POST",
    `/api/v2/procurement-orders-garage/${po.d?.id}/submit`,
    {},
  );
  const issue = await call(
    "POST",
    `/api/v2/procurement-orders-garage/${po.d?.id}/issue`,
    {},
  );
  return { ok: issue.ok, orderNo: po.d?.orderNo, id: po.d?.id };
}
async function makeCase(code, name, qty, price, plate) {
  const r = await call("POST", "/api/v2/cases-garage", {
    licensePlate: plate,
    customerName: `E2E khách kho ${tag}`,
    customerPhone: `09${tag}${plate.slice(-2)}`,
    services: [
      {
        productTypeCode: "PT",
        productCode: code,
        productName: name,
        quantity: qty,
        unitPrice: price,
        taxRate: 10,
      },
    ],
  });
  if (r.d?.id) created.cases.push(r.d.id);
  if (r.d?.customerId) created.customers.push(r.d.customerId);
  return r.d ?? {};
}
const invLine = (description, quantity, unitPrice) => ({
  description,
  unit: "Cái",
  quantity,
  unitPrice,
  preVatAmount: quantity * unitPrice,
  vatRate: 10,
  vatAmount: quantity * unitPrice * 0.1,
  totalAmount: quantity * unitPrice * 1.1,
});
async function makeInvoice(direction, invoiceNo, lines) {
  const total = lines.reduce((s, l) => s + l.totalAmount, 0);
  const r = await call("POST", "/api/v2/invoices", {
    invoiceNo,
    serialNo: "K26E2E",
    invoiceDate: today,
    direction,
    sellerName: direction === "IN" ? "NCC E2E" : "Garage E2E",
    buyerName: direction === "IN" ? "Garage E2E" : `E2E khách kho ${tag}`,
    preVatAmount: total / 1.1,
    vatAmount: total - total / 1.1,
    totalAmount: total,
    notes: `e2e garage-stock-scenarios ${tag}`,
    items: lines,
  });
  if (r.d?.id) created.invoices.push(r.d.id);
  return r.d?.id ?? null;
}
const linksOf = async (invoiceNo) =>
  (
    await call(
      "GET",
      `${LEDGER}/links?scope=all&pageSize=50&search=${encodeURIComponent(invoiceNo)}`,
    )
  ).d?.items ?? [];
const stockIssueOf = async (caseId) =>
  (await call("GET", `/api/v2/cases-garage/${caseId}`)).d?.stockIssue ?? null;
const balanceIn = async (base, code) =>
  (
    await call(
      "GET",
      `${base}/balances?pageSize=20&search=${encodeURIComponent(code)}`,
    )
  ).d?.items?.find((i) => i.itemCode === code) ?? null;
const realQty = async (code) =>
  Number((await balanceIn(REAL, code))?.qtyOnHand ?? 0);
const invoiceQty = async (code) =>
  Number((await balanceIn(LEDGER, code))?.qtyOnHand ?? 0);

// ---------- Trình duyệt ----------
const { browser, page } = await openBrowser({ email: EMAIL });
let scenario = 1;
let stepNo = 0;
const shot = async (name) => {
  stepNo += 1;
  await page.waitForTimeout(500);
  // Ẩn tooltip (ví dụ "Tìm kiếm..." khi ô tìm đang focus) để không che nội dung ảnh.
  await page.evaluate(() => {
    for (const tip of document.querySelectorAll("[role='tooltip']")) {
      const box = tip.closest("[data-radix-popper-content-wrapper]");
      if (box) box.style.visibility = "hidden";
    }
  });
  const file = `s${scenario}-${String(stepNo).padStart(2, "0")}-${name}.png`;
  await page.screenshot({ path: GUIDE + file });
  return file;
};
const begin = (n) => {
  scenario = n;
  stepNo = 0;
};
const tab = (name) => page.getByRole("tab", { name: new RegExp(name) });
// Tab khác vẫn giữ bảng của mình nhưng ẩn: chỉ lấy dòng đang hiện.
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

/**
 * Nhập kho từ đơn mua: trang Đơn mua hàng -> chuột phải vào đơn -> Nhập kho -> phiếu điền sẵn -> chọn "Không"
 * ở cột Hóa đơn cho các dòng `noInvoice` (số thứ tự từ 1) -> bấm Nhập kho.
 */
async function receiveFromOrder(order, firstItemName, codes, noInvoice = []) {
  await page.goto(`${WEB}/garage-procurement`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Đơn mua hàng").first().waitFor({ timeout: 40000 });
  await tab("Đơn mua hàng").first().click();
  await search(order.orderNo);
  const row = page.locator("tbody tr", { hasText: order.orderNo }).first();
  await row.waitFor({ timeout: 30000 });
  await row.click({ button: "right" });
  await page.getByRole("menu").first().waitFor({ timeout: 10000 });
  await shot("don-mua-menu-nhap-kho");
  await page.getByRole("menuitem", { name: "Nhập kho", exact: true }).click();
  await page.waitForFunction(
    (v) => [...document.querySelectorAll("input")].some((i) => i.value === v),
    firstItemName,
    { timeout: 30000 },
  );
  for (const lineNo of noInvoice) {
    const cell = page.getByLabel(`Hóa đơn ${lineNo}`, { exact: true }).first();
    await cell.scrollIntoViewIfNeeded();
    await cell.click();
    await page.getByRole("option", { name: "Không", exact: true }).click();
  }
  await shot("phieu-nhap-dien-san");
  const saved = page.waitForResponse(
    (r) =>
      r.url().includes("/api/v2/garage-goods-receipts") &&
      r.request().method() === "POST",
    { timeout: 30000 },
  );
  await page
    .getByRole("button", { name: "Nhập kho", exact: true })
    .last()
    .click();
  const body = await (await saved).json().catch(() => null);
  const grId = body?.data?.id ?? body?.id ?? null;
  if (grId) created.grs.push(grId);
  const want = codes[0];
  const got = await poll(
    () => realQty(want.code),
    (q) => q === want.qty,
  );
  check(
    `K${scenario} nhập kho từ đơn mua ${order.orderNo}: tồn thật ${want.code} = ${want.qty}`,
    got === want.qty,
    `tồn ${got}`,
  );
  await page.waitForTimeout(1200);
  await shot("phieu-nhap-da-ghi-so");
  const receipt = (await call("GET", `/api/v2/garage-goods-receipts/${grId}`))
    .d;
  check(
    `K${scenario} không chọn chi nhánh: phiếu nhập thuộc ${garageBranch.name}`,
    receipt?.branchId === garageBranch.id,
    receipt?.branchId,
  );
  return {
    type: "GOODS_RECEIPT",
    id: grId,
    reference: receipt?.receiptNo ?? receipt?.grNo ?? order.orderNo,
  };
}

/** Mở phiếu dịch vụ, chuyển sang Đang làm, chờ phiếu xuất kho ghi sổ. */
async function startCase(theCase) {
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${theCase.id}`, {
    waitUntil: "domcontentloaded",
  });
  const trigger = page.getByRole("button", { name: "Chuyển trạng thái" });
  await trigger.first().waitFor({ timeout: 40000 });
  await shot("phieu-dich-vu-da-bao-gia");
  await trigger.first().click();
  const inProgress = page.getByRole("button", {
    name: "Đang làm",
    exact: true,
  });
  await inProgress.last().waitFor({ timeout: 10000 });
  await shot("chuyen-trang-thai-dang-lam");
  await inProgress.last().click();
  const issue = await poll(
    () => stockIssueOf(theCase.id),
    (v) => v?.status === "POSTED",
  );
  check(
    `K${scenario} phiếu ${theCase.caseCode} sang Đang làm: phiếu xuất kho ghi sổ`,
    issue?.status === "POSTED",
    JSON.stringify(issue),
  );
  const link = page.getByRole("button", {
    name: `Mở phiếu xuất kho ${issue?.voucherNo}`,
  });
  if (!(await seen(link, 8000))) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await seen(link, 40000);
  }
  await link
    .first()
    .scrollIntoViewIfNeeded()
    .catch(() => {});
  await shot("phieu-xuat-kho-tren-phieu-dich-vu");
  return { type: "STOCK_ISSUE", id: issue?.id, reference: issue?.voucherNo };
}

/** Hoàn thành phiếu dịch vụ (dựng qua API). */
async function completeCase(theCase) {
  const r = await call("PATCH", `/api/v2/cases-garage/${theCase.id}/status`, {
    status: "COMPLETED",
  });
  check(
    `K${scenario} hoàn thành phiếu ${theCase.caseCode}`,
    r.ok,
    `${r.status}`,
  );
  return { type: "SERVICE_CASE", id: theCase.id, reference: theCase.caseCode };
}

/** Bút toán hóa đơn do kế toán bấm tạo, không tự sinh khi hóa đơn về. */
async function syncInvoiceJournal(invoiceId, invoiceNo) {
  const r = await call("POST", "/api/v2/posting-flow-finance/sync", {
    scope: "INVOICE",
    dateFrom: today,
    dateTo: today,
    ids: [invoiceId],
  });
  check(`K${scenario} tạo bút toán hóa đơn ${invoiceNo}`, r.ok, `${r.status}`);
  return { type: "INVOICE", id: invoiceId, reference: invoiceNo };
}

/** Ảnh một bút toán trên Nhật ký chung. */
async function shotJournal(reference, name) {
  await page.goto(`${WEB}/journal-entries-finance`, {
    waitUntil: "domcontentloaded",
  });
  // Chờ bảng hiện rồi mới tìm, nếu không sẽ bấm nhầm ô tìm nhanh trên thanh đầu trang.
  await page
    .getByRole("button", { name: "Tạo bút toán", exact: true })
    .waitFor({ timeout: 40000 });
  await seen(page.locator("input[placeholder^='Tìm kiếm']:visible"), 15000);
  await search(reference);
  const row = rowOf(reference);
  await row.waitFor({ timeout: 30000 });
  await row.hover();
  await row.getByRole("button", { name: "Xem chi tiết" }).first().click();
  await page.waitForTimeout(1500);
  await shot(name);
}

/** Ghép tay một dòng hóa đơn với mã hàng trên tab Ghép dòng hóa đơn. */
async function matchLine(invoiceNo, lineText, code) {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Ghép dòng hóa đơn").first().waitFor({ timeout: 40000 });
  await tab("Ghép dòng hóa đơn").first().click();
  await page.getByText("Hóa đơn đã ghép", { exact: true }).first().click();
  const allScope = page.getByText("Mọi hóa đơn", { exact: true });
  await allScope.last().waitFor({ timeout: 8000 });
  await shot("chon-pham-vi-moi-hoa-don");
  await allScope.last().click();
  await search(invoiceNo);
  await rowOf(lineText).waitFor({ timeout: 30000 });
  await shot("tab-ghep-dong-hoa-don");
  await rowOf(lineText).getByText(invoiceNo, { exact: true }).first().click();
  const codeInput = page.getByLabel("Mã hàng trong danh mục");
  await codeInput.first().waitFor({ timeout: 15000 });
  await codeInput.first().fill(code);
  await shot("modal-ghep-ma-hang");
  await page.getByRole("button", { name: "Ghép", exact: true }).click();
  const link = await poll(
    async () => (await linksOf(invoiceNo)).find((l) => l.itemCode === code),
    (l) => l?.status === "POSTED",
  );
  check(
    `K${scenario} ghép dòng hóa đơn ${invoiceNo} với ${code}: đã ghi sổ kho hóa đơn`,
    link?.status === "POSTED",
    JSON.stringify(link ?? null).slice(0, 200),
  );
}

/** Gắn hóa đơn bán vào phiếu dịch vụ: drawer phiếu -> Chỉnh sửa -> Chứng từ liên kết -> Ghép nối chứng từ. */
async function linkInvoiceToCase(theCase, invoiceNo) {
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${theCase.id}`, {
    waitUntil: "domcontentloaded",
  });
  const drawer = page
    .getByRole("dialog")
    .filter({ hasText: theCase.caseCode })
    .first();
  await drawer
    .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
    .first()
    .click({ timeout: 40000 });
  await drawer
    .getByRole("button", { name: "Lưu thay đổi" })
    .waitFor({ timeout: 15000 });
  await drawer.getByRole("button", { name: /^Chứng từ liên kết/ }).click();
  const linked = page
    .getByRole("dialog")
    .filter({ hasText: "Chứng từ liên kết:" })
    .last();
  await linked.locator(".react-flow__node").first().waitFor({ timeout: 30000 });
  await shot("chung-tu-lien-ket");
  await linked.getByRole("button", { name: "Ghép nối chứng từ" }).click();
  const picker = page
    .getByRole("dialog")
    .filter({ hasText: "Chọn hóa đơn" })
    .first();
  await picker.waitFor({ timeout: 10000 });
  const box = picker.locator("input:visible").first();
  if (await seen(box, 3000)) await box.fill(invoiceNo);
  const pickRow = picker.locator("tr", { hasText: invoiceNo }).first();
  await pickRow.waitFor({ timeout: 30000 });
  await shot("chon-hoa-don-ban");
  const posted = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" && /\/linked-invoices$/.test(r.url()),
    { timeout: 30000 },
  );
  await pickRow.getByRole("button", { name: "Chọn", exact: true }).click();
  const res = await posted;
  check(
    `K${scenario} gắn hóa đơn bán ${invoiceNo} vào phiếu ${theCase.caseCode}`,
    res.ok(),
    `${res.status()}`,
  );
  await page.waitForTimeout(1500);
  await shot("da-gan-hoa-don");
}

/** Bấm Quét lại trên tab Ghép dòng hóa đơn để hóa đơn mới tự ghép theo tên đã học. */
async function rescanOnUi(invoiceNo, code) {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Ghép dòng hóa đơn").first().waitFor({ timeout: 40000 });
  await tab("Ghép dòng hóa đơn").first().click();
  await page.getByRole("button", { name: "Quét lại", exact: true }).click();
  await page
    .getByText("Quét lại hóa đơn?", { exact: true })
    .waitFor({ timeout: 8000 });
  await shot("quet-lai-xac-nhan");
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  const link = await poll(
    async () => (await linksOf(invoiceNo)).find((l) => l.itemCode === code),
    (l) => l?.status === "POSTED",
    60,
  );
  check(
    `K${scenario} quét lại: dòng hóa đơn bán ${invoiceNo} tự ghép ${code} và ghi giảm kho hóa đơn`,
    link?.status === "POSTED" && link.matchedBy === "AUTO",
    JSON.stringify(link ?? null).slice(0, 200),
  );
}

/** Ảnh tồn kho thật (tab Tất cả) và kho hóa đơn (tab Kho hóa đơn) theo từ khóa. */
async function shotBalances(keyword, firstCode) {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Kho hóa đơn").first().waitFor({ timeout: 40000 });
  await search(keyword);
  await seen(
    page.locator("tbody").getByText(firstCode, { exact: true }),
    20000,
  );
  await shot("ton-kho-that");
  await tab("Kho hóa đơn").first().click();
  await search(keyword);
  await page.waitForTimeout(2500);
  await shot("kho-hoa-don");
}

try {
  // ================= Kịch bản 1: mua không hóa đơn =================
  begin(1);
  const A = { code: `E2EK1-${tag}`, name: `K1 lọc dầu không hóa đơn ${tag}` };
  const okA = await makeItem(A.code, A.name);
  const po1 = await issuedOrder([{ ...A, qty: 10, price: 100000 }]);
  check(
    "K1 dữ liệu nền: mã hàng, đơn mua đã phát hành",
    okA && po1.ok,
    po1.orderNo,
  );
  const gr1 = await receiveFromOrder(
    po1,
    A.name,
    [{ code: A.code, qty: 10 }],
    [1],
  );
  const grEntry = await journal.expectEntry(
    "K1 phiếu nhập không hóa đơn: Nợ 156 / Có 331, đuôi 0",
    gr1,
    {
      [child("1563", 0)]: [1000000, 0],
      [child("331", 0)]: [0, 1000000],
    },
  );
  await shotJournal(gr1.reference, "but-toan-phieu-nhap");
  const case1 = await makeCase(A.code, A.name, 3, 150000, `K1-${tag}`);
  check(
    "K1 phiếu dịch vụ không chọn chi nhánh thuộc chi nhánh mặc định",
    case1.branchId === garageBranch.id,
    case1.branchId,
  );
  const issue1 = await startCase(case1);
  await journal.expectEntry("K1 phiếu xuất: Nợ 632 / Có 156, đuôi 0", issue1, {
    [child("632", 0)]: [300000, 0],
    [child("1563", 0)]: [0, 300000],
  });
  const done1 = await completeCase(case1);
  await journal.expectEntry(
    "K1 hoàn thành không hóa đơn bán: Nợ 131 / Có 511, đuôi 0",
    done1,
    {
      [child("131", 0)]: [495000, 0],
      [child("5113", 0)]: [0, 495000],
    },
  );
  if (grEntry) {
    const approved = await call(
      "POST",
      "/api/v2/posting-flow-finance/approve",
      {
        ids: [grEntry.id],
      },
    );
    const after = await call(
      "GET",
      `/api/v2/journal-entries-finance/${grEntry.id}`,
    );
    if (after.d?.status === "POSTED") created.posted.push(grEntry.id);
    check(
      "K1 duyệt được bút toán phiếu nhập",
      after.d?.status === "POSTED",
      JSON.stringify(approved.d),
    );
  }
  await shotBalances(A.code, A.code);
  summary.k1 = {
    real: await realQty(A.code),
    invoice: await invoiceQty(A.code),
  };
  check(
    "K1 kết quả: tồn thật 7, kho hóa đơn 0",
    summary.k1.real === 7 && summary.k1.invoice === 0,
    JSON.stringify(summary.k1),
  );
  summary.k1.item = A.code;
  summary.k1.caseCode = case1.caseCode;

  // ================= Kịch bản 2: mua có hóa đơn, bán có hóa đơn =================
  begin(2);
  const B = { code: `E2EK2-${tag}`, name: `K2 má phanh có hóa đơn ${tag}` };
  const okB = await makeItem(B.code, B.name);
  const po2 = await issuedOrder([{ ...B, qty: 10, price: 200000 }]);
  const inNo2 = `E2EIN2${tag}`;
  const inId2 = await makeInvoice("IN", inNo2, [invLine(B.name, 10, 200000)]);
  check(
    "K2 dữ liệu nền: mã hàng, đơn mua, hóa đơn mua",
    okB && po2.ok && inId2,
    `${po2.orderNo} / ${inNo2}`,
  );
  const gr2 = await receiveFromOrder(po2, B.name, [{ code: B.code, qty: 10 }]);
  await journal.expectEntry(
    "K2 phiếu nhập có hóa đơn, hóa đơn chưa về: Nợ 156 / Có 335, đuôi 1",
    gr2,
    {
      [child("1563", 1)]: [2000000, 0],
      [child("335", 1)]: [0, 2000000],
    },
  );
  await matchLine(inNo2, B.name, B.code);
  await journal.expectEntry(
    "K2 hóa đơn mua: Nợ 335, 1331 / Có 331, đuôi 1",
    await syncInvoiceJournal(inId2, inNo2),
    {
      [child("335", 1)]: [2000000, 0],
      1331: [200000, 0],
      [child("331", 1)]: [0, 2200000],
    },
  );
  const case2 = await makeCase(B.code, B.name, 3, 300000, `K2-${tag}`);
  const issue2 = await startCase(case2);
  await journal.expectEntry(
    "K2 chưa có hóa đơn bán: giá vốn 632 đuôi 0, kho 156 đuôi 1",
    issue2,
    {
      [child("632", 0)]: [600000, 0],
      [child("1563", 1)]: [0, 600000],
      // Hai sổ: mỗi sổ một bút toán, tự cân qua tài khoản chuyển giữa sổ.
      [child("1388", 0)]: [0, 600000],
      [child("1388", 1)]: [600000, 0],
    },
  );
  const done2 = await completeCase(case2);
  await journal.expectEntry(
    "K2 hoàn thành chưa có hóa đơn bán: Nợ 131 / Có 511, đuôi 0",
    done2,
    {
      [child("131", 0)]: [990000, 0],
      [child("5113", 0)]: [0, 990000],
    },
  );
  const outNo2 = `E2EOUT2${tag}`;
  const outId2 = await makeInvoice("OUT", outNo2, [invLine(B.name, 3, 300000)]);
  check("K2 hóa đơn bán về hệ thống (dựng qua API)", Boolean(outId2), outNo2);
  await linkInvoiceToCase(case2, outNo2);
  await journal.expectEntry(
    "K2 gắn hóa đơn bán sau khi hoàn thành: gỡ bút toán doanh thu đuôi 0",
    done2,
    null,
  );
  await journal.expectEntry(
    "K2 gắn hóa đơn bán: giá vốn chuyển sang 632 đuôi 1",
    issue2,
    {
      [child("632", 1)]: [600000, 0],
      [child("1563", 1)]: [0, 600000],
    },
  );
  await rescanOnUi(outNo2, B.code);
  await journal.expectEntry(
    "K2 hóa đơn bán: Nợ 131 / Có 511, 33311, đuôi 1",
    await syncInvoiceJournal(outId2, outNo2),
    {
      [child("131", 1)]: [990000, 0],
      [child("5113", 1)]: [0, 900000],
      33311: [0, 90000],
    },
  );
  await shotJournal(outNo2, "but-toan-hoa-don-ban");
  await shotBalances(B.code, B.code);
  summary.k2 = {
    real: await realQty(B.code),
    invoice: await invoiceQty(B.code),
  };
  check(
    "K2 kết quả: tồn thật 7, kho hóa đơn 7",
    summary.k2.real === 7 && summary.k2.invoice === 7,
    JSON.stringify(summary.k2),
  );
  summary.k2.item = B.code;
  summary.k2.caseCode = case2.caseCode;
  summary.k2.invoices = [inNo2, outNo2];

  // ================= Kịch bản 3: dùng món không hóa đơn, xuất hóa đơn món có hóa đơn =================
  begin(3);
  const C = { code: `E2EK3C-${tag}`, name: `K3 bugi không hóa đơn ${tag}` };
  const D = { code: `E2EK3D-${tag}`, name: `K3 bugi có hóa đơn ${tag}` };
  const okCD =
    (await makeItem(C.code, C.name)) && (await makeItem(D.code, D.name));
  const po3 = await issuedOrder([
    { ...C, qty: 10, price: 80000 },
    { ...D, qty: 10, price: 90000 },
  ]);
  const inNo3 = `E2EIN3${tag}`;
  const inId3 = await makeInvoice("IN", inNo3, [invLine(D.name, 10, 90000)]);
  check(
    "K3 dữ liệu nền: hai mã hàng, đơn mua hai dòng, hóa đơn mua chỉ có món D",
    okCD && po3.ok && inId3,
    `${po3.orderNo} / ${inNo3}`,
  );
  const gr3 = await receiveFromOrder(
    po3,
    C.name,
    [{ code: C.code, qty: 10 }],
    [1],
  );
  await journal.expectEntry(
    "K3 phiếu nhập có cả dòng Có và Không: dòng Không vào 331 đuôi 0, dòng Có vào 335 đuôi 1",
    gr3,
    {
      [child("1563", 1)]: [900000, 0],
      [child("335", 1)]: [0, 900000],
      [child("1563", 0)]: [800000, 0],
      [child("331", 0)]: [0, 800000],
    },
  );
  await matchLine(inNo3, D.name, D.code);
  const case3 = await makeCase(C.code, C.name, 2, 120000, `K3-${tag}`);
  const issue3 = await startCase(case3);
  const outNo3 = `E2EOUT3${tag}`;
  const outId3 = await makeInvoice("OUT", outNo3, [invLine(D.name, 2, 120000)]);
  check("K3 hóa đơn bán ghi món D (dựng qua API)", Boolean(outId3), outNo3);
  await linkInvoiceToCase(case3, outNo3);
  await journal.expectEntry(
    "K3 mua không hóa đơn, bán có hóa đơn: Nợ 632 đuôi 1 / Có 156 đuôi 0",
    issue3,
    {
      [child("632", 1)]: [160000, 0],
      [child("1563", 0)]: [0, 160000],
      [child("1388", 1)]: [0, 160000],
      [child("1388", 0)]: [160000, 0],
    },
  );
  await shotJournal(issue3.reference, "but-toan-phieu-xuat");
  await rescanOnUi(outNo3, D.code);
  await shotBalances(`E2EK3`, C.code);
  summary.k3 = {
    realC: await realQty(C.code),
    invoiceC: await invoiceQty(C.code),
    realD: await realQty(D.code),
    invoiceD: await invoiceQty(D.code),
  };
  check(
    "K3 kết quả: món C tồn thật 8, kho hóa đơn 0; món D tồn thật 10, kho hóa đơn 8",
    summary.k3.realC === 8 &&
      summary.k3.invoiceC === 0 &&
      summary.k3.realD === 10 &&
      summary.k3.invoiceD === 8,
    JSON.stringify(summary.k3),
  );
  summary.k3.items = [C.code, D.code];
  summary.k3.caseCode = case3.caseCode;
  summary.k3.invoices = [inNo3, outNo3];

  // ================= Kịch bản 4: hóa đơn ngoài garage thiếu chi nhánh =================
  begin(4);
  const inNo4 = `E2EIN4${tag}`;
  const inId4 = await makeInvoice("IN", inNo4, [
    invLine(`K4 dịch vụ ngoài garage ${tag}`, 1, 100000),
  ]);
  const source4 = await syncInvoiceJournal(inId4, inNo4);
  const entry4 = await poll(
    () => journal.entryOf(source4.type, source4.id, source4.reference),
    Boolean,
  );
  check(
    "K4 thiếu chi nhánh: bút toán ở tài khoản gốc, có cảnh báo",
    entry4?.lines?.some((l) => l.accountCode === "331") &&
      entry4.warnings.length > 0,
    JSON.stringify(entry4?.warnings),
  );
  const refused = await call("POST", "/api/v2/posting-flow-finance/approve", {
    ids: [entry4?.id],
  });
  const after4 = await call(
    "GET",
    `/api/v2/journal-entries-finance/${entry4?.id}`,
  );
  if (after4.d?.status === "POSTED") created.posted.push(entry4.id);
  check(
    "K4 không duyệt được khi còn ở tài khoản gốc",
    after4.d?.status === "PENDING",
    JSON.stringify(refused.d),
  );
  await shotJournal(inNo4, "but-toan-thieu-chi-nhanh");
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page
    .screenshot({ path: `${GUIDE}error-s${scenario}.png` })
    .catch(() => {});
} finally {
  await browser.close();
  writeFileSync(
    `${GUIDE}summary.json`,
    JSON.stringify({ tag, created, summary }, null, 2),
  );
  if (!KEEP) {
    const note = { note: "dọn e2e" };
    const codes = summary.codes ?? [];
    await tidy({ call, check }, [
      ...created.posted.map((id) => [
        "hủy bút toán",
        "POST",
        `/api/v2/posting-flow-finance/cancel/${id}`,
        note,
      ]),
      ...created.cases.map((id) => [
        "phiếu dịch vụ",
        "DELETE",
        `/api/v2/cases-garage/${id}`,
      ]),
      ...created.invoices.map((id) => [
        "hóa đơn",
        "DELETE",
        `/api/v2/invoices/${id}`,
      ]),
      [
        "quét lại kho hóa đơn",
        "POST",
        `${LEDGER}/links/rescan`,
        { dateFrom: today, dateTo: today },
      ],
      ...created.grs.map((id) => [
        "phiếu nhập",
        "POST",
        `/api/v2/garage-goods-receipts/${id}/cancel`,
        note,
      ]),
      ...created.orders.map((id) => [
        "đơn mua",
        "POST",
        `/api/v2/procurement-orders-garage/${id}/cancel`,
        { reason: "dọn e2e" },
      ]),
    ]);
    const left = [];
    for (const code of codes) {
      const qty = [await realQty(code), await invoiceQty(code)];
      if (qty.some(Boolean)) left.push(`${code}: ${qty.join("/")}`);
    }
    check("Sau dọn: hai kho của mã thử về 0", !left.length, left.join("; "));
    await tidy({ call, check }, [
      ...created.items.map((id) => [
        "mã hàng",
        "DELETE",
        `/api/v2/items-garage/${id}`,
      ]),
      ...[...new Set(created.customers)].map((id) => [
        "khách",
        "DELETE",
        `/api/v2/customers-garage/${id}`,
      ]),
    ]);
  }
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
