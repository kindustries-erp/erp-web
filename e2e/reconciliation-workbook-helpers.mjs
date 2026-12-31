// Đọc, điền và chụp sheet Đối soát của file đối soát garage trong E2E. exceljs nằm ở repo API (web không phụ thuộc).
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

const ExcelJS = createRequire(
  new URL("../../erp-api/package.json", import.meta.url),
)("exceljs");

const HEADER_ROW = 3;
/** Công thức ra 0 hoặc rỗng thì exceljs không giữ `result`. */
const plain = (cell) =>
  cell.formula ? (cell.result ?? "") : (cell.value ?? "");

export async function readBook(path) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path);
  return wb;
}

/** Sheet Đối soát: đọc và điền theo tên cột. `rows` là hàng của phiếu, `spare` là hàng trống cuối sheet. */
export function workSheet(wb) {
  const ws = wb.getWorksheet("Đối soát");
  const headers = ws.getRow(HEADER_ROW).values.map(String);
  const col = (header) => headers.indexOf(header);
  const cell = (n, header) => ws.getRow(n).getCell(col(header));
  const at = (n, header) => plain(cell(n, header));
  const all = [];
  for (let n = HEADER_ROW + 1; n <= ws.rowCount; n++) all.push(n);
  const fill = (n, values) => {
    for (const [header, value] of Object.entries(values))
      cell(n, header).value = value;
  };
  return {
    cell,
    at,
    fill,
    rows: all.filter((n) => at(n, "Mã PDV")),
    spare: all.filter((n) => !at(n, "Mã PDV")),
  };
}

/** Tìm mã chứng từ trong một sheet nguồn theo chuỗi có trong hàng. */
export function sourceCode(wb, sheet, header, mark) {
  const ws = wb.getWorksheet(sheet);
  const headers = ws.getRow(headerRowOf(ws, header)).values.map(String);
  let code = "";
  ws.eachRow((row) => {
    if (JSON.stringify(row.values).includes(mark))
      code ||= String(plain(row.getCell(headers.indexOf(header))));
  });
  return code;
}
const headerRowOf = (ws, header) => {
  for (let n = 1; n <= 5; n++)
    if ((ws.getRow(n).values ?? []).includes(header)) return n;
  throw new Error(`Sheet ${ws.name} không có cột ${header}`);
};

/**
 * Tính lại công thức như khi mở bằng Excel (LibreOffice). Máy không có LibreOffice thì trả null.
 * LibreOffice giữ kết quả ghi sẵn, nên phải bỏ kết quả ở bản chép `copy` trước khi tính.
 */
export async function recalculated(source, copy) {
  const wb = await readBook(source);
  wb.eachSheet((ws) => {
    ws.conditionalFormattings = [];
    ws.eachRow((row) =>
      row.eachCell((c) => {
        if (c.formula) c.value = { formula: c.formula };
      }),
    );
  });
  await wb.xlsx.writeFile(copy);
  const dir = mkdtempSync(join(tmpdir(), "doi-soat-"));
  try {
    execFileSync(
      "soffice",
      [
        `-env:UserInstallation=file://${dir}/profile`,
        "--headless",
        "--convert-to",
        "xlsx:Calc MS Excel 2007 XML",
        "--outdir",
        dir,
        copy,
      ],
      { stdio: "ignore", timeout: 60000 },
    );
    return await readBook(join(dir, basename(copy)));
  } catch {
    return null;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const show = (value) => {
  if (value instanceof Date)
    return value.toISOString().slice(0, 10).split("-").reverse().join("/");
  return typeof value === "number"
    ? value.toLocaleString("vi-VN")
    : String(value);
};
const escape = (text) =>
  text.replace(
    /[&<>]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c],
  );

/** Vẽ các hàng của sheet Đối soát thành bảng HTML đúng màu ô trong file, để chụp ảnh bước điền file. */
export function workSheetHtml(wb, styles, rowNumbers, headers) {
  const values = workSheet(wb);
  const look = workSheet(styles);
  const color = (n, h) =>
    (look.cell(n, h).fill?.fgColor?.argb ?? "FFFFFFFF").slice(2);
  const line = (n) =>
    `<tr>${headers
      .map((h) => {
        const v = values.at(n, h);
        return `<td data-cell="${n}:${h}" style="background:#${color(n, h)};text-align:${typeof v === "number" ? "right" : "left"}">${escape(show(v))}</td>`;
      })
      .join("")}</tr>`;
  return `<!doctype html><meta charset="utf-8"><style>
    body{margin:24px;font:13px Arial,sans-serif;color:#1f2937}
    table{border-collapse:collapse;background:#fff}
    td,th{border:1px solid #cbd5e1;padding:7px 9px;max-width:150px;overflow-wrap:anywhere}
    th{background:#e6f4f2;text-align:left}
  </style><table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rowNumbers.map(line).join("")}</tbody></table>`;
}
