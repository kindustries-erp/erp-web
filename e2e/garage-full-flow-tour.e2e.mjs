// Tour có ảnh ba use case Garage từ đề nghị mua tới ghi sổ kế toán (dùng để xem, hướng dẫn và kiểm tra).
// API phải chạy với `GARAGE_CASE_STOCK_ISSUE_FROM` và `GARAGE_INVOICE_STOCK_FROM` đã đặt (ngày <= hôm nay).
// 1. Có hóa đơn: đề nghị mua -> đơn mua -> phiếu chi -> nhập kho có hóa đơn -> hóa đơn mua, ghép dòng ->
//    phiếu dịch vụ có xuất hóa đơn (xuất kho lấy ngăn có hóa đơn trước) -> hoàn thành -> hóa đơn bán gắn vào phiếu.
// 2. Không hóa đơn: cùng các bước, nhập kho xong chốt không có hóa đơn, không có hóa đơn mua bán.
// 3. Trộn: mua món A không hóa đơn -> phiếu dịch vụ báo giá và xuất kho món A -> hóa đơn mua ghi món B:
//    đánh dấu thay thế, bù phiếu nhập A (hàng đã xuất) -> kho hóa đơn có món B -> phiếu chọn món B từ kho hóa đơn
//    cho dòng xuất hóa đơn riêng -> hóa đơn bán ghi B: kho thật giảm A, kho hóa đơn B về 0.
// Dựng qua API: mã hàng, đề nghị mua và đơn mua (đã duyệt, phát hành), phiếu dịch vụ, hoàn thành phiếu, hóa đơn
// mua/bán (hóa đơn thật về qua đồng bộ Cổng Thuế), lưu dòng xuất hóa đơn riêng. Làm trên giao diện và có ảnh:
// lập phiếu chi, nhập kho, ghép dòng hóa đơn, thay thế và bù, chuyển phiếu sang Đang làm, chọn món từ kho hóa đơn,
// gắn hóa đơn vào phiếu, xem kho và Nhật ký chung.
// Kết quả: ảnh và `index.html` trong `e2e/.artifacts/garage-full-flow-tour/` (không commit).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_TAO_EMAIL, E2E_SUPPLIER_ID,
//   E2E_KEEP_DATA=1 để giữ dữ liệu. Ghi DB (không chạy trên production). Chạy: bun run e2e:garage-full-flow-tour
import { mkdirSync, writeFileSync } from "node:fs";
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
  isBalanced,
  journalKit,
  tidy,
  confirmNoInvoice,
  revertNoInvoiceSteps,
} from "./garage-stock-helpers.mjs";
import { attachPrFile } from "./pr-attachment.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const MAKER = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const SUPPLIER =
  process.env.E2E_SUPPLIER_ID ?? "02c760ca-2a7c-454b-9c52-28712653062b";
const KEEP = process.env.E2E_KEEP_DATA === "1";
const OUT_DIR = `${SHOTS}garage-full-flow-tour/`;
mkdirSync(OUT_DIR, { recursive: true });
const { state, check } = makeChecker();
const tag = String(Date.now()).slice(-6);
const LEDGER = "/api/v2/inventory-movements-garage-invoice-ledger";
const REAL = "/api/v2/inventory-movements-garage-ledger";
const ORDERS = "/api/v2/procurement-orders-garage";
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
let keySeq = 0;
const caller = (token) => {
  const raw = apiCall(token);
  return async (method, path, body) => {
    const r = await raw(method, path, body, {
      "idempotency-key": `e2e-fullflow-${tag}-${++keySeq}`,
    });
    return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
  };
};
const adminToken = await apiLogin(EMAIL);
const makerToken = await apiLogin(MAKER);
const call = caller(adminToken);
const asMaker = caller(makerToken);
const approverId = JSON.parse(
  Buffer.from(adminToken.split(".")[1], "base64url").toString(),
).sub;
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
async function poll(read, done, tries = 40) {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
}
const journal = journalKit({ call, check, poll });
const created = {
  items: [],
  requests: [],
  orders: [],
  grs: [],
  cases: [],
  customers: [],
  invoices: [],
};
const codes = [];

// ---------- API: dữ liệu nền và đọc số ----------
async function makeItem(code, name) {
  const r = await call("POST", "/api/v2/items-garage", {
    itemCode: code,
    itemName: name,
    unit: "Cái",
    itemType: "PT",
    itemGroup: PART_GROUP,
  });
  if (r.d?.id) created.items.push(r.d.id);
  codes.push(code);
  return r.ok;
}
/** Đề nghị mua (người lập) -> duyệt -> đơn mua từ đề nghị -> duyệt -> phát hành. */
async function purchase(item, qty, price, title) {
  const pr = await asMaker("POST", "/api/v2/procurement-requests-garage", {
    requestDate: today,
    neededDate: today,
    title,
    lines: [
      {
        lineType: "GOODS",
        itemCode: item.code,
        itemName: item.name,
        qtyRequested: qty,
        estUnitPrice: price,
      },
    ],
  });
  const prId = pr.d?.id;
  if (prId) created.requests.push(prId);
  await attachPrFile(API, { token: makerToken }, prId);
  await asMaker("POST", `/api/v2/procurement-requests-garage/${prId}/submit`, {
    approverId,
  });
  await call("POST", `/api/v2/procurement-requests-garage/${prId}/approve`, {});
  const request = (
    await call("GET", `/api/v2/procurement-requests-garage/${prId}`)
  ).d;
  const po = await call("POST", ORDERS, {
    orderDate: today,
    requestId: prId,
    lines: (request?.lines ?? []).map((l) => ({
      lineType: l.lineType,
      itemCode: item.code,
      itemName: l.itemName,
      qtyOrdered: qty,
      unitPrice: price,
      requestLineId: l.id,
    })),
  });
  const id = po.d?.id;
  if (id) created.orders.push(id);
  await call("PATCH", `${ORDERS}/${id}`, { supplierId: SUPPLIER });
  await call("POST", `${ORDERS}/${id}/submit`, {});
  await call("POST", `${ORDERS}/${id}/approve`, {});
  const issue = await call("POST", `${ORDERS}/${id}/issue`, {});
  return {
    ok: issue.ok,
    id,
    orderNo: po.d?.orderNo,
    requestId: prId,
    requestNo: request?.requestNo ?? request?.code ?? "",
  };
}
async function makeCase(item, qty, price, plate, wantsInvoice) {
  const r = await call("POST", "/api/v2/cases-garage", {
    licensePlate: plate,
    customerName: `E2E khách full flow ${tag}`,
    customerPhone: `09${tag}0${plate.slice(1, 2)}`,
    services: [
      {
        productTypeCode: "PT",
        productCode: item.code,
        productName: item.name,
        quantity: qty,
        unitPrice: price,
        taxRate: 10,
      },
    ],
    quote: { wantsInvoice },
  });
  if (r.d?.id) created.cases.push(r.d.id);
  if (r.d?.customerId) created.customers.push(r.d.customerId);
  return r.d ?? {};
}
async function makeInvoice(direction, invoiceNo, description, qty, price) {
  const pre = qty * price;
  const r = await call("POST", "/api/v2/invoices", {
    invoiceNo,
    serialNo: "K26E2E",
    invoiceDate: today,
    direction,
    sellerName: direction === "IN" ? "NCC E2E" : "Garage E2E",
    buyerName: direction === "IN" ? "Garage E2E" : `E2E khách full flow ${tag}`,
    preVatAmount: pre,
    vatAmount: pre * 0.1,
    totalAmount: pre * 1.1,
    notes: `e2e garage-full-flow-tour ${tag}`,
    items: [
      {
        description,
        unit: "Cái",
        quantity: qty,
        unitPrice: price,
        preVatAmount: pre,
        vatRate: 10,
        vatAmount: pre * 0.1,
        totalAmount: pre * 1.1,
      },
    ],
  });
  if (r.d?.id) created.invoices.push(r.d.id);
  return r.d?.id ?? null;
}
const linkOf = async (invoiceNo) =>
  (
    await call(
      "GET",
      `${LEDGER}/links?scope=all&pageSize=50&search=${encodeURIComponent(invoiceNo)}`,
    )
  ).d?.items?.[0] ?? null;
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
const rescan = () =>
  call("POST", `${LEDGER}/links/rescan`, { dateFrom: today, dateTo: today });
const stockIssueOf = async (caseId) =>
  (await call("GET", `/api/v2/cases-garage/${caseId}`)).d?.stockIssue ?? null;
const syncInvoiceJournal = (id) =>
  call("POST", "/api/v2/posting-flow-finance/sync", {
    scope: "INVOICE",
    dateFrom: today,
    dateTo: today,
    ids: [id],
  });
/** Chờ bút toán của chứng từ, kiểm Nợ = Có; trả bút toán để kiểm thêm. */
async function entryFor(label, type, id, reference, extra = () => true) {
  const entry = await poll(
    () => journal.entryOf(type, id, reference).catch(() => null),
    (e) => Boolean(e) && extra(e),
  );
  check(
    label,
    Boolean(entry) && isBalanced(entry) && extra(entry),
    JSON.stringify(entry ? accountMap(entry) : null),
  );
  return entry;
}
/** Tài khoản hàng tồn (156x) bên Có của bút toán xuất kho: chữ số cuối là ngăn đã lấy (1 có hóa đơn, 0 không). */
const issuedBucket = (entry) =>
  Object.entries(accountMap(entry))
    .filter(([code, [, credit]]) => code.startsWith("156") && credit > 0)
    .map(([code]) => code.slice(-1))
    .join(",");

// ---------- Trình duyệt ----------
const steps = [];
const { browser, page } = await openBrowser({ email: EMAIL });
await page.setViewportSize({ width: 1680, height: 950 });
let flowName = "";
let shotNo = 0;
const shot = async (name, caption) => {
  shotNo += 1;
  await page.mouse.move(900, 640);
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    for (const tip of document.querySelectorAll("[role='tooltip']")) {
      const box = tip.closest("[data-radix-popper-content-wrapper]");
      if (box) box.style.visibility = "hidden";
    }
  });
  const file = `${String(shotNo).padStart(2, "0")}-${name}`;
  await page.screenshot({ path: `${OUT_DIR}${file}.png` });
  steps.push({ file, flow: flowName, caption });
  console.log(`ẢNH   ${file} — ${caption}`);
};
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
/** Một bước giao diện: lỗi thì ghi FAIL, chụp ảnh lỗi và đi tiếp. */
async function step(name, run) {
  try {
    return await run();
  } catch (e) {
    state.failed++;
    console.log(`FAIL  ${name} — ${e.message.split("\n")[0]}`);
    await page
      .screenshot({ path: `${OUT_DIR}error-${shotNo}.png` })
      .catch(() => {});
    await page.keyboard.press("Escape").catch(() => {});
    return null;
  }
}

async function showRequestAndOrder(order, itemName) {
  await page.goto(
    `${WEB}/garage-procurement?tab=requests&open=${order.requestId}`,
    { waitUntil: "domcontentloaded" },
  );
  await seen(page.getByRole("dialog").filter({ hasText: itemName }), 40000);
  await shot(
    "de-nghi-mua",
    `Đề nghị mua hàng "${itemName}" do người lập gửi, người duyệt đã duyệt.`,
  );
  await page.goto(`${WEB}/garage-procurement?tab=orders&open=${order.id}`, {
    waitUntil: "domcontentloaded",
  });
  await seen(page.getByText("Phiếu chi và bút toán"), 40000);
  await shot(
    "don-mua",
    `Đơn mua ${order.orderNo} lập từ đề nghị, đã duyệt và phát hành cho nhà cung cấp.`,
  );
}
/** Lập phiếu chi cho đơn mua ngay trên drawer đơn mua (đang mở). */
async function payOrder(order, amountText) {
  await page.getByRole("button", { name: "Lập phiếu chi" }).first().click();
  const dialog = page
    .getByRole("dialog")
    .filter({ hasText: "Lập phiếu chi cho đơn mua" });
  await dialog.first().waitFor({ timeout: 15000 });
  await shot(
    "lap-phieu-chi",
    `Bấm "Lập phiếu chi" trên đơn mua: số còn phải trả ${amountText} điền sẵn.`,
  );
  await dialog.getByRole("button", { name: "Lập phiếu chi" }).click();
  await dialog.first().waitFor({ state: "detached", timeout: 30000 });
  const pay = (await call("GET", `${ORDERS}/${order.id}/payments`)).d;
  check(
    `${flowName}: phiếu chi gắn đơn mua ${order.orderNo}, còn phải trả 0`,
    pay?.vouchers?.length === 1 && pay.remainingAmount === 0,
    JSON.stringify(pay).slice(0, 200),
  );
  await page.waitForTimeout(1500);
  await shot(
    "da-lap-phieu-chi",
    `Đơn mua sau khi lập phiếu chi: khối "Phiếu chi và bút toán" có phiếu chi, hết số phải trả.`,
  );
  return pay?.vouchers?.[0] ?? null;
}
/** Nhập kho từ đơn mua trên trang Đơn mua hàng; `noInvoice` thì chốt không có hóa đơn sau khi nhập. */
async function receiveFromOrder(order, item, qty, noInvoice) {
  await page.goto(`${WEB}/garage-procurement`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Đơn mua hàng").first().waitFor({ timeout: 40000 });
  await tab("Đơn mua hàng").first().click();
  await search(order.orderNo);
  const row = rowOf(order.orderNo);
  await row.waitFor({ timeout: 30000 });
  // Bảng lọc xong mới bấm, nếu không bảng vẽ lại làm menu đóng ngay
  await page.waitForFunction(
    (no) => {
      const rows = [...document.querySelectorAll("table tbody tr")].filter(
        (r) => r.offsetParent && /\d{8}-\d/.test(r.textContent),
      );
      return rows.length === 1 && rows[0].textContent.includes(no);
    },
    order.orderNo,
    { timeout: 20000 },
  );
  await row.click({ button: "right" });
  await page.getByRole("menu").first().waitFor({ timeout: 10000 });
  await page.getByRole("menuitem", { name: "Nhập kho", exact: true }).click();
  await page.waitForFunction(
    (v) => [...document.querySelectorAll("input")].some((i) => i.value === v),
    item.name,
    { timeout: 30000 },
  );
  await shot(
    "phieu-nhap",
    `Chuột phải đơn mua, chọn "Nhập kho": phiếu điền sẵn, dòng hàng ở trạng thái Chờ hóa đơn.`,
  );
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
  const id = body?.data?.id ?? body?.id ?? null;
  if (id) created.grs.push(id);
  const got = await poll(
    () => realQty(item.code),
    (q) => q === qty,
  );
  check(
    `${flowName}: nhập kho ${order.orderNo}, tồn thật ${item.code} = ${qty}`,
    got === qty,
    `tồn ${got}`,
  );
  if (noInvoice) {
    const confirmed = await confirmNoInvoice(call, id);
    check(
      `${flowName}: chốt phiếu nhập không có hóa đơn`,
      confirmed.ok,
      confirmed.status,
    );
  }
  const receipt = (await call("GET", `/api/v2/garage-goods-receipts/${id}`)).d;
  return { id, reference: receipt?.receiptNo ?? "" };
}
/** Mở phiếu dịch vụ, chuyển sang Đang làm, chờ phiếu xuất kho ghi sổ. */
async function startCase(theCase, caption) {
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${theCase.id}`, {
    waitUntil: "domcontentloaded",
  });
  const trigger = page.getByRole("button", { name: "Chuyển trạng thái" });
  await trigger.first().waitFor({ timeout: 40000 });
  await shot("phieu-dich-vu", caption);
  await trigger.first().click();
  const inProgress = page.getByRole("button", {
    name: "Đang làm",
    exact: true,
  });
  await inProgress.last().waitFor({ timeout: 10000 });
  await inProgress.last().click();
  const issue = await poll(
    () => stockIssueOf(theCase.id),
    (v) => v?.status === "POSTED",
  );
  check(
    `${flowName}: phiếu ${theCase.caseCode} sang Đang làm, phiếu xuất kho ghi sổ`,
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
  await shot(
    "xuat-kho",
    `Chuyển phiếu sang "Đang làm": hệ thống tự lập phiếu xuất kho ${issue?.voucherNo} theo món trong báo giá.`,
  );
  return issue;
}
async function completeCase(theCase) {
  const r = await call("PATCH", `/api/v2/cases-garage/${theCase.id}/status`, {
    status: "COMPLETED",
  });
  check(`${flowName}: hoàn thành phiếu ${theCase.caseCode}`, r.ok, r.status);
}
const openLinks = async (invoiceNo) => {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Ghép dòng hóa đơn").first().waitFor({ timeout: 40000 });
  await tab("Ghép dòng hóa đơn").first().click();
  await page.getByText("Hóa đơn đã ghép", { exact: true }).first().click();
  const scope = page.getByText("Mọi hóa đơn", { exact: true });
  if (await seen(scope, 5000)) await scope.last().click();
  await search(invoiceNo);
};
const codeInput = () => page.getByLabel("Mã hàng trong danh mục");
const submitMatch = () =>
  page.getByRole("button", { name: "Ghép", exact: true }).click();
/** Gắn hóa đơn bán vào phiếu: drawer phiếu -> Chỉnh sửa -> Chứng từ liên kết -> Ghép nối chứng từ. */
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
  await shot(
    "chon-hoa-don-ban",
    `Trên phiếu ${theCase.caseCode}: Chỉnh sửa, "Chứng từ liên kết", "Ghép nối chứng từ", chọn hóa đơn bán ${invoiceNo}.`,
  );
  const posted = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" && /\/linked-invoices$/.test(r.url()),
    { timeout: 30000 },
  );
  await pickRow.getByRole("button", { name: "Chọn", exact: true }).click();
  const res = await posted;
  check(
    `${flowName}: gắn hóa đơn bán ${invoiceNo} vào phiếu ${theCase.caseCode}`,
    res.ok(),
    `${res.status()}`,
  );
  await page.waitForTimeout(1500);
  await shot(
    "da-gan-hoa-don",
    `Hóa đơn bán ${invoiceNo} đã nằm trong chứng từ liên kết của phiếu.`,
  );
}
/** Ảnh một bút toán trên Nhật ký chung, tìm theo số chứng từ. */
async function shotJournal(reference, name, caption) {
  await step(`nhật ký ${reference}`, async () => {
    await page.goto(`${WEB}/journal-entries-finance`, {
      waitUntil: "domcontentloaded",
    });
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
    await shot(name, caption);
  });
}
/** Ảnh tồn kho thật và kho hóa đơn theo từ khóa. */
async function shotBalances(keyword, firstCode, realCaption, invoiceCaption) {
  await step(`tồn kho ${keyword}`, async () => {
    await page.goto(`${WEB}/garage-stock-balances`, {
      waitUntil: "domcontentloaded",
    });
    await tab("Kho hóa đơn").first().waitFor({ timeout: 40000 });
    await search(keyword);
    await seen(
      page.locator("tbody").getByText(firstCode, { exact: true }),
      20000,
    );
    await shot("ton-kho-that", realCaption);
    await tab("Kho hóa đơn").first().click();
    await search(keyword);
    await page.waitForTimeout(2500);
    await shot("kho-hoa-don", invoiceCaption);
  });
}

try {
  // ================= Use case 1: có hóa đơn vào và ra =================
  flowName = "1. Mua và bán đều có hóa đơn";
  const A1 = { code: `FF1-${tag}`, name: `Lọc dầu có hóa đơn ${tag}` };
  const ok1 = await makeItem(A1.code, A1.name);
  const po1 = await purchase(A1, 5, 100000, `E2E full flow 1 ${tag}`);
  check("UC1 dữ liệu nền: mã hàng, đề nghị mua, đơn mua", ok1 && po1.ok);
  await step("UC1 đề nghị và đơn mua", () => showRequestAndOrder(po1, A1.name));
  await step("UC1 phiếu chi", () => payOrder(po1, "500.000"));
  const gr1 = await step("UC1 nhập kho", () =>
    receiveFromOrder(po1, A1, 5, false),
  );
  const inNo1 = `FFIN1${tag}`;
  const inId1 = await makeInvoice("IN", inNo1, A1.name, 5, 100000);
  await step("UC1 ghép hóa đơn mua", async () => {
    await openLinks(inNo1);
    await rowOf(A1.name).waitFor({ timeout: 30000 });
    await rowOf(A1.name).getByText(inNo1, { exact: true }).first().click();
    await codeInput().first().fill(A1.code);
    await shot(
      "ghep-hoa-don-mua",
      `Hóa đơn mua ${inNo1} về. Tab "Ghép dòng hóa đơn", chọn "Mọi hóa đơn", bấm số hóa đơn và nhập mã hàng ${A1.code}.`,
    );
    await submitMatch();
    const link = await poll(
      () => linkOf(inNo1),
      (l) => l?.status === "POSTED",
    );
    check("UC1 dòng hóa đơn mua ghi sổ kho hóa đơn", link?.status === "POSTED");
  });
  await syncInvoiceJournal(inId1);
  await entryFor("UC1 bút toán hóa đơn mua cân", "INVOICE", inId1, inNo1);
  await shotJournal(
    inNo1,
    "but-toan-hoa-don-mua",
    `Nhật ký chung, bút toán hóa đơn mua ${inNo1}: Nợ hàng tồn và thuế đầu vào, Có phải trả, ở sổ có hóa đơn.`,
  );
  const case1 = await makeCase(A1, 2, 150000, `F1-${tag}`, true);
  const issue1 = await step("UC1 xuất kho", () =>
    startCase(
      case1,
      `Phiếu dịch vụ ${case1.caseCode} báo giá 2 "${A1.name}", khách có lấy hóa đơn.`,
    ),
  );
  const issueEntry1 = await entryFor(
    "UC1 phiếu có xuất hóa đơn: xuất kho lấy ngăn có hóa đơn",
    "STOCK_ISSUE",
    issue1?.id,
    issue1?.voucherNo,
    (e) => issuedBucket(e) === "1",
  );
  await shotJournal(
    issue1?.voucherNo,
    "but-toan-xuat-kho",
    `Bút toán phiếu xuất ${issue1?.voucherNo}: hàng tồn ghi Có ở sổ có hóa đơn (${issueEntry1 ? issuedBucket(issueEntry1) : "?"}) vì phiếu có xuất hóa đơn.`,
  );
  await completeCase(case1);
  const outNo1 = `FFOUT1${tag}`;
  const outId1 = await makeInvoice("OUT", outNo1, A1.name, 2, 150000);
  await step("UC1 gắn hóa đơn bán", () => linkInvoiceToCase(case1, outNo1));
  await rescan();
  const out1 = await poll(
    () => linkOf(outNo1),
    (l) => l?.status === "POSTED",
    60,
  );
  check(
    "UC1 hóa đơn bán cùng tên tự ghép, trừ kho hóa đơn",
    out1?.status === "POSTED" && out1.itemCode === A1.code,
    JSON.stringify(out1),
  );
  await syncInvoiceJournal(outId1);
  await entryFor("UC1 bút toán hóa đơn bán cân", "INVOICE", outId1, outNo1);
  await shotJournal(
    outNo1,
    "but-toan-hoa-don-ban",
    `Bút toán hóa đơn bán ${outNo1}: Nợ phải thu, Có doanh thu và thuế đầu ra, sổ có hóa đơn.`,
  );
  await shotJournal(
    case1.caseCode,
    "but-toan-phieu-dich-vu",
    `Bút toán của phiếu dịch vụ ${case1.caseCode} khi hoàn thành.`,
  );
  const sum1 = {
    real: await realQty(A1.code),
    invoice: await invoiceQty(A1.code),
  };
  check(
    "UC1 kết quả: tồn thật 3, kho hóa đơn 3",
    sum1.real === 3 && sum1.invoice === 3,
    JSON.stringify(sum1),
  );
  await shotBalances(
    A1.code,
    A1.code,
    `Kho thật của ${A1.code}: nhập 5, xuất 2, còn 3.`,
    `Kho hóa đơn của ${A1.code}: mua 5, bán 2, còn 3. Hai kho khớp nhau.`,
  );

  // ================= Use case 2: không hóa đơn vào ra =================
  flowName = "2. Mua và bán đều không hóa đơn";
  const A2 = { code: `FF2-${tag}`, name: `Má phanh không hóa đơn ${tag}` };
  const ok2 = await makeItem(A2.code, A2.name);
  const po2 = await purchase(A2, 5, 100000, `E2E full flow 2 ${tag}`);
  check("UC2 dữ liệu nền: mã hàng, đề nghị mua, đơn mua", ok2 && po2.ok);
  await step("UC2 đề nghị và đơn mua", () => showRequestAndOrder(po2, A2.name));
  const voucher2 = await step("UC2 phiếu chi", () => payOrder(po2, "500.000"));
  const gr2 = await step("UC2 nhập kho", () =>
    receiveFromOrder(po2, A2, 5, true),
  );
  await entryFor(
    "UC2 phiếu nhập không hóa đơn có bút toán cân",
    "GOODS_RECEIPT",
    gr2?.id,
    gr2?.reference,
  );
  await shotJournal(
    gr2?.reference,
    "but-toan-phieu-nhap",
    `Bút toán phiếu nhập ${gr2?.reference}: Nợ hàng tồn, Có 335 lúc nhập kho. Kế toán chốt không có hóa đơn thì có thêm bút toán chuyển sang công nợ ở sổ không hóa đơn.`,
  );
  const case2 = await makeCase(A2, 2, 150000, `F2-${tag}`, false);
  const issue2 = await step("UC2 xuất kho", () =>
    startCase(
      case2,
      `Phiếu dịch vụ ${case2.caseCode} báo giá 2 "${A2.name}", khách không lấy hóa đơn.`,
    ),
  );
  await entryFor(
    "UC2 xuất kho lấy ngăn không hóa đơn",
    "STOCK_ISSUE",
    issue2?.id,
    issue2?.voucherNo,
    (e) => issuedBucket(e) === "0",
  );
  await shotJournal(
    issue2?.voucherNo,
    "but-toan-xuat-kho",
    `Bút toán phiếu xuất ${issue2?.voucherNo}: Nợ giá vốn, Có hàng tồn, cả hai ở sổ không hóa đơn.`,
  );
  await completeCase(case2);
  await entryFor(
    "UC2 hoàn thành phiếu: bút toán doanh thu cân",
    "SERVICE_CASE",
    case2.id,
    case2.caseCode,
  );
  await shotJournal(
    case2.caseCode,
    "but-toan-phieu-dich-vu",
    `Bút toán phiếu dịch vụ ${case2.caseCode}: Nợ phải thu, Có doanh thu ở sổ không hóa đơn.`,
  );
  if (voucher2?.voucherNo ?? voucher2?.code)
    await shotJournal(
      voucher2.voucherNo ?? voucher2.code,
      "but-toan-phieu-chi",
      `Bút toán phiếu chi trả nhà cung cấp của đơn mua ${po2.orderNo}.`,
    );
  const sum2 = {
    real: await realQty(A2.code),
    invoice: await invoiceQty(A2.code),
  };
  check(
    "UC2 kết quả: tồn thật 3, kho hóa đơn 0",
    sum2.real === 3 && sum2.invoice === 0,
    JSON.stringify(sum2),
  );
  await shotBalances(
    A2.code,
    A2.code,
    `Kho thật của ${A2.code}: nhập 5, xuất 2, còn 3.`,
    `Kho hóa đơn không có ${A2.code}: không hóa đơn nào vào ra.`,
  );

  // ================= Use case 3: mua A, hóa đơn ghi B =================
  flowName = "3. Mua món A, hóa đơn ghi món B";
  const A3 = { code: `FF3-${tag}`, name: `Giảm xóc thực nhận ${tag}` };
  const NAME_B = `Phụ tùng ô tô theo hóa đơn ${tag}`;
  const ok3 = await makeItem(A3.code, A3.name);
  const po3 = await purchase(A3, 3, 100000, `E2E full flow 3 ${tag}`);
  check("UC3 dữ liệu nền: mã hàng, đề nghị mua, đơn mua", ok3 && po3.ok);
  await step("UC3 đề nghị và đơn mua", () => showRequestAndOrder(po3, A3.name));
  const gr3 = await step("UC3 nhập kho", () =>
    receiveFromOrder(po3, A3, 3, true),
  );
  const case3 = await makeCase(A3, 3, 300000, `F3-${tag}`, true);
  const issue3 = await step("UC3 xuất kho", () =>
    startCase(
      case3,
      `Phiếu dịch vụ ${case3.caseCode} báo giá 3 "${A3.name}" (món A), khách có lấy hóa đơn.`,
    ),
  );
  check(
    "UC3 xuất kho theo món trong báo giá: tồn thật A về 0",
    (await realQty(A3.code)) === 0,
  );
  const inNo3 = `FFIN3${tag}`;
  const inId3 = await makeInvoice("IN", inNo3, NAME_B, 3, 100000);
  let codeB = "";
  await step("UC3 thay thế và bù", async () => {
    await openLinks(inNo3);
    await rowOf(NAME_B).waitFor({ timeout: 30000 });
    await rowOf(NAME_B).getByText(inNo3, { exact: true }).first().click();
    await codeInput().first().fill(A3.code);
    await page.getByTestId("invoice-substitute-switch").click();
    const box = page.getByTestId("invoice-substitute-offset");
    await box.first().waitFor({ timeout: 15000 });
    await box.getByRole("combobox").first().click();
    await page.getByText(new RegExp(gr3?.reference)).last().click();
    await page.getByLabel("Số lượng bù").first().waitFor({ timeout: 10000 });
    await shot(
      "thay-the-va-bu",
      `Hóa đơn mua ${inNo3} ghi "${NAME_B}" (món B) nhưng hàng thực nhận là ${A3.code}. Nhập mã thực, bật "Thay cho hàng khác", chọn phiếu nhập ${gr3?.reference}: hàng đã xuất hết nên phần bù chỉ chuyển sổ kế toán.`,
    );
    await submitMatch();
    const link = await poll(
      () => linkOf(inNo3),
      (l) => l?.offsetQty === 3,
    );
    codeB = link?.invoiceItemCode ?? "";
    check(
      "UC3 dòng thay thế: bù 3 (cả 3 đã xuất), kho hóa đơn theo món B",
      link?.isSubstitute === true &&
        link.offsetIssuedQty === 3 &&
        /^HD-/.test(codeB),
      JSON.stringify(link),
    );
  });
  check(
    "UC3 kho hóa đơn: món B tồn 3, mã thực A không có tồn hóa đơn",
    (await invoiceQty(codeB)) === 3 && (await invoiceQty(A3.code)) === 0,
    codeB,
  );
  await shotBalances(
    String(tag),
    codeB,
    `Kho thật: ${A3.code} đã xuất hết cho phiếu ${case3.caseCode}; món B không có trong kho thật.`,
    `Kho hóa đơn: món B (${codeB}, nhãn "Chỉ trên hóa đơn") tồn 3 theo hóa đơn mua ${inNo3}.`,
  );
  await syncInvoiceJournal(inId3);
  const inEntry3 = await entryFor(
    "UC3 bút toán hóa đơn mua: cân và có cảnh báo hàng đã xuất",
    "INVOICE",
    inId3,
    inNo3,
    (e) => (e.warnings ?? []).includes("OFFSET_ISSUED"),
  );
  await shotJournal(
    inNo3,
    "but-toan-hoa-don-mua-thay-the",
    `Bút toán hóa đơn mua ${inNo3}: ngoài phần hóa đơn ở sổ có hóa đơn, có vế chuyển công nợ đã ghi lúc nhập kho từ sổ không hóa đơn và dòng "Chuyển giữa sổ" cho phần hàng đã xuất${inEntry3 ? "" : " (chưa đọc được bút toán)"}.`,
  );
  await step("UC3 chọn món B cho dòng xuất hóa đơn", async () => {
    await page.goto(`${WEB}/cases-garage?tab=cases&open=${case3.id}`, {
      waitUntil: "domcontentloaded",
    });
    const drawer = page
      .getByRole("dialog")
      .filter({ hasText: case3.caseCode })
      .first();
    await drawer
      .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
      .first()
      .click({ timeout: 40000 });
    await drawer
      .getByRole("button", { name: "Lưu thay đổi" })
      .waitFor({ timeout: 15000 });
    await drawer
      .getByRole("tab", { name: /Xuất hóa đơn/ })
      .first()
      .click();
    const block = page.getByTestId("garage-case-invoice-lines");
    await block.first().waitFor({ timeout: 20000 });
    await block.first().scrollIntoViewIfNeeded();
    await block.getByRole("switch").first().click();
    const pick = block.getByRole("button", { name: "Chọn từ kho hóa đơn" });
    await pick.first().waitFor({ timeout: 15000 });
    await pick.first().click();
    const modal = page.getByTestId("invoice-stock-pick");
    await modal.first().waitFor({ timeout: 15000 });
    await modal.getByLabel("Tìm theo mã hoặc tên").fill(codeB);
    await modal.getByLabel(`Chọn ${codeB}`).waitFor({ timeout: 20000 });
    await shot(
      "chon-tu-kho-hoa-don",
      `Phiếu ${case3.caseCode}, tab "Xuất hóa đơn": bật "Xuất hóa đơn theo hạng mục riêng", bấm "Chọn từ kho hóa đơn". Danh sách chỉ gồm món còn tồn hóa đơn, kèm số còn và giá mua.`,
    );
    await modal.getByLabel(`Chọn ${codeB}`).click();
    await page
      .getByRole("button", { name: "Đóng", exact: true })
      .last()
      .click();
    await page.waitForTimeout(800);
    await block.first().scrollIntoViewIfNeeded();
    await shot(
      "dong-xuat-hoa-don-rieng",
      `Món B vào bảng "Dịch vụ xuất hóa đơn". Nhập số lượng và đơn giá cho khớp tổng phiếu rồi lưu; hàng xuất kho thật vẫn là món A.`,
    );
    await page.keyboard.press("Escape").catch(() => {});
  });
  const saveLines = await call(
    "PUT",
    `/api/v2/cases-garage/${case3.id}/invoice-lines`,
    {
      separateInvoiceLines: true,
      items: [
        {
          productTypeCode: "PT",
          productCode: codeB,
          productName: NAME_B,
          unitName: "Cái",
          quantity: 3,
          unitPrice: 300000,
          taxRate: 10,
        },
      ],
    },
  );
  check(
    "UC3 lưu dòng xuất hóa đơn riêng theo món B, tổng khớp phiếu",
    saveLines.ok,
    `${saveLines.status} ${JSON.stringify(saveLines.d).slice(0, 200)}`,
  );
  await completeCase(case3);
  const outNo3 = `FFOUT3${tag}`;
  const outId3 = await makeInvoice("OUT", outNo3, NAME_B, 3, 300000);
  await step("UC3 gắn hóa đơn bán", () => linkInvoiceToCase(case3, outNo3));
  await rescan();
  const out3 = await poll(
    () => linkOf(outNo3),
    (l) => l?.status === "POSTED",
    60,
  );
  check(
    "UC3 hóa đơn bán ghi món B tự ghép vào món B",
    out3?.status === "POSTED" && out3.itemCode === codeB,
    JSON.stringify(out3),
  );
  await syncInvoiceJournal(outId3);
  await entryFor("UC3 bút toán hóa đơn bán cân", "INVOICE", outId3, outNo3);
  await shotJournal(
    outNo3,
    "but-toan-hoa-don-ban",
    `Bút toán hóa đơn bán ${outNo3} (ghi món B) ở sổ có hóa đơn.`,
  );
  await shotJournal(
    issue3?.voucherNo,
    "but-toan-xuat-kho",
    `Bút toán phiếu xuất ${issue3?.voucherNo} của món A: lúc xuất chưa có hóa đơn nên hàng tồn ghi Có ở sổ không hóa đơn.`,
  );
  const sum3 = {
    realA: await realQty(A3.code),
    invoiceB: await invoiceQty(codeB),
  };
  check(
    "UC3 kết quả: kho thật A về 0, kho hóa đơn B về 0",
    sum3.realA === 0 && sum3.invoiceB === 0,
    JSON.stringify(sum3),
  );
  await shotBalances(
    String(tag),
    A3.code,
    `Kết quả kho thật: ${A3.code} nhập 3, xuất 3 theo báo giá.`,
    `Kết quả kho hóa đơn: món B mua 3, bán 3 theo hóa đơn, về 0.`,
  );
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
} finally {
  await browser.close();
  if (!KEEP) {
    const note = { note: "dọn e2e" };
    const vouchers = [];
    for (const id of created.orders) {
      const pay = (await call("GET", `${ORDERS}/${id}/payments`)).d;
      for (const v of pay?.vouchers ?? []) vouchers.push(v.id);
    }
    const invoiceOnly =
      (
        await call(
          "GET",
          `/api/v2/items-garage?invoiceOnly=only&pageSize=50&search=${tag}`,
        )
      ).d?.items ?? [];
    await tidy({ call, check }, [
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
        {
          dateFrom: today,
          dateTo: today,
        },
      ],
      ...vouchers.map((id) => [
        "phiếu chi",
        "POST",
        `/api/v2/cashflow-garage/vouchers/${id}/cancel`,
        note,
      ]),
      ...(await revertNoInvoiceSteps(call, created.grs)),
      ...created.grs.map((id) => [
        "phiếu nhập",
        "POST",
        `/api/v2/garage-goods-receipts/${id}/cancel`,
        note,
      ]),
      ...created.orders.map((id) => [
        "đơn mua",
        "POST",
        `${ORDERS}/${id}/cancel`,
        { reason: "dọn e2e" },
      ]),
    ]);
    const left = [];
    for (const code of [...codes, ...invoiceOnly.map((i) => i.itemCode)]) {
      const qty = [await realQty(code), await invoiceQty(code)];
      if (qty.some(Boolean)) left.push(`${code}: ${qty.join("/")}`);
    }
    check("Sau dọn: hai kho của mã thử về 0", !left.length, left.join("; "));
    await tidy({ call, check }, [
      ...[...created.items, ...invoiceOnly.map((i) => i.id)].map((id) => [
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

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
let lastFlow = "";
const body = steps
  .map((s) => {
    const head = s.flow === lastFlow ? "" : `<h2>${esc(s.flow)}</h2>`;
    lastFlow = s.flow;
    return `${head}<figure><figcaption>${esc(s.caption)}</figcaption><a href="${s.file}.png"><img src="${s.file}.png" alt="${esc(s.caption)}" loading="lazy"></a></figure>`;
  })
  .join("\n");
writeFileSync(
  `${OUT_DIR}index.html`,
  `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Garage: ba luồng từ mua hàng tới ghi sổ</title>
<style>body{font-family:system-ui,sans-serif;max-width:1200px;margin:24px auto;padding:0 16px;background:#111;color:#eee;line-height:1.5}
h1{font-size:22px}h2{font-size:18px;margin-top:40px;border-top:1px solid #333;padding-top:20px}
figure{margin:16px 0 28px}figcaption{margin-bottom:8px;color:#ccc}img{width:100%;border:1px solid #333;border-radius:8px}</style>
<h1>Garage: ba luồng từ mua hàng tới ghi sổ</h1><p>Chạy ${esc(today)} trên môi trường thử, dữ liệu thử đã dọn sau khi chụp.</p>
${body}</html>`,
);
console.log(`\nTrang ảnh: ${OUT_DIR}index.html (${steps.length} ảnh)`);
console.log(state.failed ? `${state.failed} FAIL` : "Tất cả PASS");
process.exit(state.failed ? 1 : 0);
