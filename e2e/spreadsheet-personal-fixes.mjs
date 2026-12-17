// E2E Story 6 (/spreadsheet-personal): tự đóng ngoặc khi Enter, Ctrl+Shift+mũi tên khi trỏ ô,
// Ctrl+C / Ctrl+V / Ctrl+Shift+V qua sự kiện clipboard native, SUBTOTAL bỏ dòng bị lọc.
// Gọi từ spreadsheet-personal.e2e.mjs sau runSpreadsheetOpsChecks.
import {
  cell,
  formulaInput,
  rawOf,
  setCell,
  waitCellText,
} from "./spreadsheet-personal-ops.mjs";

async function checkAutoCloseParens(page) {
  await setCell(page, "N1", "5");
  await setCell(page, "N2", "7");
  await setCell(page, "N3", "=SUM(N1:N2");
  await waitCellText(page, "N3", "12");
  const raw = await rawOf(page, "N3");
  if (raw !== "=SUM(N1:N2)") throw new Error(`Auto-close failed: ${raw}`);
  console.log("PASS  Enter auto-closes parentheses: =SUM(N1:N2 -> =SUM(N1:N2)");
}

async function checkCtrlShiftPoint(page) {
  await setCell(page, "R1", "1");
  await setCell(page, "R2", "2");
  await setCell(page, "R3", "3");
  await cell(page, "R4").dblclick();
  const editor = page.locator('[data-cell-editor="true"]');
  await editor.waitFor({ state: "visible", timeout: 3000 });
  await page.keyboard.type("=SUM(");
  await page.keyboard.press("Control+Shift+ArrowUp");
  const live = await editor.inputValue();
  if (live !== "=SUM(R1:R3") {
    throw new Error(`Ctrl+Shift+Up point expected =SUM(R1:R3, got ${live}`);
  }
  await page.keyboard.press("Enter");
  await waitCellText(page, "R4", "6");
  console.log("PASS  =SUM( + Ctrl+Shift+Up -> =SUM(R1:R3 ; Enter closes -> 6");
}

async function checkClipboard(page) {
  await setCell(page, "S1", "=R1*10");
  await waitCellText(page, "S1", "10");
  await cell(page, "S1").click();
  await page.keyboard.press("Control+c");
  await cell(page, "S2").click();
  await page.keyboard.press("Control+v");
  await waitCellText(page, "S2", "20");
  const pasted = await rawOf(page, "S2");
  if (pasted !== "=R2*10")
    throw new Error(`Ctrl+V should shift ref: ${pasted}`);

  await cell(page, "S1").click();
  await page.keyboard.press("Control+c");
  await cell(page, "T1").click();
  await page.keyboard.press("Control+Shift+v");
  await waitCellText(page, "T1", "10");
  const values = await rawOf(page, "T1");
  if (values !== "10")
    throw new Error(`Ctrl+Shift+V should paste value: ${values}`);
  console.log(
    "PASS  Ctrl+C/Ctrl+V shifts formula (=R2*10), Ctrl+Shift+V pastes value 10",
  );
}

async function checkSubtotalWithFilter(page) {
  await setCell(page, "O2", "x");
  await setCell(page, "O3", "y");
  await setCell(page, "O4", "x");
  await setCell(page, "P2", "10");
  await setCell(page, "P3", "20");
  await setCell(page, "P4", "30");
  await setCell(page, "Q1", "=SUBTOTAL(9,P2:P4)");
  await waitCellText(page, "Q1", "60");
  await cell(page, "O2").click({ button: "right" });
  await page
    .getByTestId("v2-context-menu")
    .getByRole("menuitem", { name: /Lọc theo giá trị ô/ })
    .first()
    .click();
  await waitCellText(page, "Q1", "40");
  console.log("PASS  =SUBTOTAL(9,P2:P4) = 60, filter O = x -> 40");
}

export async function runSpreadsheetFixChecks(page) {
  await checkAutoCloseParens(page);
  await checkCtrlShiftPoint(page);
  await checkClipboard(page);
  // Lọc ẩn nhiều dòng của sheet nên chạy cuối.
  await checkSubtotalWithFilter(page);
  await formulaInput(page).waitFor({ state: "visible" });
}
