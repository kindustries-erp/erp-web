// Tour có ảnh chụp các luồng kho hóa đơn Garage trên trang Tồn kho Garage (dùng để xem và hướng dẫn, kèm kiểm tra).
// API phải chạy với `GARAGE_INVOICE_STOCK_FROM` đã đặt (ngày <= hôm nay).
// 1. Mua có hóa đơn, ghép tay lần đầu. 2. Hóa đơn sau cùng tên tự ghép khi Quét lại. 3. Hóa đơn bán ra trừ kho hóa đơn.
// 4. Bán vượt tồn hóa đơn: Thiếu tồn. 5. Dòng không phải hàng: Bỏ qua. 6. Xóa hóa đơn: sổ đảo lại, xem thẻ kho.
// 7. Hóa đơn thay thế bù phiếu nhập không hóa đơn.
// Kết quả: ảnh và trang `index.html` trong `e2e/.artifacts/garage-invoice-tour/` (không commit).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_TAO_EMAIL, E2E_SUPPLIER_ID, E2E_CHROME_PATH.
// Ghi DB (không chạy trên production): 2 mã hàng, 1 đề nghị mua, 1 đơn mua, 1 phiếu nhập, 5 hóa đơn. Dọn ở finally.
// Chạy: bun run e2e:garage-invoice-tour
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
import { tidy } from "./garage-stock-helpers.mjs";
import { attachPrFile } from "./pr-attachment.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const MAKER = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const SUPPLIER =
  process.env.E2E_SUPPLIER_ID ?? "02c760ca-2a7c-454b-9c52-28712653062b";
const OUT_DIR = `${SHOTS}garage-invoice-tour/`;
mkdirSync(OUT_DIR, { recursive: true });
const { state, check } = makeChecker();
const tag = String(Date.now()).slice(-6);
const LD = `TOUR-LD-${tag}`;
const MP = `TOUR-MP-${tag}`;
const NAME_BUY = `Lọc dầu Toyota 04152 ${tag}`;
const NAME_FEE = `Phí vận chuyển ${tag}`;
const NAME_SELL = `Lọc dầu động cơ ${tag}`;
const NAME_SUB = `Phụ tùng ô tô các loại ${tag}`;
const NO = (n) => `TOUR${tag}${n}`;
const LEDGER = "/api/v2/inventory-movements-garage-invoice-ledger";
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
let keySeq = 0;
const caller = (token) => {
  const raw = apiCall(token);
  return async (method, path, body) => {
    const r = await raw(method, path, body, {
      "idempotency-key": `e2e-invtour-${tag}-${++keySeq}`,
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
async function poll(read, done, tries = 24) {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
}
const linkOf = async (invoiceNo, lineNo = 1) =>
  (
    await call(
      "GET",
      `${LEDGER}/links?scope=all&pageSize=50&search=${encodeURIComponent(invoiceNo)}`,
    )
  ).d?.items?.find((l) => l.lineNo === lineNo) ?? null;
const balanceOf = async (code) =>
  (
    await call(
      "GET",
      `${LEDGER}/balances?pageSize=20&search=${encodeURIComponent(code)}`,
    )
  ).d?.items?.find((i) => i.itemCode === code) ?? null;
const rescan = () =>
  call("POST", `${LEDGER}/links/rescan`, { dateFrom: today, dateTo: today });
const invoiceIds = [];
const mkInvoice = async (no, direction, lines) => {
  const sum = lines.reduce((s, [, q, p]) => s + q * p, 0);
  const r = await call("POST", "/api/v2/invoices", {
    invoiceNo: no,
    serialNo: "K26E2E",
    invoiceDate: today,
    direction,
    sellerName: direction === "IN" ? "E2E NCC phụ tùng" : "E2E Garage",
    buyerName: direction === "IN" ? "E2E Garage" : "E2E Khách hàng",
    preVatAmount: sum,
    vatAmount: sum * 0.1,
    totalAmount: sum * 1.1,
    notes: `e2e garage-invoice-tour ${tag}`,
    items: lines.map(([description, quantity, unitPrice]) => ({
      description,
      unit: "Cái",
      quantity,
      unitPrice,
      preVatAmount: quantity * unitPrice,
      vatRate: 10,
      vatAmount: quantity * unitPrice * 0.1,
      totalAmount: quantity * unitPrice * 1.1,
    })),
  });
  if (r.d?.id) invoiceIds.push(r.d.id);
  return r.d?.id ?? null;
};

const steps = [];
let itemIds = [];
let receiptId = null;
let receiptNo = "";

const { browser, page } = await openBrowser({ email: EMAIL });
await page.setViewportSize({ width: 1680, height: 950 });
const shot = async (file, flow, caption) => {
  // Đưa chuột ra khỏi thanh công cụ để tooltip không che ảnh
  await page.mouse.move(900, 640);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT_DIR}${file}.png` });
  steps.push({ file, flow, caption });
  console.log(`ẢNH   ${file} — ${caption}`);
};
const tab = (name) => page.getByRole("tab", { name: new RegExp(name) });
const rowOf = (text) =>
  page.locator("table tbody tr:visible").filter({ hasText: text }).first();
const reveal = (loc) =>
  loc
    .first()
    .scrollIntoViewIfNeeded({ timeout: 5000 })
    .catch(() => {});
/** Cuộn bảng đang hiện sang hết bên phải để thấy các cột cuối */
const scrollTableRight = () =>
  page.evaluate(() => {
    for (const table of document.querySelectorAll("table")) {
      let node = table.parentElement;
      while (node && node.scrollWidth <= node.clientWidth + 1)
        node = node.parentElement;
      if (node && table.offsetParent) node.scrollLeft = node.scrollWidth;
    }
  });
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
const clearFilters = async () => {
  const clear = page
    .locator("button:visible", { hasText: /^\(\d+\)$/ })
    .first()
    .locator("xpath=following::button[1]");
  if (await seen(clear, 5000)) await clear.click();
};
/** Mở tab Ghép dòng hóa đơn; `all` đổi sang "Mọi hóa đơn", `everyStatus` bỏ lọc trạng thái mặc định. */
const openLinks = async ({ all = false, everyStatus = false, find } = {}) => {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Ghép dòng hóa đơn").first().waitFor({ timeout: 40000 });
  await tab("Ghép dòng hóa đơn").first().click();
  if (all) {
    await page.getByText("Hóa đơn đã ghép", { exact: true }).first().click();
    const scope = page.getByText("Mọi hóa đơn", { exact: true });
    if (await seen(scope, 5000)) await scope.last().click();
  }
  if (everyStatus) await clearFilters();
  if (find) await search(find);
};
const openStock = async (code) => {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await tab("Kho hóa đơn").first().waitFor({ timeout: 40000 });
  await tab("Kho hóa đơn").first().click();
  await search(code);
  await seen(rowOf(code), 30000);
};
const submitMatch = () =>
  page.getByRole("button", { name: "Ghép", exact: true }).click();
const codeInput = () => page.getByLabel("Mã hàng trong danh mục");
async function flow(name, run) {
  try {
    await run();
  } catch (e) {
    state.failed++;
    console.log(`FAIL  ${name} — ${e.message.split("\n")[0]}`);
    await page
      .screenshot({ path: `${OUT_DIR}error-${name.slice(0, 1)}.png` })
      .catch(() => {});
    await page.keyboard.press("Escape").catch(() => {});
  }
}

try {
  // ---------- Dữ liệu nền qua API: 2 mã hàng, phiếu nhập 10 lọc dầu có hóa đơn + 4 má phanh không hóa đơn ----------
  for (const [code, name] of [
    [LD, `Lọc dầu ${tag}`],
    [MP, `Má phanh ${tag}`],
  ]) {
    const r = await call("POST", "/api/v2/items-garage", {
      itemCode: code,
      itemName: name,
      unit: "Cái",
      itemType: "PT",
    });
    if (r.d?.id) itemIds.push(r.d.id);
  }
  const goods = [
    [LD, `Lọc dầu ${tag}`, 10, 50000, true],
    [MP, `Má phanh ${tag}`, 4, 100000, false],
  ];
  const pr = await asMaker("POST", "/api/v2/procurement-requests-garage", {
    requestDate: today,
    neededDate: today,
    title: `E2E tour kho hóa đơn ${tag}`,
    lines: goods.map(([itemCode, itemName, qty, price]) => ({
      lineType: "GOODS",
      itemCode,
      itemName,
      qtyRequested: qty,
      estUnitPrice: price,
    })),
  });
  const prId = pr.d?.id;
  await attachPrFile(API, { token: makerToken }, prId);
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
  const specOf = (name) => goods.find((g) => g[1] === name);
  const po = await call("POST", "/api/v2/procurement-orders-garage", {
    orderDate: today,
    requestId: prId,
    lines: prLines.map((l) => ({
      lineType: l.lineType,
      itemCode: specOf(l.itemName)[0],
      itemName: l.itemName,
      qtyOrdered: specOf(l.itemName)[2],
      unitPrice: specOf(l.itemName)[3],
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
      itemCode: specOf(l.itemName)[0],
      itemName: l.itemName,
      unit: "Cái",
      qtyReceived: specOf(l.itemName)[2],
      unitCost: specOf(l.itemName)[3],
      procurementOrderLineId: l.id,
      hasInvoice: specOf(l.itemName)[4],
    })),
  });
  receiptId = receipt.d?.id ?? null;
  receiptNo = receipt.d?.receiptNo ?? "";
  const posted = receiptId
    ? await call("POST", `/api/v2/garage-goods-receipts/${receiptId}/post`, {})
    : null;
  await mkInvoice(NO(1), "IN", [
    [NAME_BUY, 10, 50000],
    [NAME_FEE, 1, 200000],
  ]);
  check(
    "0 dữ liệu nền: 2 mã hàng, phiếu nhập đã ghi sổ, hóa đơn mua đầu tiên",
    itemIds.length === 2 && posted?.ok && invoiceIds.length === 1,
    `${pr.status} ${po.status} ${receipt.status} ${posted?.status}`,
  );

  await flow("0 kho thật", async () => {
    await page.goto(`${WEB}/garage-stock-balances`, {
      waitUntil: "domcontentloaded",
    });
    await tab("Tất cả").first().waitFor({ timeout: 40000 });
    await search(`-${tag}`);
    await seen(rowOf(LD), 30000);
    await shot(
      "00-kho-that",
      "Trước khi bắt đầu",
      `Tab "Tất cả" (kho thật): phiếu nhập ${receiptNo} đã đưa 10 lọc dầu (có hóa đơn) và 4 má phanh (không hóa đơn) vào kho.`,
    );
  });

  // ---------- 1. Mua có hóa đơn, ghép tay lần đầu ----------
  await flow("1 ghép tay lần đầu", async () => {
    await openLinks({ all: true, find: NO(1) });
    await seen(rowOf(NAME_BUY), 30000);
    await shot(
      "11-cho-ghep",
      "1. Mua hàng có hóa đơn, lần đầu",
      `Hóa đơn mua ${NO(1)} vừa về. Chọn "Mọi hóa đơn" và tìm số hóa đơn: hai dòng đang Chờ ghép vì hệ thống chưa biết đó là mã hàng nào.`,
    );
    await rowOf(NAME_BUY).getByText(NO(1), { exact: true }).first().click();
    await codeInput().first().fill(LD);
    await shot(
      "12-modal-ghep",
      "1. Mua hàng có hóa đơn, lần đầu",
      `Bấm số hóa đơn ở dòng "${NAME_BUY}", nhập mã hàng ${LD}.`,
    );
    await submitMatch();
    const link = await poll(
      () => linkOf(NO(1)),
      (l) => l?.status === "POSTED",
    );
    check(
      "1a ghép tay: dòng ghi sổ kho hóa đơn",
      link?.status === "POSTED" && link.matchedBy === "MANUAL",
      JSON.stringify(link),
    );
    await openStock(LD);
    const balance = await balanceOf(LD);
    check(
      "1b kho hóa đơn: tồn hóa đơn 10, tồn thật 10",
      Number(balance?.qtyOnHand) === 10 && balance?.realQtyOnHand === 10,
      JSON.stringify(balance),
    );
    await shot(
      "13-kho-hoa-don",
      "1. Mua hàng có hóa đơn, lần đầu",
      `Tab "Kho hóa đơn": ${LD} có tồn hóa đơn 10, tồn thật 10, chênh lệch 0.`,
    );
  });

  // ---------- 2. Hóa đơn sau cùng tên: tự ghép ----------
  await flow("2 tự ghép", async () => {
    await mkInvoice(NO(2), "IN", [[NAME_BUY, 5, 50000]]);
    await openLinks();
    await page.getByRole("button", { name: "Quét lại" }).first().click();
    await seen(page.getByRole("button", { name: "Xác nhận", exact: true }));
    await shot(
      "21-quet-lai",
      "2. Mua lần sau, cùng tên hàng",
      `Hóa đơn ${NO(2)} ghi cùng tên "${NAME_BUY}". Bấm "Quét lại" để hệ thống tự ghép theo tên đã nhớ (hóa đơn đồng bộ từ thuế thì tự chạy, không cần bấm).`,
    );
    await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
    const link = await poll(
      () => linkOf(NO(2)),
      (l) => l?.status === "POSTED",
      40,
    );
    check(
      "2a hóa đơn cùng tên tự ghép và ghi sổ",
      link?.status === "POSTED" &&
        link.matchedBy === "AUTO" &&
        link.itemCode === LD,
      JSON.stringify(link),
    );
    await openLinks({ all: true, everyStatus: true, find: NO(2) });
    await seen(rowOf(NAME_BUY), 30000);
    await reveal(rowOf(NAME_BUY).getByText(LD));
    await shot(
      "22-tu-ghep",
      "2. Mua lần sau, cùng tên hàng",
      `Dòng của ${NO(2)} đã tự ghép với ${LD} và ở trạng thái Đã ghi sổ, không ai phải thao tác.`,
    );
  });

  // ---------- 3. Hóa đơn bán ra ----------
  await flow("3 bán ra", async () => {
    await mkInvoice(NO(3), "OUT", [[NAME_SELL, 2, 90000]]);
    await openLinks({ all: true, find: NO(3) });
    await rowOf(NAME_SELL).getByText(NO(3), { exact: true }).first().click();
    await codeInput().first().fill(LD);
    await shot(
      "31-ban-ra-ghep",
      "3. Bán hàng có xuất hóa đơn",
      `Hóa đơn bán ra ${NO(3)} ghi "${NAME_SELL}" 2 cái. Tên bán khác tên mua nên lần đầu cũng ghép tay với ${LD}.`,
    );
    await submitMatch();
    await poll(
      () => linkOf(NO(3)),
      (l) => l?.status === "POSTED",
    );
    await openStock(LD);
    const balance = await balanceOf(LD);
    check(
      "3a bán ra trừ kho hóa đơn: 10 + 5 - 2 = 13",
      Number(balance?.qtyOnHand) === 13,
      JSON.stringify(balance),
    );
    await shot(
      "32-kho-sau-ban",
      "3. Bán hàng có xuất hóa đơn",
      `Kho hóa đơn của ${LD}: 10 + 5 − 2 = 13. Tồn thật vẫn 10 nên chênh lệch +3: hóa đơn nhiều hơn hàng (5 cái của ${NO(2)} chưa nhập kho thật, 2 cái bán chưa có phiếu xuất).`,
    );
  });

  // ---------- 4. Bán vượt tồn hóa đơn ----------
  await flow("4 thiếu tồn", async () => {
    await mkInvoice(NO(4), "OUT", [[NAME_SELL, 30, 90000]]);
    await rescan();
    const link = await poll(
      () => linkOf(NO(4)),
      (l) => l?.status === "SHORT",
    );
    check(
      "4a bán 30 khi kho hóa đơn còn 13: Thiếu tồn, kho không đổi",
      link?.status === "SHORT" &&
        Number((await balanceOf(LD))?.qtyOnHand) === 13,
      JSON.stringify(link),
    );
    await openLinks({ find: NO(4) });
    await seen(rowOf(NAME_SELL), 30000);
    await reveal(rowOf(NAME_SELL).getByText("Thiếu tồn hóa đơn"));
    await shot(
      "41-thieu-ton",
      "4. Bán vượt tồn hóa đơn",
      `Hóa đơn ${NO(4)} bán 30 cái trong khi kho hóa đơn chỉ còn 13. Dòng nằm ở Thiếu tồn hóa đơn ngay trong danh sách mặc định, kho hóa đơn không bị trừ.`,
    );
    await scrollTableRight();
    await shot(
      "42-thieu-ton-ghi-chu",
      "4. Bán vượt tồn hóa đơn",
      "Cuộn sang phải: cột Ghi chú nói rõ thiếu bao nhiêu. Có hóa đơn mua bổ sung thì Quét lại để ghi sổ.",
    );
  });

  // ---------- 5. Dòng không phải hàng: bỏ qua ----------
  await flow("5 bỏ qua", async () => {
    await openLinks({ find: NO(1) });
    await seen(rowOf(NAME_FEE), 30000);
    await rowOf(NAME_FEE).hover();
    const direct = rowOf(NAME_FEE).getByRole("button", {
      name: "Bỏ qua dòng",
      exact: true,
    });
    if (await direct.count()) await direct.first().click();
    else {
      await rowOf(NAME_FEE).getByRole("button").last().click();
      await page.getByText("Bỏ qua dòng", { exact: true }).last().click();
    }
    await seen(page.getByText("Bỏ qua dòng hóa đơn?", { exact: true }), 8000);
    await shot(
      "51-bo-qua",
      "5. Dòng không phải hàng tồn kho",
      `Dòng "${NAME_FEE}" của ${NO(1)} không phải hàng. Mở menu dòng, chọn "Bỏ qua dòng", hệ thống hỏi xác nhận.`,
    );
    await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
    const link = await poll(
      () => linkOf(NO(1), 2),
      (l) => l?.status === "IGNORED",
    );
    check("5a dòng phí vận chuyển sang Bỏ qua", link?.status === "IGNORED");
    await openLinks({ all: true, everyStatus: true, find: NO(1) });
    await seen(rowOf(NAME_FEE), 30000);
    await reveal(rowOf(NAME_FEE).getByText("Bỏ qua", { exact: true }));
    await shot(
      "52-da-bo-qua",
      "5. Dòng không phải hàng tồn kho",
      `Bỏ lọc trạng thái để xem cả hóa đơn ${NO(1)}: dòng lọc dầu Đã ghi sổ, dòng phí vận chuyển Bỏ qua.`,
    );
  });

  // ---------- 6. Xóa hóa đơn: sổ đảo lại ----------
  await flow("6 đảo sổ", async () => {
    // Bỏ khỏi danh sách dọn: hóa đơn này xóa ngay trong luồng
    await call("DELETE", `/api/v2/invoices/${invoiceIds.splice(1, 1)[0]}`);
    await rescan();
    const balance = await poll(
      () => balanceOf(LD),
      (b) => Number(b?.qtyOnHand) === 8,
    );
    check(
      "6a xóa hóa đơn mua 5 cái rồi quét lại: kho hóa đơn còn 8",
      Number(balance?.qtyOnHand) === 8,
      JSON.stringify(balance),
    );
    await openStock(LD);
    await rowOf(LD).hover();
    await rowOf(LD)
      .getByRole("button", { name: "Xem chi tiết" })
      .first()
      .click();
    await seen(page.getByText("Lịch sử xuất nhập kho", { exact: true }));
    await shot(
      "61-the-kho",
      "6. Hóa đơn bị xóa, hủy hoặc thay thế",
      `Xóa hóa đơn ${NO(2)} rồi Quét lại. Thẻ kho hóa đơn của ${LD} cho thấy từng lần ghi và dòng đảo của hóa đơn vừa xóa; tồn hóa đơn còn 8.`,
    );
    await page.keyboard.press("Escape");
  });

  // ---------- 7. Hóa đơn thay thế bù phiếu nhập không hóa đơn ----------
  await flow("7 thay thế", async () => {
    await mkInvoice(NO(5), "IN", [[NAME_SUB, 5, 120000]]);
    await openLinks({ all: true, find: NO(5) });
    await rowOf(NAME_SUB).getByText(NO(5), { exact: true }).first().click();
    await codeInput().first().fill(MP);
    await page.getByTestId("invoice-substitute-switch").click();
    const box = page.getByTestId("invoice-substitute-offset");
    await seen(box);
    await box.getByRole("combobox").first().click();
    await page.getByText(new RegExp(receiptNo)).last().click();
    const qty = page.getByLabel("Số lượng bù");
    await seen(qty);
    await qty.first().fill("3");
    await shot(
      "71-thay-the",
      "7. Hóa đơn đứng thay cho hàng không có hóa đơn",
      `Hóa đơn ${NO(5)} ghi "${NAME_SUB}" nhưng thực chất là hóa đơn cho 4 má phanh đã nhập không hóa đơn. Nhập mã thực ${MP}, bật "Thay cho hàng khác", chọn phiếu nhập ${receiptNo}, bù 3 cái.`,
    );
    await submitMatch();
    const link = await poll(
      () => linkOf(NO(5)),
      (l) => l?.offsetQty === 3,
    );
    check(
      "7a dòng mang cờ thay thế và bù 3 cho phiếu nhập",
      link?.isSubstitute === true && link.offsetReceiptNo === receiptNo,
      JSON.stringify(link),
    );
    await openLinks({ all: true, everyStatus: true, find: NO(5) });
    await seen(rowOf(NAME_SUB), 30000);
    await reveal(rowOf(NAME_SUB).getByText(`${receiptNo} · 3`));
    await shot(
      "72-cot-thay-the",
      "7. Hóa đơn đứng thay cho hàng không có hóa đơn",
      `Cuộn sang phải: dòng có nhãn Thay thế và cột "Bù phiếu nhập" ghi ${receiptNo} · 3.`,
    );
    await page.goto(`${WEB}/garage-stock-vouchers?receipt=${receiptId}`, {
      waitUntil: "domcontentloaded",
    });
    const offsets = page.getByTestId("goods-receipt-invoice-offsets");
    check(
      "7b drawer phiếu nhập hiện hóa đơn đang bù",
      await seen(offsets, 30000),
    );
    await shot(
      "73-phieu-nhap",
      "7. Hóa đơn đứng thay cho hàng không có hóa đơn",
      `Phía phiếu nhập ${receiptNo}: khối "Hóa đơn bù cho phiếu nhập này" ghi hóa đơn ${NO(5)} bù 3 má phanh. Trong kho thật, 3 cái đã chuyển từ ngăn không hóa đơn sang ngăn có hóa đơn.`,
    );
    const onInvoice = link?.invoiceItemCode ?? "";
    await openStock(onInvoice);
    const balance = await balanceOf(onInvoice);
    check(
      "7c kho hóa đơn theo món ghi trên hóa đơn: món chỉ có trên hóa đơn tồn 5, má phanh không có tồn hóa đơn",
      /^HD-/.test(onInvoice) &&
        balance?.isInvoiceOnly === true &&
        Number(balance?.qtyOnHand) === 5 &&
        Number((await balanceOf(MP))?.qtyOnHand ?? 0) === 0,
      JSON.stringify(balance),
    );
    await shot(
      "74-kho-hoa-don-mon-tren-hoa-don",
      "7. Hóa đơn đứng thay cho hàng không có hóa đơn",
      `Kho hóa đơn theo dõi món ghi trên hóa đơn (${onInvoice}, nhãn "Chỉ trên hóa đơn"): tồn hóa đơn 5. Món này không có trong kho thật; ${MP} không có tồn hóa đơn.`,
    );
  });
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
} finally {
  await browser.close();
  const invoiceOnly =
    (
      await call(
        "GET",
        `/api/v2/items-garage?invoiceOnly=only&pageSize=50&search=${tag}`,
      )
    ).d?.items ?? [];
  itemIds.push(...invoiceOnly.map((item) => item.id));
  await tidy({ call, check }, [
    ...invoiceIds.map((id) => ["hóa đơn", "DELETE", `/api/v2/invoices/${id}`]),
    [
      "quét lại",
      "POST",
      `${LEDGER}/links/rescan`,
      { dateFrom: today, dateTo: today },
    ],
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
    ...itemIds.map((id) => ["mã hàng", "DELETE", `/api/v2/items-garage/${id}`]),
  ]);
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
  `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Tồn kho Garage: các luồng kho hóa đơn</title>
<style>body{font-family:system-ui,sans-serif;max-width:1200px;margin:24px auto;padding:0 16px;background:#111;color:#eee;line-height:1.5}
h1{font-size:22px}h2{font-size:18px;margin-top:40px;border-top:1px solid #333;padding-top:20px}
figure{margin:16px 0 28px}figcaption{margin-bottom:8px;color:#ccc}img{width:100%;border:1px solid #333;border-radius:8px}</style>
<h1>Tồn kho Garage: các luồng kho hóa đơn</h1><p>Chạy ${esc(today)} trên môi trường thử, dữ liệu thử đã dọn sau khi chụp.</p>
${body}</html>`,
);
console.log(`\nTrang ảnh: ${OUT_DIR}index.html (${steps.length} ảnh)`);
console.log(state.failed ? `${state.failed} FAIL` : "Tất cả PASS");
process.exit(state.failed ? 1 : 0);
