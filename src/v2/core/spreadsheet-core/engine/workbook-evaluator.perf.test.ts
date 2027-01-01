import { describe, expect, it } from "vitest";
import type { SpreadsheetSheet } from "../model";
import { formatCellAddress } from "./cell-address";
import { evaluateWorkbook } from "./workbook-evaluator";

const ROWS = 10_000;
const big = (): SpreadsheetSheet => {
  const cells: SpreadsheetSheet["cells"] = {};
  for (let r = 0; r < ROWS; r += 1)
    for (let c = 0; c < 20; c += 1)
      cells[formatCellAddress(r, c)] = {
        raw: c === 0 ? `Nhóm ${r % 50}` : String(r + c),
      };
  for (let i = 0; i < 50; i += 1)
    cells[formatCellAddress(i, 21)] = {
      raw: `=SUMIFS(B1:B${ROWS},A1:A${ROWS},"Nhóm ${i}")`,
    };
  return { id: "s", name: "S", rowCount: ROWS, colCount: 22, cells };
};

describe("evaluateWorkbook với bảng 10.000 dòng", () => {
  it("sửa một ô: tính đúng, dùng lại kết quả các ô không đổi", () => {
    const sheet = big();
    const first = evaluateWorkbook([sheet]).s;
    const edited = {
      ...sheet,
      cells: { ...sheet.cells, B1: { raw: "1001" } },
    };
    const started = performance.now();
    const second = evaluateWorkbook([edited]).s;
    const took = performance.now() - started;
    expect(second.C2).toBe(first.C2);
    expect(second.V1.value).toBe(Number(first.V1.value) + 1000);
    expect(second.V2.value).toBe(first.V2.value);
    // Ngưỡng rộng cho máy CI; máy dev đo ở E2E.
    if (process.env.SHOW_MS) process.stderr.write(`TOOK ${took}\n`);
    expect(took).toBeLessThan(1500);
  });

  it("3.000 hàng, mỗi hàng dò và cộng theo mã trên 3.000 hàng khác, vẫn nhanh", () => {
    const N = 3000;
    const cells: SpreadsheetSheet["cells"] = {};
    for (let r = 2; r <= N + 1; r += 1) {
      cells[`A${r}`] = { raw: `HD-${r}` };
      cells[`B${r}`] = { raw: String(r) };
      cells[`C${r}`] = {
        raw: `=SUMIFS($B$2:$B$${N + 1},$A$2:$A$${N + 1},A${r})`,
      };
      cells[`D${r}`] = {
        raw: `=INDEX($B$2:$B$${N + 1},MATCH(A${r},$A$2:$A$${N + 1},0))`,
      };
      cells[`E${r}`] = { raw: `=SUBTOTAL(103,A${r})` };
    }
    const sheet: SpreadsheetSheet = {
      id: "big",
      name: "Big",
      rowCount: N + 1,
      colCount: 5,
      hiddenRows: Array.from({ length: N / 2 }, (_, i) => i * 2 + 1),
      cells,
    };
    const started = performance.now();
    const result = evaluateWorkbook([sheet]).big;
    let total = 0;
    let shown = 0;
    for (let r = 2; r <= N + 1; r += 1) {
      total +=
        (result[`C${r}`].value as number) - (result[`D${r}`].value as number);
      shown += result[`E${r}`].value as number;
    }
    expect(total).toBe(0);
    expect(shown).toBe(N / 2);
    expect(performance.now() - started).toBeLessThan(1500);
  });
});
