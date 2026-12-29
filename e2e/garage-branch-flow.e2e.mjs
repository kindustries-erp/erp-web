// E2E chi nhánh mặc định của garage, làm trọn luồng trên giao diện và chụp ảnh cho tài liệu hướng dẫn.
// 0. Đổi chi nhánh mặc định của garage trên trang Danh mục Chi nhánh, form mới nhận ngay, rồi đổi lại.
//    Giá trị ban đầu được trả lại ở finally. Trong lúc chạy, chứng từ garage mới của người khác cũng bị điền theo.
// 1. Cấu hình (chỉ xem, không lưu): mã và mã số chi nhánh, tài khoản con, nhóm hàng.
// 2. Đơn mua -> Nhập kho "Không" hóa đơn -> phiếu nhập và bút toán thuộc chi nhánh mặc định (PQ).
// 3. Phiếu dịch vụ (chi tiết có dòng Chi nhánh) -> Đang làm -> phiếu xuất -> Hoàn thành -> bút toán thuộc chi nhánh mặc định.
// 4. Đối chứng: phiếu chọn chi nhánh khác (E2E_OTHER_BRANCH, mặc định LVL) không lấy được hàng của PQ.
// API phải chạy với GARAGE_CASE_STOCK_ISSUE_FROM đã đặt (ngày <= hôm nay). Cần nhóm hàng PHU-TUNG có tài khoản
// 1563/5113/632 và các tài khoản 131, 156, 331, 511, 632 đã sinh tài khoản con.
// Dựng qua API: mã hàng thử. Còn lại bấm trên giao diện.
// Ảnh: e2e/.artifacts/garage-branch-guide/. Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc),
// E2E_ADMIN_EMAIL, E2E_SUPPLIER_ID, E2E_OTHER_BRANCH, E2E_KEEP_DATA=1 để giữ dữ liệu.
// Ghi DB (không chạy trên production). Chạy: bun run e2e:garage-branch-flow
import { mkdirSync } from "node:fs";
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
  PART_GROUP,
  journalKit,
  tidy,
  confirmNoInvoice,
  revertNoInvoiceSteps,
} from "./garage-stock-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const OTHER = process.env.E2E_OTHER_BRANCH ?? "LVL";
const GUIDE = `${SHOTS}garage-branch-guide/`;
mkdirSync(GUIDE, { recursive: true });
const { state, check } = makeChecker();
const tag = String(Date.now()).slice(-6);
const REAL = "/api/v2/inventory-movements-garage-ledger";
const ITEM = { code: `E2ECN-${tag}`, name: `Lọc dầu chi nhánh ${tag}` };
let keySeq = 0;
const rawCall = apiCall(await apiLogin(EMAIL));
const call = async (method, path, body) => {
  const r = await rawCall(method, path, body, {
    "idempotency-key": `e2e-cn-${tag}-${++keySeq}`,
  });
  return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
};
async function poll(read, done, tries = 30) {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
}
const created = { items: [], orders: [], grs: [], cases: [], customers: [] };
const journal = journalKit({ call, check, poll });

const home = (await call("GET", "/api/v2/branches/garage-default")).d;
const branches =
  (await call("GET", "/api/v2/branches?page=1&pageSize=500")).d?.items ?? [];
const other = branches.find((b) => b.code === OTHER);
const branchNo = branches.find((b) => b.id === home?.id)?.branchNo;
const child = (code, flag) => `${code}${branchNo}${flag}`;
check(
  "Chi nhánh mặc định garage có mã số",
  Boolean(home?.id && branchNo && other?.id),
  `${home?.name} ${branchNo}`,
);
const balances = async () =>
  (
    (
      await call(
        "GET",
        `${REAL}/balances?pageSize=20&search=${encodeURIComponent(ITEM.code)}`,
      )
    ).d?.items ?? []
  ).filter((i) => i.itemCode === ITEM.code);
const onHand = async () =>
  (await balances()).reduce((sum, i) => sum + Number(i.qtyOnHand ?? 0), 0);

const { browser, page } = await openBrowser({ email: EMAIL });
let shotNo = 0;
const shot = async (name) => {
  await page.waitForTimeout(700);
  // Ẩn tooltip của ô tìm đang focus để không che nội dung.
  await page.evaluate(() => {
    for (const tip of document.querySelectorAll("[role='tooltip']")) {
      const box = tip.closest("[data-radix-popper-content-wrapper]");
      if (box) box.style.visibility = "hidden";
    }
  });
  shotNo += 1;
  await page.screenshot({
    path: `${GUIDE}${String(shotNo).padStart(2, "0")}-${name}.png`,
  });
};
const open = (path) =>
  page.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
const searchBox = () =>
  page.locator("input[placeholder^='Tìm kiếm']:visible").first();
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
const search = async (text) => {
  if (!(await seen(searchBox(), 4000)))
    await page
      .getByRole("button", { name: /Tìm kiếm/ })
      .locator("visible=true")
      .first()
      .click();
  await searchBox().fill(text);
};
const rowOf = (text) =>
  page.locator("table tbody tr:visible").filter({ hasText: text }).first();
const branchBox = () =>
  page.getByRole("combobox", { name: "Chi nhánh", exact: true }).last();
/** Trên form phiếu dịch vụ, ô Chi nhánh nằm trong khung "Thông tin khác" */
const openMoreInfo = async () => {
  await page
    .getByRole("button", { name: /^Thông tin khác(?!h)/ })
    .first()
    .click({ timeout: 40000 });
  await branchBox().waitFor({ timeout: 15000 });
};
/** Phiếu xuất kho của phiếu dịch vụ nằm ở tab Tài chính */
const openFinance = async () => {
  const tab = page.getByRole("button", { name: /^Tài chính/ });
  const asTab = page.getByRole("tab", { name: /^Tài chính/ });
  await tab.or(asTab).locator("visible=true").first().click({ timeout: 40000 });
};
const closeMoreInfo = () =>
  page.getByRole("button", { name: "Xong", exact: true }).last().click();
const savedBody = (path) =>
  page
    .waitForResponse(
      (r) =>
        new URL(r.url()).pathname.includes(path) &&
        r.request().method() === "POST",
      { timeout: 30000 },
    )
    .then(async (r) => {
      const body = await r.json().catch(() => null);
      return body?.data ?? body;
    });

/** Tạo phiếu dịch vụ trên form; `branch` bỏ trống thì để nguyên chi nhánh điền sẵn. */
async function createCase(plate, branch) {
  await open("/cases-garage?tab=cases&open=new");
  await page
    .getByRole("combobox", { name: "Biển số xe" })
    .waitFor({ timeout: 40000 });
  await openMoreInfo();
  await poll(
    () => branchBox().innerText(),
    (text) => text.includes(home.name),
  );
  const preset = await branchBox().innerText();
  check(
    `Phiếu ${plate}: ô Chi nhánh điền sẵn ${home.name}`,
    preset.includes(home.name),
    preset,
  );
  if (branch) {
    await branchBox().click();
    await page.getByRole("option", { name: branch.name }).first().click();
  }
  await branchBox().scrollIntoViewIfNeeded();
  await shot(branch ? "phieu-chon-chi-nhanh-khac" : "phieu-dich-vu-dien-san");
  await closeMoreInfo();
  const phone = `09${tag}${plate.slice(1, 2)}0`;
  await page.getByRole("combobox", { name: "Số điện thoại" }).fill(phone);
  await page
    .getByRole("combobox", { name: "Khách hàng", exact: true })
    .fill(`E2E khách chi nhánh ${tag}`);
  await page.getByRole("combobox", { name: "Biển số xe" }).fill(plate);
  const code = page.getByRole("combobox", { name: "Mã SP 1", exact: true });
  await code.scrollIntoViewIfNeeded();
  await code.fill(ITEM.code);
  await page.getByText(ITEM.name).last().click({ timeout: 15000 });
  await page.getByLabel("Số lượng 1", { exact: true }).fill("3");
  await page.getByLabel("Đơn giá 1", { exact: true }).fill("150000");
  await page.keyboard.press("Tab");
  if (!branch) await shot("phieu-dich-vu-dong-hang");
  const saved = savedBody("/api/v2/cases-garage");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  const theCase = await saved;
  if (theCase?.id) created.cases.push(theCase.id);
  if (theCase?.customerId) created.customers.push(theCase.customerId);
  const want = branch ?? home;
  check(
    `Phiếu ${plate} lưu chi nhánh ${want.name}`,
    theCase?.branchId === want.id,
    JSON.stringify(theCase?.branchId ?? theCase),
  );
  return theCase;
}

const garageDefault = async () =>
  (await call("GET", "/api/v2/branches/garage-default")).d;

/** Đổi chi nhánh mặc định của garage bằng ô chọn ở Danh mục Chi nhánh. */
async function pickGarageDefault(branch, shotName) {
  await open("/settings-branch");
  await rowOf(home.name).waitFor({ timeout: 40000 });
  const field = page
    .getByTestId("garage-default-branch")
    .locator("visible=true");
  await field.getByRole("button").first().click();
  await page
    .locator("[data-radix-popper-content-wrapper]")
    .getByText(branch.name)
    .last()
    .click();
  const dialog = page.getByRole("dialog").filter({ hasText: "sẽ điền sẵn" });
  await dialog.waitFor({ timeout: 10000 });
  if (shotName) await shot(shotName);
  await dialog.getByRole("button", { name: "Xác nhận", exact: true }).click();
  const now = await poll(garageDefault, (d) => d?.id === branch.id);
  check(
    `Đổi chi nhánh mặc định của garage sang ${branch.name}`,
    now?.id === branch.id,
    now?.name,
  );
}

/** Bấm Chuyển trạng thái trên phiếu đang mở. */
async function changeStatus(label) {
  const trigger = page.getByRole("button", { name: "Chuyển trạng thái" });
  await trigger.first().waitFor({ timeout: 40000 });
  await trigger.first().click();
  await page.getByRole("button", { name: label, exact: true }).last().click();
}
const openCase = (theCase) =>
  open(`/cases-garage?tab=cases&open=${theCase.id}`);
const stockIssue = async (theCase) =>
  (await call("GET", `/api/v2/cases-garage/${theCase.id}`)).d?.stockIssue;

/** Một mã phiếu dịch vụ khớp cả bút toán phiếu xuất: `amount` chọn đúng dòng cần mở. */
async function shotJournal(reference, amount, name) {
  await open("/journal-entries-finance");
  await page
    .getByRole("button", { name: "Tạo bút toán", exact: true })
    .waitFor({ timeout: 40000 });
  await seen(searchBox());
  await search(reference);
  const row = page
    .locator("table tbody tr:visible")
    .filter({ hasText: reference })
    .filter({ hasText: amount });
  await row.first().waitFor({ timeout: 30000 });
  await row.first().hover();
  await row
    .first()
    .getByRole("button", { name: "Xem chi tiết" })
    .first()
    .click();
  await page.waitForTimeout(1500);
  await shot(name);
}

try {
  // ================= 1. Cấu hình (chỉ xem) =================
  await open("/settings-branch");
  await rowOf(home.name).waitFor({ timeout: 40000 });
  await seen(
    page
      .getByTestId("garage-default-branch")
      .getByRole("button", { name: new RegExp(home.name) }),
  );
  await shot("danh-muc-chi-nhanh");
  await pickGarageDefault(other, "doi-chi-nhanh-mac-dinh");
  await open("/cases-garage?tab=cases&open=new");
  await openMoreInfo();
  const prefilled = await poll(
    () => branchBox().innerText(),
    (text) => text.includes(other.name),
  );
  check(
    `Form phiếu mới điền sẵn ${other.name} ngay, không khởi động lại API`,
    prefilled.includes(other.name),
    prefilled,
  );
  await shot("phieu-moi-theo-mac-dinh");
  await pickGarageDefault(home);
  const lockUrl = `/api/v2/branches/${home.id}`;
  const locked = await call("PATCH", lockUrl, { is_active: false });
  if (locked.ok) await call("PATCH", lockUrl, { is_active: true });
  check(
    "Không ngưng hoạt động được chi nhánh đang là mặc định (409)",
    locked.status === 409,
    locked.status,
  );
  await open("/settings-branch");
  await rowOf(home.name).waitFor({ timeout: 40000 });
  await rowOf(home.name).hover();
  await rowOf(home.name)
    .getByRole("button", { name: "Chỉnh sửa", exact: true })
    .click();
  const noInput = page.getByLabel("Mã số chi nhánh").last();
  await noInput.waitFor({ timeout: 15000 });
  check(
    `Form chi nhánh: mã số của ${home.name} là ${branchNo}`,
    (await noInput.inputValue()) === branchNo,
  );
  await shot("form-chi-nhanh");
  await open("/settings-accounts");
  await searchBox().waitFor({ timeout: 40000 });
  await search("1563");
  check(
    `Danh mục tài khoản có ${child("1563", 0)} và ${child("1563", 1)}`,
    (await seen(page.getByText(child("1563", 0)))) &&
      (await seen(page.getByText(child("1563", 1)))),
  );
  await shot("tai-khoan-con");
  await open("/garage-items");
  await page
    .getByRole("tab", { name: /Nhóm hàng/ })
    .first()
    .click({ timeout: 40000 });
  await rowOf(PART_GROUP).waitFor({ timeout: 20000 });
  await shot("nhom-hang-tai-khoan");

  // ================= 2. Mua hàng và nhập kho =================
  const item = await call("POST", "/api/v2/items-garage", {
    itemCode: ITEM.code,
    itemName: ITEM.name,
    unit: "Cái",
    itemType: "PT",
    itemGroup: PART_GROUP,
  });
  if (item.d?.id) created.items.push(item.d.id);
  check("Mã hàng thử thuộc nhóm có tài khoản", item.ok);

  await open("/garage-procurement?tab=orders");
  await page
    .getByRole("button", { name: "Tạo đơn mua" })
    .first()
    .click({ timeout: 40000 });
  await poll(
    () => branchBox().innerText(),
    (text) => text.includes(home.name),
  );
  check(
    `Đơn mua: ô Chi nhánh điền sẵn ${home.name}`,
    (await branchBox().innerText()).includes(home.name),
  );
  await page
    .getByPlaceholder("Nhập tên NCC hoặc chọn hóa đơn")
    .fill(`NCC E2E ${tag}`);
  await page.getByPlaceholder("Mã...").fill(ITEM.code);
  await page.getByPlaceholder("Tên hàng...").fill(ITEM.name);
  await page.getByLabel("Số lượng", { exact: true }).fill("10");
  await page.getByLabel("Đơn giá", { exact: true }).fill("100000");
  await page.keyboard.press("Tab");
  await shot("don-mua-dien-san");
  const savedOrder = savedBody("/procurement-orders-garage");
  await page.getByRole("button", { name: "Tạo mới", exact: true }).click();
  const order = await savedOrder;
  if (order?.id) created.orders.push(order.id);
  check(
    `Đơn mua ${order?.orderNo} lưu chi nhánh ${home.name}`,
    order?.branchId === home.id,
    order?.branchId,
  );
  const orderApi = `/api/v2/procurement-orders-garage/${order.id}`;
  const openOrderMenu = async () => {
    await open("/garage-procurement?tab=orders");
    await seen(searchBox(), 40000);
    await search(order.orderNo);
    await rowOf(order.orderNo).waitFor({ timeout: 30000 });
    await rowOf(order.orderNo).click({ button: "right" });
    await page.getByRole("menu").first().waitFor({ timeout: 10000 });
  };
  await openOrderMenu();
  await shot("don-mua-menu-phat-hanh");
  await page.getByRole("menuitem", { name: "Phát hành", exact: true }).click();
  const confirm = page
    .getByRole("dialog")
    .getByRole("button", { name: /^(Xác nhận|Phát hành)$/ })
    .last();
  if (await seen(confirm, 4000)) await confirm.click();
  const issued = await poll(
    async () => (await call("GET", orderApi)).d?.status,
    (status) => status === "ISSUED",
  );
  check("Phát hành đơn mua", issued === "ISSUED", issued);
  await openOrderMenu();
  await shot("don-mua-menu-nhap-kho");
  await page.getByRole("menuitem", { name: "Nhập kho", exact: true }).click();
  // Cột Hóa đơn chỉ là nhãn: phiếu mới luôn ở Chờ hóa đơn
  const invoiceCell = page.getByText("Chờ hóa đơn", { exact: true }).first();
  await invoiceCell.waitFor({ timeout: 30000 });
  await shot("phieu-nhap-cho-hoa-don");
  const savedReceipt = savedBody("/garage-goods-receipts");
  await page
    .getByRole("button", { name: "Nhập kho", exact: true })
    .last()
    .click();
  const receiptId = (await savedReceipt)?.id;
  if (receiptId) created.grs.push(receiptId);
  const receipt = (
    await call("GET", `/api/v2/garage-goods-receipts/${receiptId}`)
  ).d;
  check(
    `Phiếu nhập theo đơn mua: thuộc ${home.name}`,
    receipt?.branchId === home.id,
    receipt?.branchId,
  );
  const stocked = await poll(onHand, (q) => q === 10);
  check("Tồn kho sau nhập = 10", stocked === 10, stocked);
  const receiptRef = receipt?.receiptNo ?? receipt?.grNo ?? order.orderNo;
  await journal.expectEntry(
    `Bút toán phiếu nhập chờ hóa đơn: Nợ ${child("1563", 1)} / Có ${child("335", 1)}`,
    { type: "GOODS_RECEIPT", id: receiptId, reference: receiptRef },
    {
      [child("1563", 1)]: [1000000, 0],
      [child("335", 1)]: [0, 1000000],
    },
  );
  // Các bước sau đi theo hàng không hóa đơn: kế toán chốt, hàng chuyển sang ngăn không hóa đơn
  const confirmed = await confirmNoInvoice(call, receiptId);
  check("Chốt phiếu nhập không có hóa đơn", confirmed.ok, confirmed.status);
  await shotJournal(receiptRef, "1.000.000", "but-toan-phieu-nhap");

  // ================= 3. Phiếu dịch vụ =================
  const main = await createCase(`C1-${tag}`);
  await openCase(main);
  await page
    .getByRole("button", { name: /^Thông tin khác(?!h)/ })
    .first()
    .click({ timeout: 40000 });
  const branchRow = page
    .locator("xpath=//*[normalize-space(.)='Chi nhánh" + home.name + "']")
    .locator("visible=true");
  check(
    `Chi tiết phiếu có dòng Chi nhánh ${home.name}`,
    await seen(branchRow, 40000),
  );
  await shot("chi-tiet-phieu-chi-nhanh");
  await closeMoreInfo();
  await changeStatus("Đang làm");
  const issue = await poll(
    () => stockIssue(main),
    (v) => v?.status === "POSTED",
  );
  check(
    "Sang Đang làm: phiếu xuất kho ghi sổ",
    issue?.status === "POSTED",
    JSON.stringify(issue),
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await openFinance();
  const link = page.getByRole("button", {
    name: `Mở phiếu xuất kho ${issue?.voucherNo}`,
  });
  await seen(link, 40000);
  await link.first().scrollIntoViewIfNeeded();
  await shot("phieu-xuat-kho");
  await journal.expectEntry(
    `Bút toán phiếu xuất: Nợ ${child("632", 0)} / Có ${child("1563", 0)}`,
    { type: "STOCK_ISSUE", id: issue?.id, reference: issue?.voucherNo },
    {
      [child("632", 0)]: [300000, 0],
      [child("1563", 0)]: [0, 300000],
    },
  );
  await shotJournal(issue.voucherNo, "300.000", "but-toan-phieu-xuat");
  await openCase(main);
  await changeStatus("Hoàn thành");
  const modal = page
    .getByRole("dialog")
    .filter({ hasText: "Ghi chú sửa chữa" })
    .last();
  await modal.waitFor({ timeout: 10000 });
  await shot("hoan-thanh-phieu");
  await modal.getByRole("button", { name: "Hoàn thành", exact: true }).click();
  await journal.expectEntry(
    `Bút toán hoàn thành: Nợ ${child("131", 0)} / Có ${child("5113", 0)}`,
    { type: "SERVICE_CASE", id: main.id, reference: main.caseCode },
    {
      [child("131", 0)]: [450000, 0],
      [child("5113", 0)]: [0, 450000],
    },
  );
  await shotJournal(main.caseCode, "450.000", "but-toan-hoan-thanh");

  // ================= 4. Đối chứng: chi nhánh khác =================
  const foreign = await createCase(`C2-${tag}`, other);
  await openCase(foreign);
  await changeStatus("Đang làm");
  const draft = await poll(() => stockIssue(foreign), Boolean);
  check(
    `Phiếu ${other.name}: phiếu xuất nằm Nháp vì kho ${other.name} không có hàng`,
    draft?.status === "DRAFT",
    JSON.stringify(draft),
  );
  const left = await onHand();
  check(`Kho ${home.name} vẫn còn 7, không bị lấy nhầm`, left === 7, left);
  await page.reload({ waitUntil: "domcontentloaded" });
  await openFinance();
  const draftLink = page.getByRole("button", {
    name: `Mở phiếu xuất kho ${draft?.voucherNo}`,
  });
  await seen(draftLink, 40000);
  await draftLink.first().scrollIntoViewIfNeeded();
  await shot("chi-nhanh-khac-thieu-hang");
  await open("/garage-stock-balances");
  await seen(searchBox(), 40000);
  await search(ITEM.code);
  await rowOf(ITEM.code).waitFor({ timeout: 20000 });
  // Cột Tồn nằm ngoài khung nhìn: cuộn bảng sang phải.
  await page
    .getByRole("columnheader", { name: /^Tồn/i })
    .last()
    .scrollIntoViewIfNeeded()
    .catch(() => {});
  await shot("ton-kho");
} catch (error) {
  check("Chạy hết kịch bản", false, error.message);
  await shot("loi").catch(() => {});
} finally {
  await browser.close();
  if (home?.id && (await garageDefault())?.id !== home.id)
    await call("PUT", "/api/v2/branches/garage-default", { branchId: home.id });
  const restored = await garageDefault();
  check(
    `Chi nhánh mặc định của garage về lại ${home?.name}`,
    restored?.id === home?.id,
    restored?.name,
  );
  if (process.env.E2E_KEEP_DATA !== "1") {
    const note = { note: "dọn e2e" };
    await tidy({ call, check }, [
      ...created.cases.map((id) => [
        "phiếu dịch vụ",
        "DELETE",
        `/api/v2/cases-garage/${id}`,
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
        `/api/v2/procurement-orders-garage/${id}/cancel`,
        { reason: "dọn e2e" },
      ]),
    ]);
    const left = await onHand();
    check("Sau dọn: tồn mã thử về 0", left === 0, left);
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
