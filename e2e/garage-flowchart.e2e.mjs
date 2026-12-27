// Chụp ảnh đánh số cho lưu đồ "Mua vào và bán ra" của Garage (skill process-flowchart).
// Ba phần độc lập, mỗi phần tự dựng và tự dọn dữ liệu. Chạy lần lượt: tạo hai phiếu nhập cùng lúc có thể trùng số phiếu.
//   PART=mua      đề nghị mua -> duyệt -> đơn mua -> phiếu chi -> nhập kho -> bút toán treo 335 (trên giao diện)
//   PART=hoadon   ghép mã hàng cho dòng hóa đơn, hóa đơn ghi món khác, đối chiếu kho hóa đơn với kho thật
//   PART=ban      phiếu dịch vụ -> Đang làm -> phiếu xuất kho, giá vốn -> món ghi trên hóa đơn -> đối chiếu
// Kết quả: `e2e/.artifacts/garage-mua-ban/anh/*.png` và `*.png.json` (không commit).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_TAO_EMAIL, E2E_SUPPLIER_ID,
// E2E_KEEP_DATA=1 để giữ dữ liệu.
// Ghi DB, không chạy trên production.
import { mkdirSync } from "node:fs";
import { captureStep } from "../.agents/skills/process-flowchart/scripts/capture.mjs";
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import {
  confirmNoInvoice,
  revertNoInvoiceSteps,
  tidy,
} from "./garage-stock-helpers.mjs";
import { PR_PNG_FILE } from "./pr-attachment.mjs";

requireEnv();
const PART = process.env.PART ?? "mua";
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const MAKER = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const SUPPLIER =
  process.env.E2E_SUPPLIER_ID ?? "02c760ca-2a7c-454b-9c52-28712653062b";
const OUT = `${SHOTS}garage-mua-ban/anh/`;
mkdirSync(OUT, { recursive: true });
const { state, check } = makeChecker();
const tag =
  String(Date.now()).slice(-5) + { mua: "1", hoadon: "2", ban: "3" }[PART];
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
const LEDGER = "/api/v2/inventory-movements-garage-invoice-ledger";
const REAL = "/api/v2/inventory-movements-garage-ledger";
const ORDERS = "/api/v2/procurement-orders-garage";
const RECEIPTS = "/api/v2/garage-goods-receipts";
let seq = 0;
const caller = (token) => {
  const raw = apiCall(token);
  return async (method, path, body) => {
    const r = await raw(method, path, body, {
      "idempotency-key": `flowchart-${tag}-${++seq}`,
    });
    return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
  };
};
const call = caller(await apiLogin(ADMIN));
const made = {
  items: [],
  orders: [],
  grs: [],
  cases: [],
  customers: [],
  invoices: [],
  codes: [],
};
const need = (label, r) => {
  if (!r.ok)
    throw new Error(
      `${label}: ${r.status} ${JSON.stringify(r.d).slice(0, 200)}`,
    );
  return r.d;
};
/** Tên lấy từ danh mục theo mã, để đổi E2E_SUPPLIER_ID là đủ. */
const SUPPLIER_NAME = need(
  "nhà cung cấp",
  await call("GET", `/api/v2/business-partners/${SUPPLIER}`),
).name;
async function poll(read, done, tries = 40) {
  let value;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) return value;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
}

// ---------- Dữ liệu nền qua API ----------
const accountId = async (code) =>
  (
    await call(
      "GET",
      `/api/v2/chart-of-accounts-management?pageSize=60&search=${code}`,
    )
  ).d?.items?.find((a) => a.accountCode === code)?.id;
/** Mã hàng thử mang sẵn tài khoản, không phụ thuộc nhóm hàng cấu hình trên demo. */
async function makeItem(prefix, name) {
  const [inventoryAccountId, revenueAccountId, cogsAccountId] =
    await Promise.all(["1563", "5113", "632"].map(accountId));
  const item = { code: `${prefix}-${tag}`, name: `${name} ${tag}` };
  const d = need(
    "mã hàng",
    await call("POST", "/api/v2/items-garage", {
      itemCode: item.code,
      itemName: item.name,
      unit: "Cái",
      itemType: "PT",
      inventoryAccountId,
      revenueAccountId,
      cogsAccountId,
    }),
  );
  made.items.push(d.id);
  made.codes.push(item.code);
  return item;
}
async function receive(item, qty, price) {
  const po = need(
    "đơn mua",
    await call("POST", ORDERS, {
      orderDate: today,
      supplierId: SUPPLIER,
      supplierName: SUPPLIER_NAME,
      lines: [
        {
          lineType: "GOODS",
          itemCode: item.code,
          itemName: item.name,
          qtyOrdered: qty,
          unitPrice: price,
        },
      ],
    }),
  );
  made.orders.push(po.id);
  await call("POST", `${ORDERS}/${po.id}/submit`, {});
  need("phát hành", await call("POST", `${ORDERS}/${po.id}/issue`, {}));
  const order = (await call("GET", `${ORDERS}/${po.id}`)).d;
  const gr = need(
    "phiếu nhập",
    await call("POST", RECEIPTS, {
      receiptDate: today,
      supplierId: order.supplierId,
      supplierName: order.supplierName,
      branchId: order.branchId ?? undefined,
      garageProcurementOrderId: po.id,
      status: "DRAFT",
      lines: order.lines.map((l) => ({
        itemCode: item.code,
        itemName: item.name,
        unit: "Cái",
        qtyReceived: qty,
        unitCost: price,
        procurementOrderLineId: l.id,
      })),
    }),
  );
  made.grs.push(gr.id);
  need(
    "ghi sổ phiếu nhập",
    await call("POST", `${RECEIPTS}/${gr.id}/post`, {}),
  );
  return gr;
}
async function makeInvoice(direction, invoiceNo, description, qty, price) {
  const pre = qty * price;
  const buy = direction === "IN";
  const money = {
    preVatAmount: pre,
    vatAmount: pre * 0.1,
    totalAmount: pre * 1.1,
  };
  const d = need(
    "hóa đơn",
    await call("POST", "/api/v2/invoices", {
      invoiceNo,
      serialNo: "K26TST",
      invoiceDate: today,
      direction,
      sellerName: buy ? SUPPLIER_NAME : "Garage",
      buyerName: buy ? "Garage" : `Khách thử ${tag}`,
      ...money,
      items: [
        {
          description,
          unit: "Cái",
          quantity: qty,
          unitPrice: price,
          vatRate: 10,
          ...money,
        },
      ],
    }),
  );
  made.invoices.push(d.id);
  return d.id;
}
const linkOf = async (no) =>
  (await call("GET", `${LEDGER}/links?scope=all&pageSize=20&search=${no}`)).d
    ?.items?.[0] ?? null;
const mapLine = async (no, body) =>
  need(
    "ghép mã",
    await call(
      "PATCH",
      `${LEDGER}/links/${(await poll(() => linkOf(no), Boolean)).id}`,
      body,
    ),
  );
const qtyIn = async (base, code) =>
  Number(
    (
      await call("GET", `${base}/balances?pageSize=20&search=${code}`)
    ).d?.items?.find((i) => i.itemCode === code)?.qtyOnHand ?? 0,
  );
/** In dòng của mọi bút toán theo số chứng từ, để spec ghi đúng số trong ảnh. */
async function printEntries(reference, min = 1) {
  const list = await poll(
    async () =>
      (
        await call(
          "GET",
          `/api/v2/journal-entries-finance?pageSize=50&search=${reference}`,
        )
      ).d?.items ?? [],
    (l) => l.length >= min,
  );
  for (const { id } of list) {
    const e = (await call("GET", `/api/v2/journal-entries-finance/${id}`)).d;
    console.log(
      `BÚT TOÁN ${reference} ${e.sourceType} sổ=${e.invoiceFlag} ${e.status}: ` +
        e.lines
          .map(
            (l) =>
              `${Number(l.debit) ? "Nợ" : "Có"} ${l.accountCode} ${Number(l.debit) || Number(l.credit)}`,
          )
          .join("; "),
    );
  }
  return list.length;
}

// ---------- Trình duyệt ----------
const { browser, page: loginPage } = await openBrowser({ email: ADMIN });
/** Trang nét gấp đôi, giao diện tối cho khớp bộ ảnh 335/3387. */
async function sharp(from, width = 1440) {
  const context = await browser.newContext({
    viewport: { width, height: 860 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    storageState: await from.context().storageState(),
  });
  const p = await context.newPage();
  p.setDefaultTimeout(20000);
  return p;
}
const settle = (p) => p.waitForTimeout(1300);
const shot = async (p, name, targets, options) => {
  await captureStep(p, `${OUT}${name}.png`, targets, options);
  console.log(`ẢNH   ${name}`);
};
const button = (scope, name) =>
  scope.getByRole("button", { name, exact: true });
const dialogOf = (p) => p.getByRole("dialog").last();
const searchBox = (p) => p.locator("input[placeholder^='Tìm']:visible").last();
async function open(p, path, ready) {
  await p.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
  await ready.first().waitFor({ timeout: 45000 });
  await settle(p);
}
/** Lọc bảng tới khi mọi dòng dữ liệu còn lại đều chứa `text`: ảnh không dính dữ liệu khác. */
async function filterTo(p, text) {
  await searchBox(p).fill(text);
  await p.waitForFunction(
    (t) => {
      const rows = [...document.querySelectorAll("table tbody tr")].filter(
        (r) =>
          r.offsetParent &&
          r.querySelectorAll("td").length > 4 &&
          /\d{4}/.test(r.textContent),
      );
      return (
        rows.length > 0 &&
        rows.filter((r) => r.textContent.includes(t)).length >= 1 &&
        rows.length <= 3
      );
    },
    text,
    { timeout: 25000 },
  );
  await settle(p);
  return p.locator("table tbody tr:visible").filter({ hasText: text }).first();
}
async function menuShot(p, name, cell, item) {
  await cell.click({ button: "right" });
  const entry = p.getByRole("menuitem", { name: item, exact: true });
  await entry.waitFor();
  await p.waitForTimeout(400);
  await shot(p, name, [cell, entry]);
  await entry.click();
}
async function journalShot(name, reference) {
  const p = await sharp(loginPage, 1040);
  await open(p, "/journal-entries-finance", button(p, "Tạo bút toán"));
  const row = await filterTo(p, reference);
  await row.hover();
  await row.getByRole("button", { name: "Xem chi tiết" }).first().click();
  const d = dialogOf(p);
  await d.getByText("Đã cân").first().waitFor();
  await settle(p);
  await shot(p, name, [], {
    show: [
      d.getByText("Nợ", { exact: true }).first(),
      d.getByText("Có", { exact: true }).first(),
      d.getByText("Đã cân").first(),
      d.getByText(/sơ đồ chữ t/i).first(),
    ],
  });
  await p.context().close();
}

async function mua() {
  const item = await makeItem("LD", "Lọc dầu");
  const { browser: other, page: makerLogin } = await openBrowser({
    email: MAKER,
  });
  const state2 = await makerLogin.context().storageState();
  await other.close();
  const makerContext = await browser.newContext({
    viewport: { width: 1440, height: 860 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    storageState: state2,
  });
  const m = await makerContext.newPage();
  m.setDefaultTimeout(20000);

  // Người mua hàng lập đề nghị
  const create = m.getByRole("button", { name: /Tạo đề nghị/ }).first();
  await open(m, "/garage-procurement?tab=requests", create);
  await shot(m, "mua-01a-tao-de-nghi", [create]);
  await create.click();
  const form = dialogOf(m);
  await form.getByRole("button", { name: "Thêm dòng" }).waitFor();
  await settle(m);
  const title = form.locator("input[type=text],input:not([type])").first();
  await title.fill("Mua lọc dầu cho xưởng");
  await button(form, "Thêm dòng").click();
  const name = form.getByPlaceholder("Tên hàng...");
  const price = form.getByLabel("Đơn giá dự kiến", { exact: true });
  await form.getByPlaceholder("Mã...").fill(item.code);
  await name.fill(item.name);
  await form.getByLabel("Số lượng", { exact: true }).fill("5");
  await price.fill("100000");
  await price.press("Tab");
  await shot(m, "mua-01b-dong-hang", [
    title,
    button(form, "Thêm dòng"),
    name,
    price,
  ]);
  await form
    .locator("input[type=file]")
    .first()
    .setInputFiles({ ...PR_PNG_FILE, name: "bao-gia-loc-dau.png" });
  await settle(m);
  await shot(
    m,
    "mua-02a-dinh-kem",
    [form.getByText("Kéo thả tệp vào đây hoặc bấm để chọn")],
    { show: [form.getByText("bao-gia-loc-dau.png")] },
  );
  await shot(m, "mua-02b-gui-duyet", [button(form, "Gửi duyệt")]);
  await button(form, "Gửi duyệt").click();
  const ask = dialogOf(m);
  await ask.getByRole("combobox").click();
  await m.waitForTimeout(500);
  await m.keyboard.type(ADMIN.split("@")[0]);
  await m.getByRole("option", { name: ADMIN }).click();
  await m.waitForTimeout(500);
  await shot(m, "mua-02c-nguoi-duyet", [
    ask.getByRole("combobox"),
    button(ask, "Gửi duyệt"),
  ]);
  const sent = m.waitForResponse((r) =>
    /procurement-requests-garage\/.*submit/.test(r.url()),
  );
  await button(ask, "Gửi duyệt").click();
  await sent;
  await settle(m);
  const list = (
    await call("GET", "/api/v2/procurement-requests-garage?pageSize=20")
  ).d;
  const mine = (list.items ?? list).filter(
    (r) =>
      r.title === "Mua lọc dầu cho xưởng" && r.status === "PENDING_APPROVAL",
  );
  let request = null;
  for (const r of mine) {
    const d = (await call("GET", `/api/v2/procurement-requests-garage/${r.id}`))
      .d;
    if (d.lines?.some((l) => l.itemCode === item.code)) request = d;
  }
  check(
    "Đề nghị mua đã gửi duyệt từ giao diện",
    Boolean(request),
    request?.requestNo,
  );
  await makerContext.close();

  // Người duyệt duyệt, rồi lập đơn mua
  const p = await sharp(loginPage);
  await open(
    p,
    "/garage-procurement?tab=requests",
    p.getByText(request.requestNo),
  );
  await filterTo(p, request.requestNo);
  const no = p.getByText(request.requestNo, { exact: true }).first();
  await menuShot(p, "mua-03a-menu-duyet", no, "Duyệt");
  await button(dialogOf(p), "Duyệt").waitFor();
  await settle(p);
  await shot(p, "mua-03b-duyet", [button(dialogOf(p), "Duyệt")], {
    show: [dialogOf(p).getByText("Tổng: 500.000")],
  });
  const approved = p.waitForResponse((r) => /\/approve/.test(r.url()));
  await button(dialogOf(p), "Duyệt").click();
  await approved;
  await settle(p);
  await menuShot(p, "mua-04a-menu-don-mua", no, "Lập đơn mua từ đề nghị này");
  const supplier = p.getByPlaceholder("Nhập tên NCC hoặc chọn hóa đơn");
  await supplier.waitFor();
  await supplier.fill(SUPPLIER_NAME);
  await settle(p);
  await shot(p, "mua-04b-nha-cung-cap", [supplier], {
    show: [p.getByRole("combobox", { name: "Từ đề nghị mua" })],
  });
  await shot(p, "mua-04c-tao-moi", [button(p, "Tạo mới")]);
  const saved = p.waitForResponse(
    (r) =>
      r.url().includes("procurement-orders-garage") &&
      r.request().method() === "POST",
  );
  await button(p, "Tạo mới").click();
  const body = await (await saved).json();
  const order = body.data ?? body;
  made.orders.push(order.id);
  check(
    "Đơn mua lập từ giao diện được duyệt ngay",
    order.status === "APPROVED",
    order.status,
  );

  // Phát hành
  await open(p, "/garage-procurement?tab=orders", p.getByText(order.orderNo));
  await filterTo(p, order.orderNo);
  const orderNo = p.getByText(order.orderNo, { exact: true }).first();
  await menuShot(p, "mua-05a-menu-phat-hanh", orderNo, "Phát hành");
  await button(dialogOf(p), "Phát hành").waitFor();
  await p.waitForTimeout(700);
  await shot(p, "mua-05b-phat-hanh", [button(dialogOf(p), "Phát hành")]);
  const issued = p.waitForResponse((r) => r.url().includes("/issue"));
  await button(dialogOf(p), "Phát hành").click();
  await issued;

  // Kế toán lập phiếu chi trên đơn mua
  await open(
    p,
    `/garage-procurement?tab=orders&open=${order.id}`,
    button(p, "Lập phiếu chi"),
  );
  await shot(p, "mua-06a-lap-phieu-chi", [button(p, "Lập phiếu chi")], {
    show: [p.getByText("Còn phải trả", { exact: true })],
  });
  await button(p, "Lập phiếu chi").click();
  const pay = dialogOf(p);
  const amount = pay.getByLabel("Số tiền chi");
  await amount.waitFor();
  await settle(p);
  await amount.press("Tab");
  await shot(p, "mua-06b-so-tien", [
    amount,
    pay.getByRole("combobox", { name: "Phương thức" }),
    button(pay, "Lập phiếu chi"),
  ]);
  const paid = p.waitForResponse(
    (r) => r.request().method() === "POST" && /payment|voucher/.test(r.url()),
  );
  await button(pay, "Lập phiếu chi").click();
  await paid;
  const voucher = (
    await poll(
      async () => (await call("GET", `${ORDERS}/${order.id}/payments`)).d,
      (d) => d?.vouchers?.length,
    )
  ).vouchers[0];
  await open(p, "/cashflow-garage", p.getByPlaceholder(/^Tìm số phiếu/));
  await filterTo(p, voucher.voucherCode);
  const code = p.getByText(voucher.voucherCode, { exact: true }).first();
  for (const [shotName, action] of [
    ["mua-07a-duyet-phieu-chi", "Duyệt"],
    ["mua-07b-da-chi", "Xác nhận đã thu/chi"],
  ]) {
    const done = p.waitForResponse(
      (r) => r.request().method() === "POST" && /\/status/.test(r.url()),
    );
    await menuShot(p, shotName, code, action);
    await done;
    await settle(p);
  }
  await printEntries(voucher.voucherCode);
  await journalShot("mua-08-but-toan-chi", voucher.voucherCode);

  // Thủ kho nhập kho
  await open(p, "/garage-procurement?tab=orders", p.getByText(order.orderNo));
  await filterTo(p, order.orderNo);
  await menuShot(
    p,
    "mua-09-menu-nhap-kho",
    p.getByText(order.orderNo, { exact: true }).first(),
    "Nhập kho",
  );
  const pick = p.getByRole("combobox", { name: "Nhà cung cấp" });
  await pick.waitFor();
  await settle(p);
  await pick.click();
  await p.waitForTimeout(500);
  await p.keyboard.type(SUPPLIER_NAME);
  await p.getByRole("option", { name: SUPPLIER_NAME }).first().click();
  await settle(p);
  await shot(p, "mua-10a-chon-ncc", [pick], {
    show: [p.getByRole("combobox", { name: "Đơn mua" })],
  });
  const grForm = dialogOf(p);
  await shot(p, "mua-10b-so-luong", [grForm.locator("table input").nth(3)], {
    show: [grForm.getByText("Chờ hóa đơn", { exact: true }).first()],
  });
  const receive2 = button(p, "Nhập kho").last();
  await shot(p, "mua-10c-nhap-kho", [receive2]);
  const receipt = p.waitForResponse(
    (r) => r.url().includes(RECEIPTS) && r.request().method() === "POST",
  );
  await receive2.click();
  const gb = await (await receipt).json();
  const gr = gb.data ?? gb;
  made.grs.push(gr.id);
  const got = await poll(
    () => qtyIn(REAL, item.code),
    (q) => q === 5,
  );
  check("Nhập kho xong, tồn thật 5", got === 5, got);
  await printEntries(gr.receiptNo);
  await journalShot("mua-11-treo-335", gr.receiptNo);
}

async function openLinks(p, invoiceNo) {
  const linksTab = p.getByRole("tab", { name: /Ghép dòng hóa đơn/ });
  await open(p, "/garage-stock-balances", linksTab);
  await linksTab.click();
  const view = p.getByRole("button", { name: "Chế độ xem" });
  await p.getByText("Hóa đơn đã ghép", { exact: true }).first().click();
  await p.getByText("Mọi hóa đơn", { exact: true }).last().click();
  await filterTo(p, invoiceNo);
  return { linksTab, view };
}
async function balanceShot(p, name, code) {
  const stockTab = p.getByRole("tab", { name: "Kho hóa đơn", exact: true });
  await open(p, "/garage-stock-balances", stockTab);
  await stockTab.click();
  await p.waitForTimeout(800);
  await filterTo(p, code);
  await shot(p, `${name}a`, [stockTab, searchBox(p)]);
  // Cột Tồn thật và Chênh lệch nằm bên phải bảng
  await p.evaluate(() =>
    document.querySelectorAll("table").forEach((t) => {
      for (let e = t.parentElement; e; e = e.parentElement)
        if (e.scrollWidth > e.clientWidth + 20) {
          e.scrollLeft = 320;
          break;
        }
    }),
  );
  await p.waitForTimeout(500);
  const head = (t) =>
    p
      .locator("thead th:visible")
      .filter({ hasText: new RegExp(t, "i") })
      .first();
  await shot(p, `${name}b`, [head("Chênh lệch")], {
    show: [
      head("Tồn hóa"),
      head("Tồn thật"),
      p.locator("table tbody tr:visible").first().locator("td").last(),
    ],
  });
}

async function hoadon() {
  const oil = await makeItem("LD", "Lọc dầu");
  await receive(oil, 5, 100000);
  const no = `HDM${tag}`;
  await makeInvoice("IN", no, `Lọc dầu động cơ ${tag}`, 5, 100000);
  const p = await sharp(loginPage);
  const { linksTab, view } = await openLinks(p, no);
  await shot(p, "hd-01a-ghep-dong", [linksTab, view, searchBox(p)]);
  const cell = p
    .locator("table tbody tr:visible")
    .filter({ hasText: no })
    .first()
    .getByText(no, { exact: true })
    .first();
  await shot(p, "hd-01b-so-hoa-don", [cell], {
    show: [p.getByText(`Lọc dầu động cơ ${tag}`).first()],
  });
  await cell.click();
  const code = p.getByLabel("Mã hàng trong danh mục").first();
  await code.fill(oil.code);
  await settle(p);
  await shot(p, "hd-01c-ma-hang", [code, button(dialogOf(p), "Ghép")]);
  await button(dialogOf(p), "Ghép").click();
  const linked = await poll(
    () => linkOf(no),
    (l) => l?.status === "POSTED",
  );
  check(
    "Ghép mã hàng xong, dòng hóa đơn vào kho hóa đơn",
    linked?.status === "POSTED",
    linked?.status,
  );
  await balanceShot(p, "hd-04", oil.code);

  // Hóa đơn ghi món khác: phiếu nhập đã chốt không có hóa đơn, nay hóa đơn về với tên khác
  const real = await makeItem("GX", "Giảm xóc trước");
  const gr = await receive(real, 3, 100000);
  need("chốt không hóa đơn", await confirmNoInvoice(call, gr.id));
  const other = `HDK${tag}`;
  const otherId = await makeInvoice(
    "IN",
    other,
    `Phụ tùng ô tô ${tag}`,
    3,
    100000,
  );
  await openLinks(p, other);
  await p
    .locator("table tbody tr:visible")
    .filter({ hasText: other })
    .first()
    .getByText(other, { exact: true })
    .first()
    .click();
  await code.fill(real.code);
  const toggle = p.getByTestId("invoice-substitute-switch");
  await toggle.click();
  const box = p.getByTestId("invoice-substitute-offset");
  await box.getByRole("combobox").first().click();
  await p
    .getByRole("option", { name: new RegExp(gr.receiptNo) })
    .first()
    .click();
  await p.getByLabel("Số lượng bù").first().waitFor();
  await settle(p);
  await shot(p, "hd-02-mon-khac", [
    code,
    toggle,
    box.getByRole("combobox").first(),
    button(dialogOf(p), "Ghép"),
  ]);
  await button(dialogOf(p), "Ghép").click();
  const sub = await poll(
    () => linkOf(other),
    (l) => l?.offsetQty === 3,
  );
  check(
    "Hóa đơn ghi món khác bù đủ 3 cho phiếu nhập",
    sub?.offsetQty === 3,
    JSON.stringify(sub).slice(0, 150),
  );
  if (sub?.invoiceItemCode) made.codes.push(sub.invoiceItemCode);
  await call("POST", "/api/v2/posting-flow-finance/sync", {
    scope: "INVOICE",
    dateFrom: today,
    dateTo: today,
    ids: [otherId],
  });
  await printEntries(gr.receiptNo);
  await printEntries(other);
  await journalShot("hd-03-but-toan-mon-khac", other);
}

async function ban() {
  const oil = await makeItem("LD", "Lọc dầu");
  await receive(oil, 5, 100000);
  await makeInvoice("IN", `HDM${tag}`, oil.name, 5, 100000);
  await mapLine(`HDM${tag}`, { itemCode: oil.code });
  // Món chỉ có trên hóa đơn, để chọn ở phần xuất hóa đơn riêng
  const real = await makeItem("GX", "Giảm xóc trước");
  await makeInvoice("IN", `HDK${tag}`, `Phụ tùng ô tô ${tag}`, 3, 100000);
  await mapLine(`HDK${tag}`, { itemCode: real.code, substitute: true });
  const invoiceOnly = (
    await poll(
      () => linkOf(`HDK${tag}`),
      (l) => l?.invoiceItemCode,
    )
  ).invoiceItemCode;
  made.codes.push(invoiceOnly);
  const theCase = need(
    "phiếu dịch vụ",
    await call("POST", "/api/v2/cases-garage", {
      licensePlate: `51K-${tag.slice(0, 3)}.${tag.slice(4)}`,
      customerName: `Khách thử ${tag}`,
      customerPhone: `09${tag}01`,
      services: [
        {
          productTypeCode: "PT",
          productCode: oil.code,
          productName: oil.name,
          quantity: 2,
          unitPrice: 150000,
          taxRate: 10,
        },
      ],
      quote: { wantsInvoice: true },
    }),
  );
  made.cases.push(theCase.id);
  if (theCase.customerId) made.customers.push(theCase.customerId);
  const p = await sharp(loginPage);
  const status = button(p, "Chuyển trạng thái").first();
  await open(p, `/cases-garage?tab=cases&open=${theCase.id}`, status);
  await status.click();
  const doing = button(p, "Đang làm").last();
  await doing.waitFor();
  await p.waitForTimeout(500);
  await shot(p, "ban-01-dang-lam", [status, doing]);
  await doing.click();
  const issue = await poll(
    async () =>
      (await call("GET", `/api/v2/cases-garage/${theCase.id}`)).d?.stockIssue,
    (v) => v?.status === "POSTED",
  );
  check(
    "Chuyển Đang làm thì phiếu xuất kho tự ghi sổ",
    issue?.status === "POSTED",
    JSON.stringify(issue),
  );
  await open(p, `/cases-garage?tab=cases&open=${theCase.id}`, status);
  const finance = p.getByRole("tab", { name: "Tài chính", exact: true });
  await finance.click();
  const link = p.getByRole("button", {
    name: `Mở phiếu xuất kho ${issue?.voucherNo}`,
  });
  await link.scrollIntoViewIfNeeded();
  await settle(p);
  await shot(p, "ban-02a-phieu-xuat", [], { show: [link] });
  await link.click();
  await settle(p);
  const issueDialog = dialogOf(p);
  await shot(p, "ban-02b-chi-tiet-xuat", [], {
    show: [
      issueDialog.getByText(oil.code).first(),
      issueDialog.getByText(issue.voucherNo).first(),
    ],
  });
  await printEntries(issue.voucherNo);
  await journalShot("ban-03-gia-von", issue.voucherNo);

  // Món ghi trên hóa đơn
  await open(p, `/cases-garage?tab=cases&open=${theCase.id}`, status);
  await p
    .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
    .first()
    .click();
  await button(p, "Lưu thay đổi").waitFor();
  const invoiceTab = p.getByRole("tab", { name: "Xuất hóa đơn", exact: true });
  await invoiceTab.click();
  const block = p.getByTestId("garage-case-invoice-lines").first();
  const toggle = block.getByRole("switch").first();
  await toggle.click();
  const fromStock = block
    .getByRole("button", { name: "Chọn từ kho hóa đơn" })
    .first();
  await fromStock.waitFor();
  await settle(p);
  await shot(p, "ban-04a-tab", [invoiceTab]);
  await shot(p, "ban-04b-hang-muc-rieng", [toggle, fromStock]);
  await fromStock.click();
  const modal = p.getByTestId("invoice-stock-pick").first();
  await modal.getByLabel("Tìm theo mã hoặc tên").fill(invoiceOnly);
  const tick = modal.getByLabel(`Chọn ${invoiceOnly}`);
  await tick.waitFor();
  await settle(p);
  await shot(p, "ban-04c-chon-mon", [
    modal.getByLabel("Tìm theo mã hoặc tên"),
    tick,
  ]);
  await p.goto("about:blank");

  // Hoàn thành, gắn hóa đơn bán, đối chiếu hai kho
  need(
    "hoàn thành",
    await call("PATCH", `/api/v2/cases-garage/${theCase.id}/status`, {
      status: "COMPLETED",
    }),
  );
  const outId = await makeInvoice("OUT", `HDB${tag}`, oil.name, 2, 150000);
  need(
    "gắn hóa đơn bán",
    await call("POST", `/api/v2/cases-garage/${theCase.id}/linked-invoices`, {
      items: [{ invoiceId: outId, linkType: "OUT" }],
    }),
  );
  await call("POST", `${LEDGER}/links/rescan`, {
    dateFrom: today,
    dateTo: today,
  });
  const sums = await poll(
    async () => [await qtyIn(REAL, oil.code), await qtyIn(LEDGER, oil.code)],
    ([a, b]) => a === 3 && b === 3,
  );
  check("Bán 2: kho thật 3, kho hóa đơn 3", sums.join() === "3,3", sums.join());
  await printEntries(theCase.caseCode);
  await balanceShot(p, "ban-05", oil.code);
}

try {
  await { mua, hoadon, ban }[PART]();
} catch (e) {
  state.failed++;
  console.log(
    "FAIL  lỗi kịch bản:",
    e.stack?.split("\n").slice(0, 6).join("\n"),
  );
  for (const c of browser.contexts())
    for (const [i, p] of c.pages().entries())
      await p
        .screenshot({ path: `${OUT}loi-${PART}-${i}.png`, scale: "css" })
        .catch(() => {});
} finally {
  await browser.close();
  console.log("DỮ LIỆU", JSON.stringify(made));
  if (process.env.E2E_KEEP_DATA !== "1") {
    const note = { note: "dọn ảnh hướng dẫn" };
    const vouchers = [];
    for (const id of made.orders)
      for (const v of (await call("GET", `${ORDERS}/${id}/payments`)).d
        ?.vouchers ?? [])
        if (v.status !== "CANCELLED") vouchers.push(v.id);
    await tidy({ call, check }, [
      ...made.cases.map((id) => [
        "phiếu dịch vụ",
        "DELETE",
        `/api/v2/cases-garage/${id}`,
      ]),
      ...made.invoices.map((id) => [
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
      ...vouchers.map((id) => [
        "phiếu chi",
        "POST",
        `/api/v2/cashflow-garage/vouchers/${id}/cancel`,
        note,
      ]),
      ...(await revertNoInvoiceSteps(call, made.grs)),
      ...made.grs.map((id) => [
        "phiếu nhập",
        "POST",
        `${RECEIPTS}/${id}/cancel`,
        note,
      ]),
      ...made.orders.map((id) => [
        "đơn mua",
        "POST",
        `${ORDERS}/${id}/cancel`,
        { reason: "dọn ảnh hướng dẫn" },
      ]),
    ]);
    const left = [];
    for (const code of made.codes) {
      const q = [await qtyIn(REAL, code), await qtyIn(LEDGER, code)];
      if (q.some(Boolean)) left.push(`${code}: ${q.join("/")}`);
    }
    check("Sau dọn: hai kho của mã thử về 0", !left.length, left.join("; "));
    const only =
      (
        await call(
          "GET",
          `/api/v2/items-garage?invoiceOnly=only&pageSize=50&search=${tag}`,
        )
      ).d?.items ?? [];
    await tidy(
      { call, check },
      [
        ...[...made.items, ...only.map((i) => i.id)].map((id) => [
          "mã hàng",
          "DELETE",
          `/api/v2/items-garage/${id}`,
        ]),
        ...new Set(
          made.customers.map((id) => `/api/v2/customers-garage/${id}`),
        ),
      ].map((s) => (Array.isArray(s) ? s : ["khách", "DELETE", s])),
    );
  }
}
console.log(state.failed ? `${state.failed} FAIL` : "Tất cả PASS");
process.exit(state.failed ? 1 : 0);
