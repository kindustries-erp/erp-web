import { describe, expect, it } from "vitest";
import {
  buildFormulaWorkbook,
  type ReconciliationSheetSpec,
} from "@/v2/core/reconciliation";
import { checkPageFormulas } from "@/v2/core/reconciliation/testing/pageFormulaCheck";
import { evaluateWorkbook } from "@/v2/core/spreadsheet-core";
import { financeReconFixture as view } from "../testing/financeRecon.fixture";
import type {
  FinanceReconDraftRow,
  FinanceReconSheetKey,
} from "./financeRecon.type";
import { financeReconSheets } from "./financeReconColumns.rule";
import { setFinanceLink } from "./financeReconDraft.rule";
import { buildFinanceRecon, indexFinanceRecon } from "./financeReconModel.rule";
import {
  createFinanceRows,
  financeReconTotals,
} from "./financeReconSheet.rule";
import { financeReconSheetSpecs } from "./financeReconWorkbook.rule";

const labels = {
  total: "Tổng",
  totalIn: "Tổng thu",
  totalOut: "Tổng chi",
  flow: "Thu / Chi",
  shown: "Đang hiện",
  mismatch: "Khác trang",
};
const k = (key: string) => key;
const index = indexFinanceRecon(view);

function build(
  draft: FinanceReconDraftRow[] = [],
  isHidden: (index: number) => boolean = () => false,
) {
  const model = buildFinanceRecon(view, index, draft);
  const rowsOf = createFinanceRows({
    model,
    extra: new Set(["statement:s1"]),
    k,
  });
  const specs = financeReconSheetSpecs(model, rowsOf, k);
  const sources = financeReconSheets(view.sourceType, k).map((s) => {
    const rows = rowsOf(s.key);
    const shown = rows.filter((_, i) => !isHidden(i));
    return {
      ...s,
      rows,
      hiddenKeys: [],
      hiddenRowIds: new Set(
        rows.filter((_, i) => isHidden(i)).map((r) => r.id),
      ),
      totals: financeReconTotals(s.key, shown, s.columns, ""),
      spec: specs[s.key] as unknown as ReconciliationSheetSpec,
    };
  });
  const built = buildFormulaWorkbook(sources, labels);
  const held = built.sheets.flatMap((s) =>
    Object.entries(s.cells)
      .filter(([, c]) => c.note === labels.mismatch)
      .map(([addr, c]) => `${s.id}!${addr}=${c.raw}`),
  );
  const addressOf = (
    sheet: FinanceReconSheetKey,
    rowId: string,
    column: string,
  ) => {
    const source = sources.find((s) => s.key === sheet)!;
    const first = built.sheets.find(
      (s) => s.id === `recon-${sheet}`,
    )!.filterRow!;
    const col = source.columns.findIndex((c) => c.key === column);
    const row = source.rows.findIndex((r) => r.id === rowId);
    return `${String.fromCharCode(65 + col)}${first + 2 + row}`;
  };
  return { ...built, sources, held, addressOf };
}
const two = setFinanceLink(
  setFinanceLink([], index, {
    sourceId: "s1",
    invoiceId: "i1",
    amount: 3_000_000,
  }),
  index,
  { sourceId: "s1", invoiceId: "i2", amount: 1_500_000 },
);

describe("bảng tính có công thức từ đối soát sao kê và hóa đơn", () => {
  it.each([
    ["lúc mở", []],
    ["một khoản tiền hai hóa đơn", two],
  ])("%s: năm sheet ra đúng số trên trang", (_, draft) => {
    const { held, sources, sheets, addressOf } = build(
      draft as FinanceReconDraftRow[],
    );
    expect(held).toEqual([]);
    const fixed = sources.flatMap((s, i) =>
      s.rows
        .filter((r) => typeof r.cells.left === "number")
        .filter(
          (r) =>
            !sheets[i].cells[addressOf(s.key, r.id, "left")].raw.startsWith(
              "=",
            ),
        )
        .map((r) => r.id),
    );
    expect(fixed).toEqual([]);
  });

  it("công thức hiện ở thanh nhập tính lại ra đúng số của ô", () => {
    const { wrong, checked } = checkPageFormulas(build(two).sources);
    expect(wrong).toEqual([]);
    for (const sheet of ["statement", "invoice"])
      expect([...checked[sheet]]).toEqual(
        expect.arrayContaining(["left", "verdict"]),
      );
  });

  it("đang lọc: hàng tổng bằng trang", () => {
    expect(build(two, (i) => i % 2 === 1).held).toEqual([]);
  });

  it("sửa số cấn ở sheet theo sao kê: còn lại, kết luận và hai sheet chứng từ đổi theo", () => {
    const { sheets, addressOf } = build(two);
    const at = addressOf("statement", "statement:s1", "amount");
    const values = evaluateWorkbook(
      sheets.map((s) =>
        s.id === "recon-statement"
          ? { ...s, cells: { ...s.cells, [at]: { raw: "3500000" } } }
          : s,
      ),
    );
    const read = (sheet: FinanceReconSheetKey, row: string, column: string) =>
      values[`recon-${sheet}`][addressOf(sheet, row, column)].value;
    expect(read("statement", "statement:s1", "left")).toBe(0);
    expect(read("statement", "statement:s1", "verdict")).toBe(
      "page.verdictOf.done",
    );
    expect(read("out", "out:i1", "left")).toBe(-500_000);
    expect(read("bank", "bank:s1", "used")).toBe(5_000_000);
  });
});
