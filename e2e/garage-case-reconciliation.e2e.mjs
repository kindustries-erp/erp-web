// E2E đối soát phiếu dịch vụ bằng file Excel (KINDU-6942). CÓ GHI DB và R2 (chỉ dev/demo): tự tạo một phiếu xe bảo
// hiểm, hai hóa đơn, hai dòng sổ quỹ; tải file, điền sheet Đối soát, tải lên, áp dụng, hoàn tác trên giao diện.
// Cuối lượt fixture hủy phiếu thu, gỡ liên kết, xóa hóa đơn, phiếu, khách và hoàn tác lô sổ quỹ.
// Trả về e2e/.artifacts/doi-soat-phieu-dich-vu/index.html (lời: garage-case-reconciliation.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
// Chạy: bun run e2e:garage-case-reconciliation
import {
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./garage-case-reconciliation.flows.mjs";
import { openSettlementFixture } from "./garage-settlement-fixture.mjs";
import {
  readBook,
  recalculated,
  sourceCode,
  workSheet,
  workSheetHtml,
} from "./reconciliation-workbook-helpers.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "doi-soat-phieu-dich-vu",
  title: "Đối soát thu chi và hóa đơn phiếu dịch vụ",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const admin = "ai-test-admin@example.com";
const BUTTON = "Đối soát thu chi & hóa đơn";
const WARN_CODE = "KHONG-CO-404";
const FILE = `${SHOTS}doi-soat-pdv-e2e.xlsx`;
const FILLED = `${SHOTS}doi-soat-pdv-e2e-da-dien.xlsx`;
const fixture = await openSettlementFixture(
  "garage-case-reconciliation",
  admin,
);
const { tag, today, createInvoice, importStatements } = fixture;
const session = await openBrowser({ email: admin });
const errors = [];
let page;
let record;

const receivable = async (partyType) =>
  (await fixture.stateOf(record.id)).lines.find(
    (l) => l.direction === "RECEIVABLE" && l.partyType === partyType,
  );
const posted = (target, suffix) =>
  target.waitForResponse(
    (r) =>
      r.request().method() === "POST" &&
      new URL(r.url()).pathname.endsWith(suffix),
    { timeout: 60000 },
  );
const review = (target) =>
  target
    .getByRole("dialog")
    .filter({ has: target.getByTestId("reconciliation-review-drawer") });
/** Danh sách phía sau ngăn là dữ liệu thật: làm mờ. */
const blurBackground = (target) =>
  target.addStyleTag({
    content:
      "main tbody td, main tfoot td, main li, main [data-testid*=kpi], main [data-testid*=summary] { filter: blur(7px) !important; }",
  });

async function openFromCase(target) {
  await target.goto(
    `${WEB}/cases-garage?tab=cases&open=${encodeURIComponent(record.caseCode)}`,
    { waitUntil: "domcontentloaded" },
  );
  await blurBackground(target);
  const open = target.getByRole("button", { name: BUTTON, exact: true });
  await open.waitFor();
  return open;
}
async function upload(target) {
  const wait = posted(target, "/reconciliation/preview");
  await target.locator("input[type=file]").setInputFiles(FILLED);
  const res = await wait;
  await review(target).getByText("Xem trước file đối soát").first().waitFor();
  return res;
}
async function closeReview() {
  await review(page)
    .getByRole("button", { name: "Đóng", exact: true })
    .last()
    .click();
  await page
    .getByTestId("reconciliation-review-drawer")
    .waitFor({ state: "hidden", timeout: 10000 });
}
const tab = (name) => page.getByRole("tab", { name, exact: true }).last();
const historyRow = (status) =>
  page.locator("tbody tr", { hasText: status }).first();

try {
  record = await fixture.createCase();
  const due = {
    customer: (await receivable("CUSTOMER")).originalAmount,
    insurer: (await receivable("INSURER")).originalAmount,
  };
  const forCustomer = await createInvoice(due.customer, "Khách thử thanh toán");
  const forInsurer = await createInvoice(due.insurer, "Công ty Bảo hiểm thử");
  await importStatements([
    [due.customer, "KHACH THU"],
    [due.insurer, "BAO HIEM THU"],
  ]);
  page = await newSharpPage(session.browser, session.page, {
    width: 1440,
    height: 900,
  });
  page.setDefaultTimeout(25000);
  page.on("pageerror", (e) => errors.push(e.message));

  // ---------- A. Tải file ----------
  const open = await openFromCase(page);
  await flow.shot(page, "A", "export", [
    [null, "Mở phiếu dịch vụ"],
    [open, `Bấm ${BUTTON}`],
  ]);
  await open.click();
  await page.getByText(`Đối soát phiếu ${record.caseCode}`).first().waitFor();
  flow.check(
    "A",
    "Mở từ phiếu dịch vụ: đúng tiêu đề, không hỏi kỳ",
    (await page.getByText(/\d{2}\/\d{2}\/\d{4} đến \d{2}/).count()) === 0,
  );
  const get = page.getByRole("button", { name: "Tải file Excel" });
  await flow.shot(page, "A", "export", [[get, "Bấm Tải file Excel"]]);
  const download = page.waitForEvent("download", { timeout: 60000 });
  await get.click();
  const file = await download;
  await file.saveAs(FILE);
  flow.check(
    "A",
    "Tên file có mã phiếu, bắt đầu bằng doi-soat-pdv",
    /^doi-soat-pdv-.*\.xlsx$/.test(file.suggestedFilename()),
    file.suggestedFilename(),
  );

  // ---------- A. Điền file ----------
  const wb = await readBook(FILE);
  const names = wb.worksheets
    .filter((w) => w.state === "visible")
    .map((w) => w.name);
  flow.check(
    "A",
    "File có sáu sheet mới đứng trước, hai sheet cũ ở cuối và bị khóa",
    names.join() ===
      "Đối soát,Thông tin phiếu,Thu chi,HĐ đầu ra,HĐ đầu vào,Sao kê,Đối chiếu,Hóa đơn" &&
      names
        .slice(-2)
        .every((n) => wb.getWorksheet(n).sheetProtection?.sheet === true),
    names.join(", "),
  );
  const work = workSheet(wb);
  const rowOf = (category) =>
    work.rows.find((n) => work.at(n, "Hạng mục") === category);
  const customerRow = rowOf("Thu khách hàng");
  const insurerRow = rowOf("Thu bảo hiểm");
  const spareRow = work.spare[0];
  const statementCode = sourceCode(wb, "Sao kê", "Mã sao kê", "KHACH THU");
  const customerInvoice = sourceCode(
    wb,
    "HĐ đầu ra",
    "Mã hóa đơn",
    forCustomer.no,
  );
  const insurerInvoice = sourceCode(
    wb,
    "HĐ đầu ra",
    "Mã hóa đơn",
    forInsurer.no,
  );
  flow.check(
    "A",
    "Phiếu tách thành hàng theo hạng mục; hóa đơn, sao kê chưa gắn vẫn có trong sheet nguồn",
    Boolean(customerRow && insurerRow) &&
      work.at(customerRow, "Phải thu / phải trả") === due.customer &&
      work.at(insurerRow, "Phải thu / phải trả") === due.insurer &&
      Boolean(statementCode && customerInvoice && insurerInvoice),
    `${customerRow} ${insurerRow} ${statementCode} ${customerInvoice} ${insurerInvoice}`,
  );
  const day = new Date(`${today}T05:00:00Z`);
  work.fill(customerRow, {
    "Ngày (phiếu mới)": day,
    "Số tiền (phiếu mới)": due.customer,
    "Phương thức (phiếu mới)": "Chuyển khoản",
    "Mã sao kê": statementCode,
    "Mã hóa đơn": customerInvoice,
  });
  work.fill(insurerRow, { "Mã hóa đơn": insurerInvoice });
  // Hàng thêm ở cuối, mã sao kê không có thật: thành cảnh báo, không được chọn sẵn.
  work.fill(spareRow, {
    "Mã PDV": record.caseCode,
    "Hạng mục": "Thu bảo hiểm",
    "Đối tượng": work.at(insurerRow, "Đối tượng"),
    "Ngày (phiếu mới)": day,
    "Số tiền (phiếu mới)": 500_000,
    "Phương thức (phiếu mới)": "Chuyển khoản",
    "Mã sao kê": WARN_CODE,
  });
  await wb.xlsx.writeFile(FILLED);
  const counted = await recalculated(
    FILLED,
    `${SHOTS}doi-soat-pdv-e2e-tinh-lai.xlsx`,
  );
  if (counted) {
    const result = workSheet(counted);
    flow.check(
      "A",
      "Điền xong thì công thức tự tính: khoản của khách còn lại 0, hàng báo sẽ tạo phiếu thu",
      Number(result.at(customerRow, "Còn lại")) === 0 &&
        /phiếu thu/i.test(String(result.at(customerRow, "Khi tải lên"))),
      `${result.at(customerRow, "Còn lại")} | ${result.at(customerRow, "Kết luận")} | ${result.at(customerRow, "Khi tải lên")}`,
    );
  } else console.log("SKIP công thức: máy không có LibreOffice");
  const excel = await session.browser.newPage({
    viewport: { width: 900, height: 330 },
    deviceScaleFactor: 2,
  });
  const lines = [customerRow, insurerRow, spareRow];
  const picture = async (headers, actions) => {
    await excel.setContent(workSheetHtml(counted ?? wb, wb, lines, headers));
    const cell = (n, h) => excel.locator(`[data-cell="${n}:${h}"]`);
    await flow.shot(
      excel,
      "A",
      "fill",
      actions.map(([n, h, text]) => [cell(n, h), text]),
      { show: [excel.locator("table")] },
    );
  };
  await picture(
    [
      "Hạng mục",
      "Đối tượng",
      "Phải thu / phải trả",
      "Ngày (phiếu mới)",
      "Số tiền (phiếu mới)",
      "Phương thức (phiếu mới)",
    ],
    [
      [customerRow, "Ngày (phiếu mới)", "Điền ngày thu"],
      [customerRow, "Số tiền (phiếu mới)", "Điền số tiền"],
      [customerRow, "Phương thức (phiếu mới)", "Chọn phương thức"],
    ],
  );
  await picture(
    [
      "Hạng mục",
      "Mã sao kê",
      "Mã hóa đơn",
      "Còn lại",
      "Kết luận",
      "Khi tải lên",
    ],
    [
      [customerRow, "Mã sao kê", "Chọn mã sao kê"],
      [customerRow, "Mã hóa đơn", "Chọn mã hóa đơn"],
    ],
  );
  await excel.close();

  // ---------- A. Tải lên, xem trước ----------
  const drop = page.getByText(/Kéo thả file/).first();
  await flow.shot(page, "A", "preview", [[drop, "Chọn file đã điền"]]);
  const res = await upload(page);
  const rows = review(page).getByTestId(
    `reconciliation-review-rows-${record.id}`,
  );
  await rows.waitFor();
  const warnRow = rows.locator("tr", { hasText: WARN_CODE }).first();
  await warnRow.waitFor();
  const apply = review(page).getByRole("button", { name: "Áp dụng 2 dòng" });
  await apply.waitFor();
  const before = await receivable("CUSTOMER");
  flow.check(
    "A",
    "Tải lên: xem trước tự mở, có Tạo mới và Gắn chứng từ, chưa ghi gì",
    res.ok() &&
      (await rows.getByText("Tạo mới").count()) > 0 &&
      (await rows.getByText("Gắn chứng từ").count()) > 0 &&
      before.outstanding === due.customer,
    `${res.status()} còn nợ ${before.outstanding}`,
  );
  flow.check(
    "A",
    "Hàng có mã sao kê sai là cảnh báo và không được chọn sẵn",
    (await warnRow.getByText("Cảnh báo").first().isVisible()) &&
      !(await warnRow.getByRole("checkbox").first().isChecked()),
  );
  const header = (await rows.locator("thead").first().innerText()).replace(
    /\s+/g,
    " ",
  );
  flow.check(
    "A",
    "Bảng xem trước có cột Hạng mục và Phải thu / phải trả",
    /Hạng mục/i.test(header) && /Phải thu \/ phải trả/i.test(header),
    header,
  );
  await flow.shot(page, "A", "preview", [
    [
      warnRow.getByText("Cảnh báo").first(),
      "Bấm hàng có cảnh báo để xem lý do",
    ],
  ]);
  await warnRow.getByText("Cảnh báo").first().click();
  const detail = review(page).getByTestId("reconciliation-review-row-detail");
  await detail.waitFor();
  const hint = (await detail.innerText()).replace(/\s+/g, " ");
  flow.check(
    "A",
    "Cột phải ghi lý do, cách sửa và sheet Đối soát",
    /không tồn tại/.test(hint) && /Gợi ý/.test(hint) && /Đối soát/.test(hint),
    hint.slice(0, 150),
  );
  await flow.shot(page, "A", "preview", [[apply, "Bấm Áp dụng 2 dòng"]], {
    show: [detail],
    maxWidth: 1440,
  });

  // ---------- Điện thoại (lô riêng, lô chờ trước tự bỏ) ----------
  const phone = await newSharpPage(session.browser, session.page, {
    width: 390,
    height: 844,
  });
  await (await openFromCase(phone)).click();
  await upload(phone);
  await review(phone).getByRole("button", { name: "Áp dụng 2 dòng" }).waitFor();
  flow.check(
    "A",
    "Điện thoại 390px: xem trước dùng được, không tràn ngang",
    await phone.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
  );
  await phone.screenshot({ path: `${SHOTS}doi-soat-pdv-390.png` });
  await phone.close();

  // ---------- A. Áp dụng ----------
  await closeReview();
  await upload(page);
  await apply.click();
  await page.getByText("Áp dụng file đối soát").first().waitFor();
  const applying = posted(page, "/apply");
  await page.getByRole("button", { name: /^Xác nhận$/ }).click();
  const applied = await applying;
  const customer = await receivable("CUSTOMER");
  const insurer = await receivable("INSURER");
  flow.check(
    "A",
    "Áp dụng: một phiếu thu trừ hết khoản của khách, khoản bảo hiểm giữ nguyên nợ",
    applied.ok() &&
      customer.outstanding === 0 &&
      customer.vouchers.length === 1 &&
      insurer.outstanding === due.insurer &&
      insurer.vouchers.length === 0,
    `${applied.status()} khách còn ${customer.outstanding}, bảo hiểm còn ${insurer.outstanding}`,
  );
  flow.check(
    "A",
    "Phiếu thu gắn đúng sao kê, mỗi khoản cấn đúng hóa đơn của mình",
    JSON.stringify(customer.vouchers).includes(statementCode) &&
      JSON.stringify(customer.invoices).includes(forCustomer.no) &&
      JSON.stringify(insurer.invoices).includes(forInsurer.no),
    JSON.stringify(customer.vouchers).slice(0, 150),
  );

  // ---------- A. Lịch sử ----------
  await tab("Lịch sử").click();
  const done = historyRow("Đã áp dụng");
  await done.waitFor();
  flow.check(
    "A",
    "Lịch sử ghi số thay đổi đã áp trên tổng số, lô tải lên trước đó là Đã bỏ",
    (await done.getByText("3/4").count()) > 0 &&
      (await page.locator("tbody tr", { hasText: "Đã bỏ" }).count()) >= 2,
    (await done.innerText()).replace(/\s+/g, " "),
  );
  const menu = done.getByRole("button").last();
  await flow.shot(
    page,
    "A",
    "history",
    [
      [tab("Lịch sử"), "Chọn tab Lịch sử"],
      [menu, "Mở menu của lô để tải file kết quả"],
    ],
    { hover: done },
  );
  await menu.click();
  const resultFile = page.waitForEvent("download", { timeout: 60000 });
  await page.getByText("Tải file kết quả", { exact: true }).last().click();
  const resultPath = `${SHOTS}doi-soat-pdv-e2e-ket-qua.xlsx`;
  await (await resultFile).saveAs(resultPath);
  const outcome = workSheet(await readBook(resultPath));
  flow.check(
    "A",
    "File kết quả ghi Đã áp dụng và Bỏ qua đúng hàng ở sheet Đối soát",
    /Đã áp dụng/.test(outcome.at(customerRow, "Kết quả")) &&
      /Bỏ qua/.test(outcome.at(spareRow, "Kết quả")),
    `${outcome.at(customerRow, "Kết quả")} | ${outcome.at(spareRow, "Kết quả")}`,
  );

  // ---------- B. Hoàn tác, bỏ lô ----------
  await menu.click();
  const undo = page.getByText("Hoàn tác", { exact: true }).last();
  await flow.shot(page, "B", "revert", [
    [undo, "Mở menu của lô, chọn Hoàn tác"],
  ]);
  await undo.click();
  await page.getByText("Hoàn tác lô đối soát").waitFor();
  const confirm = page
    .getByRole("button", { name: "Hoàn tác", exact: true })
    .last();
  await flow.shot(page, "B", "revert", [[confirm, "Bấm Hoàn tác để xác nhận"]]);
  const reverting = posted(page, "/revert");
  await confirm.click();
  const reverted = await reverting;
  const after = await receivable("CUSTOMER");
  const afterInsurer = await receivable("INSURER");
  flow.check(
    "B",
    "Hoàn tác: công nợ về như cũ, gỡ hết hóa đơn",
    reverted.ok() &&
      after.outstanding === due.customer &&
      !after.invoices.length &&
      !afterInsurer.invoices.length,
    `${reverted.status()} còn nợ ${after.outstanding}`,
  );
  await tab("Đối soát").click();
  await upload(page);
  await closeReview();
  await tab("Lịch sử").click();
  const waiting = historyRow("Chưa áp dụng");
  await waiting.waitFor();
  await waiting.getByRole("button").last().click();
  const drop2 = page.getByText("Bỏ lô", { exact: true }).last();
  await flow.shot(page, "B", "discard", [
    [drop2, "Mở menu của lô, chọn Bỏ lô"],
  ]);
  await drop2.click();
  const discarding = posted(page, "/discard");
  await page.getByRole("button", { name: "Bỏ lô", exact: true }).last().click();
  const discarded = await discarding;
  await waiting.waitFor({ state: "detached", timeout: 15000 });
  flow.check("B", "Bỏ lô chưa áp: không còn lô Chưa áp dụng", discarded.ok());

  // ---------- C. Theo kỳ ----------
  const cashMenu = () =>
    page
      .getByTestId("garage-cashflow-create-menu")
      .or(page.getByTestId("garage-cashflow-actions-menu"))
      .first();
  const entries = [
    [
      "tab Tổng quan của Phiếu dịch vụ",
      "/cases-garage?tab=overview",
      () => page.getByTestId("cases-garage-overview-actions-menu"),
    ],
    [
      "tab Phiếu dịch vụ",
      "/cases-garage?tab=cases",
      () =>
        page
          .locator('[data-toolbar-slot="cases"]')
          .getByRole("button", {
            name: /^(Thao tác khác|More actions|Thao tác)$/,
          })
          .first(),
    ],
    [
      "tab Tổng quan của Thu chi & công nợ",
      "/cashflow-garage?tab=overview",
      cashMenu,
    ],
    ["tab Thu chi", "/cashflow-garage?tab=vouchers", cashMenu],
  ];
  for (const [name, url, trigger] of entries) {
    await page.goto(`${WEB}${url}`, { waitUntil: "domcontentloaded" });
    await trigger().click();
    const item = page
      .getByRole("menuitem", { name: BUTTON, exact: true })
      .or(page.getByText(BUTTON, { exact: true }))
      .last();
    await item.waitFor();
    const last = name === "tab Thu chi";
    if (last) {
      await page.addStyleTag({
        content: "main { filter: blur(7px) !important; }",
      });
      await flow.shot(page, "C", "open", [[item, `Mở menu, chọn ${BUTTON}`]]);
    }
    await item.click();
    await page.getByText("Đối soát phiếu dịch vụ").first().waitFor();
    flow.check(
      "C",
      `Mở được từ ${name}, có ô chọn kỳ`,
      (await page.getByText(/\d{2}\/\d{2}\/\d{4} đến \d{2}/).count()) > 0,
    );
    if (last)
      await flow.shot(page, "C", "open", [
        [
          page.getByText(/\d{2}\/\d{2}\/\d{4} đến \d{2}/).last(),
          "Chọn kỳ rồi tải file",
        ],
      ]);
  }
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
console.log(`INFO phiếu thử ${record?.caseCode ?? "(chưa tạo)"} tag ${tag}`);
process.exit(await flow.finish());
