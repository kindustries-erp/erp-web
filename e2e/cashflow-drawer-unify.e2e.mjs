// E2E bố cục chung của sao kê và thu chi garage V2 (KINDU-6519), trên API thật:
// thu theo từng khoản nợ kèm Khác của phiếu và sao kê; khách trả dư; tạo, xem, sửa giao dịch ngân hàng có QR và tệp đính kèm;
// bốn ô chính cùng chỗ ở hai drawer, form không phải cuộn cột trái ở 1440x900, điện thoại không tràn.
// CÓ GHI DB: chỉ dev/demo. Tự tạo phiếu dịch vụ, khách, 1 lô sổ quỹ, 2 phiếu thu và 1 giao dịch ngân hàng; cuối
// kịch bản hủy, xóa, hoàn tác. Giao dịch ngân hàng nhập tay không có API xóa nên id được in ra để xóa mềm.
// Trả về trang lưu đồ e2e/.artifacts/cashflow-drawer-unify/index.html (nội dung: cashflow-drawer-unify.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH; E2E_QR_COPY là nơi chép ảnh QR tải về để xem.
import { randomUUID } from "node:crypto";
import { copyFile, readFile } from "node:fs/promises";
import * as XLSX from "xlsx";
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { FLOWS } from "./cashflow-drawer-unify.flows.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { closeVoucherBalances } from "./garage-voucher-helpers.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "cashflow-drawer-unify",
  title: "Sao kê và thu chi garage cùng một bố cục",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());
requireEnv();

const STATEMENTS = "/api/v2/cashflow-vouchers-management";
const VOUCHERS = "/api/v2/cashflow-garage/vouchers";
const CASES = "/api/v2/cases-garage";
const TAG = `MAU${Date.now()}`;
const TOTAL = 2_100_000;
const PAID = 2_000_000;
/** Nợ tính theo VAT 10% (từ 01/01/2027). Khách còn nợ 1.300.000 đ sau phiếu đầu, trả 1.500.000 đ thì dư 200.000 đ. */
const SECOND = 1_500_000;
const ACCOUNT = "0000000001";
const admin = "ai-test-admin@example.com";
const raw = apiCall(await apiLogin(admin));
const call = async (method, path, body) => {
  const r = await raw(method, path, body, { "idempotency-key": randomUUID() });
  return { status: r.status, d: r.body?.data ?? r.body };
};
const linesOf = async (caseId) => {
  const { d } = await call(
    "GET",
    `${VOUCHERS}/case-debt-lines?caseId=${caseId}`,
  );
  return Object.fromEntries(
    (Array.isArray(d) ? d : []).map((l) => [l.partyType, l.balance]),
  );
};

// ---------- Dữ liệu mẫu ----------
const record = (
  await call("POST", CASES, {
    licensePlate: "51A-00001",
    customerName: `Khách mẫu ${TAG}`,
    customerPhone: `849${String(Date.now()).slice(-8)}`,
    services: [
      {
        productTypeCode: "DV",
        productName: "Sơn cản trước mẫu",
        unitName: "Lần",
        quantity: 1,
        unitPrice: 5_000_000,
        taxRate: 0,
      },
    ],
    quote: {
      isInsuranceVehicle: true,
      wantsInvoice: true,
      insurerName: "Bảo hiểm mẫu",
      deductibleAmount: 3_000_000,
    },
  })
).d;
if (record?.id)
  for (const status of ["IN_PROGRESS", "COMPLETED"])
    await call("PATCH", `${CASES}/${record.id}/status`, { status });
const day = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
}).format(new Date());
const books = await call("GET", `${STATEMENTS}/cash-books`);
const book = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(
  book,
  XLSX.utils.aoa_to_sheet([
    ["STT", "Ngày GD", "Thu", "Chi", "Số dư", "Diễn giải", "Tên đối ứng"],
    [
      1,
      `${day} 09:00:00`,
      TOTAL,
      0,
      0,
      `51A-000.01 sua xe ${TAG}`,
      "KHACH MAU",
    ],
  ]),
  "So quy",
);
const form = new FormData();
form.append(
  "files",
  new Blob([XLSX.write(book, { type: "buffer", bookType: "xlsx" })]),
  `${TAG}.xlsx`,
);
form.append("cashBookId", books.d?.[0]?.id ?? "");
const imported = await call("POST", `${STATEMENTS}/import`, form);
const batchId = imported.d?.importBatchId;
let voucherId;
let extraId;
let statementId;

// ---------- Tiện ích màn hình ----------
/** Trang nền và tài khoản công ty là dữ liệu chép từ bản thật: làm mờ trước khi chụp. */
const mask = async (page) => {
  await page.evaluate((tag) => {
    for (const label of document.querySelectorAll('[role="dialog"] label[for]'))
      if (label.querySelector('[role="radio"]') || label.htmlFor)
        if (/\d{2}\/\d{2}\/\d{4}/.test(label.textContent))
          label.classList.toggle("e2e-mask", !label.textContent.includes(tag));
    // Phiếu thu garage: QR và tài khoản nhận là của công ty.
    if (document.querySelector('[data-testid="garage-cashflow-drawer"]')) {
      const qr = document.querySelector('[data-testid="cashflow-payment-qr"]');
      for (const el of qr?.querySelectorAll(
        'img, canvas, svg, .font-mono, [role="combobox"]',
      ) ?? [])
        el.classList.add("e2e-mask");
      qr?.querySelector('[data-testid="cashflow-qr-details"]')?.classList.add(
        "e2e-mask",
      );
    }
    for (const el of document.querySelectorAll('[role="dialog"] *'))
      if (
        !el.children.length &&
        el.textContent.trim() === "Tài khoản ngân hàng" &&
        !el.closest("label")
      )
        (
          el.nextElementSibling ?? el.parentElement.nextElementSibling
        )?.classList.add("e2e-mask");
  }, TAG);
  await page.addStyleTag({
    content:
      'main table, main .tabular-nums, main svg text, .e2e-mask, [role="combobox"][aria-label="Tài khoản ngân hàng"] { filter: blur(7px) !important; }',
  });
};
/** Vị trí và nhãn bốn ô chính, đo từ mép trái cột chính. */
const mainFields = (page) =>
  page.evaluate(() => {
    const box = document.querySelector(
      '[role="dialog"] [data-section-key="info"]',
    );
    const origin = box.getBoundingClientRect().left;
    return [...box.querySelectorAll("label")]
      .filter(
        (el) =>
          !el.querySelector('[role="radio"]') &&
          !el.closest('[role="radiogroup"]'),
      )
      .map((el) => ({
        label: el.textContent.replace("*", "").trim(),
        x: Math.round(el.getBoundingClientRect().left - origin),
        y: Math.round(el.getBoundingClientRect().top),
      }))
      .filter((el) =>
        /^(Số tiền \(VNĐ\)|Ngày thu chi|Hình thức|Nội dung|Tài khoản ngân hàng|Mục đích)$/.test(
          el.label,
        ),
      );
  });
/** Cột trái của form nằm trọn trong vùng nhìn thấy, trên chân drawer. */
const leftFits = (page) =>
  page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    const note = dialog.querySelector('[data-section-key="note"]');
    const save = [...dialog.querySelectorAll("button")]
      .filter((b) => /^Lưu/.test(b.textContent.trim()))
      .at(-1);
    return (
      note.getBoundingClientRect().bottom <=
      save.getBoundingClientRect().top + 1
    );
  });
/** Gõ như người dùng: ô tiền đổi định dạng khi nhận focus nên `fill` chèn chồng lên số cũ. */
const typeMoney = async (page, box, value) => {
  await box.click();
  await page.keyboard.press("Control+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type(String(value));
  await page.keyboard.press("Tab");
};
/** Hộp báo nghi trùng chỉ hiện khi có phiếu giống: đồng ý lưu tiếp. */
const acceptDuplicate = async (page, posted) => {
  const dup = page.getByTestId("cashflow-duplicate");
  const asked = await Promise.race([
    posted.then(() => false),
    dup.waitFor().then(
      () => true,
      () => false,
    ),
  ]);
  if (asked)
    await page
      .getByRole("dialog")
      .filter({ has: dup })
      .getByRole("button")
      .last()
      .click();
};
/** Thẻ QR trên màn hình: chỉ mã và logo, không lặp tên, số tài khoản, số tiền. */
const qrIsPlain = async (scope, hidden) => {
  const card = scope.getByTestId("transfer-qr-only");
  await card.waitFor();
  const text = await card.innerText();
  return (
    (await card.locator("img").count()) >= 4 &&
    hidden.every((part) => !text.includes(part))
  );
};
const noOverflow = (page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );

const session = await openBrowser({ email: admin });
const errors = [];
let page;
try {
  const before = await linesOf(record?.id);
  flow.check(
    "A",
    "Có phiếu dịch vụ khách nợ 3.300.000 đ, bảo hiểm nợ 2.200.000 đ",
    before.CUSTOMER === 3_300_000 && before.INSURER === 2_200_000,
    JSON.stringify(before),
  );
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  const dialog = page.getByRole("dialog").first();
  const section = (key) => dialog.locator(`[data-section-key="${key}"]`);

  // ---------- A. Thu theo từng khoản ----------
  await page.goto(`${WEB}/cashflow-garage?tab=vouchers`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("garage-cashflow-create").click();
  const main = page.getByTestId("garage-cashflow-drawer");
  await main.waitFor();
  const garageFields = await mainFields(page);
  const garageFits = await leftFits(page);
  // Đo ở 1440 xong thì thu hẹp để chữ trong ảnh hướng dẫn đủ lớn.
  const NARROW = { width: 1240, height: 900 };
  await page.setViewportSize(NARROW);
  const amount = main.getByRole("textbox", { name: "Số tiền (VNĐ)" });
  const method = main
    .locator("div:has(> label)", { hasText: /^Hình thức/ })
    .getByRole("combobox")
    .first();
  await mask(page);
  await flow.shot(page, "A", "fill", [
    [
      null,
      "Mở Garage, Tiền & công nợ, Thu chi & công nợ, tab Thu chi, bấm Tạo phiếu",
    ],
    [amount, "Nhập 2.100.000"],
    [method, "Chọn Tiền mặt"],
  ]);
  await typeMoney(page, amount, TOTAL);
  await method.click();
  await page.getByRole("option", { name: "Tiền mặt", exact: true }).click();

  const add = main.getByRole("button", { name: "Thêm phiếu DV" });
  await add.click();
  const picker = main.getByTestId("garage-cashflow-case-picker");
  await picker.getByRole("combobox").click();
  await page
    .getByPlaceholder(/^Tìm số phiếu/)
    .last()
    .fill(record.caseCode);
  const option = page.getByRole("option", {
    name: new RegExp(record.caseCode),
  });
  await option.first().waitFor();
  await mask(page);
  await flow.shot(
    page,
    "A",
    "case",
    [
      [null, "Bấm Thêm phiếu DV"],
      [option.first(), "Tìm và chọn phiếu dịch vụ"],
    ],
    { show: [section("partner")] },
  );
  await option.first().click();
  const lines = main.getByTestId("garage-voucher-debt-lines");
  await lines.waitFor();
  const customer = lines.getByRole("checkbox", { name: "Khách hàng" });
  const customerAmount = lines.getByRole("textbox", {
    name: "Số tiền cho Khách hàng",
  });
  flow.check(
    "A",
    "Hiện đủ hai khoản Khách hàng và Bảo hiểm",
    /Khách hàng[\s\S]*3\.300\.000[\s\S]*Bảo hiểm[\s\S]*2\.200\.000/.test(
      await lines.innerText(),
    ),
    (await lines.innerText()).replace(/\s+/g, " "),
  );
  if (!(await customerAmount.count())) await customer.click();
  await typeMoney(page, customerAmount, 3_300_001);
  flow.check(
    "A",
    "Nhập quá số còn nợ thì cảnh báo Thu dư kèm số tiền",
    await lines
      .getByText(/Thu dư 1\b/)
      .waitFor()
      .then(() => true)
      .catch(() => false),
  );
  await typeMoney(page, customerAmount, PAID);
  await mask(page);
  await flow.shot(
    page,
    "A",
    "lines",
    [
      [customer, "Tick Khách hàng"],
      [customerAmount, "Sửa thành 2.000.000"],
    ],
    { show: [section("partner")] },
  );

  const other = main.getByTestId("garage-voucher-other");
  const caseOther = main.getByTestId("garage-voucher-case-other");
  const otherTick = caseOther.getByRole("checkbox");
  const otherAmount = caseOther.getByRole("textbox", { name: /^Số tiền/ });
  const reason = caseOther.getByRole("textbox", { name: /^Lý do/ });
  await otherTick.click();
  const [rest, general] = await Promise.all([
    otherAmount.inputValue(),
    other.getByRole("textbox", { name: /^Khác/ }).inputValue(),
  ]);
  flow.check(
    "A",
    "Tick Khác của phiếu này thì nhận phần tiền còn lại, ô Khác chung về 0",
    rest.replace(/\D/g, "") === "100000" && !general.replace(/\D/g, ""),
    `${rest} / ${general}`,
  );
  const save = dialog.getByRole("button", { name: "Lưu phiếu", exact: true });
  await save.click();
  flow.check(
    "A",
    "Khác chưa có lý do thì không lưu",
    await main
      .getByText("Phần tiền Khác phải có lý do")
      .waitFor()
      .then(() => true)
      .catch(() => false),
  );
  await reason.fill("Phí gửi xe");
  await mask(page);
  await flow.shot(
    page,
    "A",
    "other",
    [
      [otherTick, "Tick Khác của phiếu này"],
      [otherAmount, "Xem số tiền còn lại"],
      [reason, "Ghi lý do"],
    ],
    { show: [section("partner")] },
  );

  const field = main.getByTestId("garage-cashflow-statement-field");
  const choose = field.getByRole("button", { name: "Chọn dòng" });
  await choose.scrollIntoViewIfNeeded();
  await mask(page);
  await flow.shot(page, "A", "bank", [[choose, "Bấm Chọn dòng"]], {
    show: [section("info")],
  });
  await choose.click();
  const pick = page
    .getByRole("dialog")
    .filter({ hasText: "Chọn dòng sao kê, sổ quỹ" });
  await pick.getByRole("radio").first().waitFor();
  await pick.getByRole("textbox").fill(TAG);
  // Kết quả tìm về sau thì lựa chọn cũ bị bỏ: chờ còn đúng một dòng.
  await page.waitForFunction(
    () =>
      document.querySelectorAll('[role="dialog"] section [role="radio"]')
        .length === 1,
  );
  const line = pick.getByRole("radio").first();
  await line.waitFor();
  const confirm = pick.getByRole("button", { name: "Gắn vào phiếu" });
  await line.click();
  await mask(page);
  await flow.shot(page, "A", "bank", [
    [line, "Chọn đúng dòng tiền"],
    [confirm, "Bấm Gắn vào phiếu"],
  ]);
  await confirm.click();
  await pick.waitFor({ state: "detached" });
  await main.getByPlaceholder("Lý do, chứng từ kèm theo").fill(`E2E ${TAG}`);

  const posted = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" && new URL(r.url()).pathname === VOUCHERS,
  );
  await save.click();
  await acceptDuplicate(page, posted);
  const res = await posted;
  const body = await res.json();
  const voucher = body.data ?? body;
  voucherId = voucher.id;
  await closeVoucherBalances(page);
  const after = await linesOf(record.id);
  flow.check(
    "A",
    "Chỉ khoản Khách hàng giảm 2.000.000 đ, Bảo hiểm và phần Khác không đổi nợ",
    after.CUSTOMER === 1_300_000 && after.INSURER === 2_200_000,
    `${res.status()} ${JSON.stringify(after)}`,
  );
  const linked = await call("GET", `${VOUCHERS}/${voucherId}/management-link`);
  flow.check(
    "A",
    "Phiếu gắn đúng dòng tiền đã chọn",
    linked.d?.line?.description?.includes(TAG) === true,
    linked.d?.line?.voucherCode,
  );
  await page.goto(
    `${WEB}/cashflow-garage?tab=vouchers&open=${encodeURIComponent(voucher.voucherCode)}`,
    { waitUntil: "domcontentloaded" },
  );
  const splits = main.getByTestId("garage-cashflow-case-splits");
  await splits.waitFor();
  await main.getByTestId("cashflow-allocations").waitFor();
  flow.check(
    "A",
    "Màn xem có phiếu dịch vụ, phần Khác và lý do",
    (await splits.innerText()).includes(record.caseCode) &&
      (await splits.innerText()).includes("Phí gửi xe"),
    (await splits.innerText()).replace(/\s+/g, " "),
  );
  await mask(page);
  await flow.shot(
    page,
    "A",
    "view",
    [[null, "Xem các khoản đã trừ và phần Khác"]],
    {
      show: [splits],
    },
  );

  // ---------- C. Khách trả dư ----------
  await page.goto(`${WEB}/cashflow-garage?tab=vouchers`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("garage-cashflow-create").click();
  await main.waitFor();
  await method.click();
  await page.getByRole("option", { name: "Tiền mặt", exact: true }).click();
  await add.click();
  await picker.getByRole("combobox").click();
  await page
    .getByPlaceholder(/^Tìm số phiếu/)
    .last()
    .fill(record.caseCode);
  await option.first().click();
  await customer.click();
  await typeMoney(page, customerAmount, SECOND);
  const excess = lines.getByText(/Thu dư 200\.000/);
  await excess.waitFor();
  await mask(page);
  await flow.shot(
    page,
    "C",
    "over",
    [
      [customer, "Tick Khách hàng"],
      [customerAmount, "Sửa thành 1.500.000"],
      [excess, "Đọc cảnh báo Thu dư"],
    ],
    { show: [section("partner")] },
  );
  const postedOver = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" && new URL(r.url()).pathname === VOUCHERS,
  );
  await save.click();
  await acceptDuplicate(page, postedOver);
  const overRes = await postedOver;
  const overBody = await overRes.json();
  extraId = (overBody.data ?? overBody).id;
  await closeVoucherBalances(page);
  const finances = (
    await call("GET", `${CASES}/${record.id}/financial-summary`)
  ).d;
  const payer = finances?.receivable?.payers?.find(
    (p) => p.payer === "CUSTOMER",
  );
  flow.check(
    "C",
    "Khách hết nợ, phần khách thu dư 200.000 đ, không gồm phí gửi xe",
    (await linesOf(record.id)).CUSTOMER === 0 &&
      payer?.overCollected === 200_000,
    `${overRes.status()} ${payer?.overCollected}`,
  );
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${record.id}`, {
    waitUntil: "domcontentloaded",
  });
  await dialog.waitFor();
  const finance = dialog.getByRole("tab", { name: /Tài chính/ });
  await finance.first().click();
  const vouchers = page.getByTestId("garage-reconciliation");
  await vouchers.waitFor();
  const otherGroup = page.getByTestId("settlement-OTHER_RECEIPT");
  await otherGroup.waitFor();
  await otherGroup.scrollIntoViewIfNeeded();
  const otherText = (await otherGroup.innerText()).replace(/\s+/g, " ");
  // Phiếu thu dư 1.500.000 nằm ở thẻ Phải thu; thẻ Thu khác chỉ còn phần phí gửi xe.
  flow.check(
    "C",
    "Trong phiếu dịch vụ: phí gửi xe nằm riêng ở thẻ Thu khác, ngoài số phải thu",
    /Thu khác .*không nằm trong .*phải thu ở trên 100\.000 .*Phí gửi xe 100\.000/.test(
      otherText,
    ),
    otherText,
  );
  await mask(page);
  await flow.shot(
    page,
    "C",
    "case",
    [[null, "Mở phiếu dịch vụ, bấm Tài chính, xem danh sách phiếu thu chi"]],
    { show: [otherGroup] },
  );

  // Danh sách: còn phải thu và Thu dư tính riêng khách, bảo hiểm.
  await page.goto(`${WEB}/cases-garage?tab=cases&cases.page=1`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByRole("button", { name: "Chế độ xem", exact: true }).click();
  await page
    .getByRole("option", { name: /^Đối soát/ })
    .first()
    .click();
  await page
    .getByPlaceholder(/^Tìm số chứng từ/)
    .locator("visible=true")
    .first()
    .fill(record.caseCode);
  const listRow = page.locator("tbody tr:visible", {
    hasText: record.caseCode,
  });
  await listRow.first().waitFor();
  const cellOf = async (key) => {
    const index = await page
      .locator(`th[data-column="${key}"]:visible`)
      .first()
      .evaluate((th) => th.cellIndex);
    return listRow.first().locator("td").nth(index);
  };
  const owed = await cellOf("insurerReceivableAmount");
  const over = await cellOf("overCollectedAmount");
  // Thu dư sát mép phải thì Phải thu BH nằm ngoài khối thông tin nổi bên trái
  await over.evaluate((td) =>
    td.scrollIntoView({ inline: "end", block: "nearest" }),
  );
  // Chừa chỗ cho ô thao tác ghim ở mép phải
  await over.evaluate((td) => {
    let box = td.parentElement;
    while (box.scrollWidth <= box.clientWidth || box.tagName === "TR")
      box = box.parentElement;
    box.scrollLeft += 48;
  });
  await page.waitForTimeout(400);
  const owedText = (await owed.innerText()).replace(/\s+/g, " ");
  const overText = (await over.innerText()).trim();
  flow.check(
    "C",
    "Ngoài danh sách: bảo hiểm còn nợ 2.200.000 đ, Thu dư 200.000 đ",
    /Còn 2\.200\.000/.test(owedText) && /^200\.000/.test(overText),
    `${owedText} | ${overText}`,
  );
  await flow.shot(
    page,
    "C",
    "list",
    [
      [owed, "Đọc cột Phải thu BH: phần bảo hiểm còn nợ"],
      [over, "Đọc cột Thu dư: phần khách trả dư"],
    ],
    { show: [listRow.first()] },
  );

  // ---------- B. Giao dịch ngân hàng ----------
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${WEB}/cashflow-management?tab=bank`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByRole("button", { name: "Tạo giao dịch" }).first().click();
  const manual = page.getByTestId("cashflow-manual-drawer");
  await manual.waitFor();
  const bankFields = await mainFields(page);
  flow.check(
    "B",
    "Bốn ô chính nằm cùng chỗ với phiếu thu chi garage",
    bankFields.length === 4 &&
      garageFields.length === 4 &&
      bankFields.every(
        (f, i) =>
          Math.abs(f.x - garageFields[i].x) <= 4 &&
          Math.abs(f.y - garageFields[i].y) <= 8,
      ),
    JSON.stringify([bankFields, garageFields]),
  );
  flow.check(
    "B",
    "Màn hình 1440x900: thấy đủ cột trái của cả hai form, không phải cuộn",
    garageFits && (await leftFits(page)),
  );
  await page.setViewportSize(NARROW);
  const out = manual.getByRole("radio", { name: "Chi", exact: true });
  const money = manual.getByRole("textbox", { name: "Số tiền (VNĐ)" });
  const account = manual.getByRole("combobox", { name: "Tài khoản ngân hàng" });
  await out.click();
  await typeMoney(page, money, 1_500_000);
  await account.click();
  await page.getByRole("option").first().click();
  await mask(page);
  await flow.shot(page, "B", "fill", [
    [
      null,
      "Mở Kế toán, Tiền & công nợ, Sao kê & sổ quỹ, tab Sao kê ngân hàng, bấm Tạo giao dịch",
    ],
    [out, "Chọn Chi"],
    [money, "Nhập 1.500.000"],
    [account, "Chọn tài khoản"],
  ]);
  const party = section("transfer");
  const bank = party.getByRole("combobox", { name: "Ngân hàng nhận" });
  const number = party.getByRole("textbox", { name: "Số tài khoản nhận" });
  const name = party.getByRole("textbox", { name: "Tên trên sao kê" });
  const text = party.getByRole("textbox", { name: "Diễn giải" });
  await name.fill("NCC MAU");
  await text.fill(`Tra tien ${TAG}`);
  const gap = await party.getByTestId("cashflow-management-qr-gap").innerText();
  flow.check(
    "B",
    "Thiếu tài khoản nhận thì ghi rõ, chưa có mã QR",
    /chưa tạo mã QR/.test(gap),
    gap,
  );
  await bank.click();
  await page.keyboard.type("Vietcombank");
  await page
    .getByRole("option", { name: /\bVCB\b|Vietcombank/i })
    .first()
    .click();
  await number.fill(ACCOUNT);
  const download = page.getByTestId("cashflow-qr-download");
  await download.waitFor();
  flow.check(
    "B",
    "Thẻ QR chỉ có mã và logo, không lặp số tài khoản, tên, số tiền",
    await qrIsPlain(party, [ACCOUNT, "NCC MAU", "1.500.000"]),
  );
  const saving = page.waitForEvent("download");
  await download.click();
  const image = await (await saving).path();
  if (process.env.E2E_QR_COPY) await copyFile(image, process.env.E2E_QR_COPY);
  const { width, height } = await page.evaluate(
    async (data) => {
      const img = new Image();
      img.src = `data:image/png;base64,${data}`;
      await img.decode();
      return { width: img.width, height: img.height };
    },
    await readFile(image, "base64"),
  );
  flow.check(
    "B",
    "Ảnh QR tải về là thẻ đủ thông tin, cao hơn thẻ trên màn hình",
    width >= 600 && height >= 800,
    `${width}x${height}`,
  );
  await bank.scrollIntoViewIfNeeded();
  await mask(page);
  await flow.shot(page, "B", "party", [
    [name, "Nhập tên người nhận"],
    [text, "Nhập diễn giải"],
    [bank, "Chọn ngân hàng"],
    [number, "Nhập số tài khoản"],
  ]);
  await download.scrollIntoViewIfNeeded();
  await mask(page);
  await flow.shot(page, "B", "qr", [], {
    show: [party.getByTestId("cashflow-management-payment-qr")],
    maxWidth: 700,
  });
  await section("attachments")
    .locator('input[type="file"]')
    .setInputFiles({
      name: "uy-nhiem-chi-mau.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n%%EOF"),
    });
  const file = section("attachments").getByText("uy-nhiem-chi-mau.pdf");
  await file.first().waitFor();
  const store = dialog.getByRole("button", { name: "Lưu", exact: true });
  await mask(page);
  await flow.shot(page, "B", "save", [[section("attachments"), "Chọn tệp"]]);
  await flow.shot(page, "B", "save", [[store, "Bấm Lưu"]], { maxWidth: 700 });
  const created = page.waitForResponse((r) =>
    new URL(r.url()).pathname.endsWith("/manual"),
  );
  await store.click();
  const createdBody = await (await created).json();
  statementId = (createdBody.data ?? createdBody).id;
  await manual.waitFor({ state: "detached" });
  const files = async () => {
    const { d } = await call("GET", `${STATEMENTS}/${statementId}/attachments`);
    return d?.items ?? d ?? [];
  };
  const saved = (await call("GET", `${STATEMENTS}/${statementId}`)).d;
  flow.check(
    "B",
    "Lưu đúng tài khoản nhận và tệp đính kèm",
    saved.correspondentAccount === ACCOUNT && (await files()).length === 1,
    `${saved.correspondentAccount} ${(await files()).length} tệp`,
  );

  const openUrl = (tab) =>
    `${WEB}/cashflow-management?tab=bank&open=${statementId}${tab ? `&drawerTab=${tab}` : ""}`;
  await page.goto(openUrl(), { waitUntil: "domcontentloaded" });
  const view = page.getByTestId("cashflow-management-drawer");
  await view.waitFor();
  await download.waitFor();
  const attachments = dialog.getByRole("tab", { name: /^Đính kèm/ });
  await mask(page);
  await flow.shot(
    page,
    "B",
    "view",
    [[attachments, "Bấm Đính kèm để xem tệp"]],
    {
      maxWidth: 860,
    },
  );
  await attachments.click();
  flow.check(
    "B",
    "Mục Đính kèm có tệp vừa tải",
    await view
      .getByText("uy-nhiem-chi-mau.pdf")
      .first()
      .waitFor()
      .then(() => true)
      .catch(() => false),
  );
  await page
    .getByRole("button", { name: /chế độ chỉnh sửa/ })
    .last()
    .click();
  const note = section("note").getByRole("textbox");
  await note.waitFor();
  const locked = [
    view.getByRole("textbox", { name: "Số tiền (VNĐ)" }),
    view.getByRole("combobox", { name: "Tài khoản ngân hàng" }),
    party.getByRole("textbox", { name: "Tên trên sao kê" }),
    party.getByRole("textbox", { name: "Mã giao dịch" }),
    party.getByRole("textbox", { name: "Diễn giải" }),
  ];
  const states = await Promise.all(locked.map((l) => l.isDisabled()));
  flow.check(
    "B",
    "Khi sửa, dữ liệu gốc bị khóa, ghi chú vẫn sửa được",
    states.every(Boolean) && (await note.isEnabled()),
    states.join(),
  );
  await note.fill(`E2E ${TAG}`);
  await mask(page);
  await flow.shot(page, "B", "edit", [
    [note, "Sửa ghi chú"],
    [store, "Bấm Lưu"],
  ]);
  await store.click();
  await page
    .getByTestId("cashflow-drawer-side")
    .getByText(`E2E ${TAG}`)
    .waitFor();
  const edited = (await call("GET", `${STATEMENTS}/${statementId}`)).d;
  flow.check(
    "B",
    "Lưu sửa chỉ đổi ghi chú, số tiền giữ nguyên",
    edited.note === `E2E ${TAG}` && edited.signedAmount === saved.signedAmount,
    `${edited.note} ${edited.signedAmount}`,
  );

  // ---------- Điện thoại ----------
  await page.setViewportSize({ width: 390, height: 844 });
  const qrFits = async (name) => {
    const card = page.getByTestId("transfer-qr-only").first();
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    if (process.env.E2E_QR_COPY)
      await page.screenshot({
        path: `${process.env.E2E_QR_COPY}.390-${name}.png`,
      });
    const { x, width } = await card.boundingBox();
    return { x: Math.round(x), width: Math.round(width) };
  };
  const fits = [];
  await page.goto(openUrl(), { waitUntil: "domcontentloaded" });
  await view.waitFor();
  await page.waitForTimeout(500);
  fits.push(await noOverflow(page));
  const phoneQr = [await qrFits("statement")];
  await page.goto(
    `${WEB}/cashflow-garage?tab=vouchers&open=${encodeURIComponent(voucher.voucherCode)}`,
    {
      waitUntil: "domcontentloaded",
    },
  );
  phoneQr.push(await qrFits("garage"));
  flow.check(
    "B",
    "Điện thoại: mã QR của sao kê và thu chi garage nằm trọn bề ngang, đủ lớn để quét",
    phoneQr.every(({ x, width }) => x >= 0 && x + width <= 390 && width >= 200),
    JSON.stringify(phoneQr),
  );
  await page.goto(`${WEB}/cashflow-management?tab=bank`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByRole("button", { name: "Tạo giao dịch" }).first().click();
  await manual.waitFor();
  fits.push(await noOverflow(page));
  await page.goto(`${WEB}/cashflow-garage?tab=vouchers`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("garage-cashflow-create").click();
  await main.waitFor();
  fits.push(await noOverflow(page));
  flow.check(
    "B",
    "Điện thoại: màn xem và hai form không tràn ngang",
    fits.every(Boolean),
    fits.join(),
  );
  flow.check(
    "B",
    "Trang không báo lỗi JavaScript",
    !errors.length,
    errors.join(" | "),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.stack ?? error);
  await flow.shotError(page);
} finally {
  await session.browser.close();
  const undo = async (label, method, path, body) =>
    console.log(`dọn ${label} -> ${(await call(method, path, body)).status}`);
  if (extraId)
    await undo("phiếu thu dư", "POST", `${VOUCHERS}/${extraId}/cancel`, {});
  if (voucherId) {
    await undo(
      "liên kết",
      "DELETE",
      `${VOUCHERS}/${voucherId}/management-link`,
    );
    await undo("phiếu thu", "POST", `${VOUCHERS}/${voucherId}/cancel`, {});
    const restored = await linesOf(record.id);
    flow.check(
      "A",
      "Hủy phiếu thì công nợ về như cũ",
      restored.CUSTOMER === 3_300_000 && restored.INSURER === 2_200_000,
      JSON.stringify(restored),
    );
  }
  if (batchId)
    await undo("lô sổ quỹ", "DELETE", `${STATEMENTS}/batch/${batchId}`);
  if (record?.id)
    await undo("phiếu dịch vụ", "DELETE", `${CASES}/${record.id}`);
  if (record?.customerId)
    await undo(
      "khách",
      "DELETE",
      `/api/v2/customers-garage/${record.customerId}`,
    );
  if (statementId) {
    const { d } = await call("GET", `${STATEMENTS}/${statementId}/attachments`);
    for (const f of d?.items ?? d ?? [])
      await undo(
        "tệp",
        "DELETE",
        `${STATEMENTS}/${statementId}/attachments/${f.id}`,
      );
    console.log(`Giao dịch nhập tay cần xóa mềm bằng SQL: ${statementId}`);
  }
}
process.exit(await flow.finish());
