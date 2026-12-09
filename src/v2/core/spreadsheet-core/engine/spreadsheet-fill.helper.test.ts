import { describe, expect, it } from "vitest";
import { SpreadsheetFillSeriesKind as Kind } from "../domain/enums/spreadsheet.enum";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import {
  applyFillHandle,
  detectFillSeriesKind,
  fillSelectionWithRaw,
} from "./spreadsheet-fill.helper";

const sheet = (cells: Record<string, string>): SpreadsheetSheet => ({
  id: "s",
  name: "S",
  rowCount: 20,
  colCount: 10,
  cells: Object.fromEntries(
    Object.entries(cells).map(([a, raw]) => [a, { raw }]),
  ),
});
const range = (r1: number, c1: number, r2: number, c2: number) => ({
  start: { row: r1, col: c1 },
  end: { row: r2, col: c2 },
});
const raw = (s: SpreadsheetSheet, addr: string) => s.cells[addr]?.raw;

describe("detectFillSeriesKind", () => {
  it("nhận đúng kiểu chuỗi", () => {
    expect(detectFillSeriesKind(["1", "2"])).toBe(Kind.NUMBER);
    expect(detectFillSeriesKind(["7"])).toBe(Kind.COPY);
    expect(detectFillSeriesKind(["01/12/2026"])).toBe(Kind.DATE);
    expect(detectFillSeriesKind(["Mục 1"])).toBe(Kind.TEXT_NUMBER);
    expect(detectFillSeriesKind(["=A1"])).toBe(Kind.FORMULA);
    expect(detectFillSeriesKind(["Hà Nội"])).toBe(Kind.COPY);
  });
});

describe("applyFillHandle", () => {
  it("1, 2 kéo xuống thành 3, 4", () => {
    const out = applyFillHandle(
      sheet({ A1: "1", A2: "2" }),
      range(0, 0, 1, 0),
      range(0, 0, 3, 0),
    );
    expect([raw(out, "A3"), raw(out, "A4")]).toEqual(["3", "4"]);
  });

  it("ngày tăng theo bước, qua tháng", () => {
    const out = applyFillHandle(
      sheet({ A1: "30/11/2026" }),
      range(0, 0, 0, 0),
      range(0, 0, 2, 0),
    );
    expect([raw(out, "A2"), raw(out, "A3")]).toEqual([
      "01/12/2026",
      "02/12/2026",
    ]);
  });

  it("Mục n tăng số cuối; văn bản chép lại; số đơn lẻ chép lại", () => {
    const out = applyFillHandle(
      sheet({ A1: "Mục 1", B1: "Hà Nội", C1: "5" }),
      range(0, 0, 0, 2),
      range(0, 0, 2, 2),
    );
    expect(raw(out, "A3")).toBe("Mục 3");
    expect(raw(out, "B3")).toBe("Hà Nội");
    expect(raw(out, "C2")).toBe("5");
  });

  it("công thức dời tham chiếu tương đối khi kéo sang phải, giữ $", () => {
    const out = applyFillHandle(
      sheet({ A1: "=A2+$B$1" }),
      range(0, 0, 0, 0),
      range(0, 0, 0, 2),
    );
    expect(raw(out, "B1")).toBe("=B2+$B$1");
    expect(raw(out, "C1")).toBe("=C2+$B$1");
  });

  it("kéo lên chép lặp lại, không nối chuỗi", () => {
    const out = applyFillHandle(
      sheet({ A3: "1", A4: "2" }),
      range(2, 0, 3, 0),
      range(0, 0, 3, 0),
    );
    expect([raw(out, "A1"), raw(out, "A2")]).toEqual(["1", "2"]);
  });
});

describe("fillSelectionWithRaw (Ctrl+Enter)", () => {
  it("ghi cùng giá trị vào cả vùng, giữ style từng ô", () => {
    const base = sheet({});
    base.cells.B2 = { raw: "x", style: { bold: true } };
    const out = fillSelectionWithRaw(base, range(0, 0, 1, 1), "OK");
    expect(["A1", "B1", "A2", "B2"].map((a) => raw(out, a))).toEqual([
      "OK",
      "OK",
      "OK",
      "OK",
    ]);
    expect(out.cells.B2.style).toEqual({ bold: true });
  });

  it("công thức dời theo ô hiện hành selection.start", () => {
    const out = fillSelectionWithRaw(sheet({}), range(0, 2, 2, 2), "=A1*$B$1");
    expect(raw(out, "C2")).toBe("=A2*$B$1");
    expect(raw(out, "C3")).toBe("=A3*$B$1");
  });
});
