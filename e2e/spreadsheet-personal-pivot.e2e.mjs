// E2E pivot của Bảng tính cá nhân (KINDU-7035): tạo, đổi cấu hình, so với SUMIFS, sửa nguồn, hoàn tác, dòng gốc,
// lưu rồi mở ở phiên khác, xuất Excel. Dùng số liệu ví dụ; cuối lượt xóa bảng tính đã tạo.
// Trả về e2e/.artifacts/pivot-bang-tinh/index.html (lời: spreadsheet-personal-pivot.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
// Chạy: bun run e2e:spreadsheet-personal-pivot
import { readFileSync } from "node:fs";
import * as XLSX from "xlsx";
import {
  API,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./spreadsheet-personal-pivot.flows.mjs";
import { cell, setCell, waitCellText } from "./spreadsheet-personal-ops.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "pivot-bang-tinh",
  title: "Pivot trong Bảng tính cá nhân",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());
requireEnv();

const ROWS = [
  ["Ngày", "Đối tượng", "Loại", "Hạng mục", "Số tiền"],
  ["03/09/2026", "Thợ sơn A", "Chi", "Gia công", 1_200_000],
  ["04/10/2026", "Thợ sơn A", "Chi", "Gia công", 800_000],
  ["05/09/2026", "Phụ tùng B", "Chi", "Phụ tùng", 500_000],
  ["06/10/2026", "Phụ tùng B", "Chi", "Dầu nhớt", 350_000],
  ["07/09/2026", "Khách ví dụ 1", "Thu", "Sửa chữa", 1_080_000],
  ["08/10/2026", "Khách ví dụ 2", "Thu", "Sửa chữa", 3_240_000],
];
const NAME = "Dữ liệu";
const book = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(ROWS), NAME);
const file = {
  name: `E2E pivot ${Date.now()}.xlsx`,
  mimeType: "application/octet-stream",
  buffer: XLSX.write(book, { type: "buffer", bookType: "xlsx" }),
};

const session = await openBrowser({
  email: process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com",
});
const errors = [];
let page;
let savedId;
let auth;

const panel = () => page.locator("[data-pivot-panel]");
const combo = (name) => panel().getByRole("combobox", { name });
const option = (name) => page.getByRole("option", { name, exact: true });
const tab = (name, target = page) =>
  target.locator("[data-sheet-tabs-bar]").getByText(name, { exact: true });
const text = async (ref, target = page) =>
  (await cell(target, ref).textContent())?.trim() ?? "";
async function add(zone, name) {
  await combo(`Thêm cột vào ${zone}`).click();
  await option(name).click();
}
/** Các dòng đang hiện của sheet, bỏ dòng và ô trống ở cuối. */
const table = async (target = page, cols = 6, rows = 14) => {
  const out = [];
  for (let r = 1; r <= rows; r += 1) {
    const line = [];
    for (let c = 0; c < cols; c += 1)
      line.push(await text(`${"ABCDEF"[c]}${r}`, target));
    while (line.length && !line[line.length - 1]) line.pop();
    out.push(line);
  }
  while (out.length && !out[out.length - 1].length) out.pop();
  return out;
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

try {
  page = await newSharpPage(session.browser, session.page, {
    width: 1440,
    height: 900,
  });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${WEB}/spreadsheet-personal`);
  await cell(page, "A1").waitFor({ timeout: 30000 });
  await page.locator('input[type="file"]').first().setInputFiles(file);
  await waitCellText(page, "B2", "Thợ sơn A");

  // ---------- Tạo ----------
  await cell(page, "B3").click();
  const create = page.getByRole("button", { name: "Tạo Pivot" });
  await flow.shot(page, "A", "create", [
    [cell(page, "B3"), "Bấm một ô trong bảng"],
    [create, "Bấm nút Pivot trên thanh công cụ"],
  ]);
  await create.click();
  await panel().waitFor();
  await waitCellText(page, "A6", "Tổng cộng");
  flow.check(
    "A",
    "Tạo pivot: tự nhận Đối tượng làm Hàng, cộng Số tiền, tổng 7.170.000",
    (await text("B6")) === "7.170.000" && (await tab("Pivot 1").count()) === 1,
    await text("B6"),
  );

  // ---------- Cấu hình ----------
  await flow.shot(page, "A", "config", [
    [combo("Thêm cột vào Cột"), "Thêm Ngày vào Cột"],
    [combo("Thêm cột vào Bộ lọc"), "Thêm Loại vào Bộ lọc"],
  ]);
  await add("Cột", "Ngày");
  await add("Bộ lọc", "Loại");
  const thu = panel().getByRole("checkbox", { name: "Thu", exact: true });
  await flow.shot(page, "A", "config", [[thu, "Bỏ chọn Thu, chỉ giữ Chi"]]);
  await thu.click();
  await waitCellText(page, "A4", "Tổng cộng");
  const expected = [
    ["Đối tượng", "09/2026", "10/2026", "Tổng cộng"],
    ["Phụ tùng B", "500.000", "350.000", "850.000"],
    ["Thợ sơn A", "1.200.000", "800.000", "2.000.000"],
    ["Tổng cộng", "1.700.000", "1.150.000", "2.850.000"],
  ];
  const got = await table();
  flow.check(
    "A",
    "Hàng Đối tượng, Cột tháng, lọc Chi: đúng từng số",
    same(got, expected),
    JSON.stringify(got),
  );

  // ---------- So với SUMIFS, sửa nguồn ----------
  await tab(NAME).click();
  await setCell(page, "H1", `=SUMIFS(E2:E7,B2:B7,"Thợ sơn A",C2:C7,"Chi")`);
  await setCell(page, "H2", `='Pivot 1'!D3`);
  await waitCellText(page, "H1", "2000000");
  flow.check(
    "A",
    "Khớp SUMIFS trên cùng dữ liệu; công thức sheet khác đọc được ô pivot",
    (await text("H2")) === (await text("H1")),
    `${await text("H1")} / ${await text("H2")}`,
  );
  await cell(page, "E2").click();
  await flow.shot(page, "A", "auto", [
    [cell(page, "E2"), "Sửa 1.200.000 thành 1.500.000 ở bảng nguồn"],
  ]);
  await setCell(page, "E2", "1500000");
  await waitCellText(page, "H2", "2300000");
  await tab("Pivot 1").click();
  await waitCellText(page, "B3", "1.500.000");
  await flow.shot(page, "A", "auto", [
    [cell(page, "B3"), "Pivot đã theo số mới"],
  ]);
  flow.check(
    "A",
    "Sửa nguồn: pivot và công thức trỏ vào pivot đổi ngay",
    (await text("D4")) === "3.150.000",
    await text("D4"),
  );
  await cell(page, "B3").click();
  await page.keyboard.press("Control+z");
  await tab(NAME).click();
  await waitCellText(page, "H2", "2000000");
  flow.check("A", "Ctrl+Z trả số nguồn về cũ, pivot về theo", true);
  await setCell(page, "A8", "09/10/2026");
  await setCell(page, "B8", "Thợ sơn A");
  await setCell(page, "C8", "Chi");
  await setCell(page, "E8", "100000");
  await waitCellText(page, "H2", "2100000");
  flow.check("A", "Gõ thêm dòng ngay dưới bảng: pivot lấy luôn dòng đó", true);

  // ---------- Chỉ xem, thu gọn, dòng gốc ----------
  await tab("Pivot 1").click();
  await cell(page, "B3").click();
  await page.keyboard.type("5");
  await page
    .getByText(/Sheet pivot chỉ để xem/)
    .first()
    .waitFor();
  flow.check(
    "A",
    "Gõ vào sheet pivot: không nhận và báo cách sửa",
    (await text("B3")) === "1.200.000",
  );
  await add("Hàng", "Hạng mục");
  await waitCellText(page, "A4", "Tổng Phụ tùng B");
  const toggle = page.locator("[data-pivot-toggle]").first();
  await toggle.click();
  await waitCellText(page, "A3", "Thợ sơn A");
  flow.check(
    "A",
    "Thu gọn một nhóm: còn một dòng, tổng của nhóm giữ nguyên",
    (await text("E2")) === "850.000",
    await text("E2"),
  );
  await panel().getByRole("button", { name: "Bỏ Hạng mục" }).click();
  await waitCellText(page, "A4", "Tổng cộng");
  await flow.shot(page, "A", "drill", [
    [cell(page, "C3"), "Bấm đúp vào số 900.000"],
  ]);
  await cell(page, "C3").dblclick();
  await tab("Chi tiết 1").waitFor();
  await waitCellText(page, "B3", "Thợ sơn A");
  const detail = await table();
  await flow.shot(page, "A", "drill", [
    [tab("Chi tiết 1"), "Sheet mới có hai dòng tạo ra số đó"],
  ]);
  flow.check(
    "A",
    "Bấm đúp: đúng hai dòng tháng 10 của Thợ sơn A",
    detail.length === 3 &&
      detail[1][0] === "04/10/2026" &&
      detail[2][0] === "09/10/2026",
    JSON.stringify(detail),
  );

  // ---------- Lưu, mở phiên khác, xuất ----------
  await tab("Pivot 1").click();
  const before = await table();
  const save = page.getByRole("button", { name: "Lưu", exact: true });
  await flow.shot(page, "A", "save", [
    [save, "Bấm Lưu"],
    [
      page.getByRole("button", { name: "Tệp", exact: true }),
      "Vào Tệp, chọn Xuất Excel để tải về",
    ],
  ]);
  const saving = page.waitForResponse(
    (r) =>
      r.url().includes("/api/v2/spreadsheet-personal") &&
      r.request().method() === "POST",
  );
  await save.click();
  const res = await saving;
  auth = res.request().headers().authorization;
  savedId = (await res.json()).id;
  await page.waitForURL(/id=/);
  const other = await session.browser.newContext({
    storageState: await page.context().storageState(),
    viewport: { width: 1440, height: 900 },
  });
  const fresh = await other.newPage();
  await fresh.goto(page.url());
  await tab("Pivot 1", fresh).click({ timeout: 30000 });
  await waitCellText(fresh, "A4", "Tổng cộng");
  await fresh.locator("[data-pivot-panel]").waitFor();
  flow.check(
    "A",
    "Mở ở phiên khác: số như cũ, vẫn còn cấu hình để sửa",
    same(await table(fresh), before) &&
      (await fresh.locator("[data-pivot-panel]").count()) === 1,
    `${res.status()}`,
  );
  await other.close();

  await page.getByRole("button", { name: "Tệp", exact: true }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page
      .locator("[data-v2-dropdown-panel]")
      .getByRole("button", { name: "Xuất Excel" })
      .click(),
  ]);
  const saved = await download.path();
  const out = XLSX.read(readFileSync(saved));
  const rows = XLSX.utils.sheet_to_json(out.Sheets["Pivot 1"], { header: 1 });
  flow.check(
    "A",
    "File Excel có sheet Pivot 1 với số là số, tổng 2.950.000",
    rows[3]?.[0] === "Tổng cộng" && rows[3]?.[3] === 2_950_000,
    JSON.stringify(rows.slice(0, 5)),
  );

  // ---------- Xóa sheet nguồn ----------
  await tab(NAME).click();
  await page.getByRole("button", { name: /^(Đóng|Xóa).*Dữ liệu/ }).click();
  const ask = page.getByRole("dialog").filter({ hasText: "Pivot 1" });
  await ask.waitFor();
  await ask.getByRole("button", { name: "Xóa sheet" }).click();
  await tab(NAME).waitFor({ state: "detached" });
  await tab("Pivot 1").click();
  flow.check(
    "A",
    "Xóa sheet nguồn: hỏi trước, pivot giữ số dưới dạng bảng thường",
    same(await table(), before) && (await panel().count()) === 0,
  );
  flow.check("A", "Không có lỗi trang", errors.length === 0, errors.join("; "));
} catch (error) {
  console.log(error);
  flow.check("A", "Chạy hết kịch bản", false, error.message.slice(0, 200));
  await flow.shotError(page);
} finally {
  if (savedId && auth) {
    for (const path of [savedId, `${savedId}/permanent`])
      await fetch(`${API}/api/v2/spreadsheet-personal/${path}`, {
        method: "DELETE",
        headers: { Authorization: auth },
      });
    console.log("INFO  đã xóa bảng tính thử");
  }
  await session.browser.close();
}
process.exit(await flow.finish());
