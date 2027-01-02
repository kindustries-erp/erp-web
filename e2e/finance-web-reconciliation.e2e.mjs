// E2E đối soát dòng tiền với hóa đơn trên trang web (KINDU-7152). CÓ GHI DB (chỉ dev/demo): tự tạo bốn dòng sổ quỹ, bốn
// hóa đơn và một phiếu dịch vụ; điền trên trang, ghi, hoàn tác. Cuối lượt fixture dọn hết.
// Trả về e2e/.artifacts/doi-soat-sao-ke-hoa-don/index.html (lời: finance-web-reconciliation.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
// Chạy: bun run e2e:finance-web-reconciliation
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { FLOWS } from "./finance-web-reconciliation.flows.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import {
  openSettlementFixture,
  SETTLEMENT,
  vnd,
} from "./garage-settlement-fixture.mjs";
import {
  compareWithCsv,
  errorCells,
  excelLook,
  keyboardTour,
  readSheet,
  recalculated,
} from "./reconciliation-workbook.mjs";
import { compareLatestTwo, viewBatch } from "./reconciliation-history.mjs";
import { csvRows, downloader } from "./spreadsheet-download.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "doi-soat-sao-ke-hoa-don",
  title: "Đối soát sao kê và hóa đơn",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const admin = "ai-test-admin@example.com";
const RECON = "/api/v2/netoff-flow-finance/reconciliation";
const fixture = await openSettlementFixture(
  "finance-web-reconciliation",
  admin,
);
const { tag, today, send, createInvoice, importStatements } = fixture;
const other = apiCall(await apiLogin("ai-test-tao@example.com"));
const call = apiCall(await apiLogin(admin));
const session = await openBrowser({ email: admin });
const errors = [];
const month = { from: `${today.slice(0, 7)}-01` };
month.to = new Date(
  Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0),
)
  .toISOString()
  .slice(0, 10);
let page;
let sheet;
let mine;
let applied = null;

const openSession = () =>
  send("POST", `${RECON}/web-sessions`, {
    sourceType: "CASH",
    dateFrom: month.from,
    dateTo: month.to,
  });
/** Số liệu mới nhất của phiên, nháp để trống. */
async function freshSession() {
  let view = await openSession();
  const path = `${RECON}/web-sessions/${view.id}`;
  if (view.draft.length) {
    const { version } = await send("PUT", `${path}/draft`, {
      version: view.version,
      rows: [],
    });
    view = { ...view, version };
  }
  return send("POST", `${path}/refresh`, { version: view.version });
}
const responded = (target, method, part) =>
  target.waitForResponse(
    (r) =>
      r.request().method() === method &&
      new URL(r.url()).pathname.includes(part),
    { timeout: 60000 },
  );
const cell = (row, key) =>
  sheet.locator(`td[data-row="${row}"][data-key="${key}"]`);
const textOf = async (row, key) =>
  (await cell(row, key).innerText()).replace(/\s+/g, " ").trim();
/** Chờ ô đổi sang chữ mong muốn. */
async function shows(row, key, wanted) {
  for (let i = 0; i < 40; i++) {
    if ((await textOf(row, key)).includes(wanted)) return true;
    await sheet.waitForTimeout(100);
  }
  return false;
}
/** Cuộn ngang để ô không nằm dưới các cột ghim, rồi mới chụp. */
const reveal = (target) =>
  target.evaluate((el) => {
    const grid = el.closest('[data-testid="reconciliation-sheet-grid"]');
    const pinned = [...el.parentElement.cells]
      .filter((c) => getComputedStyle(c).position === "sticky")
      .at(-1);
    const gap =
      el.getBoundingClientRect().left - pinned.getBoundingClientRect().right;
    if (el !== pinned) grid.scrollLeft += gap - 4;
  });
const popup = () => sheet.locator("[data-radix-popper-content-wrapper]").last();
async function pick(row, key, search, hold) {
  await cell(row, key).dblclick();
  await popup().getByPlaceholder(/^Tìm/).fill(search);
  const option = popup().getByRole("option").first();
  await option.waitFor();
  if (hold) await hold(option);
  await option.click();
}
async function type(row, key, value) {
  await cell(row, key).click();
  await sheet.keyboard.type(value);
  await sheet.keyboard.press("Enter");
}
const tab = (name) => sheet.getByRole("tab", { name, exact: true });
const search = (text) => sheet.getByLabel("Tìm kiếm...").fill(text);
/** Trang phía sau ngăn là dữ liệu thật: làm mờ. */
const blurMain = (target) =>
  target.addStyleTag({ content: "main { filter: blur(7px) !important; }" });
/** Mạng máy chạy thử đổi giữa chừng thì tab mới trắng: tải lại một lần. */
async function loaded(target) {
  target.setDefaultTimeout(25000);
  target.on("pageerror", (e) => errors.push(e.message));
  await target.setViewportSize({ width: 1440, height: 900 });
  const grid = target.getByTestId("reconciliation-sheet-grid");
  await grid.waitFor({ timeout: 40000 }).catch(async () => {
    console.log("INFO tab mới chưa hiện, tải lại một lần");
    await target.reload();
    await grid.waitFor({ timeout: 40000 });
  });
}

try {
  // ---------- Dữ liệu ----------
  const record = await fixture.createCase();
  const debt = (await fixture.stateOf(record.id)).lines.find(
    (l) => l.direction === "RECEIVABLE" && l.partyType === "CUSTOMER",
  );
  const buyer = `Khách thử ${tag}`;
  const first = await createInvoice(3_000_000, buyer);
  const second = await createInvoice(2_000_000, buyer);
  const named = await createInvoice(1_234_000, buyer);
  const garage = await createInvoice(debt.originalAmount, buyer);
  await importStatements([
    [5_000_000, "KHACH THU A", `CK mua hang ${tag}`],
    [1_234_000, "KHACH THU B", `Thanh toan HD ${named.no} ${tag}`],
    [777_000, "KHACH THU C", `Khoan khac ${tag}`],
    [debt.originalAmount, "KHACH THU D"],
  ]);
  mine = await freshSession();
  const sourceOf = (amount, text) =>
    mine.sources.find(
      (s) => s.amount === amount && s.description.includes(text),
    );
  const split = sourceOf(5_000_000, tag);
  const exact = sourceOf(1_234_000, tag);
  const misc = sourceOf(777_000, tag);
  const locked = sourceOf(debt.originalAmount, `TT sua xe ${tag}`);
  await send("POST", `${SETTLEMENT}/settle`, {
    debtId: debt.debtId,
    payment: {
      kind: "STATEMENT",
      statementId: locked.id,
      amount: debt.originalAmount,
    },
    invoices: [{ invoiceId: garage.id, amount: debt.originalAmount }],
  });
  mine = await freshSession();
  const S = `${RECON}/web-sessions/${mine.id}`;
  const pair = mine.pairs.find((p) => p.sourceId === locked.id);
  flow.check(
    "A",
    "Cặp do phiếu garage tạo được đánh dấu kèm mã phiếu",
    pair?.garage?.caseCode === record.caseCode,
    JSON.stringify(pair ?? null),
  );
  const tried = await send("PUT", `${S}/draft`, {
    version: mine.version,
    rows: [
      {
        id: `link:${locked.id}:${garage.id}`,
        kind: "LINK",
        sourceId: locked.id,
        invoiceId: garage.id,
        amount: 0,
      },
    ],
  });
  const refused = await send("POST", `${S}/preview`, {
    version: tried.version,
  });
  flow.check(
    "A",
    "Gọi thẳng máy chủ để gỡ cặp của phiếu garage cũng bị chặn",
    refused.errors.length === 1 && !refused.changes.length,
    refused.errors[0]?.message,
  );
  const stranger = await other("GET", S);
  flow.check(
    "A",
    "Người khác không mở được nháp của mình",
    [403, 404].includes(stranger.status),
    String(stranger.status),
  );
  mine = await freshSession();

  // ---------- A. Mở ----------
  page = await newSharpPage(session.browser, session.page, {
    width: 1440,
    height: 900,
  });
  page.setDefaultTimeout(25000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${WEB}/cashflow-management?tab=cash`, {
    waitUntil: "domcontentloaded",
  });
  await blurMain(page);
  await page.getByTestId("cashflow-actions-menu").click();
  await page.getByText("Đối soát với hóa đơn", { exact: true }).last().click();
  const thisMonth = page
    .getByRole("dialog")
    .getByRole("button", { name: /^Tháng này/ });
  await thisMonth.waitFor();
  await page.getByText("Lịch sử ghi").waitFor();
  flow.check(
    "A",
    "Ngăn đối soát có chọn kỳ, đang dở, lịch sử; không còn tải hay nạp file",
    (await page.locator("input[type=file]").count()) === 0 &&
      (await page.getByText(/Tải file Excel/).count()) === 0,
  );
  await page.waitForTimeout(600);
  await flow.shot(
    page,
    "A",
    "open",
    [[thisMonth, "Bấm một kỳ là mở trang đối soát"]],
    { show: [page.getByRole("dialog")], maxWidth: 1440 },
  );
  const opening = page.context().waitForEvent("page");
  await thisMonth.click();
  sheet = await opening;
  await loaded(sheet);
  const url = new URL(sheet.url()).search;
  const tabs = (await sheet.getByRole("tab").allInnerTexts()).join();
  flow.check(
    "A",
    "Mở đúng sổ quỹ, đúng tháng, đủ năm sheet",
    url.includes("source=CASH") &&
      url.includes(`from=${month.from}`) &&
      tabs === "Theo sổ quỹ,Theo hóa đơn,Hóa đơn ra,Hóa đơn vào,Sổ quỹ",
    `${url} ${tabs}`,
  );
  const stuck = await keyboardTour(sheet);
  flow.check(
    "A",
    "Chưa bấm ô nào: mũi tên chạy ở cả năm sheet, Alt+↑/↓ đổi sheet, gõ tìm kiếm không bị giành phím",
    stuck.length === 0,
    stuck.join("; "),
  );
  // Chỉ còn dòng thử, không để lộ dòng thật của sổ quỹ.
  await search(tag);
  const A = `statement:${split.id}`;
  const B = `statement:${exact.id}`;
  const C = `statement:${misc.id}`;
  const D = `statement:${locked.id}`;
  await cell(A, "verdict").waitFor();

  // ---------- A. Biết điền ở đâu ----------
  const zones = await sheet.locator("th[data-zone]").allInnerTexts();
  const legend = (await sheet.getByRole("note").innerText()).replace(
    /\s+/g,
    " ",
  );
  const locks = await cell(A, "amount").getAttribute("title");
  const guide = sheet.getByRole("button", { name: "Hướng dẫn", exact: true });
  await flow.shot(sheet, "A", "where", [
    [sheet.locator('th[data-zone="fill"]'), "Các cột điền nằm liền nhau ở đây"],
    [sheet.getByRole("note"), "Màu nào là ô điền được"],
    [guide, "Bấm Hướng dẫn để xem từng cột"],
  ]);
  await guide.click();
  const help = sheet.getByRole("dialog");
  await help.waitFor();
  await sheet.waitForTimeout(400);
  const helpText = await help.innerText();
  await flow.shot(sheet, "A", "where", [], { show: [help], maxWidth: 1440 });
  await sheet.keyboard.press("Escape");
  await help.waitFor({ state: "hidden" });
  flow.check(
    "A",
    "Có dải khu vực, dòng chú thích màu, lý do ở ô khóa và bảng hướng dẫn cách ghép",
    zones.join().includes("ĐIỀN Ở ĐÂY") &&
      zones.at(-1).includes("Tự tính") &&
      legend.includes("Điền được") &&
      legend.includes("Phiếu garage giữ") &&
      (locks ?? "").includes("Chọn chứng từ trước") &&
      [
        "Một khoản tiền trả nhiều hóa đơn",
        "Một hóa đơn trả bằng nhiều khoản tiền",
      ].every((title) => helpText.includes(title)),
    `${zones.join(" | ")} / ${legend} / ${locks}`,
  );
  const noteHeads = (await sheet.locator("thead").innerText()).match(
    /Ghi chú[^\n]*/g,
  );
  flow.check(
    "A",
    "Chỉ còn một cột Ghi chú",
    noteHeads?.length === 1,
    (noteHeads ?? []).join(", "),
  );

  // ---------- A. Gợi ý ----------
  const code = (invoice) => `K26TST-${invoice.no}`;
  const hint = await textOf(B, "invoice");
  const accept = sheet.getByRole("button", {
    name: `Nhận ${code(named)}`,
    exact: true,
  });
  await flow.shot(sheet, "A", "suggest", [
    [cell(B, "invoice"), "Rê chuột vào mã mờ để xem lý do gợi ý"],
    [accept, "Bấm dấu tích để nhận"],
  ]);
  await accept.click();
  flow.check(
    "A",
    "Nội dung ghi số hóa đơn, đúng số tiền: gợi ý chắc, nhận là Khớp đủ",
    hint.includes("chắc") &&
      (await shows(B, "verdict", "Khớp đủ")) &&
      (await textOf(B, "amount")) === "1.234.000",
    hint,
  );

  // ---------- A. Một khoản hai hóa đơn ----------
  await pick(A, "invoice", first.no, (option) =>
    flow.shot(sheet, "A", "split", [
      [cell(A, "invoice"), "Bấm đúp ô Hóa đơn"],
      [option, "Tìm theo mã, tên, số tiền rồi chọn"],
    ]),
  );
  flow.check(
    "A",
    "Chọn hóa đơn 3.000.000 cho khoản 5.000.000: còn lại 2.000.000, Còn thiếu",
    (await shows(A, "verdict", "Còn thiếu")) &&
      (await textOf(A, "amount")) === "3.000.000" &&
      (await textOf(A, "left")) === "2.000.000",
  );
  await type(A, "amount", "4000000");
  const warned = await sheet
    .getByText("Vượt số còn lại, tối đa 3.000.000")
    .first()
    .waitFor()
    .then(
      () => true,
      () => false,
    );
  flow.check(
    "A",
    "Gõ 4.000.000 cho hóa đơn 3.000.000: trang báo tối đa và giữ số cũ",
    warned && (await textOf(A, "amount")) === "3.000.000",
  );
  const add = cell(A, "invoice").getByRole("button", {
    name: "Thêm hóa đơn, còn 2.000.000",
  });
  await flow.shot(sheet, "A", "split", [
    [add, "Bấm + để thêm hóa đơn cho cùng khoản tiền"],
  ]);
  await add.click();
  await pick(`${A}:+`, "invoice", second.no);
  flow.check(
    "A",
    "Thêm hóa đơn 2.000.000: khoản tiền thành Khớp đủ",
    (await shows(A, "verdict", "Khớp đủ")) && (await textOf(A, "left")) === "0",
  );
  const full = cell(A, "invoice").getByRole("button", {
    name: /^Đã dùng hết tiền/,
  });
  // Thẻ thông tin của hàng dưới che hàng trên: lên một hàng thì thẻ chuyển xuống dưới.
  await sheet.keyboard.press("ArrowUp");
  // `aria-disabled` vẫn bấm được, nhưng Playwright coi là nút tắt.
  await full.click({ force: true });
  flow.check(
    "A",
    "Hết tiền: dấu + mờ, bấm vào thì nhắc giảm Số tiền cấn, không thêm hàng",
    (await full.getAttribute("aria-disabled")) === "true" &&
      (await sheet
        .getByText("Giảm Số tiền cấn để thêm hóa đơn khác")
        .first()
        .isVisible()) &&
      (await cell(`${A}:+`, "invoice").count()) === 0,
  );
  await reveal(cell(A, "verdict"));
  await flow.shot(sheet, "A", "split", [
    [cell(A, "verdict"), "Hết tiền thì hàng báo Khớp đủ"],
  ]);

  // ---------- A. Sheet kia ----------
  await tab("Theo hóa đơn").click();
  const I = (invoice) => `invoice:${invoice.id}`;
  await cell(I(first), "verdict").waitFor();
  flow.check(
    "A",
    "Sheet Theo hóa đơn: cả hai hóa đơn đã có tiền, không phải điền lại",
    (await shows(I(first), "verdict", "Khớp đủ")) &&
      (await shows(I(second), "verdict", "Khớp đủ")) &&
      (await textOf(I(second), "statement")).includes(split.code),
  );
  await flow.shot(sheet, "A", "draft", [
    [tab("Theo hóa đơn"), "Chuyển sheet để xem phía hóa đơn"],
  ]);
  // ---------- A. Mục đích, ghi chú của hóa đơn ----------
  await reveal(cell(I(first), "purpose"));
  await cell(I(first), "purpose").dblclick();
  const saleOptions = await popup().getByRole("option").allInnerTexts();
  const goods = popup()
    .getByRole("option", { name: /^5111 - .*hàng/i })
    .first();
  const goodsLabel = (await goods.innerText()).split("\n")[0].trim();
  await flow.shot(sheet, "A", "purpose", [
    [goods, "Chọn mục đích, tài khoản đứng trước tên"],
  ]);
  await goods.click();
  const invoiceNote = `HD ${tag}`;
  await reveal(cell(I(first), "note"));
  await type(I(first), "note", invoiceNote);
  const accounts = saleOptions
    .map((text) => text.match(/^(\d+) - /)?.[1])
    .filter(Boolean);
  flow.check(
    "A",
    "Mục đích hóa đơn bán: tài khoản đứng trước, xếp theo tài khoản; chọn xong Phân loại tự ra Doanh thu",
    accounts.length >= 3 &&
      accounts.join() === [...accounts].sort().join() &&
      accounts.every((a) => /^[57]/.test(a)) &&
      (await shows(I(first), "classification", "Doanh thu")),
    saleOptions.join(" | ").replace(/\s+/g, " "),
  );
  await tab("Theo sổ quỹ").click();

  // ---------- D. Công thức ngay trên trang ----------
  const bar = sheet.getByRole("textbox", { name: "Nội dung ô" });
  await reveal(cell(A, "left"));
  await cell(A, "left").click();
  const leftFormula = await bar.inputValue();
  await flow.shot(sheet, "D", "formula", [
    [cell(A, "left"), "Bấm ô tự tính"],
    [bar, "Thanh nhập hiện công thức, số kết quả ở cuối thanh"],
  ]);
  await cell(A, "verdict").click();
  const verdictFormula = await bar.inputValue();
  const totalCell = sheet.locator("thead tr").last().locator("[title]").first();
  await totalCell.hover();
  await sheet.waitForTimeout(200);
  const totalTitle = await totalCell.getAttribute("title");
  flow.check(
    "D",
    "Đứng ở Còn lại, Kết luận: thanh nhập hiện công thức; rê chuột hàng tổng thấy công thức cộng",
    /^=.*SUM\(/.test(leftFormula) &&
      verdictFormula.startsWith("=IF(") &&
      (await bar.getAttribute("readonly")) !== null &&
      /=SUM(IFS)?\(/.test(totalTitle ?? ""),
    `${leftFormula} | ${verdictFormula} | ${totalTitle}`,
  );

  // ---------- D. Bảng tính, Excel có công thức, đang lọc ----------
  const head = sheet.getByRole("button", {
    name: "Lọc cột Kết luận",
    exact: true,
  });
  await head.click();
  await popup().getByRole("checkbox", { name: "Khớp đủ", exact: true }).check();
  await popup().getByRole("button", { name: "Áp dụng" }).click();
  await cell(C, "verdict").waitFor({ state: "detached" });
  const copying = responded(sheet, "POST", "/spreadsheet-personal");
  const workbookTab = sheet.context().waitForEvent("page");
  const toWorkbook = sheet.getByRole("button", { name: "Mở thành bảng tính" });
  await flow.shot(sheet, "D", "copy", [
    [head, "Đang lọc Kết luận"],
    [toWorkbook, "Bấm Mở thành bảng tính"],
  ]);
  await toWorkbook.click();
  const began = Date.now();
  await sheet.getByRole("button", { name: "Tạo bảng tính" }).click();
  const workbookId = (await (await copying).json()).id;
  const took = Date.now() - began;
  const workbook = await workbookTab;
  workbook.setDefaultTimeout(25000);
  await workbook.setViewportSize({ width: 1440, height: 900 });
  const stored = await send(
    "GET",
    `/api/v2/spreadsheet-personal/${workbookId}`,
  );
  const sheets = stored.sheets.map(readSheet);
  const mainRow = sheets[0].find("Mã", split.code);
  const copyHeader = stored.sheets[0].filterRow;
  flow.check(
    "A",
    "Mở thành bảng tính: năm sheet có công thức, Còn lại và Kết luận là công thức, không ô nào lệch trang",
    sheets.length === 5 &&
      sheets.every((s) => s.formulas > 0 && s.held === 0) &&
      sheets[0].raw(mainRow, "Còn lại").startsWith("=") &&
      sheets[0].raw(mainRow, "Kết luận").startsWith("="),
    `${took} ms, ${sheets[0].rows.length} hàng (hiện ${sheets[0].shown.length}), ô giữ số ${sheets.map((s) => s.held).join(", ")}`,
  );
  const miscRow = sheets[0].find("Mã", misc.code);
  const miscCell = workbook.locator(
    `[data-cell="${sheets[0].ref(miscRow, "Mã")}"]`,
  );
  const splitCell = workbook.locator(
    `[data-cell="${sheets[0].ref(mainRow, "Mã")}"]`,
  );
  const filterHead = workbook.locator(
    `[data-cell="${sheets[0].ref(copyHeader, "Kết luận")}"]`,
  );
  // Trước khi tải xong trang hiện bảng trống có sẵn ô cùng địa chỉ: chờ tới khi có mã.
  await splitCell.filter({ hasText: split.code }).waitFor();
  const hiddenFirst = (await miscCell.count()) === 0;
  await filterHead.scrollIntoViewIfNeeded();
  await flow.shot(workbook, "D", "copy", [
    [filterHead.getByRole("button").last(), "Nút lọc còn nguyên điều kiện"],
  ]);
  await filterHead.getByRole("button").last().click();
  await workbook.getByRole("button", { name: "Bỏ lọc cột này" }).click();
  const back1 = await miscCell.waitFor().then(
    () => true,
    () => false,
  );
  flow.check(
    "D",
    "Bảng mới giữ điều kiện lọc Kết luận, cố định, màu và hướng dẫn ở tên cột; bỏ lọc thì hàng hiện lại",
    sheets[0].filters["Kết luận"]?.join() === "Khớp đủ" &&
      hiddenFirst &&
      back1 &&
      stored.sheets[0].freezeRow > 0 &&
      stored.sheets[0].freezeCol > 0 &&
      Object.values(stored.sheets[0].cells).some(
        (c) => c.note && c.style?.bg === "#fef3c7",
      ),
    `${JSON.stringify(sheets[0].filters)} ẩn trước ${hiddenFirst}, hiện lại ${back1}`,
  );
  await workbook.close({ runBeforeUnload: false });
  for (const path of [workbookId, `${workbookId}/permanent`])
    await call("DELETE", `/api/v2/spreadsheet-personal/${path}`);
  const files = downloader(sheet);
  await files.open("CSV");
  const csv = csvRows((await files.save()).path);
  await files.open("Excel");
  const excelPath = (await files.save()).path;
  const look = excelLook(excelPath);
  const book = recalculated(excelPath);
  const off = [
    ...errorCells(book),
    ...compareWithCsv(book.Sheets[book.SheetNames[0]], csv, 2),
  ];
  flow.check(
    "A",
    "Tải Excel rồi tính lại từ công thức: không ô lỗi, từng ô bằng số trên trang",
    off.length === 0,
    off.slice(0, 5).join("; "),
  );

  flow.check(
    "D",
    "File Excel giữ điều kiện lọc và hàng, cột cố định",
    look.filterColumns === 1 && look.frozen,
    JSON.stringify(look),
  );
  await sheet
    .getByRole("group", { name: "Điều kiện đang lọc" })
    .getByRole("button", { name: /Kết luận/ })
    .first()
    .click();
  await cell(C, "verdict").waitFor();

  // ---------- A. Cặp khóa ----------
  const lockedCell = cell(D, "invoice");
  const chip = lockedCell.getByRole("button");
  const garageTab = page.context().waitForEvent("page");
  const held = await textOf(D, "invoice");
  const closed = await lockedCell.getAttribute("data-editable");
  await chip.click();
  const garagePage = await garageTab;
  flow.check(
    "A",
    "Cặp của phiếu garage: khóa, ghi mã phiếu, bấm thì mở đối soát garage",
    closed === null &&
      held.includes(record.caseCode) &&
      garagePage.url().includes(`caseId=${record.id}`),
    `${held} ${garagePage.url()}`,
  );
  await garagePage.close();

  // ---------- A. Không cần hóa đơn ----------
  const purpose = mine.purposes.find(
    (p) => p.noInvoice && p.directions.includes("IN"),
  );
  await reveal(cell(C, "purpose"));
  await cell(C, "purpose").dblclick();
  const inOptions = await popup().getByRole("option").allInnerTexts();
  await sheet.keyboard.press("Escape");
  const codes = inOptions.map((t) => t.match(/^(\d+) - /)?.[1] ?? "~");
  flow.check(
    "A",
    "Mục đích dòng tiền xếp theo tài khoản, mục chưa khai tài khoản nằm cuối",
    codes.filter((c) => c !== "~").length >= 5 &&
      codes.join() === [...codes].sort().join() &&
      inOptions.every((t) => /^\d+ - |chưa khai tài khoản/.test(t)),
    inOptions.join(" | ").replace(/\s+/g, " "),
  );
  await pick(C, "purpose", purpose.label, (option) =>
    flow.shot(sheet, "A", "exempt", [[option, "Chọn mục đích"]]),
  );
  const note = `E2E ${tag}`;
  await reveal(cell(C, "note"));
  await type(C, "note", note);
  flow.check(
    "A",
    "Mục đích không cần hóa đơn: kết luận đổi theo",
    await shows(C, "verdict", "Không cần hóa đơn"),
    purpose.label,
  );
  await sheet.getByText(/^Đã lưu nháp/).waitFor();
  await sheet.reload();
  await sheet.getByTestId("reconciliation-sheet-grid").waitFor();
  await search(tag);
  const check = sheet.getByRole("button", { name: "Kiểm tra (7)" });
  await check.waitFor();
  flow.check(
    "A",
    "Tải lại trang: bảy ô đã điền vẫn còn",
    await shows(A, "verdict", "Khớp đủ"),
  );

  // ---------- A. Ghi ----------
  await flow.shot(sheet, "A", "check", [[check, "Bấm Kiểm tra"]]);
  await check.click();
  const write = sheet.getByRole("button", { name: "Ghi 7 thay đổi" });
  await write.waitFor();
  await sheet.waitForTimeout(500);
  await flow.shot(sheet, "A", "check", [
    [write, "Xem lại từng dòng rồi bấm Ghi"],
  ]);
  await write.click();
  const confirm = sheet.getByRole("button", { name: /^Xác nhận$/ }).last();
  await confirm.waitFor();
  await flow.shot(sheet, "A", "write", [[confirm, "Bấm Xác nhận"]]);
  const applying = responded(sheet, "POST", "/apply");
  await confirm.click();
  const wrote = await applying;
  applied = new URL(wrote.url()).pathname.split("/").at(-2);
  await sheet.getByRole("button", { name: "Kiểm tra (0)" }).waitFor();
  const pairsOf = (view, id) => view.pairs.filter((p) => p.sourceId === id);
  let now = await openSession();
  const miscNow = now.sources.find((s) => s.id === misc.id);
  flow.check(
    "A",
    "Ghi xong: hai hóa đơn nhận đủ tiền, mục đích và ghi chú đã đổi, nháp sạch",
    wrote.ok() &&
      pairsOf(now, split.id)
        .map((p) => p.amount)
        .sort()
        .join() === "2000000,3000000" &&
      pairsOf(now, exact.id)[0]?.amount === 1_234_000 &&
      now.invoices.find((i) => i.id === first.id).open === 0 &&
      miscNow.purpose === purpose.id &&
      miscNow.note === note &&
      !now.draft.length,
    `${wrote.status()} ${JSON.stringify(pairsOf(now, split.id))}`,
  );
  const firstNow = now.invoices.find((i) => i.id === first.id);
  const listed = await send("GET", `/api/v2/invoices/${first.id}`);
  flow.check(
    "A",
    "Ghi xong: hóa đơn có mục đích, ghi chú; trang Hóa đơn thấy cùng mục đích và phân loại",
    Boolean(firstNow.purposeId) &&
      firstNow.note === invoiceNote &&
      goodsLabel.endsWith(listed.categoryName) &&
      listed.categoryGroup === "REVENUE",
    `${goodsLabel} / ${listed.categoryName} / ${listed.categoryGroup}`,
  );

  // ---------- A. Mới nhất trước, mọi chi nhánh ----------
  await search("");
  const newest = {};
  for (const name of [
    "Theo sổ quỹ",
    "Theo hóa đơn",
    "Hóa đơn ra",
    "Hóa đơn vào",
    "Sổ quỹ",
  ]) {
    await tab(name).click();
    await sheet.waitForTimeout(200);
    newest[name] = await sheet
      .locator('td[data-key="date"]')
      .evaluateAll((cells) =>
        cells
          .map((c) => c.innerText.trim().split("/").reverse().join("-"))
          .filter(Boolean),
      );
  }
  const unsorted = Object.entries(newest).filter(
    ([, dates]) => dates.join() !== [...dates].sort().reverse().join(),
  );
  flow.check(
    "A",
    "Năm sheet đều xếp mới nhất trước",
    !unsorted.length && Object.values(newest).some((d) => d.length > 1),
    Object.entries(newest)
      .map(([name, dates]) => `${name}: ${dates[0] ?? "trống"}`)
      .join("; "),
  );
  await tab("Theo sổ quỹ").click();
  const branch = now.branches[0];
  const scoped = await call(
    "POST",
    `${RECON}/web-sessions`,
    { sourceType: "CASH", dateFrom: month.from, dateTo: month.to },
    { "x-erp-branch-id": branch.id },
  );
  const scopedView = scoped.body?.data ?? scoped.body;
  flow.check(
    "A",
    "Đang chọn một chi nhánh vẫn đủ dòng tiền và hóa đơn của mọi chi nhánh",
    scopedView?.id === now.id &&
      scopedView.sources.length === now.sources.length &&
      scopedView.invoices.length === now.invoices.length,
    `${branch.label}: ${scopedView?.sources?.length}/${now.sources.length} dòng tiền, ${scopedView?.invoices?.length}/${now.invoices.length} hóa đơn`,
  );
  await search(tag);
  await cell(A, "verdict").waitFor();
  await flow.shot(sheet, "A", "write", [
    [cell(A, "verdict"), "Trang tự lấy số liệu mới"],
  ]);

  // ---------- Giao diện ----------
  for (const [name, width, dark] of [
    ["1440-sang", 1440, false],
    ["1440-toi", 1440, true],
    ["390-sang", 390, false],
    ["390-toi", 390, true],
  ]) {
    await sheet.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await sheet.evaluate((on) => {
      const root = document.documentElement.classList;
      root.toggle("dark", on);
      root.toggle("theme-shell-dark", on);
      root.toggle("theme-shell-light", !on);
    }, dark);
    await sheet.waitForTimeout(400);
    await sheet.screenshot({ path: `${SHOTS}doi-soat-sao-ke-${name}.png` });
  }
  flow.check(
    "A",
    "Điện thoại 390px: chỉ xem, trang không tràn ngang",
    (await sheet.locator("td[data-editable]").count()) === 0 &&
      (await sheet.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      )),
  );
  await sheet.setViewportSize({ width: 1440, height: 900 });

  // ---------- B. Hoàn tác ----------
  const historyButton = sheet.getByRole("button", { name: "Lịch sử" });
  await flow.shot(sheet, "B", "revert", [[historyButton, "Bấm Lịch sử"]]);
  await historyButton.click();
  const done = sheet
    .getByRole("dialog")
    .locator("tbody tr", { hasText: "Đã áp dụng" })
    .first();
  await done.waitFor();
  const reviewed = await viewBatch({ page: sheet, flow, row: done, count: 7 });
  flow.check(
    "B",
    "Bản xem lại có cặp 3.000.000 và ghi chú vừa ghi",
    reviewed.includes("3.000.000") && reviewed.includes(note),
  );
  const menu = done.getByRole("button").last();
  await flow.shot(sheet, "B", "revert", [[menu, "Mở menu của lần ghi"]], {
    hover: done,
  });
  await menu.click();
  flow.check(
    "B",
    "Lần ghi từ web không có nút tải file",
    (await sheet.getByText("Tải file kết quả", { exact: true }).count()) === 0,
  );
  await sheet.getByText("Hoàn tác", { exact: true }).last().click();
  await sheet.getByText("Hoàn tác lần đối soát").waitFor();
  const yes = sheet
    .getByRole("button", { name: "Hoàn tác", exact: true })
    .last();
  await flow.shot(sheet, "B", "revert", [[yes, "Bấm Hoàn tác để xác nhận"]]);
  const reverting = responded(sheet, "POST", "/revert");
  await yes.click();
  const reverted = await reverting;
  if (reverted.ok()) applied = null;
  now = await freshSession();
  const back = now.sources.find((s) => s.id === misc.id);
  flow.check(
    "B",
    "Hoàn tác: gỡ hết cấn trừ vừa ghi, mục đích và ghi chú về như cũ",
    reverted.ok() &&
      !pairsOf(now, split.id).length &&
      !pairsOf(now, exact.id).length &&
      now.invoices.find((i) => i.id === first.id).open === 3_000_000 &&
      back.purpose === misc.purpose &&
      back.note === misc.note &&
      now.invoices.find((i) => i.id === first.id).purposeId === null &&
      now.invoices.find((i) => i.id === first.id).note !== invoiceNote,
    String(reverted.status()),
  );
  flow.check(
    "B",
    "Hoàn tác không đụng tới cặp của phiếu garage",
    pairsOf(now, locked.id)[0]?.amount === debt.originalAmount,
  );
  const historyRows = sheet.getByRole("dialog").locator("tbody tr");
  if (!(await historyRows.first().isVisible())) await historyButton.click();
  await historyRows.nth(1).waitFor();
  const compared = await compareLatestTwo({
    page: sheet,
    flow,
    rows: historyRows,
  });
  flow.check(
    "B",
    "So sánh lần ghi với lần hoàn tác: các cặp vừa ghi hiện là đã gỡ",
    compared.includes(code(first)) && compared.includes("-3.000.000"),
    compared.slice(0, 400),
  );
  await sheet.close();

  // ---------- C. Từ hóa đơn ----------
  await page.goto(`${WEB}/invoices-finance?tab=out`, {
    waitUntil: "domcontentloaded",
  });
  await blurMain(page);
  await page.getByTestId("invoices-sync-menu").click();
  await page.getByText("Đối soát với sao kê", { exact: true }).last().click();
  const cash = page.getByRole("dialog").getByText("Sổ quỹ", { exact: true });
  await cash.waitFor();
  await page.waitForTimeout(600);
  const period = page
    .getByRole("dialog")
    .getByRole("button", { name: /^Tháng này/ });
  await flow.shot(
    page,
    "C",
    "open",
    [
      [cash, "Chọn nguồn tiền"],
      [period, "Bấm một kỳ"],
    ],
    { show: [page.getByRole("dialog")], maxWidth: 1440 },
  );
  await cash.click();
  const next = page.context().waitForEvent("page");
  await period.click();
  sheet = await next;
  await loaded(sheet);
  await search(tag);
  await cell(I(first), "verdict").waitFor();
  flow.check(
    "C",
    "Từ trang Hóa đơn mở thẳng sheet Theo hóa đơn của sổ quỹ",
    new URL(sheet.url()).search.includes("source=CASH") &&
      (await textOf(I(first), "verdict")) === "Chưa có tiền",
  );
  await pick(I(first), "statement", "5000000", (option) =>
    flow.shot(sheet, "C", "invoice", [
      [cell(I(first), "statement"), "Bấm đúp ô Dòng tiền"],
      [option, "Chọn khoản tiền"],
    ]),
  );
  flow.check(
    "C",
    "Chọn dòng tiền cho hóa đơn: hóa đơn thành Khớp đủ",
    (await shows(I(first), "verdict", "Khớp đủ")) &&
      (await textOf(I(first), "amount")) === vnd(3_000_000),
    await textOf(I(first), "statement"),
  );
  // Một hóa đơn hai dòng tiền: 2.000.000 = 777.000 + 1.223.000.
  await pick(I(second), "statement", "777000");
  await shows(I(second), "left", "1.223.000");
  const more = cell(I(second), "statement").getByRole("button", {
    name: "Thêm dòng tiền, còn 1.223.000",
  });
  await flow.shot(sheet, "C", "many", [[more, "Bấm + để thêm dòng tiền"]]);
  await more.click();
  await pick(`${I(second)}:+`, "statement", "1234000");
  flow.check(
    "C",
    "Một hóa đơn 2.000.000 trả bằng hai dòng tiền: dòng sau tự lấy 1.223.000, Khớp đủ",
    (await shows(I(second), "verdict", "Khớp đủ")) &&
      (await shows(`${I(second)}:${exact.id}`, "amount", "1.223.000")),
  );
  await flow.shot(sheet, "C", "many", [
    [cell(I(second), "verdict"), "Đủ tiền thì báo Khớp đủ"],
  ]);
  await tab("Hóa đơn ra").click();
  const jump = sheet.getByRole("note");
  flow.check(
    "C",
    "Sheet tra cứu nói rõ chỉ để xem và chỉ sang sheet điền",
    /chỉ để xem.*Theo sổ quỹ.*Theo hóa đơn/s.test(await jump.innerText()),
    (await jump.innerText()).replace(/\s+/g, " "),
  );
  await sheet.getByText(/^Đã lưu nháp/).waitFor();
  flow.check(
    "B",
    "Trang không báo lỗi JavaScript",
    !errors.length,
    errors.join(" | "),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.stack ?? error);
  await flow.shotError(page, sheet);
} finally {
  await session.browser.close();
  const left = [];
  const clean = (job) => job.catch((e) => left.push(e.message));
  if (applied) await clean(send("POST", `${RECON}/${applied}/revert`, {}));
  await clean(freshSession());
  left.push(...(await fixture.cleanup()));
  flow.check("B", "Dọn hết dữ liệu thử", !left.length, left.join(" | "));
}
process.exit(await flow.finish());
