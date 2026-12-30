// E2E bảng đối soát thu chi và thu, chi theo khoản của phiếu dịch vụ garage (KINDU-6622, KINDU-6815, KINDU-6841). CÓ GHI DB (chỉ dev/demo): tự tạo một phiếu xe
// bảo hiểm, hai hóa đơn và ba dòng sổ quỹ thử; thu tiền, bổ sung, gỡ, hủy trên giao diện. Cuối lượt hủy phiếu, gỡ
// cấn, gỡ liên kết, xóa hóa đơn, phiếu, khách và hoàn tác lô sổ quỹ. Phiếu và sổ cấn trừ chỉ thêm dòng nên còn
// phiếu đã hủy, dòng đã đảo.
// Lưu đồ D còn xem một phiếu có sẵn ở màn cũ (V1), chỉ đọc, đổi bằng E2E_V1_CASE.
// Trả về e2e/.artifacts/doi-soat-tai-chinh-garage/index.html (lời: garage-case-settlement.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import {
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./garage-case-settlement.flows.mjs";
import {
  CASES,
  openSettlementFixture,
  SETTLEMENT as ROOT,
  vnd,
} from "./garage-settlement-fixture.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "doi-soat-tai-chinh-garage",
  title: "Đối soát tài chính phiếu dịch vụ garage",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const admin = "ai-test-admin@example.com";
const fixture = await openSettlementFixture("garage-case-settlement", admin);
const { tag, today, send, createInvoice, importStatements } = fixture;
let record = null;

const state = () => fixture.stateOf(record.id);
const lineOf = async (partyType) =>
  (await state()).lines.find(
    (l) => l.direction === "RECEIVABLE" && l.partyType === partyType,
  );
const summary = () => send("GET", `${CASES}/${record.id}/financial-summary`);

const session = await openBrowser({ email: admin });
const errors = [];
let legacySession;
let page;
const button = (name) => page.getByRole("button", { name, exact: true });
/** Dòng đối soát chứa mã chứng từ. */
const rowOf = (code) =>
  page.getByTestId("garage-reconciliation").getByRole("row", {
    name: new RegExp(code),
  });
const card = (kind) => page.getByTestId(`settlement-${kind}`);
/** Mở menu cuối dòng, trả về mục cần bấm. */
const menuItem = async (row, name) => {
  await row.getByRole("button", { name: /^Thao tác khác/ }).click();
  const item = button(name);
  await item.waitFor();
  return item;
};
const has = async (row, ...texts) => {
  const text = (await row.innerText()).replace(/\s+/g, " ");
  return texts.every((part) => text.includes(part));
};

async function openFinancials(code = record.caseCode) {
  await page.goto(
    `${WEB}/cases-garage?tab=cases&open=${encodeURIComponent(code)}`,
    { waitUntil: "domcontentloaded" },
  );
  // Danh sách phía sau ngăn là dữ liệu thật: làm mờ.
  await page.addStyleTag({
    content:
      "main tbody td, main tfoot td, main li { filter: blur(7px) !important; }",
  });
  const tab = page.getByRole("tab", { name: /Tài chính/ }).first();
  await tab.click();
  const section = page.getByTestId("garage-case-financials");
  await section
    .locator('[data-testid^="settlement-"]')
    .first()
    .waitFor({ timeout: 30000 });
  return { tab, section };
}

/** Tìm đúng dòng thử để ảnh không có sao kê thật. */
async function pickStatement(modal, amount) {
  const search = modal.getByPlaceholder(/Tìm mã, nội dung/);
  await search.fill(tag);
  const row = modal
    .getByTestId("settlement-statements")
    .getByRole("radio", { name: new RegExp(`${vnd(amount)}.*${tag}`, "s") });
  await row.waitFor();
  await page.waitForFunction(
    () =>
      document.querySelectorAll(
        '[data-testid="settlement-statements"] [role="radio"]',
      ).length <= 3,
  );
  return { search, row };
}
/** Chờ danh sách hóa đơn lọc xong: không còn dòng nào ngoài hóa đơn thử. */
const onlyTestInvoices = () =>
  page.waitForFunction((mark) => {
    const rows = [
      ...document.querySelectorAll('[data-testid="debt-invoice-pick"] li'),
    ];
    return rows.length > 0 && rows.every((r) => r.textContent.includes(mark));
  }, tag);
const saveReady = () =>
  page.waitForFunction(() => {
    const b = [...document.querySelectorAll('[role="dialog"] button')].find(
      (el) => el.textContent.trim() === "Lưu",
    );
    return b && !b.disabled;
  });

try {
  record = await fixture.createCase();
  const due = {
    customer: (await lineOf("CUSTOMER")).originalAmount,
    insurer: (await lineOf("INSURER")).originalAmount,
  };
  const forCustomer = await createInvoice(due.customer, "Khách thử thanh toán");
  const forInsurer = await createInvoice(due.insurer, "Công ty Bảo hiểm thử");
  await send("POST", `${CASES}/${record.id}/linked-invoices`, {
    items: [{ invoiceId: forCustomer.id }],
  });
  await importStatements([
    [due.customer, "KHACH THU"],
    [due.insurer, "BAO HIEM THU"],
    [1000, "TIEN LE THU"],
  ]);

  page = await newSharpPage(session.browser, session.page, {
    width: 1440,
    height: 900,
  });
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));

  // ---------- A. Thu tiền ----------
  const { tab, section } = await openFinancials();
  await flow.shot(page, "A", "open", [
    [null, "Mở phiếu dịch vụ"],
    [tab, "Chọn tab Tài chính"],
  ]);
  const totals = await summary();
  const shown = (await card("RECEIVABLE").innerText()).replace(/\s+/g, " ");
  flow.check(
    "A",
    "Tổng và số còn lại trên thẻ Phải thu bằng số của API tổng hợp",
    shown.includes(vnd(totals.receivable.total)) &&
      shown.includes(vnd(totals.receivable.outstanding)),
    shown.slice(0, 150),
  );
  const amounts = await card("RECEIVABLE")
    .locator("tbody tr td:nth-child(2)")
    .allInnerTexts();
  flow.check(
    "A",
    "Cộng cột Số tiền của thẻ Phải thu ra đúng tổng phải thu",
    amounts.reduce((sum, a) => sum + Number(a.replace(/\D/g, "")), 0) ===
      totals.receivable.total,
    amounts.join(" + "),
  );
  flow.check(
    "A",
    "Tổng chỉ ghi một lần ở đầu thẻ, không còn hai dòng tổng cũ",
    (await page.getByTestId("garage-case-receivables").count()) === 0 &&
      (await page.getByTestId("garage-case-payables").count()) === 0,
  );
  const wide = await section.evaluate((el) =>
    [el, ...el.querySelectorAll("section > div")].map(
      (box) => box.scrollWidth - box.clientWidth,
    ),
  );
  flow.check(
    "A",
    "Màn 1440px: các thẻ không phải cuộn ngang",
    wide.every((over) => over <= 0),
    wide.join(),
  );
  const collect = section.getByRole("button", { name: /^Thu tiền: Khách/ });
  await flow.shot(page, "A", "open", [
    [collect, "Bấm Thu tiền ở dòng Khách hàng"],
  ]);
  await collect.click();
  const modal = page.getByTestId("settlement-modal");
  await modal.waitFor();
  const first = await pickStatement(modal, due.customer);
  flow.check(
    "A",
    "Dòng sao kê khớp số còn nợ đứng đầu danh sách",
    (await modal
      .getByTestId("settlement-statements")
      .getByRole("radio")
      .first()
      .and(first.row)
      .count()) === 1,
  );
  await first.row.click();
  // Lọc theo số hóa đơn thử để ảnh không có hóa đơn thật.
  await Promise.all([
    page.waitForResponse((r) => r.url().includes(`=${forCustomer.no}`)),
    modal.getByPlaceholder(/Tìm số hóa đơn/).fill(forCustomer.no),
  ]);
  await onlyTestInvoices();
  const amount = modal.getByRole("textbox", { name: "Số tiền thu" });
  await amount.click();
  await amount.press("Control+a");
  await amount.pressSequentially(String(due.customer + 1));
  const alert = modal.getByTestId("settlement-preview").getByRole("alert");
  await alert.waitFor();
  flow.check(
    "A",
    "Nhập quá số còn nợ: báo lỗi, khóa nút Lưu",
    (await button("Lưu").isDisabled()) &&
      (await alert.innerText()).includes("chỉ còn nợ"),
    await alert.innerText(),
  );
  await amount.press("Control+a");
  await amount.pressSequentially(String(due.customer));
  await saveReady();
  const preview = modal.getByTestId("settlement-preview");
  await flow.shot(page, "A", "pay", [
    [first.search, "Tìm dòng sao kê nếu chưa thấy"],
    [first.row, "Chọn dòng có nhãn Gợi ý"],
    [amount, "Kiểm số tiền thu"],
  ]);
  await preview.scrollIntoViewIfNeeded();
  await flow.shot(page, "A", "pay", [
    [preview, "Đọc phần Khi bấm Lưu"],
    [button("Lưu"), "Bấm Lưu"],
  ]);
  const promised = await preview.locator("li").allInnerTexts();
  await button("Lưu").click();
  await modal.waitFor({ state: "detached" });
  const paid = await lineOf("CUSTOMER");
  const doneRow = rowOf(paid.vouchers[0].code);
  await doneRow.getByText("Khớp", { exact: true }).waitFor();
  flow.check(
    "A",
    "Một dòng có đủ phiếu thu, sao kê, hóa đơn, số tiền và ghi Khớp",
    await has(
      doneRow,
      paid.vouchers[0].statement.code,
      forCustomer.no,
      vnd(due.customer),
    ),
    await doneRow.innerText(),
  );
  flow.check(
    "A",
    "Không còn khối Phiếu thu chi khác",
    (await page.getByTestId("garage-case-vouchers").count()) === 0,
  );
  flow.check(
    "A",
    "Một lần Lưu: một phiếu thu, có sao kê, đủ hóa đơn, hết nợ",
    paid.vouchers.length === 1 &&
      Boolean(paid.vouchers[0].statement) &&
      paid.invoicedAmount === due.customer &&
      paid.outstanding === 0 &&
      !paid.todo.length,
    JSON.stringify(paid.todo),
  );
  flow.check(
    "A",
    "Phần xem trước nói đủ phiếu, hóa đơn, cấn sao kê, nợ còn 0",
    promised.length === 4 &&
      promised[0].includes(paid.vouchers[0].statement.code) &&
      promised.at(-1).trim().endsWith("0"),
    promised.join(" | "),
  );
  await flow.shot(
    page,
    "A",
    "done",
    [[null, "Khoản của khách đã đủ tiền, sao kê, hóa đơn"]],
    { show: [doneRow] },
  );

  // ---------- B. Bổ sung ----------
  // Phiếu thu lập theo cách cũ: chuyển khoản, chưa gắn sao kê.
  await send("POST", "/api/v2/cashflow-garage/vouchers", {
    voucherType: "RECEIPT",
    status: "PAID",
    amount: due.insurer,
    transDate: today,
    caseId: record.id,
    licensePlate: record.licensePlate,
    paymentMethod: "Chuyển khoản",
    paymentContent: "2. Tất toán",
    partnerName: "Công ty Bảo hiểm thử",
    payerType: "BH",
    note: `E2E ${tag}`,
  });
  const before = await lineOf("INSURER");
  flow.check(
    "B",
    "Phiếu thu chuyển khoản chưa có sao kê: khoản báo còn thiếu",
    before.outstanding === 0 && before.todo.includes("STATEMENT"),
    before.todo.join(),
  );
  const again = await openFinancials();
  const fill = again.section.getByRole("button", {
    name: /^Bổ sung: Bảo hiểm/,
  });
  await fill.scrollIntoViewIfNeeded();
  await flow.shot(page, "B", "fill", [[fill, "Bấm Bổ sung ở dòng Bảo hiểm"]]);
  await fill.click();
  await modal.waitFor();
  const second = await pickStatement(modal, due.insurer);
  flow.check(
    "B",
    "Dòng sao kê khớp tiền của phiếu có nhãn Gợi ý",
    (await modal.getByText("Gợi ý", { exact: true }).count()) === 1,
  );
  flow.check(
    "B",
    "Dòng sao kê khớp tiền đứng đầu danh sách",
    (await modal
      .getByTestId("settlement-statements")
      .getByRole("radio")
      .first()
      .and(second.row)
      .count()) === 1,
  );
  await second.row.click();
  const invoiceBox = modal.getByTestId("debt-invoice-pick");
  await Promise.all([
    page.waitForResponse((r) => r.url().includes(`=${forInsurer.no}`)),
    invoiceBox.getByPlaceholder(/Tìm số hóa đơn/).fill(forInsurer.no),
  ]);
  const invoice = invoiceBox.locator("li", { hasText: forInsurer.no });
  await invoice.waitFor();
  await onlyTestInvoices();
  await invoice.getByRole("checkbox").click();
  await saveReady();
  await flow.shot(page, "B", "choose", [
    [second.row, "Chọn dòng sao kê"],
    [invoice.getByRole("checkbox"), "Chọn hóa đơn"],
    [button("Lưu"), "Bấm Lưu"],
  ]);
  await button("Lưu").click();
  await modal.waitFor({ state: "detached" });
  const filled = await lineOf("INSURER");
  const filledRow = rowOf(filled.vouchers[0].code);
  await filledRow.getByText("Khớp", { exact: true }).waitFor();
  flow.check(
    "B",
    "Bổ sung xong: vẫn một phiếu thu, công nợ không đổi, đủ sao kê và hóa đơn",
    filled.vouchers.length === 1 &&
      filled.vouchers[0].id === before.vouchers[0].id &&
      Boolean(filled.vouchers[0].statement) &&
      filled.outstanding === before.outstanding &&
      filled.invoicedAmount === due.insurer,
    JSON.stringify(filled.todo),
  );
  await flow.shot(
    page,
    "B",
    "filled",
    [[null, "Dòng tiền của bảo hiểm ghi Khớp"]],
    { show: [filledRow] },
  );

  // ---------- C. Gỡ ----------
  const statementCode = paid.vouchers[0].statement.code;
  const unlink = await menuItem(doneRow, `Gỡ sao kê ${statementCode}`);
  await flow.shot(page, "C", "unlink", [
    [
      doneRow.getByRole("button", { name: /^Thao tác khác/ }),
      "Bấm nút ba chấm cuối dòng",
    ],
    [unlink, "Chọn Gỡ sao kê"],
  ]);
  await unlink.click();
  const agree = button("Gỡ");
  await page.getByTestId("settlement-preview").locator("li").first().waitFor();
  const effects = await page
    .getByTestId("settlement-preview")
    .locator("li")
    .allInnerTexts();
  await flow.shot(page, "C", "unlink", [
    [page.getByTestId("settlement-preview"), "Đọc phần bị ảnh hưởng"],
    [agree, "Bấm Gỡ"],
  ]);
  await agree.click();
  // Dòng thử là sổ quỹ nên phiếu là tiền mặt: gỡ xong thì cột Sao kê ghi Tiền mặt.
  await page.getByTestId("settlement-preview").waitFor({ state: "detached" });
  await doneRow.getByText(statementCode).waitFor({ state: "detached" });
  const unlinked = await lineOf("CUSTOMER");
  flow.check(
    "C",
    "Gỡ sao kê: phiếu thu và công nợ giữ nguyên",
    unlinked.vouchers.length === 1 &&
      !unlinked.vouchers[0].statement &&
      unlinked.outstanding === 0 &&
      effects.some((e) => e.includes("Công nợ không đổi")),
    effects.join(" | "),
  );
  const cancel = await menuItem(doneRow, `Hủy phiếu ${paid.vouchers[0].code}`);
  await flow.shot(page, "C", "cancel", [[cancel, "Chọn Hủy phiếu"]]);
  await cancel.click();
  const confirm = button("Hủy phiếu");
  await page.getByTestId("settlement-preview").locator("li").first().waitFor();
  await flow.shot(page, "C", "cancel", [
    [page.getByTestId("settlement-preview"), "Đọc số nợ tăng lại"],
    [confirm, "Bấm Hủy phiếu"],
  ]);
  await confirm.click();
  await rowOf(forCustomer.no).getByText("Chưa thu").waitFor();
  const cancelled = await lineOf("CUSTOMER");
  flow.check(
    "C",
    "Hủy phiếu: nợ tăng lại đúng số đã thu, khoản của bảo hiểm không đổi",
    cancelled.outstanding === due.customer &&
      JSON.stringify(await lineOf("INSURER")) === JSON.stringify(filled),
    cancelled.outstanding,
  );

  // ---------- D. Phiếu chưa vào sổ nợ, và màn cũ ----------
  // Phiếu thu có trước khi xe hoàn thành: phiếu dịch vụ chưa có khoản phải thu, giống phiếu cũ trước tháng 7/2026.
  const open = await fixture.createCase({ completed: false });
  const deposit = await send("POST", "/api/v2/cashflow-garage/vouchers", {
    voucherType: "RECEIPT",
    status: "PAID",
    amount: 500_000,
    transDate: today,
    caseId: open.id,
    licensePlate: open.licensePlate,
    paymentMethod: "Tiền mặt",
    paymentContent: "2. Tất toán",
    partnerName: "Khách thử thanh toán",
    payerType: "KH",
    note: `E2E ${tag}`,
  });
  const loose = await openFinancials(open.caseCode);
  const group = card("RECEIVABLE");
  const depositCode = (deposit.data ?? deposit).voucherCode;
  const depositRow = rowOf(depositCode);
  await depositRow.waitFor();
  flow.check(
    "D",
    "Chưa có khoản nợ: phiếu thu vẫn nằm trong bảng, thẻ Phải thu, hạng mục Khách hàng, không có nút Thu tiền",
    (await has(depositRow, "Khách hàng", "Tiền mặt", "500.000")) &&
      (await loose.section
        .getByRole("button", { name: /^Thu tiền/ })
        .count()) === 0,
    await loose.section.innerText(),
  );
  await flow.shot(
    page,
    "D",
    "untracked",
    [[loose.tab, "Mở phiếu dịch vụ, chọn tab Tài chính"]],
    { show: [group, depositRow] },
  );

  const legacyCode = process.env.E2E_V1_CASE ?? "GR-PDV2606-0041";
  // Phiên riêng: tab đang dùng còn nhớ phiếu V2 đang mở.
  legacySession = await openBrowser({ email: admin });
  const old = await newSharpPage(legacySession.browser, legacySession.page, {
    width: 1440,
    height: 900,
  });
  old.setDefaultTimeout(20000);
  old.on("pageerror", (e) => errors.push(e.message));
  await old.route(/page=/, (route) => {
    const url = new URL(route.request().url());
    if (/cases/.test(url.pathname)) url.searchParams.set("q", legacyCode);
    return route.continue({ url: url.href });
  });
  await old.goto(`${WEB}/garage-cases-legacy`, {
    waitUntil: "domcontentloaded",
  });
  await old.getByText("Hoạt động garage", { exact: true }).last().click();
  const settled = old.waitForResponse((r) =>
    /\/cases\/[^/]+\/settlements$/.test(new URL(r.url()).pathname),
  );
  await old.getByText(legacyCode).first().click();
  const settledBody = await (await settled).json();
  const legacy = settledBody.data ?? settledBody;
  // Phiếu thật: chỉ để rõ bảng đối soát, tên và biển số làm mờ.
  await old.addStyleTag({
    content:
      '[data-testid^="financial-row-"] span[class*="11px"] { filter: blur(6px) !important; }',
  });
  await old.unroute(/page=/);
  const legacyTab = old.getByText(/Tài chính & Quyết toán/).last();
  await legacyTab.click();
  const legacyRows = old.locator('[data-testid^="financial-row-set-"]');
  await legacyRows.first().waitFor();
  const hidden = await old.evaluate(() => {
    const labels = ["Biển số xe", "Khách hàng"];
    const found = [...document.querySelectorAll("body *")].filter(
      (el) =>
        !el.children.length &&
        labels.includes(el.textContent.trim()) &&
        !el.closest("table") &&
        el.nextElementSibling?.textContent.trim(),
    );
    for (const el of found) el.nextElementSibling.style.filter = "blur(6px)";
    return found.length;
  });
  flow.check("D", "Ảnh màn cũ đã làm mờ biển số và tên", hidden >= 2, hidden);
  const legacyText = await legacyRows.allInnerTexts();
  flow.check(
    "D",
    "Màn cũ: mỗi khoản tiền có mã phiếu, mã sao kê và số hóa đơn trên cùng dòng",
    legacy.length === legacyText.length &&
      legacy.every((s) =>
        legacyText.some((text) =>
          [
            s.voucherCode,
            s.referenceNumber,
            ...s.invoices.map((i) => i.invoiceNo),
            vnd(Number(s.amount)),
          ]
            .filter(Boolean)
            .every((part) => text.includes(part)),
        ),
      ),
    legacyText.join(" | "),
  );
  await flow.shot(
    old,
    "D",
    "legacy",
    [[legacyTab, "Mở phiếu ở màn cũ, chọn Tài chính & Quyết toán"]],
    { show: [legacyRows.first()] },
  );

  // ---------- Điện thoại ----------
  await page.setViewportSize({ width: 390, height: 844 });
  const phone = await openFinancials();
  const measure = (locator) =>
    locator.evaluate((el) => ({
      over: el.scrollWidth - el.clientWidth,
      right: Math.round(el.getBoundingClientRect().right),
      small: [...el.querySelectorAll("button")]
        .filter((b) => b.getBoundingClientRect().height < 44)
        .map((b) => b.textContent),
    }));
  const fit = await measure(phone.section);
  await phone.section.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}garage-case-settlement-390.png` });
  await phone.section.getByRole("button", { name: /^Thu tiền/ }).click();
  await modal.waitFor();
  await modal.getByPlaceholder(/Tìm mã, nội dung/).fill(tag);
  await page.waitForTimeout(700);
  const box = await page.getByRole("dialog").last().boundingBox();
  await page.screenshot({
    path: `${SHOTS}garage-case-settlement-390-modal.png`,
  });
  flow.check(
    "C",
    "Điện thoại 390px: không tràn ngang, nút cao từ 44px, cửa sổ toàn màn hình",
    fit.over <= 0 &&
      fit.right <= 390 &&
      !fit.small.length &&
      box.width >= 389 &&
      box.height >= 843,
    JSON.stringify({ fit, box }),
  );
  flow.check(
    "C",
    "Trang không báo lỗi JavaScript",
    !errors.length,
    errors.join(" | "),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(page);
} finally {
  await session.browser.close();
  await legacySession?.browser.close();
  const left = await fixture.cleanup();
  flow.check("C", "Dọn hết dữ liệu thử", !left.length, left.join(" | "));
}
process.exit(await flow.finish());
