// Dùng chung cho hai kịch bản đối soát trên web: đi bằng bàn phím khi chưa bấm ô nào, bảng tính có công thức, file
// Excel tính lại bằng LibreOffice (`soffice`).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import * as XLSX from "xlsx";

const SELECTED = '[data-testid="reconciliation-sheet-grid"] td[data-selected]';

/** Chờ tới khi đúng, tối đa 4 giây. */
async function until(page, test) {
  for (let i = 0; i < 40; i++) {
    if (await test()) return true;
    await page.waitForTimeout(100);
  }
  return false;
}

/** Không chạm chuột: mũi tên đi được ở mọi sheet, Alt+↑/↓ và Ctrl+Shift+PgUp/PgDn đổi sheet. Trả danh sách chỗ hỏng. */
export async function keyboardTour(page) {
  const failed = [];
  // Nút Cả năm / Trong kỳ cũng là tab, nên chỉ lấy tab ở thanh sheet.
  const tabs = page.locator('[data-sheet-tabs-bar] [role="tab"]');
  const names = await tabs.allInnerTexts();
  const at = async () => {
    const cells = page.locator(SELECTED);
    if ((await cells.count()) !== 1) return "";
    const cell = cells.first();
    return `${await cell.getAttribute("data-row")}|${await cell.getAttribute("data-key")}`;
  };
  const isOn = (i) =>
    until(
      page,
      async () => (await tabs.nth(i).getAttribute("aria-selected")) === "true",
    );
  const walks = async (label) => {
    const rows = await page
      .locator('[data-testid="reconciliation-sheet-grid"] td[data-key]')
      .count();
    if (!rows) return;
    if (!(await until(page, async () => (await at()) !== ""))) {
      failed.push(`${label}: chưa đứng ở ô nào`);
      return;
    }
    const from = await at();
    await page.keyboard.press("ArrowRight");
    if (!(await until(page, async () => (await at()) !== from)))
      failed.push(`${label}: mũi tên không chạy`);
    await page.keyboard.press("ArrowLeft");
  };
  await walks(names[0]);
  for (let i = 1; i < names.length; i++) {
    await page.keyboard.press("Alt+ArrowDown");
    if (!(await isOn(i))) failed.push(`Alt+↓ không sang ${names[i]}`);
    await walks(names[i]);
  }
  await page.keyboard.press("Alt+ArrowUp");
  if (!(await isOn(names.length - 2))) failed.push("Alt+↑ không chạy");
  await page.keyboard.press("Control+Shift+PageDown");
  if (!(await isOn(names.length - 1))) failed.push("Ctrl+Shift+PgDn");
  await page.keyboard.press("Control+Shift+PageUp");
  if (!(await isOn(names.length - 2))) failed.push("Ctrl+Shift+PgUp");
  // Bấm tên sheet rồi gõ phím ngay.
  await tabs.first().click();
  await isOn(0);
  await walks(`bấm ${names[0]}`);
  // Đang gõ ở ô tìm kiếm thì phím là của ô đó.
  const before = await at();
  const search = page.getByLabel("Tìm kiếm...");
  await search.click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(300);
  const typing = await search.evaluate((el) => el === document.activeElement);
  if (!typing || (await at()) !== before)
    failed.push("phím nhảy khỏi ô tìm kiếm");
  await page.keyboard.press("Escape");
  return failed;
}

const refOf = (row, col) => XLSX.utils.encode_cell({ r: row, c: col });

/** Một sheet của bảng tính: địa chỉ ô theo tên cột và theo chữ ở một cột. */
export function readSheet(sheet) {
  const header = sheet.filterRow;
  const columns = Array.from(
    { length: sheet.colCount },
    (_, c) => sheet.cells[refOf(header, c)]?.raw ?? "",
  );
  const rows = Array.from(
    { length: (sheet.filterRowEnd ?? header) - header },
    (_, i) => header + 1 + i,
  );
  const hidden = new Set(sheet.hiddenRows ?? []);
  const raw = (row, name) =>
    sheet.cells[refOf(row, columns.indexOf(name))]?.raw ?? "";
  return {
    columns,
    rows,
    shown: rows.filter((r) => !hidden.has(r)),
    raw,
    ref: (row, name) => refOf(row, columns.indexOf(name)),
    find: (name, text) => rows.find((r) => raw(r, name).includes(text)),
    formulas: Object.values(sheet.cells).filter((c) => c.raw?.startsWith("="))
      .length,
    // Ghi chú ở hàng tên cột là câu hướng dẫn, không phải ô lệch.
    held: Object.entries(sheet.cells).filter(
      ([ref, c]) => c.note && XLSX.utils.decode_cell(ref).r !== header,
    ).length,
    filters: Object.fromEntries(
      Object.entries(sheet.columnFilters ?? {}).map(([c, values]) => [
        columns[c],
        values,
      ]),
    ),
  };
}

/** Số điều kiện lọc và ghi chú tên cột trong file .xlsx gốc (LibreOffice lưu lại thì có thể mất). */
export function excelLook(path) {
  const read = (part) =>
    execFileSync("unzip", ["-p", path, part], {
      maxBuffer: 1 << 28,
    }).toString();
  const sheet = read("xl/worksheets/sheet1.xml");
  return {
    filterColumns: (sheet.match(/<filterColumn /g) ?? []).length,
    frozen: /<pane [^>]*state="frozen"/.test(sheet),
  };
}

/** Mở file .xlsx bằng LibreOffice để tính lại mọi công thức, rồi đọc kết quả. */
export function recalculated(path) {
  const dir = mkdtempSync(join(tmpdir(), "e2e-xlsx-"));
  try {
    execFileSync(
      "soffice",
      [
        `-env:UserInstallation=file://${dir}/profile`,
        "--headless",
        "--convert-to",
        "xlsx:Calc MS Excel 2007 XML",
        "--outdir",
        join(dir, "out"),
        path,
      ],
      { stdio: "ignore", timeout: 90000 },
    );
    const name = basename(path).replace(/\.[^.]*$/, "");
    const book = XLSX.read(readFileSync(join(dir, "out", `${name}.xlsx`)), {
      cellStyles: true,
    });
    // LibreOffice bỏ dấu ẩn ở sheet có điều kiện lọc: lấy hàng ẩn theo file gốc.
    const source = XLSX.read(readFileSync(path), { cellStyles: true });
    for (const sheet of book.SheetNames)
      book.Sheets[sheet]["!rows"] = source.Sheets[sheet]?.["!rows"];
    return book;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Ô lỗi của mọi sheet, vd. `Đối soát!H4 #REF!`. */
export const errorCells = (book) =>
  book.SheetNames.flatMap((name) =>
    Object.entries(book.Sheets[name])
      .filter(([, cell]) => cell?.t === "e")
      .map(([ref, cell]) => `${name}!${ref} ${cell.w ?? cell.v}`),
  );

const digits = (text) => String(text ?? "").replace(/[^\d-]/g, "");

/** So từng ô đang hiện của một sheet Excel với file CSV (số trên trang). Trả danh sách ô lệch. */
export function compareWithCsv(sheet, csv, headerRow) {
  const range = XLSX.utils.decode_range(sheet["!ref"]);
  const columns = [];
  for (let c = 0; c <= range.e.c; c++) {
    if (!sheet["!cols"]?.[c]?.hidden) columns.push(c);
  }
  const rows = [];
  for (let r = headerRow; r <= range.e.r; r++) {
    if (!sheet["!rows"]?.[r]?.hidden) rows.push(r);
  }
  const wrong = [];
  csv.forEach((line, i) =>
    line.forEach((text, c) => {
      const cell = sheet[refOf(rows[i], columns[c])];
      if (cell?.t !== "n") {
        // Ô tính phải ra số; chữ thì so nguyên văn.
        if ((cell?.v ?? "") !== text && digits(text) !== "")
          wrong.push(
            `${refOf(rows[i], columns[c])}: ${cell?.v ?? "trống"} / ${text}`,
          );
        return;
      }
      const percent = text.includes("%") || /^0[.,]\d+$/.test(text);
      if (!percent && digits(Math.round(cell.v)) !== digits(text))
        wrong.push(`${refOf(rows[i], columns[c])}: ${cell.v} / ${text}`);
    }),
  );
  return wrong;
}
