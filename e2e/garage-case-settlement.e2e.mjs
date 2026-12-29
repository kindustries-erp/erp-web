// E2E thanh toán theo khoản của phiếu dịch vụ garage (KINDU-6622). CÓ GHI DB (chỉ dev/demo): tự tạo một phiếu xe
// bảo hiểm, hai hóa đơn và ba dòng sổ quỹ thử; thu tiền, bổ sung, gỡ, hủy trên giao diện. Cuối lượt hủy phiếu, gỡ
// cấn, gỡ liên kết, xóa hóa đơn, phiếu, khách và hoàn tác lô sổ quỹ. Phiếu và sổ cấn trừ chỉ thêm dòng nên còn
// phiếu đã hủy, dòng đã đảo.
// Trả về e2e/.artifacts/thanh-toan-theo-khoan-garage/index.html (lời: garage-case-settlement.flows.mjs).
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
  name: "thanh-toan-theo-khoan-garage",
  title: "Thanh toán theo khoản trong phiếu dịch vụ",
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
let page;
const button = (name) => page.getByRole("button", { name, exact: true });

async function openFinancials() {
  await page.goto(
    `${WEB}/cases-garage?tab=cases&open=${encodeURIComponent(record.caseCode)}`,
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
  await section.locator('[data-testid^="settlement-"]').first().waitFor();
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
  const shown = (await section.innerText()).replace(/\s+/g, " ");
  flow.check(
    "A",
    "Tổng phải thu, còn phải thu bằng số của API tổng hợp",
    shown.includes(vnd(totals.receivable.total)) &&
      shown.includes(vnd(totals.receivable.outstanding)),
    shown.slice(0, 150),
  );
  const collect = section.getByRole("button", { name: /^Thu tiền: Khách/ });
  await flow.shot(page, "A", "open", [
    [collect, "Bấm Thu tiền ở khoản của khách"],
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
  const doneLine = page.getByTestId(`settlement-${paid.debtId}`);
  await doneLine.getByText("Xong").waitFor();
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
    { show: [doneLine] },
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
  await flow.shot(page, "B", "fill", [
    [fill, "Bấm Bổ sung ở khoản của bảo hiểm"],
  ]);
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
  const filledLine = page.getByTestId(`settlement-${filled.debtId}`);
  await filledLine.getByText("Xong").waitFor();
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
    [[null, "Khoản của bảo hiểm hiện Xong"]],
    { show: [filledLine] },
  );

  // ---------- C. Gỡ ----------
  const statementCode = paid.vouchers[0].statement.code;
  const unlink = button(`Gỡ ${statementCode}`);
  await flow.shot(page, "C", "unlink", [[unlink, "Bấm Gỡ cạnh mã sao kê"]]);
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
  // Dòng thử là sổ quỹ nên phiếu là tiền mặt: gỡ xong thì hàng Sao kê ẩn luôn.
  await page.getByTestId("settlement-preview").waitFor({ state: "detached" });
  await doneLine.getByText(statementCode).waitFor({ state: "detached" });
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
  const cancel = button(`Hủy phiếu ${paid.vouchers[0].code}`);
  await flow.shot(page, "C", "cancel", [[cancel, "Bấm Hủy phiếu"]]);
  await cancel.click();
  const confirm = button("Hủy phiếu");
  await page.getByTestId("settlement-preview").locator("li").first().waitFor();
  await flow.shot(page, "C", "cancel", [
    [page.getByTestId("settlement-preview"), "Đọc số nợ tăng lại"],
    [confirm, "Bấm Hủy phiếu"],
  ]);
  await confirm.click();
  await doneLine.getByText("Chưa thu").waitFor();
  const cancelled = await lineOf("CUSTOMER");
  flow.check(
    "C",
    "Hủy phiếu: nợ tăng lại đúng số đã thu, khoản của bảo hiểm không đổi",
    cancelled.outstanding === due.customer &&
      JSON.stringify(await lineOf("INSURER")) === JSON.stringify(filled),
    cancelled.outstanding,
  );

  // ---------- Điện thoại ----------
  await page.setViewportSize({ width: 390, height: 844 });
  const phone = await openFinancials();
  const measure = (locator) =>
    locator.evaluate((el) => ({
      over: el.scrollWidth - el.clientWidth,
      right: Math.round(el.getBoundingClientRect().right),
      small: [...el.querySelectorAll("li button")]
        .filter((b) => b.getBoundingClientRect().height < 44)
        .map((b) => b.textContent),
    }));
  const fit = await measure(phone.section);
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
  const left = await fixture.cleanup();
  flow.check("C", "Dọn hết dữ liệu thử", !left.length, left.join(" | "));
}
process.exit(await flow.finish());
