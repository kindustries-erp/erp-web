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
  keyboardTour,
  readSheet,
  recalculated,
} from "./reconciliation-workbook.mjs";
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
  await cell(A, "code").click({ button: "right" });
  const add = sheet.getByRole("menuitem", { name: /Thêm hóa đơn/ });
  await flow.shot(sheet, "A", "split", [[add, "Chuột phải, bấm Thêm hóa đơn"]]);
  await add.click();
  await pick(`${A}:+`, "invoice", second.no);
  flow.check(
    "A",
    "Thêm hóa đơn 2.000.000: khoản tiền thành Khớp đủ",
    (await shows(A, "verdict", "Khớp đủ")) && (await textOf(A, "left")) === "0",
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
  await tab("Theo sổ quỹ").click();

  // ---------- A. Bảng tính, Excel có công thức ----------
  const copying = responded(sheet, "POST", "/spreadsheet-personal");
  const workbookTab = sheet.context().waitForEvent("page");
  await sheet.getByRole("button", { name: "Mở thành bảng tính" }).click();
  const began = Date.now();
  await sheet.getByRole("button", { name: "Tạo bảng tính" }).click();
  const workbookId = (await (await copying).json()).id;
  const took = Date.now() - began;
  await (await workbookTab).close({ runBeforeUnload: false });
  const stored = await send(
    "GET",
    `/api/v2/spreadsheet-personal/${workbookId}`,
  );
  const sheets = stored.sheets.map(readSheet);
  const mainRow = sheets[0].find("Mã", split.code);
  flow.check(
    "A",
    "Mở thành bảng tính: năm sheet có công thức, Còn lại và Kết luận là công thức, không ô nào lệch trang",
    sheets.length === 5 &&
      sheets.every((s) => s.formulas > 0 && s.held === 0) &&
      sheets[0].raw(mainRow, "Còn lại").startsWith("=") &&
      sheets[0].raw(mainRow, "Kết luận").startsWith("="),
    `${took} ms, ${sheets[0].rows.length} hàng (hiện ${sheets[0].shown.length}), ô giữ số ${sheets.map((s) => s.held).join(", ")}`,
  );
  for (const path of [workbookId, `${workbookId}/permanent`])
    await call("DELETE", `/api/v2/spreadsheet-personal/${path}`);
  const files = downloader(sheet);
  await files.open("CSV");
  const csv = csvRows((await files.save()).path);
  await files.open("Excel");
  const book = recalculated((await files.save()).path);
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
  const check = sheet.getByRole("button", { name: "Kiểm tra (5)" });
  await check.waitFor();
  flow.check(
    "A",
    "Tải lại trang: năm ô đã điền vẫn còn",
    await shows(A, "verdict", "Khớp đủ"),
  );

  // ---------- A. Ghi ----------
  await flow.shot(sheet, "A", "check", [[check, "Bấm Kiểm tra"]]);
  await check.click();
  const write = sheet.getByRole("button", { name: "Ghi 5 thay đổi" });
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
      back.note === misc.note,
    String(reverted.status()),
  );
  flow.check(
    "B",
    "Hoàn tác không đụng tới cặp của phiếu garage",
    pairsOf(now, locked.id)[0]?.amount === debt.originalAmount,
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
