// E2E thu chi garage một quy tắc (KINDU-6640). CÓ GHI DB (chỉ dev/demo): thu, gỡ sao kê, hủy phiếu ở trang Thu chi phải
// cho cùng kết quả với tab Tài chính của phiếu dịch vụ; bổ sung phần cấn còn thiếu; form "Khoản khác".
// Dữ liệu tự tạo và tự dọn (garage-settlement-fixture.mjs); phiếu đã hủy và dòng cấn trừ đã đảo còn lại trong sổ.
// Trả về e2e/.artifacts/thu-chi-garage-mot-quy-tac/index.html (lời: garage-cashflow-one-rule.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import {
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./garage-cashflow-one-rule.flows.mjs";
import {
  openSettlementFixture,
  SETTLEMENT,
  vnd,
  VOUCHERS,
} from "./garage-settlement-fixture.mjs";
import { closeVoucherBalances } from "./garage-voucher-helpers.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "thu-chi-garage-mot-quy-tac",
  title: "Thu chi garage: lưu ở đâu cũng cùng kết quả",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());
requireEnv();

const NETOFF = "/api/v2/netoff-flow-finance";
const admin = "ai-test-admin@example.com";
const fixture = await openSettlementFixture("garage-cashflow-one-rule", admin);
const { tag, today, send } = fixture;
let record = null;

const lineOf = async (partyType) =>
  (await fixture.stateOf(record.id)).lines.find(
    (l) => l.direction === "RECEIVABLE" && l.partyType === partyType,
  );
/** Dòng tiền đang cấn vào hóa đơn. */
const nettedOf = async (invoiceId) => {
  const d = await send("GET", `${NETOFF}/targets/${invoiceId}/allocations`);
  return Array.isArray(d) ? d : (d.items ?? d.allocations ?? []);
};

const session = await openBrowser({ email: admin });
const errors = [];
let page;
/** Danh sách phía sau, tài khoản và mã QR là dữ liệu thật: làm mờ. */
const mask = () =>
  page.addStyleTag({
    content:
      'main tbody td, main tfoot td, main li, main .tabular-nums, main svg text, [data-testid="cashflow-payment-qr"], [data-section-key="transfer"] { filter: blur(7px) !important; }',
  });
const go = async (path) => {
  await page.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
  await mask();
};
async function openFinancials(code = record.caseCode) {
  await go(`/cases-garage?tab=cases&open=${encodeURIComponent(code)}`);
  const tab = page.getByRole("tab", { name: /Tài chính/ }).first();
  await tab.click();
  const section = page.getByTestId("garage-case-financials");
  await section.waitFor();
  return { tab, section };
}
const impact = () => page.getByTestId("garage-voucher-impact");
const typeMoney = async (box, value) => {
  await box.click();
  await page.keyboard.press("Control+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type(String(value));
  await page.keyboard.press("Tab");
};
const posted = (path) =>
  page.waitForResponse(
    (r) =>
      r.request().method() !== "GET" &&
      new URL(r.url()).pathname === path &&
      !r.request().postData()?.includes("dryRun"),
  );

try {
  record = await fixture.createCase();
  const customer = await lineOf("CUSTOMER");
  const insurer = await lineOf("INSURER");
  const due = customer.originalAmount;
  const forCustomer = await fixture.createInvoice(due, "Khách thử thanh toán");
  const forInsurer = await fixture.createInvoice(
    insurer.originalAmount,
    "Công ty Bảo hiểm thử",
  );
  for (const [line, invoice] of [
    [customer, forCustomer],
    [insurer, forInsurer],
  ])
    await send("POST", `${SETTLEMENT}/settle`, {
      debtId: line.debtId,
      invoices: [{ invoiceId: invoice.id, amount: line.originalAmount }],
    });
  await fixture.importStatements([
    [due, "KHACH THU"],
    [insurer.originalAmount, "BAO HIEM THU"],
  ]);
  const start = await lineOf("CUSTOMER");

  page = await newSharpPage(session.browser, session.page, {
    width: 1240,
    height: 900,
  });
  page.setDefaultTimeout(40000);
  page.on("pageerror", (e) => errors.push(e.message));

  // ---------- A. Thu ở trang Thu chi ----------
  await go("/cashflow-garage?tab=vouchers");
  await page.getByTestId("garage-cashflow-create").click();
  const form = page.getByTestId("garage-cashflow-drawer");
  await form.waitFor();
  await mask();
  const amount = form.getByRole("textbox", { name: "Số tiền (VNĐ)" });
  await typeMoney(amount, due);
  await form
    .locator("div:has(> label)", { hasText: /^Hình thức/ })
    .getByRole("combobox")
    .first()
    .click();
  await page.getByRole("option", { name: "Tiền mặt", exact: true }).click();
  await form.getByRole("button", { name: "Thêm phiếu DV" }).click();
  await form
    .getByTestId("garage-cashflow-case-picker")
    .getByRole("combobox")
    .click();
  await page
    .getByPlaceholder(/^Tìm số phiếu/)
    .last()
    .fill(record.caseCode);
  await page
    .getByRole("option", { name: new RegExp(record.caseCode) })
    .first()
    .click();
  const debts = form.getByTestId("garage-voucher-debt-lines");
  await debts.waitFor();
  const pickDebt = debts.getByRole("checkbox", { name: "Khách hàng" });
  const debtAmount = debts.getByRole("textbox", {
    name: "Số tiền cho Khách hàng",
  });
  if (!(await debtAmount.count())) await pickDebt.click();
  await typeMoney(debtAmount, due);
  await flow.shot(page, "A", "create", [
    [amount, "Nhập số tiền thu"],
    [pickDebt, "Chọn khoản của khách trong phiếu dịch vụ"],
  ]);
  const choose = form
    .getByTestId("garage-cashflow-statement-field")
    .getByRole("button", { name: "Chọn dòng" });
  await choose.scrollIntoViewIfNeeded();
  await choose.click();
  const picker = page
    .getByRole("dialog")
    .filter({ hasText: "Chọn dòng sao kê, sổ quỹ" });
  await picker.getByRole("textbox").fill(tag);
  await page.waitForFunction((mark) => {
    const box = [...document.querySelectorAll('[role="dialog"]')].at(-1);
    const rows = [...box.querySelectorAll("label[for]")].filter((l) =>
      /\d{2}\/\d{2}\/\d{4}/.test(l.textContent),
    );
    return rows.length && rows.every((r) => r.textContent.includes(mark));
  }, tag);
  await picker.getByRole("radio", { name: new RegExp(vnd(due)) }).click();
  const attach = picker.getByRole("button", { name: "Gắn vào phiếu" });
  await flow.shot(page, "A", "create", [
    [
      picker.getByRole("radio", { name: new RegExp(vnd(due)) }),
      "Chọn dòng sao kê",
    ],
    [attach, "Bấm Gắn vào phiếu"],
  ]);
  await attach.click();
  await picker.waitFor({ state: "detached" });
  await form.getByPlaceholder("Lý do, chứng từ kèm theo").fill(`E2E ${tag}`);
  const save = page.getByRole("button", { name: "Lưu phiếu", exact: true });
  await flow.shot(page, "A", "create", [[save, "Bấm Lưu phiếu"]]);
  const created = posted(VOUCHERS);
  await save.click();
  const note = page.getByText(/^Cấn sao kê .* với hóa đơn/).first();
  const told = await note.waitFor().then(
    () => true,
    () => false,
  );
  const saved = await (await created).json();
  const voucher = saved.data;
  flow.check(
    "A",
    "Lưu xong báo phần sao kê đã cấn với hóa đơn",
    told && (await note.innerText()).includes(forCustomer.no),
    JSON.stringify(saved.issues),
  );
  await flow.shot(
    page,
    "A",
    "net",
    [[null, "Hệ thống báo phần đã cấn ngay sau khi lưu"]],
    { show: [note] },
  );
  await closeVoucherBalances(page);
  const paid = await lineOf("CUSTOMER");
  flow.check(
    "A",
    "Hết nợ, có sao kê, đủ hóa đơn, không còn việc thiếu",
    paid.outstanding === 0 &&
      Boolean(paid.vouchers[0]?.statement) &&
      paid.todo.length === 0,
    JSON.stringify(paid).slice(0, 300),
  );
  const { tab } = await openFinancials();
  const customerLine = page.getByTestId(`settlement-${customer.debtId}`);
  const customerRow = page
    .getByTestId("garage-reconciliation")
    .getByRole("row", { name: new RegExp(paid.vouchers[0].code) });
  await customerRow.getByText("Khớp", { exact: true }).waitFor();
  await flow.shot(
    page,
    "A",
    "same",
    [[tab, "Mở phiếu dịch vụ, chọn tab Tài chính"]],
    { show: [customerLine, customerRow] },
  );

  // ---------- B. Gỡ sao kê, hủy phiếu ----------
  const voucherUrl = `/cashflow-garage?tab=vouchers&open=${encodeURIComponent(voucher.voucherCode)}`;
  await go(voucherUrl);
  await page.getByRole("tab", { name: /^Sao kê/ }).click();
  const link = page.getByTestId("garage-cashflow-statement-link");
  const remove = link.getByRole("button", { name: "Gỡ", exact: true });
  await flow.shot(page, "B", "unlink", [[remove, "Bấm Gỡ"]], { show: [link] });
  await remove.click();
  await impact().waitFor();
  const unlinkSaid = await impact().innerText();
  const yes = page.getByRole("button", { name: "Gỡ sao kê" });
  await flow.shot(page, "B", "unlink", [
    [impact(), "Đọc phần sẽ bị gỡ theo"],
    [yes, "Bấm Gỡ sao kê"],
  ]);
  flow.check(
    "B",
    "Mở hộp gỡ thì chưa ghi gì",
    (await nettedOf(forCustomer.id)).length === 1,
  );
  const unlinkedBy = posted(`${VOUCHERS}/${voucher.id}/management-link`);
  await yes.click();
  const unlinked = await (await unlinkedBy).json();
  const afterUnlink = await lineOf("CUSTOMER");
  flow.check(
    "B",
    "Gỡ sao kê: phần cấn gỡ theo đúng như hộp xác nhận, công nợ giữ nguyên",
    unlinked.issues.every((i) => unlinkSaid.includes(i.message)) &&
      unlinked.issues.length === 1 &&
      !unlinkSaid.includes("Nợ tăng lại") &&
      (await nettedOf(forCustomer.id)).length === 0 &&
      afterUnlink.outstanding === 0,
    `${unlinkSaid} | ${JSON.stringify(unlinked.issues)}`,
  );
  // Gắn lại để thử hủy phiếu đang có phần cấn.
  await send("POST", `${VOUCHERS}/${voucher.id}/management-link`, {
    managementVoucherId: paid.vouchers[0].statement.id,
  });
  flow.check(
    "B",
    "Gắn lại sao kê thì cấn lại",
    (await nettedOf(forCustomer.id)).length === 1,
  );
  await go("/cashflow-garage?tab=vouchers");
  await page.getByPlaceholder(/^Tìm/).first().fill(voucher.voucherCode);
  const row = page.locator("tbody tr", { hasText: voucher.voucherCode });
  await page.waitForFunction(
    () => document.querySelectorAll("main tbody tr").length <= 2,
  );
  await row.first().hover();
  const more = row.first().getByRole("button", { name: "Thao tác khác" });
  await more.click();
  const cancelItem = page.getByRole("menuitem", { name: "Hủy phiếu" });
  await flow.shot(page, "B", "cancel", [
    [null, "Tìm phiếu trong danh sách, mở menu ở cuối dòng"],
    [cancelItem, "Chọn Hủy phiếu"],
  ]);
  await cancelItem.click();
  await impact().waitFor();
  const cancelSaid = await impact().innerText();
  const confirm = page.getByRole("button", { name: "Hủy phiếu", exact: true });
  await flow.shot(page, "B", "cancel", [
    [impact(), "Đọc số nợ tăng lại và phần cấn sẽ gỡ"],
    [confirm, "Bấm Hủy phiếu"],
  ]);
  const cancelledBy = posted(`${VOUCHERS}/${voucher.id}/cancel`);
  await confirm.click();
  const cancelled = await (await cancelledBy).json();
  await closeVoucherBalances(page);
  flow.check(
    "B",
    "Hủy phiếu: mọi số trở về như trước khi thu, đúng như hộp xác nhận",
    cancelSaid.includes(`Nợ tăng lại ${vnd(due)}`) &&
      cancelled.issues.length === 1 &&
      cancelSaid.includes(cancelled.issues[0].message) &&
      (await nettedOf(forCustomer.id)).length === 0 &&
      JSON.stringify(await lineOf("CUSTOMER")) === JSON.stringify(start),
    `${cancelSaid} | ${JSON.stringify(cancelled.issues)}`,
  );

  // ---------- C. Bổ sung phần cấn ----------
  const statementId = (
    await send(
      "GET",
      `${SETTLEMENT}/debts/${insurer.debtId}/statement-candidates?page=1&pageSize=10&search=${tag}`,
    )
  ).items.find((s) => s.amount === insurer.originalAmount).id;
  await send("POST", VOUCHERS, {
    voucherType: "RECEIPT",
    status: "PAID",
    amount: insurer.originalAmount,
    transDate: today,
    caseId: record.id,
    paymentMethod: "Tiền mặt",
    paymentContent: "3. BH thanh toán",
    payerType: "BH",
    partnerName: "Công ty Bảo hiểm thử",
    managementVoucherId: statementId,
    note: `E2E ${tag}`,
  });
  // Dựng tình trạng phiếu lập trước quy tắc mới: có đủ chứng từ mà chưa cấn.
  for (const a of await nettedOf(forInsurer.id))
    await send("POST", `${NETOFF}/allocations/${a.id}/reverse`, {
      note: "E2E",
    });
  await openFinancials();
  const insurerLine = page.getByTestId(`settlement-${insurer.debtId}`);
  const insurerRow = page
    .getByTestId("garage-reconciliation")
    .getByRole("row", { name: new RegExp(forInsurer.no) });
  await insurerRow.getByText("Chưa cấn", { exact: true }).waitFor();
  flow.check(
    "C",
    "Thiếu phần cấn thì không báo Khớp",
    (await insurerRow.getByText("Khớp", { exact: true }).count()) === 0,
  );
  const fill = insurerLine.getByRole("button", { name: /^Bổ sung/ });
  await flow.shot(page, "C", "see", [[fill, "Bấm Bổ sung"]], {
    show: [insurerLine, insurerRow],
  });
  await fill.click();
  const modal = page.getByTestId("settlement-modal");
  const preview = modal.getByTestId("settlement-preview");
  await preview.locator("li").first().waitFor();
  const ok = page.getByRole("button", { name: "Lưu", exact: true });
  flow.check(
    "C",
    "Cửa sổ không hỏi gì, chỉ nói phần sẽ cấn",
    (await modal.getByRole("radio").count()) === 0 &&
      (await modal.getByRole("textbox").count()) === 0 &&
      /Cấn sao kê .*Công nợ không đổi/s.test(await preview.innerText()),
    await modal.innerText(),
  );
  await flow.shot(page, "C", "fill", [
    [preview, "Đọc phần Khi bấm Lưu"],
    [ok, "Bấm Lưu"],
  ]);
  await ok.click();
  await modal.waitFor({ state: "detached" });
  await insurerRow.getByText("Khớp", { exact: true }).waitFor();
  flow.check(
    "C",
    "Bổ sung xong: đã cấn, công nợ không đổi",
    (await nettedOf(forInsurer.id)).length === 1 &&
      (await lineOf("INSURER")).outstanding === 0,
  );
  await flow.shot(
    page,
    "C",
    "done",
    [[null, "Dòng tiền của bảo hiểm ghi Khớp"]],
    {
      show: [insurerLine, insurerRow],
    },
  );

  // ---------- D. Khoản khác ----------
  const other = page.getByRole("button", { name: "Khoản khác", exact: true });
  const box = page.getByRole("dialog").filter({ hasText: "Khoản khác" }).last();
  const content = box
    .locator("div:has(> label)", { hasText: /^Nội dung/ })
    .getByRole("combobox")
    .first();
  const open = await fixture.createCase({ completed: false });
  await openFinancials(open.caseCode);
  await other.click();
  const receipt = box.getByRole("radio", { name: /^Thu/ });
  await receipt.waitFor();
  const advance = box.getByPlaceholder("Nhập số tiền");
  await typeMoney(advance, 100_000);
  const keep = box.getByRole("button", { name: "Lưu phiếu" });
  await flow.shot(page, "D", "advance", [
    [receipt, "Bấm Khoản khác, để loại phiếu là Thu"],
    [advance, "Nhập số tiền tạm ứng"],
  ]);
  await flow.shot(page, "D", "advance", [[keep, "Bấm Lưu phiếu"]]);
  const advanced = posted(VOUCHERS);
  await keep.click();
  const got = await (await advanced).json();
  flow.check(
    "D",
    "Xe chưa hoàn thành: vẫn thu tạm ứng được",
    got.data?.status === "PAID" && got.data.amount === 100_000,
    JSON.stringify(got).slice(0, 200),
  );
  await keep.waitFor({ state: "detached" });
  await openFinancials();
  await other.scrollIntoViewIfNeeded();
  await flow.shot(page, "D", "pay", [[other, "Bấm Khoản khác"]]);
  await other.click();
  await content.waitFor();
  await flow.shot(page, "D", "pay", [[content, "Chọn nội dung chi"]]);
  flow.check(
    "D",
    "Đã có khoản phải thu: không lập được phiếu thu",
    (await box.getByRole("radio").count()) === 0 &&
      (await box.innerText()).includes("chỉ lập phiếu chi không trừ công nợ"),
  );
  await box.getByRole("button", { name: "Hủy", exact: true }).click();

  // ---------- Điện thoại ----------
  await page.setViewportSize({ width: 390, height: 844 });
  await openFinancials();
  await insurerLine.waitFor();
  const cancelPhone = await insurerLine.evaluate(
    (el) => el.scrollWidth - el.clientWidth,
  );
  await other.scrollIntoViewIfNeeded();
  await other.click();
  await content.waitFor();
  const rect = await box.boundingBox();
  await page.screenshot({ path: `${SHOTS}garage-cashflow-one-rule-390.png` });
  flow.check(
    "D",
    "Điện thoại 390px: không tràn ngang",
    cancelPhone <= 0 && rect.x >= 0 && rect.x + rect.width <= 391,
    JSON.stringify({ cancelPhone, rect }),
  );
  flow.check(
    "D",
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
  flow.check("D", "Dọn hết dữ liệu thử", !left.length, left.join(" | "));
}
process.exit(await flow.finish());
