import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  createDefaultSheet,
  updateCellInSheet,
} from "./spreadsheetState.helper";
import { useSpreadsheetState } from "./useSpreadsheetState.hook";

describe("useSpreadsheetState", () => {
  it("starts from a restored draft (tab switch) with data, selection and dirty flag", () => {
    const sheet = updateCellInSheet(createDefaultSheet(1), "B2", "99");
    const { result } = renderHook(() =>
      useSpreadsheetState({
        workbookId: "wb-1",
        title: "Ngân sách",
        sheets: [sheet],
        activeSheetId: sheet.id,
        selection: { start: { row: 1, col: 1 }, end: { row: 1, col: 1 } },
        isDirty: true,
      }),
    );

    expect(result.current.workbookId).toBe("wb-1");
    expect(result.current.title).toBe("Ngân sách");
    expect(result.current.activeSheet.cells.B2.raw).toBe("99");
    expect(result.current.selection.start).toEqual({ row: 1, col: 1 });
    expect(result.current.isDirty).toBe(true);
  });

  it("starts empty and clean without a draft", () => {
    const { result } = renderHook(() => useSpreadsheetState());
    expect(result.current.workbookId).toBeNull();
    expect(result.current.isDirty).toBe(false);
    expect(result.current.sheets).toHaveLength(1);
  });

  it("keeps undo/redo working after the history split", () => {
    const { result } = renderHook(() => useSpreadsheetState());
    act(() => result.current.setCellValue("A1", "5"));
    expect(result.current.activeSheet.cells.A1.raw).toBe("5");
    expect(result.current.canUndo).toBe(true);

    act(() => result.current.undo());
    expect(result.current.activeSheet.cells.A1?.raw ?? "").toBe("");
    act(() => result.current.redo());
    expect(result.current.activeSheet.cells.A1.raw).toBe("5");
  });

  it("loadWorkbook resets history and dirty flag", () => {
    const { result } = renderHook(() => useSpreadsheetState());
    act(() => result.current.setCellValue("A1", "5"));
    const fresh = createDefaultSheet(1);
    act(() =>
      result.current.loadWorkbook({ id: "x", title: "T", sheets: [fresh] }),
    );
    expect(result.current.canUndo).toBe(false);
    expect(result.current.isDirty).toBe(false);
    expect(result.current.workbookId).toBe("x");
  });
});
