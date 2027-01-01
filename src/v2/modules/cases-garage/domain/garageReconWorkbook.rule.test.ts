import { describe, expect, it } from "vitest";
import type { SheetGridColumn } from "@/v2/core/reconciliation";
import { evaluateWorkbook } from "@/v2/core/spreadsheet-core";
import { garageReconWebFixture as view } from "../testing/garageReconWeb.fixture";
import { computeGarageRecon } from "./garageReconWebCalc.rule";
import { toGridColumns } from "./garageReconWebSheet.rule";
import {
  buildGarageReconWorkbook,
  tooLongSheets,
} from "./garageReconWorkbook.rule";

const column = (
  key: string,
  format: SheetGridColumn["format"],
): SheetGridColumn => ({ key, header: key, width: 100, format });

const one = (value: string | number, format: SheetGridColumn["format"]) =>
  buildGarageReconWorkbook([
    {
      key: "work",
      label: "Đối soát",
      columns: [column("a", format)],
      rows: [{ id: "1", cells: { a: value } }],
    },
  ]);

describe("buildGarageReconWorkbook", () => {
  it("đủ số dòng và tổng tiền như trang đối soát", () => {
    const computed = computeGarageRecon(view, []);
    const sources = view.sheets.map((s) => ({
      key: s.key,
      label: s.label,
      columns: toGridColumns(s.key, s.columns, true, (c) => c.header),
      rows: computed[s.key] ?? [],
    }));
    const sheets = buildGarageReconWorkbook(sources);
    const values = evaluateWorkbook(sheets);
    sources.forEach((source, i) => {
      const sheet = sheets[i];
      expect(sheet.name).toBe(source.label);
      source.columns.forEach((c, col) => {
        const letter = col < 26 ? String.fromCharCode(65 + col) : null;
        if (!letter || !c.sum) return;
        const got = source.rows.reduce(
          (sum, _, r) =>
            sum + Number(values[sheet.id][`${letter}${r + 2}`]?.value ?? 0),
          0,
        );
        const want = source.rows.reduce(
          (sum, r) => sum + Number(r.cells[c.key] ?? 0),
          0,
        );
        expect(got).toBe(want);
      });
    });
  });

  it.each(["0123", "1482", "=1+1", "'x", "TRUE", "1e5"])(
    "chữ %s giữ nguyên là chữ",
    (text) => {
      const sheets = one(text, "text");
      expect(evaluateWorkbook(sheets)["recon-work"].A2.value).toBe(text);
    },
  );

  it("ngày hiện dd/mm/yyyy; số tiền là số", () => {
    expect(one("2026-12-05", "date")[0].cells.A2.raw).toBe("05/12/2026");
    expect(one(1500000, "money")[0].cells.A2.raw).toBe("1500000");
  });

  it("dòng tổng chỉ có khi in; thu và chi ghi riêng", () => {
    const source = {
      key: "work",
      label: "Đối soát",
      columns: [
        column("a", "text"),
        column("b", "money"),
        column("c", "money"),
      ],
      rows: [{ id: "1", cells: { a: "x", b: 5, c: 7 } }],
      totals: [{ label: "Tổng", cells: { b: 5000, c: { in: 7000, out: 0 } } }],
    };
    expect(buildGarageReconWorkbook([source])[0].cells.A3).toBeUndefined();
    const { cells } = buildGarageReconWorkbook([source], true)[0];
    expect(cells.A3.raw).toBe("Tổng");
    expect(cells.B3.raw).toBe("5000");
    expect(cells.C3.raw).toBe("↓ 7.000\n↑ 0");
  });

  it("báo sheet dài hơn mức bảng tính, tính cả dòng tiêu đề", () => {
    const rows = (count: number) =>
      Array.from({ length: count }, (_, i) => ({ id: `${i}`, cells: {} }));
    const source = (label: string, count: number) => ({
      key: "work",
      label,
      columns: [],
      rows: rows(count),
    });
    expect(tooLongSheets([source("vừa", 4999), source("dài", 5000)])).toEqual([
      "dài",
    ]);
  });
});
