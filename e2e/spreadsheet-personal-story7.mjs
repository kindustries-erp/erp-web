// E2E Story 7 (/spreadsheet-personal): Alt+= sinh SUBTOTAL khi lọc, hai tab cùng ?id=
// (reload thấy bản mới, lưu khi server đã đổi thì hỏi Ghi đè), kéo header dòng làm dời
// công thức, Ctrl+9 / Ctrl+Shift+9 với SUBTOTAL 9 và 109, gộp ô, ghi chú, lưu rồi tải lại.
// Gọi từ spreadsheet-personal.e2e.mjs sau runSpreadsheetFixChecks (sheet 1 đang lọc cột O).
import {
  cell,
  rawOf,
  setCell,
  waitCellText,
} from "./spreadsheet-personal-ops.mjs";

const rowHeader = (page, row) => page.locator(`[data-row-header="${row}"]`);

async function save(page) {
  const res = page.waitForResponse(
    (r) =>
      r.url().includes("/api/v2/spreadsheet-personal") &&
      r.request().method() !== "GET",
    { timeout: 10000 },
  );
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  return res;
}

async function saveOk(page) {
  const res = await save(page);
  if (!res.ok()) throw new Error(`Save failed: ${res.status()}`);
  await page.waitForSelector('text="Đã lưu"', { timeout: 5000 });
}

async function checkAutoSumSubtotal(page) {
  await cell(page, "Q2").click();
  await page.keyboard.press("Alt+Equal");
  const raw = await rawOf(page, "Q2");
  if (!raw.startsWith("=SUBTOTAL(109,"))
    throw new Error(`Alt+= while filtering should use SUBTOTAL: ${raw}`);
  await page
    .locator('button[aria-label="Bật/tắt lọc"][aria-pressed="true"]')
    .first()
    .click();
  console.log(`PASS  Alt+= while filtering -> ${raw}`);
}

async function checkTwoTabs(page, context) {
  const other = await context.newPage();
  await other.goto(page.url(), { waitUntil: "domcontentloaded" });
  await other.locator('[data-cell="A1"]').waitFor({ timeout: 40000 });

  await setCell(page, "K1", "tab1");
  await saveOk(page);
  await other.reload({ waitUntil: "domcontentloaded" });
  // Máy chủ dev mở trang chậm: chờ lưới hiện rồi mới xem số.
  await other.locator('[data-cell="A1"]').waitFor({ timeout: 40000 });
  await waitCellText(other, "K1", "tab1");
  console.log("PASS  tab 2 reload shows value saved in tab 1");

  await setCell(page, "K2", "again");
  await saveOk(page);
  await setCell(other, "K3", "stale");
  const res = await save(other);
  if (res.status() !== 409)
    throw new Error(`Stale save should be 409, got ${res.status()}`);
  await other
    .getByRole("button", { name: "Ghi đè", exact: true })
    .waitFor({ timeout: 5000 });
  console.log("PASS  stale tab save -> 409 and asks to overwrite");
  await other.close();
}

async function checkMoveRow(page) {
  for (const [i, v] of ["1", "2", "3", "4"].entries())
    await setCell(page, `A${i + 1}`, v);
  await setCell(page, "B1", "=SUM(A1:A2)");
  await waitCellText(page, "B1", "3");
  await rowHeader(page, 1).click();
  const from = await rowHeader(page, 1).boundingBox();
  const to = await rowHeader(page, 3).boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height - 3, {
    steps: 6,
  });
  await page.mouse.up();
  await waitCellText(page, "A4", "2");
  await waitCellText(page, "A2", "3");
  await waitCellText(page, "B1", "10");
  const raw = await rawOf(page, "B1");
  if (raw !== "=SUM(A1:A4)") throw new Error(`Moved ref wrong: ${raw}`);
  console.log(
    "PASS  drag row 2 below row 4: data moves, =SUM(A1:A2) -> =SUM(A1:A4)",
  );
}

async function checkHideRows(page) {
  await setCell(page, "D1", "10");
  await setCell(page, "D2", "20");
  await setCell(page, "D3", "30");
  await setCell(page, "E5", "=SUBTOTAL(9,D1:D3)");
  await setCell(page, "F5", "=SUBTOTAL(109,D1:D3)");
  await cell(page, "D2").click();
  await page.keyboard.press("Control+9");
  await rowHeader(page, 1).waitFor({ state: "detached", timeout: 3000 });
  await waitCellText(page, "E5", "60");
  await waitCellText(page, "F5", "40");
  await cell(page, "D1").click();
  await cell(page, "D3").click({ modifiers: ["Shift"] });
  await page.keyboard.press("Control+Shift+Digit9");
  await rowHeader(page, 1).waitFor({ timeout: 3000 });
  await waitCellText(page, "F5", "60");
  console.log(
    "PASS  Ctrl+9 hides row 2 (SUBTOTAL 9 = 60, 109 = 40), Ctrl+Shift+9 unhides",
  );
}

async function checkMergeAndNote(page) {
  await setCell(page, "G1", "gop");
  await cell(page, "G1").click();
  await cell(page, "H2").click({ modifiers: ["Shift"] });
  await page.getByRole("button", { name: "Gộp ô", exact: true }).click();
  await page.waitForFunction(
    () =>
      document.querySelector('[data-cell="G1"]')?.getAttribute("colspan") ===
        "2" && !document.querySelector('[data-cell="H1"]'),
    null,
    { timeout: 3000 },
  );
  console.log("PASS  merge G1:H2 renders one block (H1 covered)");

  await cell(page, "I1").click({ button: "right" });
  await page
    .getByTestId("v2-context-menu")
    .getByRole("menuitem", { name: /Thêm\/Sửa ghi chú/ })
    .click();
  await page.locator('[data-note-input="true"]').fill("Ghi chú E2E");
  await page.locator('[data-note-save="true"]').click();
  await page
    .locator('[data-cell="I1"] [data-cell-note="true"]')
    .waitFor({ timeout: 3000 });
  console.log("PASS  note added via context menu shows corner mark");
}

async function checkPersisted(page) {
  await saveOk(page);
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await page
    .locator('[data-sheet-tabs-bar="true"]')
    .getByText("Sheet2", { exact: true })
    .click();
  await waitCellText(page, "A4", "2");
  const merged = await cell(page, "G1").getAttribute("rowspan");
  if (merged !== "2") throw new Error("Merge lost after reload");
  await page
    .locator('[data-cell="I1"] [data-cell-note="true"]')
    .waitFor({ timeout: 3000 });
  console.log("PASS  merge and note persist after save + reload");
}

export async function runSpreadsheetStory7Checks(page, context) {
  await checkAutoSumSubtotal(page);
  await checkTwoTabs(page, context);
  await page.getByRole("button", { name: "Thêm trang tính" }).click();
  await checkMoveRow(page);
  await checkHideRows(page);
  await checkMergeAndNote(page);
  await checkPersisted(page);
}
