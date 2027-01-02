import { describe, expect, it } from "vitest";
import {
  buildFormulaWorkbook,
  type ReconciliationSheetSpec,
} from "@/v2/core/reconciliation";
import { checkPageFormulas } from "@/v2/core/reconciliation/testing/pageFormulaCheck";
import { evaluateWorkbook } from "@/v2/core/spreadsheet-core";
import { garageReconWebFixture as view } from "../testing/garageReconWeb.fixture";
import type {
  GarageReconDraftRow,
  GarageReconWebView,
} from "./garageReconWeb.type";
import { computeGarageRecon } from "./garageReconWebCalc.rule";
import { addDraftRow, setDraftCell } from "./garageReconWebDraft.rule";
import { splitFlowCells } from "./garageReconWebFlow.rule";
import {
  sheetTotals,
  toGridColumns,
  visibleSheets,
} from "./garageReconWebSheet.rule";
import { garageReconSheetSpecs } from "./garageReconWorkbook.rule";

const labels = {
  total: "Tổng",
  totalIn: "Tổng thu",
  totalOut: "Tổng chi",
  flow: "Thu / Chi",
  shown: "Đang hiện",
  mismatch: "Khác trang",
};
const k = (key: string) => key;

/** Cột phải là công thức ở mọi ô có số. */
const FORMULAS: Record<string, string[]> = {
  work: [
    "amountDiff",
    "cash",
    "statement",
    "invoice",
    "paidIn",
    "paidOut",
    "leftIn",
    "leftOut",
    "noStatement",
    "noInvoice",
    "verdict",
  ],
  info: [
    "preTax",
    "vat",
    "total",
    "receivableCustomer",
    "receivableInsurer",
    "received",
    "receivableLeft",
    "supplier",
    "commission",
    "payable",
    "paid",
    "payableLeft",
    "profit",
    "margin",
    "verdict",
  ],
  cash: ["counted", "used", "left"],
  out: ["vat", "total", "counted", "used", "left"],
  in: ["vat", "total", "counted", "used", "left"],
  bank: ["counted", "used", "left"],
};

function build(
  draft: GarageReconDraftRow[] = [],
  source: GarageReconWebView = view,
  isHidden: (sheet: string, index: number) => boolean = () => false,
) {
  const computed = splitFlowCells(computeGarageRecon(source, draft));
  const specs = garageReconSheetSpecs(source, computed, k);
  const sources = visibleSheets(source).map(({ key, label, columns }) => {
    const grid = toGridColumns(key, columns, (c) => c.header);
    const rows = computed[key] ?? [];
    return {
      key,
      label,
      columns: grid,
      rows,
      hiddenKeys: [],
      hiddenRowIds: new Set(
        rows.filter((_, i) => isHidden(key, i)).map((r) => r.id),
      ),
      totals: sheetTotals(
        key,
        rows.filter((_, i) => !isHidden(key, i)),
        grid,
        "Tổng",
      ),
      spec: specs[key] as unknown as ReconciliationSheetSpec,
    };
  });
  const built = buildFormulaWorkbook(sources, labels);
  const held = built.sheets.flatMap((s) =>
    Object.entries(s.cells)
      .filter(([, c]) => c.note === labels.mismatch)
      .map(([addr, c]) => `${s.name}!${addr}=${c.raw}`),
  );
  const sheetOf = (key: string) =>
    built.sheets.find((s) => s.id === `recon-${key}`)!;
  const letter = (key: string, column: string) => {
    const at = sources
      .find((s) => s.key === key)!
      .columns.findIndex((c) => c.key === column);
    return at < 26
      ? String.fromCharCode(65 + at)
      : `A${String.fromCharCode(65 + at - 26)}`;
  };
  return { ...built, sources, held, sheetOf, letter };
}
const fill = (index: number, cells: Record<string, string | number>) =>
  Object.entries(cells).reduce<GarageReconDraftRow[]>(
    (draft, [key, value]) =>
      setDraftCell(
        draft,
        computeGarageRecon(view, draft).work![index],
        key,
        value,
      ),
    [],
  );

describe("bảng tính có công thức từ trang đối soát garage", () => {
  it("công thức hiện ở thanh nhập tính lại ra đúng số của ô, đủ các cột tính", () => {
    const { wrong, checked } = checkPageFormulas(build().sources);
    expect(wrong).toEqual([]);
    for (const [sheet, keys] of Object.entries(FORMULAS))
      expect([...checked[sheet]]).toEqual(expect.arrayContaining(keys));
  });

  it("sáu sheet: mọi ô tính là công thức và ra đúng số trên trang", () => {
    const { sources, held, sheetOf, letter } = build();
    expect(held).toEqual([]);
    const fixed: string[] = [];
    for (const { key, rows } of sources) {
      const first = sheetOf(key).filterRow! + 2;
      for (const column of FORMULAS[key]) {
        rows.forEach((r, i) => {
          const value = r.cells[column];
          if (value === null || value === undefined || value === "") return;
          const cell = sheetOf(key).cells[`${letter(key, column)}${first + i}`];
          if (!cell?.raw.startsWith("=")) fixed.push(`${key}[${i}].${column}`);
        });
      }
    }
    expect(fixed).toEqual([]);
  });

  it.each([
    [
      "phiếu mới",
      fill(5, {
        newDate: "2026-12-20",
        newAmount: 300_000,
        newMethod: "Tiền mặt",
      }),
    ],
    ["gắn sao kê", fill(1, { statementCode: "NH-2" })],
    ["hàng thêm chưa chọn hạng mục", addDraftRow([], "1")],
  ])("đã điền %s: vẫn khớp trang", (_, draft) => {
    expect(build(draft as GarageReconDraftRow[]).held).toEqual([]);
  });

  it("hàng bị lọc thì ẩn, hàng tổng bằng trang lúc đang lọc", () => {
    const { held, sheetOf } = build([], view, (_, i) => i % 2 === 1);
    expect(held).toEqual([]);
    expect(sheetOf("work").hiddenRows?.length).toBeGreaterThan(0);
  });

  it("không có quyền xem hóa đơn, sao kê: không có ô lỗi", () => {
    const limited = {
      ...view,
      access: { invoices: false, bank: false, cash: false },
    };
    const { held, sheets } = build([], limited);
    expect(held).toEqual([]);
    const errors = Object.values(evaluateWorkbook(sheets)).flatMap((cells) =>
      Object.values(cells).filter((c) => c.error),
    );
    expect(errors).toEqual([]);
  });

  it("sửa thuế suất: tiền thuế, tổng tiền, còn lại và hàng tổng đổi theo", () => {
    const { sheets, sheetOf, letter } = build();
    const read = (rate?: string) => {
      const next = sheets.map((s) =>
        rate && s.id === "recon-out"
          ? {
              ...s,
              cells: {
                ...s.cells,
                [`${letter("out", "vatRate")}3`]: { raw: rate },
              },
            }
          : s,
      );
      const values = evaluateWorkbook(next)["recon-out"];
      return ["vat", "total", "left"].flatMap((c) =>
        [3, 1].map((r) => Number(values[`${letter("out", c)}${r}`].value)),
      );
    };
    const preTax = Number(
      sheetOf("out").cells[`${letter("out", "preTax")}3`].raw,
    );
    const before = read();
    const after = read("0.5");
    const step = after[0] - before[0];
    expect(step).not.toBe(0);
    expect(Math.abs(after[0] - preTax * 0.5)).toBeLessThan(preTax * 0.1);
    expect(after.map((v, i) => v - before[i])).toEqual(before.map(() => step));
  });
});
