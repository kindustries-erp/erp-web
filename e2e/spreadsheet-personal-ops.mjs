// Các bước E2E thao tác kiểu Excel cho /spreadsheet-personal (gọi từ spreadsheet-personal.e2e.mjs):
// gợi ý hàm hiển thị trong viewport + trỏ ô bằng mũi tên, fill handle, Ctrl+H thay tất cả,
// VLOOKUP, trạng thái active của nút In đậm, menu chuột phải chèn dòng làm dời công thức.

export const cell = (page, ref) => page.locator(`[data-cell="${ref}"]`);
export const formulaInput = (page) =>
  page.locator('input[placeholder*="=SUM"]');

async function centerOf(page, ref) {
  const b = await cell(page, ref).boundingBox();
  if (!b) throw new Error(`Missing ${ref} box`);
  return [b.x + b.width / 2, b.y + b.height / 2];
}

export async function setCell(page, ref, value) {
  await cell(page, ref).click();
  await formulaInput(page).fill(value);
  await formulaInput(page).press("Enter");
}

export async function waitCellText(page, ref, expected) {
  await page.waitForFunction(
    ([r, text]) =>
      document.querySelector(`[data-cell="${r}"]`)?.textContent?.trim() ===
      text,
    [ref, expected],
    { timeout: 5000 },
  );
}

export async function rawOf(page, ref) {
  await cell(page, ref).click();
  return formulaInput(page).inputValue();
}

async function checkPointMode(page) {
  await setCell(page, "G2", "10");
  await setCell(page, "G3", "20");
  await setCell(page, "G4", "30");
  await cell(page, "G1").dblclick();
  const editor = page.locator('[data-cell-editor="true"]');
  await editor.fill("=SU");
  const assist = page.locator('[data-formula-assist="true"]').first();
  await assist.waitFor({ state: "visible", timeout: 3000 });
  const visible = await assist.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const inViewport =
      r.width > 0 &&
      r.height > 0 &&
      r.top >= 0 &&
      r.left >= 0 &&
      r.bottom <= window.innerHeight &&
      r.right <= window.innerWidth;
    const hit = document.elementFromPoint(
      r.left + r.width / 2,
      r.top + r.height / 2,
    );
    return inViewport && Boolean(hit && el.contains(hit));
  });
  if (!visible) throw new Error("Formula assist is clipped or off-screen");
  await editor.press("Tab");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Shift+ArrowDown");
  const live = await editor.inputValue();
  if (live !== "=SUM(G3:G4") {
    throw new Error(`Point mode expected =SUM(G3:G4, got ${live}`);
  }
  await page.keyboard.type(")");
  await page.keyboard.press("Enter");
  await waitCellText(page, "G1", "50");
  console.log(
    "PASS  formula assist visible in viewport; Tab, Down, Down, Shift+Down -> =SUM(G3:G4) = 50",
  );
}

async function checkFillHandle(page) {
  await setCell(page, "I1", "1");
  await setCell(page, "I2", "2");
  await page.mouse.move(...(await centerOf(page, "I1")));
  await page.mouse.down();
  await page.mouse.move(...(await centerOf(page, "I2")));
  await page.mouse.up();
  const handle = cell(page, "I2").locator('[data-fill-handle="true"]');
  const hb = await handle.boundingBox();
  if (!hb) throw new Error("Fill handle not shown on I2");
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await page.mouse.down();
  await page.mouse.move(...(await centerOf(page, "I3")), { steps: 4 });
  await page.mouse.move(...(await centerOf(page, "I4")), { steps: 4 });
  await page.mouse.up();
  await waitCellText(page, "I3", "3");
  await waitCellText(page, "I4", "4");
  console.log("PASS  fill handle: 1, 2 -> 3, 4");
}

async function checkReplaceAll(page) {
  await setCell(page, "J1", "foo");
  await setCell(page, "J2", "foo x");
  await cell(page, "J1").click();
  await page.keyboard.press("Control+h");
  const panel = page.locator('[data-spreadsheet-find="true"]');
  await panel.waitFor({ state: "visible", timeout: 3000 });
  await panel.getByLabel("Tìm...").fill("foo");
  await panel.getByLabel("Thay bằng...").fill("bar");
  await panel.getByRole("button", { name: "Thay tất cả" }).click();
  await waitCellText(page, "J1", "bar");
  await waitCellText(page, "J2", "bar x");
  await panel.getByLabel("Tìm...").press("Escape");
  await panel.waitFor({ state: "detached", timeout: 3000 });
  console.log("PASS  Ctrl+H replace all: foo -> bar (J1, J2)");
}

async function checkVlookup(page) {
  await setCell(page, "K1", "a");
  await setCell(page, "L1", "5");
  await setCell(page, "K2", "b");
  await setCell(page, "L2", "7");
  await setCell(page, "M1", '=VLOOKUP("b",K1:L2,2,0)');
  await waitCellText(page, "M1", "7");
  console.log('PASS  =VLOOKUP("b",K1:L2,2,0) = 7');
}

async function checkBoldActive(page) {
  await cell(page, "K1").click();
  const bold = page.getByRole("button", { name: "In đậm", exact: true });
  const italic = page.getByRole("button", { name: "In nghiêng", exact: true });
  await bold.click();
  await page.mouse.move(...(await centerOf(page, "C6")));
  await page.waitForFunction(
    () =>
      document
        .querySelector('button[aria-label="In đậm"]')
        ?.getAttribute("aria-pressed") === "true",
    null,
    { timeout: 3000 },
  );
  await page.waitForTimeout(250);
  const bg = (loc) =>
    loc.evaluate((el) => {
      const cs = getComputedStyle(el);
      return `${cs.backgroundColor}|${cs.borderColor}|${cs.color}`;
    });
  const [on, off] = [await bg(bold), await bg(italic)];
  if (on === off) throw new Error(`Bold active looks like inactive: ${on}`);
  console.log(`PASS  bold button active style differs (${on} vs ${off})`);
}

async function checkContextInsertRow(page) {
  await cell(page, "G3").click({ button: "right" });
  await page
    .getByTestId("v2-context-menu")
    .getByRole("menuitem", { name: /Chèn dòng phía trên/ })
    .first()
    .click();
  await waitCellText(page, "G1", "50");
  const raw = await rawOf(page, "G1");
  if (raw !== "=SUM(G4:G5)") {
    throw new Error(`Insert row above G3 should shift to G4:G5, got ${raw}`);
  }
  console.log(
    "PASS  right-click -> insert row above: =SUM(G3:G4) -> =SUM(G4:G5)",
  );
}

export async function runSpreadsheetOpsChecks(page) {
  await checkPointMode(page);
  await checkFillHandle(page);
  await checkReplaceAll(page);
  await checkVlookup(page);
  await checkBoldActive(page);
  await checkContextInsertRow(page);
}
