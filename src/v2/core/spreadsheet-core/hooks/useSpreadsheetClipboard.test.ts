import * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  evaluateWorkbook,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";
import { useSpreadsheetClipboard } from "./useSpreadsheetClipboard.hook";

const at = (row: number, col: number): SelectionRange => ({
  start: { row, col },
  end: { row, col },
});

function setup() {
  return renderHook(() => {
    const [sheet, setSheet] = React.useState<SpreadsheetSheet>({
      id: "s1",
      name: "Sheet1",
      rowCount: 20,
      colCount: 5,
      cells: { A1: { raw: "=B1*2" }, B1: { raw: "3" }, B2: { raw: "4" } },
    });
    const [selection, setSelection] = React.useState(at(0, 0));
    const evalMap = evaluateWorkbook([sheet])[sheet.id];
    const clip = useSpreadsheetClipboard({
      activeSheet: sheet,
      selection,
      evalMap,
      updateActiveSheet: (fn) => setSheet((s) => fn(s)),
    });
    return { sheet, setSheet, setSelection, clip };
  });
}

describe("useSpreadsheetClipboard", () => {
  it("copy công thức rồi dán đúng text vừa copy thì dời tham chiếu", () => {
    const { result } = setup();
    let text = "";
    act(() => {
      text = result.current.clip.buildTsvFromSelection();
    });
    expect(text).toBe("6");
    act(() => result.current.setSelection(at(1, 0)));
    act(() => result.current.clip.pasteTsvText(`${text}\r\n`));
    expect(result.current.sheet.cells.A2?.raw).toBe("=B2*2");
  });

  it("text từ nguồn khác không bị thay bằng công thức copy cũ", () => {
    const { result } = setup();
    act(() => {
      result.current.clip.buildTsvFromSelection();
    });
    act(() => result.current.setSelection(at(2, 0)));
    act(() => result.current.clip.pasteTsvText("99"));
    expect(result.current.sheet.cells.A3?.raw).toBe("99");
  });

  it("dán giá trị bỏ công thức", () => {
    const { result } = setup();
    let text = "";
    act(() => {
      text = result.current.clip.buildTsvFromSelection();
    });
    act(() => result.current.setSelection(at(3, 0)));
    act(() => result.current.clip.pasteValuesText(text));
    expect(result.current.sheet.cells.A4?.raw).toBe("6");
  });

  it("copy/dán nội bộ mang theo ghi chú của ô nguồn", () => {
    const { result } = setup();
    act(() => result.current.setSelection(at(0, 1)));
    act(() =>
      result.current.setSheet((s) => ({
        ...s,
        cells: { ...s.cells, B1: { raw: "3", note: "nguồn" } },
      })),
    );
    let text = "";
    act(() => {
      text = result.current.clip.buildTsvFromSelection();
    });
    act(() => result.current.setSelection(at(3, 1)));
    act(() => result.current.clip.pasteTsvText(text));
    expect(result.current.sheet.cells.B4).toEqual({ raw: "3", note: "nguồn" });
  });
});
