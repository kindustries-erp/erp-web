// E2E đối soát phiếu dịch vụ trên trang web (KINDU-7013). CÓ GHI DB (chỉ dev/demo): tự tạo một phiếu xe bảo hiểm, hai
// hóa đơn, hai dòng sổ quỹ; điền trên trang, ghi, hoàn tác. Cuối lượt fixture dọn phiếu thu, hóa đơn, phiếu, sổ quỹ.
// Trả về e2e/.artifacts/doi-soat-garage-tren-web/index.html (lời: garage-web-reconciliation.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
// Chạy: bun run e2e:garage-web-reconciliation
import { randomUUID } from "node:crypto";
import { copyFileSync } from "node:fs";
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import {
  openSettlementFixture,
  SETTLEMENT,
  vnd,
} from "./garage-settlement-fixture.mjs";
import { FLOWS } from "./garage-web-reconciliation.flows.mjs";
import { csvRows, downloader, pdfText } from "./spreadsheet-download.mjs";
import { compareLatestTwo, viewBatch } from "./reconciliation-history.mjs";
import {
  compareWithCsv,
  errorCells,
  keyboardTour,
  readSheet,
  recalculated,
} from "./reconciliation-workbook.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "doi-soat-garage-tren-web",
  title: "Đối soát garage trên web",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const admin = "ai-test-admin@example.com";
const RECON = "/api/v2/cashflow-garage/reconciliation";
const BUTTON = "Đối soát thu chi & hóa đơn";
const fixture = await openSettlementFixture("garage-web-reconciliation", admin);
const { tag, today, createInvoice, importStatements } = fixture;
const call = apiCall(await apiLogin(admin));
const other = apiCall(await apiLogin("ai-test-tao@example.com"));
const session = await openBrowser({ email: admin });
const errors = [];
let page;
let sheet;
let record;

const receivable = async (partyType) =>
  (await fixture.stateOf(record.id)).lines.find(
    (l) => l.direction === "RECEIVABLE" && l.partyType === partyType,
  );
const responded = (target, method, part) =>
  target.waitForResponse(
    (r) =>
      r.request().method() === method &&
      new URL(r.url()).pathname.includes(part),
    { timeout: 60000 },
  );
/** Mạng máy chạy thử đổi giữa chừng (ERR_NETWORK_CHANGED) thì tab mới trắng: tải lại một lần. */
async function loaded(target) {
  const table = target.getByRole("table", { name: "Đối soát" });
  await table.waitFor({ timeout: 40000 }).catch(async () => {
    console.log("INFO tab mới chưa hiện, tải lại một lần");
    await target.reload();
    await table.waitFor({ timeout: 40000 });
  });
}
const row = (text) => sheet.locator("tbody tr", { hasText: text }).first();
const cell = (line, key) => line.locator(`td[data-key="${key}"]`);
const verdict = (line) => cell(line, "verdict").innerText();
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
const digits = (text) => Number(String(text).replace(/[^\d-]/g, "") || 0);
const popup = () => sheet.locator("[data-radix-popper-content-wrapper]").last();
const saved = () => sheet.getByText(/^Đã lưu nháp/).waitFor();

async function openFromCase(target, hold) {
  await target.goto(
    `${WEB}/cases-garage?tab=cases&open=${encodeURIComponent(record.caseCode)}`,
    { waitUntil: "domcontentloaded" },
  );
  // Danh sách phía sau ngăn là dữ liệu thật: làm mờ.
  await target.addStyleTag({
    content:
      "main tbody td, main tfoot td, main li, main [data-testid*=kpi], main [data-testid*=summary] { filter: blur(7px) !important; }",
  });
  const open = target.getByRole("button", { name: BUTTON, exact: true });
  await open.waitFor();
  await hold(open);
  await open.click();
}
async function pick(line, key, search, hold) {
  await cell(line, key).dblclick();
  await popup().getByPlaceholder("Tìm mã, tên, số tiền").fill(search);
  const option = popup().getByRole("option").first();
  await option.waitFor();
  if (hold) await hold(option);
  await option.click();
}
/** Bấm chọn ô rồi gõ thẳng, như Excel. */
async function type(line, key, value) {
  await cell(line, key).click();
  await sheet.keyboard.type(value);
  await sheet.keyboard.press("Enter");
}
async function fillCustomer(due) {
  const line = row("Thu khách hàng");
  await cell(line, "newDate").dblclick();
  await popup().locator("[data-today] button").first().click();
  await type(line, "newAmount", String(due));
  await cell(line, "newMethod").dblclick();
  await popup().getByText("Chuyển khoản", { exact: true }).click();
}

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

  // ---------- A. Mở ----------
  const opening = page.context().waitForEvent("page");
  await openFromCase(page, (open) =>
    flow.shot(page, "A", "open", [[open, `Bấm ${BUTTON}`]]),
  );
  sheet = await opening;
  sheet.setDefaultTimeout(25000);
  sheet.on("pageerror", (e) => errors.push(e.message));
  await sheet.setViewportSize({ width: 1440, height: 900 });
  await loaded(sheet);
  const tabs = await sheet.getByRole("tab").allInnerTexts();
  const customer = row("Thu khách hàng");
  const insurer = row("Thu bảo hiểm");
  flow.check(
    "A",
    "Từ phiếu vào thẳng trang, đủ sáu sheet, đúng số phải thu",
    tabs.join() ===
      "Đối soát,Thông tin phiếu,Thu chi,HĐ đầu ra,HĐ đầu vào,Sao kê" &&
      (await cell(customer, "amountIn").innerText()) === vnd(due.customer) &&
      (await cell(insurer, "amountIn").innerText()) === vnd(due.insurer),
    tabs.join(),
  );

  const zones = await sheet.locator("th[data-zone]").allInnerTexts();
  const legend = await sheet.getByRole("note").innerText();
  const guide = sheet.getByRole("button", { name: "Hướng dẫn", exact: true });
  await flow.shot(sheet, "A", "fill", [
    [sheet.locator('th[data-zone="fill"]'), "Điền ở các cột nền vàng này"],
    [guide, "Bấm Hướng dẫn để xem từng cột và cách ghép"],
  ]);
  await guide.click();
  const help = sheet.getByRole("dialog");
  await help.waitFor();
  const helpText = await help.innerText();
  await sheet.keyboard.press("Escape");
  await help.waitFor({ state: "hidden" });
  flow.check(
    "A",
    "Cột điền liền một khu vực, có chú thích màu và bảng hướng dẫn; Ghi chú riêng ẩn sẵn",
    zones.filter((z) => z.includes("ĐIỀN Ở ĐÂY")).length === 1 &&
      legend.includes("Điền được") &&
      helpText.includes("Một khoản trả bằng nhiều sao kê") &&
      (await cell(customer, "memo").count()) === 0,
    zones.join(" | "),
  );

  const stuck = await keyboardTour(sheet);
  flow.check(
    "A",
    "Chưa bấm ô nào: mũi tên chạy ở cả sáu sheet, Alt+↑/↓ đổi sheet, gõ tìm kiếm không bị giành phím",
    stuck.length === 0,
    stuck.join("; "),
  );

  // ---------- A. Điền ----------
  await reveal(cell(customer, "newDate"));
  await flow.shot(sheet, "A", "fill", [
    [cell(customer, "newDate"), "Bấm đúp ô Ngày, chọn ngày thu"],
    [cell(customer, "newAmount"), "Bấm ô rồi gõ thẳng số tiền"],
  ]);
  const before = await verdict(customer);
  await fillCustomer(due.customer);
  await pick(customer, "statementCode", vnd(due.customer).replaceAll(".", ""));
  await pick(customer, "invoiceCode", forCustomer.no, (option) =>
    flow.shot(sheet, "A", "fill", [
      [option, "Chọn mã sao kê, mã hóa đơn từ danh sách"],
    ]),
  );
  await pick(insurer, "invoiceCode", forInsurer.no);
  // ---------- A. Phím tắt ----------
  const NEW = ["newDate", "newAmount", "newMethod"];
  const texts = (line) =>
    Promise.all(
      NEW.map(async (key) => (await cell(line, key).innerText()).trim()),
    );
  const press = (keys) => sheet.keyboard.press(keys);
  const source = (await texts(customer)).join("|");
  const blank = (await texts(insurer)).join("|");
  const until = async (line, wanted) => {
    for (let i = 0; i < 20; i++) {
      if ((await texts(line)).join("|") === wanted) return true;
      await sheet.waitForTimeout(100);
    }
    return false;
  };
  await cell(customer, "newDate").click();
  await press("Shift+ArrowRight");
  await press("Shift+ArrowRight");
  await press("ControlOrMeta+c");
  await cell(insurer, "newDate").click();
  await press("ControlOrMeta+v");
  const pasted = await until(insurer, source);
  await press("ControlOrMeta+z");
  flow.check(
    "A",
    "Chọn ba ô, Ctrl+C rồi Ctrl+V sang hàng dưới; Ctrl+Z trả lại như cũ",
    pasted && (await until(insurer, blank)),
    `${source} / ${(await texts(insurer)).join("|")}`,
  );
  await cell(customer, "newDate").click();
  await cell(insurer, "newMethod").click({ modifiers: ["Shift"] });
  await press("ControlOrMeta+d");
  const filledDown = await until(insurer, source);
  const stats = await sheet.getByText(/^Tổng: /).innerText();
  await flow.shot(sheet, "A", "sheet", [
    [
      cell(insurer, "newDate"),
      "Shift+bấm chọn vùng, Ctrl+D chép hàng trên xuống",
    ],
  ]);
  await press("ControlOrMeta+z");
  flow.check(
    "A",
    "Ctrl+D chép xuống, thanh dưới hiện số ô và tổng; Ctrl+Z hoàn tác",
    filledDown &&
      stats.includes(vnd(due.customer * 2)) &&
      (await until(insurer, blank)),
  );
  await press("ControlOrMeta+f");
  flow.check(
    "A",
    "Ctrl+F đưa con trỏ vào ô tìm kiếm của trang",
    await sheet.evaluate(
      () =>
        document.activeElement?.getAttribute("aria-label") === "Tìm kiếm...",
    ),
  );
  // ---------- A. Thao tác như Bảng tính ----------
  const amountOf = (line) =>
    cell(line, "newAmount")
      .innerText()
      .then((text) => text.trim());
  const settles = async (line, wanted) => {
    for (let i = 0; i < 30; i++) {
      if ((await amountOf(line)) === wanted) return true;
      await sheet.waitForTimeout(100);
    }
    return false;
  };
  const undoButton = sheet.getByRole("button", { name: /^Hoàn tác/ });
  const empty = await amountOf(insurer);
  await cell(customer, "newAmount").click();
  const letter = await sheet.locator("[data-selection-ref]").innerText();
  await sheet.locator("[data-fill-handle]").hover();
  await sheet.mouse.down();
  await cell(insurer, "newAmount").hover();
  await sheet.mouse.up();
  const dragged = await settles(insurer, vnd(due.customer));
  await flow.shot(sheet, "A", "sheet", [
    [
      cell(insurer, "newAmount"),
      "Kéo nút vuông ở góc ô để chép xuống như Bảng tính",
    ],
  ]);
  await undoButton.click();
  flow.check(
    "A",
    "Kéo nút góc ô chép số xuống hàng dưới, nút Hoàn tác trả lại",
    dragged && (await settles(insurer, empty)),
    letter,
  );
  const bar = sheet.getByRole("textbox", { name: "Nội dung ô" });
  await cell(insurer, "newAmount").click();
  await bar.fill("=1200000+300000");
  await flow.shot(sheet, "A", "sheet", [
    [bar, "Gõ phép tính vào thanh nhập, Enter để lấy kết quả"],
  ]);
  await bar.press("Enter");
  const summed = await settles(insurer, "1.500.000");
  await undoButton.click();
  flow.check(
    "A",
    "Thanh nhập nhận phép tính =1200000+300000 ra 1.500.000",
    summed && (await settles(insurer, empty)),
  );
  await cell(insurer, "verdict").click({ button: "right" });
  const items = ["Cắt", "Dán", "Chép xuống", "Xóa nội dung"];
  const locked = await Promise.all(
    items.map((name) =>
      sheet.getByRole("menuitem", { name: new RegExp(name) }).isDisabled(),
    ),
  );
  await press("Escape");
  await sheet.locator('[data-col-header="1"]').click();
  const wholeColumn = await sheet.locator("[data-selection-ref]").innerText();
  flow.check(
    "A",
    "Chuột phải ở ô chỉ xem: khóa Cắt, Dán, Chép xuống, Xóa; bấm chữ B chọn cả cột",
    locked.every(Boolean) && /^B1:B\d+$/.test(wholeColumn),
    `${locked.join()} ${wholeColumn}`,
  );
  await saved();
  flow.check(
    "A",
    "Điền xong thì Kết luận của khoản khách đổi sang Khớp ngay",
    /Còn phải thu/.test(before) && (await verdict(customer)) === "Khớp",
    `${before} -> ${await verdict(customer)}`,
  );
  await flow.shot(sheet, "A", "draft", [
    [sheet.getByText(/^Đã lưu nháp/), "Trang báo đã lưu nháp"],
  ]);

  // ---------- A. Nháp ----------
  await sheet.reload();
  await sheet.getByRole("table", { name: "Đối soát" }).waitFor();
  const check = sheet.getByRole("button", { name: "Kiểm tra (2)" });
  await check.waitFor();
  flow.check(
    "A",
    "Tải lại trang: các ô đã điền vẫn còn",
    (await verdict(customer)) === "Khớp",
  );
  const opened = (
    await call("POST", `${RECON}/web-sessions`, { caseIds: [record.id] })
  ).body;
  const mine = opened.data ?? opened;
  const stranger = await other("GET", `${RECON}/web-sessions/${mine.id}`);
  flow.check(
    "A",
    "Người khác không mở được nháp của mình",
    stranger.status >= 400 && stranger.status < 500,
    String(stranger.status),
  );
  // Tab thứ hai lưu trước: tab này phải ngừng lưu, không ghi đè.
  await call("PUT", `${RECON}/web-sessions/${mine.id}/draft`, {
    version: mine.version,
    rows: mine.draft,
  });
  await type(insurer, "note", "ghi chú tab cũ");
  const newest = sheet.getByRole("button", { name: "Tải bản mới nhất" });
  await newest.waitFor();
  flow.check("A", "Hai tab cùng nháp: tab sửa sau ngừng lưu và báo rõ", true);
  await newest.click();
  await newest.waitFor({ state: "detached" });
  flow.check(
    "A",
    "Tải bản mới nhất: bỏ ghi chú chưa lưu, giữ các ô đã lưu",
    (await cell(insurer, "note").innerText()).trim() === "" &&
      (await verdict(customer)) === "Khớp",
  );

  // ---------- D. Lọc, ẩn cột, ghi chú riêng ----------
  const rowCount = () => sheet.locator("[data-row-header]").count();
  const all = await rowCount();
  const head = (name) =>
    sheet.getByRole("button", { name: `Lọc cột ${name}`, exact: true });
  await head("Hạng mục").click();
  const choice = popup().getByRole("checkbox", { name: "Thu khách hàng" });
  await choice.check();
  const applyFilter = popup().getByRole("button", { name: "Áp dụng" });
  await flow.shot(sheet, "D", "filter", [
    [head("Hạng mục"), "Bấm tên cột"],
    [choice, "Tích giá trị cần xem"],
    [applyFilter, "Bấm Áp dụng"],
  ]);
  await applyFilter.click();
  const bar2 = sheet.getByRole("group", { name: "Điều kiện đang lọc" });
  await bar2.waitFor();
  const onlyCustomer = await rowCount();
  const totalCell = await sheet.locator("thead tr").last().innerText();
  const heads = await sheet.locator("thead tr").count();
  flow.check(
    "D",
    "Lọc Hạng mục: còn đúng hàng của khách, hiện số hàng; một hàng tổng, tổng theo hàng đang hiện",
    all === 2 &&
      onlyCustomer === 1 &&
      (await bar2.innerText()).includes("1 / 2 hàng") &&
      heads === 4 &&
      totalCell.includes(vnd(due.customer)) &&
      !totalCell.includes(vnd(due.customer + due.insurer)),
    (await bar2.innerText()).replace(/\s+/g, " "),
  );
  await flow.shot(sheet, "D", "filter", [
    [bar2, "Đang lọc gì và còn bao nhiêu hàng; bấm × bỏ từng điều kiện"],
  ]);
  await bar2.getByRole("button", { name: "Bỏ hết lọc" }).click();
  await cell(insurer, "note").click({ button: "right" });
  await sheet.getByRole("menuitem", { name: /Lọc theo giá trị ô này/ }).click();
  await type(insurer, "note", "hẹn trả tuần sau");
  flow.check(
    "D",
    "Lọc ô trống rồi điền chính ô đó: hàng vừa điền không biến mất",
    (await rowCount()) === 2,
  );
  await press("ControlOrMeta+z");
  await bar2.getByRole("button", { name: "Bỏ hết lọc" }).click();

  await cell(insurer, "plate").click({ button: "right" });
  const hide = sheet.getByRole("menuitem", { name: "Ẩn cột" });
  await flow.shot(sheet, "D", "columns", [[hide, "Chuột phải, chọn Ẩn cột"]]);
  await hide.click();
  await sheet.reload();
  await sheet.getByRole("table", { name: "Đối soát" }).waitFor();
  const hiddenButton = sheet.getByRole("button", { name: /^Cột \(ẩn 2\)/ });
  await hiddenButton.waitFor();
  const gone = (await cell(insurer, "plate").count()) === 0;
  await hiddenButton.click();
  const columnPanel = popup();
  const showPlate = columnPanel.getByText("Biển số", { exact: true });
  await showPlate.scrollIntoViewIfNeeded();
  await flow.shot(sheet, "D", "columns", [
    [hiddenButton, "Nút Cột cho biết đang ẩn mấy cột"],
    [showPlate, "Bấm để hiện lại, kéo để đổi chỗ"],
  ]);
  await showPlate.click();
  await columnPanel.getByText("Ghi chú riêng", { exact: true }).click();
  await press("Escape");
  flow.check(
    "D",
    "Ẩn cột Biển số: tải lại trang vẫn ẩn, bật ở nút Cột thì có lại",
    gone && (await cell(insurer, "plate").count()) === 1,
  );

  const MEMO = "gọi lại bảo hiểm";
  await type(insurer, "memo", MEMO);
  await cell(insurer, "memo").click();
  const tint = (target) =>
    target.evaluate((el) => getComputedStyle(el).backgroundImage !== "none");
  const lit =
    (await tint(cell(insurer, "verdict"))) &&
    (await tint(cell(customer, "memo"))) &&
    !(await tint(cell(customer, "verdict")));
  await flow.shot(sheet, "D", "memo", [
    [cell(insurer, "memo"), "Gõ ghi chú riêng, chỉ mình xem"],
  ]);
  const cross = sheet.getByRole("button", { name: "Tô sáng hàng, cột" });
  await cross.click();
  const off = !(await tint(cell(insurer, "verdict")));
  await cross.click();
  flow.check(
    "D",
    "Hàng và cột của ô đang đứng sáng lên; bấm nút thì tắt",
    lit && off,
  );
  await saved();

  // ---------- C. Công thức ngay trên trang ----------
  await reveal(cell(customer, "leftIn"));
  await cell(customer, "leftIn").click();
  const leftFormula = await bar.inputValue();
  await flow.shot(sheet, "C", "page", [
    [cell(customer, "leftIn"), "Bấm ô tự tính"],
    [bar, "Thanh nhập hiện công thức, số kết quả ở cuối thanh"],
  ]);
  await cell(customer, "verdict").click();
  const verdictFormula = await bar.inputValue();
  flow.check(
    "C",
    "Đứng ở Còn phải thu, Kết luận: thanh nhập hiện công thức, không sửa được",
    /^=.+-.+/.test(leftFormula) &&
      verdictFormula.startsWith("=IF(") &&
      (await bar.getAttribute("readonly")) !== null,
    `${leftFormula} | ${verdictFormula}`,
  );

  // ---------- C. Mở thành bảng tính ----------
  const toWorkbook = sheet.getByRole("button", { name: "Mở thành bảng tính" });
  await flow.shot(sheet, "C", "copy", [
    [toWorkbook, "Bấm Mở thành bảng tính rồi Tạo bảng tính"],
  ]);
  const shown = await sheet.locator("[data-row-header]").count();
  const totals = await sheet.locator("thead").innerText();
  await toWorkbook.click();
  const copying = responded(sheet, "POST", "/spreadsheet-personal");
  const workbookTab = sheet.context().waitForEvent("page");
  await sheet.getByRole("button", { name: "Tạo bảng tính" }).click();
  const copied = await copying;
  const workbookId = (await copied.json()).id;
  const workbook = await workbookTab;
  workbook.setDefaultTimeout(25000);
  await workbook.setViewportSize({ width: 1440, height: 900 });
  await workbook.locator('[data-cell="A1"]').waitFor();
  const stored = (
    await call("GET", `/api/v2/spreadsheet-personal/${workbookId}`)
  ).body;
  const copies = (stored.data ?? stored).sheets;
  const first = readSheet(copies[0]);
  const others = copies.map(readSheet);
  flow.check(
    "C",
    "Bảng tính mới đủ sáu sheet, đúng số hàng đang hiện, công thức ở mọi sheet và không ô nào lệch trang",
    copies.length === 6 &&
      first.shown.length === shown &&
      others.every((s) => s.formulas > 0 && s.held === 0),
    `${first.shown.length}/${shown} hàng, công thức ${others.map((s) => s.formulas).join(", ")}`,
  );
  /** Chữ đang hiện của một ô ở hàng trên cùng (hàng tổng đứng yên). */
  const totalOf = async (name, row = 0) =>
    (
      await workbook
        .locator(`[data-cell="${first.ref(row, name)}"]`)
        .innerText()
    ).trim();
  const dueTotal = await totalOf("Phải thu");
  flow.check(
    "C",
    "Hàng Tổng thu của bảng tính bằng tổng Phải thu trên trang",
    dueTotal !== "" && totals.includes(dueTotal),
    dueTotal,
  );
  // Sửa một số: còn phải thu và hàng tổng phải đổi theo.
  const line = first.find("Hạng mục", "Thu khách hàng");
  const at = (name) =>
    workbook.locator(`[data-cell="${first.ref(line, name)}"]`);
  const leftBefore = digits(await at("Còn phải thu").innerText());
  const sumBefore = digits(await totalOf("Còn phải thu"));
  await at("Phải thu").click();
  await workbook.keyboard.type(String(due.customer + 1_000_000));
  const started = Date.now();
  await workbook.keyboard.press("Enter");
  let moved = false;
  while (!moved && Date.now() - started < 4000) {
    moved =
      digits(await at("Còn phải thu").innerText()) === leftBefore + 1_000_000 &&
      digits(await totalOf("Còn phải thu")) === sumBefore + 1_000_000;
  }
  flow.check(
    "C",
    "Sửa Phải thu trong bảng tính: Còn phải thu và hàng tổng tăng theo ngay",
    moved,
    `${Date.now() - started} ms`,
  );
  await at("Còn phải thu").click();
  await flow.shot(workbook, "C", "formula", [
    [at("Còn phải thu"), "Bấm một ô tính để xem công thức ở thanh trên"],
  ]);
  await at("Hạng mục").click();
  await workbook.getByRole("button", { name: "Tạo Pivot" }).click();
  await workbook.locator("[data-pivot-panel]").waitFor();
  await flow.shot(workbook, "C", "pivot", [
    [workbook.locator("[data-pivot-panel]"), "Chọn cột để tổng hợp"],
  ]);
  flow.check(
    "C",
    "Lập được pivot từ bản sao; nháp đối soát không đổi",
    (await check.count()) === 1 && (await verdict(customer)) === "Khớp",
  );
  await workbook.close({ runBeforeUnload: false });
  for (const path of [workbookId, `${workbookId}/permanent`])
    await call("DELETE", `/api/v2/spreadsheet-personal/${path}`);

  // ---------- A. Xem trước, chặn khi số liệu đổi ----------
  await flow.shot(sheet, "A", "check", [[check, "Bấm Kiểm tra"]]);
  const review = sheet
    .getByRole("dialog")
    .filter({ has: sheet.getByTestId("reconciliation-review-drawer") });
  const preview = async () => {
    const wait = responded(sheet, "POST", "/preview");
    await check.click();
    await wait;
    await review.getByRole("button", { name: /^Áp dụng \d+ dòng$/ }).waitFor();
    return review.getByRole("button", { name: /^Áp dụng \d+ dòng$/ });
  };
  const confirm = async (apply) => {
    await apply.click();
    const wait = responded(sheet, "POST", "/apply");
    await sheet.getByRole("button", { name: /^Xác nhận$/ }).click();
    return wait;
  };
  let apply = await preview();
  flow.check(
    "A",
    "Xem trước chưa ghi gì, khoản của khách vẫn còn nợ",
    (await receivable("CUSTOMER")).outstanding === due.customer,
  );
  // Người khác vừa thu 1.000 đồng của bảo hiểm trong lúc mình đang xem trước.
  const touched = await call(
    "POST",
    `${SETTLEMENT}/settle`,
    {
      debtId: (await receivable("INSURER")).debtId,
      payment: { kind: "CASH", amount: 1_000, transDate: today },
    },
    { "Idempotency-Key": randomUUID() },
  );
  console.log(
    `INFO đổi số liệu giữa chừng -> ${touched.status} ${touched.body?.message ?? ""}`,
  );
  if (touched.status < 400) {
    const blocked = await confirm(apply);
    await review.waitFor({ state: "hidden" });
    flow.check(
      "A",
      "Số liệu phiếu đã đổi sau lúc xem trước: không ghi, nháp vẫn còn",
      blocked.status() >= 400 &&
        (await receivable("CUSTOMER")).outstanding === due.customer &&
        (await check.count()) === 1,
      String(blocked.status()),
    );
    const fresh = responded(sheet, "POST", "/refresh");
    await sheet.getByRole("button", { name: "Làm mới số liệu" }).click();
    await fresh;
    await sheet.getByText("Đã lấy số liệu mới").first().waitFor();
    apply = await preview();
  } else
    flow.check(
      "A",
      "Đổi được số liệu phiếu giữa chừng để thử chặn",
      false,
      touched.body?.message,
    );
  for (const toast of [/đã đổi sau khi xem trước/, /Đã lấy số liệu mới/])
    await sheet.getByText(toast).first().waitFor({ state: "hidden" });
  await flow.shot(sheet, "A", "check", [[apply, "Xem lại rồi bấm Áp dụng"]], {
    show: [review],
    maxWidth: 1440,
  });

  // ---------- A. Ghi ----------
  const applied = await confirm(apply);
  await review.waitFor({ state: "hidden" });
  const paid = await receivable("CUSTOMER");
  const pending = await receivable("INSURER");
  flow.check(
    "A",
    "Ghi: một phiếu thu trừ hết khoản của khách, gắn sao kê và đúng hóa đơn; bảo hiểm vẫn còn nợ",
    applied.ok() &&
      paid.outstanding === 0 &&
      paid.vouchers.length === 1 &&
      /BNK-|SQ|CASH/.test(JSON.stringify(paid.vouchers)) &&
      JSON.stringify(paid.invoices).includes(forCustomer.no) &&
      JSON.stringify(pending.invoices).includes(forInsurer.no) &&
      pending.outstanding === due.insurer - 1_000,
    `${applied.status()} ${paid.outstanding} ${JSON.stringify(paid.vouchers).slice(0, 200)}`,
  );
  await sheet.getByRole("button", { name: "Kiểm tra (0)" }).waitFor();
  await sheet
    .getByText(/^Đã áp dụng \d+ thay đổi/)
    .first()
    .waitFor();
  flow.check(
    "A",
    "Ghi xong không có báo lỗi nào về nháp",
    (await sheet.getByText(/đã đổi ở cửa sổ khác/).count()) === 0,
  );
  const code = (await cell(customer, "voucherCode").innerText()).trim();
  flow.check(
    "A",
    "Trang tự lấy số liệu mới: hàng có mã phiếu thu, Kết luận Khớp, nháp trống",
    code.length > 0 && (await verdict(customer)) === "Khớp",
    code,
  );
  flow.check(
    "D",
    "Ghi xong ghi chú riêng vẫn còn trên trang và không nằm trong phiếu nào",
    (await cell(insurer, "memo").innerText()).trim() === MEMO &&
      !JSON.stringify(await fixture.stateOf(record.id)).includes(MEMO),
  );

  // ---------- D. Tải xuống ----------
  const files = downloader(sheet);
  await files.open("CSV");
  const note = await files.box.innerText();
  const [, shownRows, shownColumns] =
    /hiện ([\d.]+) hàng và (\d+) cột/.exec(note) ?? [];
  const csv = csvRows((await files.save()).path);
  flow.check(
    "D",
    "CSV: số hàng và cột đúng bằng đang hiện, có ghi chú riêng",
    csv.length - 1 === Number(shownRows) &&
      csv[0].length === Number(shownColumns) &&
      csv.some((line) => line.includes(MEMO)),
    `${csv.length - 1}/${shownRows} hàng, ${csv[0].length}/${shownColumns} cột`,
  );
  await files.open("Excel");
  const book = recalculated((await files.save()).path);
  const broken = errorCells(book);
  flow.check(
    "D",
    "Excel: đủ các sheet đang có trên trang",
    book.SheetNames.length === (await sheet.getByRole("tab").count()),
    book.SheetNames.join(", "),
  );
  const differs = compareWithCsv(book.Sheets["Đối soát"], csv, 2);
  flow.check(
    "D",
    "Excel tính lại từ công thức: không ô lỗi, từng ô bằng số trên trang",
    broken.length === 0 && differs.length === 0,
    [...broken, ...differs].slice(0, 5).join("; "),
  );
  await files.open("PDF");
  await flow.shot(sheet, "D", "download", [
    [files.box, "Xem số hàng, cột sẽ tải, chọn khổ giấy"],
    [files.confirm, "Bấm Tải PDF"],
  ]);
  const pdfFile = (await files.save()).path;
  copyFileSync(pdfFile, `${SHOTS}doi-soat-web.pdf`);
  const pdf = pdfText(pdfFile);
  flow.check(
    "D",
    "PDF: có hàng tổng, ghi riêng thu và chi",
    /Tổng/.test(pdf) && pdf.includes("↓") && pdf.includes("↑"),
  );
  // ---------- E. Sửa hàng đã đối soát ----------
  // Thông báo "Đã tải" nằm trên thanh công cụ vài giây: chờ tắt rồi mới chụp.
  await sheet
    .getByText(/^Đã tải .+\.pdf$/)
    .first()
    .waitFor({ state: "hidden" });
  const linked = cell(customer, "statementCode");
  const oldCode = (await linked.innerText()).trim();
  const left = { position: { x: 20, y: 12 } };
  await reveal(linked);
  await linked.click(left);
  const card = sheet.locator("[data-sheet-row-card]");
  await card.waitFor();
  await flow.shot(
    sheet,
    "E",
    "card",
    [[linked, "Bấm một ô điền được, thẻ tóm tắt hàng hiện bên cạnh"]],
    { show: [card] },
  );
  await linked.dblclick(left);
  const unlink = popup().getByRole("button", { name: "Gỡ sao kê" });
  await unlink.waitFor();
  await sheet.waitForTimeout(400);
  // Danh sách là sao kê của môi trường thử, có thể có tên thật: làm mờ.
  await sheet.addStyleTag({
    content: "[role=option] { filter: blur(6px) !important; }",
  });
  await flow.shot(sheet, "E", "change", [
    [linked, "Bấm đúp ô mã đã gắn"],
    [unlink, "Chọn mã khác, hoặc gỡ"],
  ]);
  await unlink.click();
  const edited = sheet.getByRole("button", { name: "Hàng đã sửa (1)" });
  await edited.waitFor();
  flow.check(
    "E",
    "Gỡ sao kê đã gắn: ô trống, hàng tô cam, rê chuột thấy mã cũ",
    (await linked.getAttribute("title"))?.includes(oldCode) &&
      (await linked.locator("[data-changed-mark]").count()) === 1,
    oldCode,
  );
  await flow.shot(sheet, "E", "edited", [
    [
      customer.locator("[data-row-header]"),
      "Số dòng và ô vừa sửa tô cam, góc ô có dấu",
    ],
    [edited, "Bấm để chỉ xem hàng đã sửa"],
  ]);
  const removing = responded(sheet, "POST", "/preview");
  await sheet.getByRole("button", { name: "Kiểm tra (1)" }).click();
  await removing;
  await review.waitFor();
  const reviewText = review.getByText(`Gỡ sao kê ${oldCode}`).first();
  await reviewText.waitFor();
  flow.check(
    "E",
    "Xem trước tự mở dòng, trạng thái Gỡ chứng từ và ghi rõ mã",
    (await review.getByText("Gỡ chứng từ", { exact: true }).count()) === 1,
    (await reviewText.innerText()).slice(0, 80),
  );
  await flow.shot(sheet, "E", "edited", [
    [reviewText, "Kiểm tra nói rõ sẽ gỡ mã nào"],
  ]);
  await review
    .getByRole("button", { name: /^(Đóng|Hủy|Để sau)$/ })
    .first()
    .click();
  await review.waitFor({ state: "hidden" });
  await linked.click({ button: "right", ...left });
  const reset = sheet.getByRole("menuitem", { name: "Bỏ thay đổi ở hàng này" });
  await flow.shot(sheet, "E", "reset", [
    [
      sheet.getByRole("menuitem", { name: "Mở phiếu dịch vụ để sửa" }),
      "Sai số tiền, ngày: mở phiếu để sửa",
    ],
    [reset, "Hoặc bỏ thay đổi ở hàng này"],
  ]);
  await reset.click();
  await sheet.getByRole("button", { name: "Kiểm tra (0)" }).waitFor();
  flow.check(
    "E",
    "Bỏ thay đổi ở hàng: về mã cũ, không còn gì để ghi",
    (await linked.innerText()).trim() === oldCode,
  );
  await press("Control+Shift+PageDown");
  await sheet.getByRole("table", { name: "Thông tin phiếu" }).waitFor();
  await press("Control+Shift+PageUp");
  await sheet.getByRole("table", { name: "Đối soát" }).waitFor();
  flow.check("D", "Ctrl+Shift+PageDown, PageUp chuyển sheet qua lại", true);

  await reveal(cell(customer, "voucherCode"));
  await flow.shot(sheet, "A", "after", [
    [
      cell(customer, "voucherCode").getByRole("button"),
      "Bấm mã phiếu thu để xem ở sheet Thu chi",
    ],
  ]);
  await cell(customer, "voucherCode").getByRole("button").click();
  await sheet.getByRole("table", { name: "Thu chi" }).waitFor();
  flow.check(
    "A",
    "Bấm mã phiếu thu thì sang sheet Thu chi đúng hàng",
    (await row(code).count()) === 1,
  );

  // ---------- A. Giao diện ----------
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
    await sheet.getByRole("tab", { name: "Đối soát" }).click();
    await sheet.waitForTimeout(400);
    await sheet.screenshot({ path: `${SHOTS}doi-soat-web-${name}.png` });
  }
  const closing = await sheet
    .getByRole("button", { name: "Đóng", exact: true })
    .boundingBox();
  flow.check(
    "A",
    "Điện thoại 390px: nút Đóng nằm gọn trong thanh",
    closing.x + closing.width <= 384,
    String(Math.round(closing.x + closing.width)),
  );
  flow.check(
    "A",
    "Điện thoại 390px: chỉ xem, trang không tràn ngang",
    (await sheet.locator("td[data-editable]").count()) === 0 &&
      (await sheet.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      )),
  );
  // ---------- B. Hoàn tác ----------
  await sheet.setViewportSize({ width: 1440, height: 900 });
  const historyButton = sheet.getByRole("button", { name: "Lịch sử" });
  await flow.shot(sheet, "B", "revert", [[historyButton, "Bấm Lịch sử"]]);
  await historyButton.click();
  const done = sheet
    .getByRole("dialog")
    .locator("tbody tr", { hasText: "Đã áp dụng" })
    .first();
  await done.waitFor();
  flow.check(
    "B",
    "Lịch sử ghi nguồn Web",
    (await done.getByText("Web", { exact: true }).count()) === 1,
    (await done.innerText()).replace(/\s+/g, " "),
  );
  const counted = /(?:^|\s)(\d+)\/\d+(?=\s|$)/.exec(
    await done.innerText(),
  )?.[1];
  const reviewed = await viewBatch({
    page: sheet,
    flow,
    row: done,
    count: Number(counted),
  });
  flow.check(
    "B",
    "Bản xem lại có mã phiếu và hóa đơn vừa gắn",
    reviewed.includes(record.caseCode) && reviewed.includes(forCustomer.no),
    reviewed.slice(0, 300),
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
  await sheet.getByText("Hoàn tác lô đối soát").waitFor();
  const yes = sheet
    .getByRole("button", { name: "Hoàn tác", exact: true })
    .last();
  await flow.shot(sheet, "B", "revert", [[yes, "Bấm Hoàn tác để xác nhận"]]);
  const reverting = responded(sheet, "POST", "/revert");
  await yes.click();
  const reverted = await reverting;
  const back = await receivable("CUSTOMER");
  flow.check(
    "B",
    "Hoàn tác: khoản của khách nợ lại như cũ, gỡ hóa đơn",
    reverted.ok() && back.outstanding === due.customer && !back.invoices.length,
    `${reverted.status()} còn nợ ${back.outstanding}`,
  );
  const undone = sheet
    .getByRole("dialog")
    .locator("tbody tr", { hasText: "Hoàn tác" })
    .first();
  // Hoàn tác xong trang lấy số liệu mới và đóng ngăn lịch sử: đọc một lần ngay khi dòng hiện.
  const undoneText = (await undone.innerText()).replace(/\s+/g, " ");
  flow.check(
    "B",
    "Lần hoàn tác cũng ghi nguồn Web",
    /\bWeb\b/.test(undoneText),
    undoneText,
  );
  const historyRows = sheet.getByRole("dialog").locator("tbody tr");
  await sheet.waitForTimeout(1500);
  if (!(await historyRows.first().isVisible())) await historyButton.click();
  await historyRows.nth(1).waitFor();
  const compared = await compareLatestTwo({
    page: sheet,
    flow,
    rows: historyRows,
  });
  flow.check(
    "B",
    "So sánh lần ghi với lần hoàn tác: hóa đơn vừa gắn hiện là đã gỡ",
    compared.includes(record.caseCode) && compared.includes(forCustomer.no),
    compared.slice(0, 400),
  );
  await sheet.close();

  // ---------- F. Mở theo kỳ ----------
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
    await item.click();
    const thisMonth = page
      .getByRole("dialog")
      .getByRole("button", { name: /^Tháng này/ });
    await thisMonth.waitFor();
    flow.check(
      "F",
      `Mở được từ ${name}; chỉ có chọn kỳ, không có tải file`,
      (await page.getByText(/Tải file Excel/).count()) === 0,
    );
    if (name !== "tab Thu chi") continue;
    await page.addStyleTag({
      content: "main { filter: blur(7px) !important; }",
    });
    await page.getByText("Lịch sử ghi").waitFor();
    await page.waitForTimeout(600);
    await flow.shot(
      page,
      "F",
      "period",
      [
        [thisMonth, "Bấm một kỳ là mở"],
        [page.getByText("Đang điền dở"), "Kỳ đang làm dở, bấm để làm tiếp"],
      ],
      { show: [page.getByRole("dialog")], maxWidth: 1440 },
    );
    const tab = page.context().waitForEvent("page");
    await thisMonth.click();
    const byMonth = await tab;
    await loaded(byMonth);
    flow.check(
      "F",
      "Bấm Tháng này: trang mở đúng kỳ tháng này",
      byMonth.url().includes(`from=${today.slice(0, 7)}-01`),
      new URL(byMonth.url()).search,
    );
    await byMonth.close();
  }
  flow.check(
    "B",
    "Trang không báo lỗi JavaScript",
    !errors.length,
    errors.join(" | "),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(page, sheet);
} finally {
  await session.browser.close();
  const left = await fixture.cleanup();
  flow.check("B", "Dọn hết dữ liệu thử", !left.length, left.join(" | "));
}
console.log(`INFO phiếu thử ${record?.caseCode ?? "(chưa tạo)"} tag ${tag}`);
process.exit(await flow.finish());
