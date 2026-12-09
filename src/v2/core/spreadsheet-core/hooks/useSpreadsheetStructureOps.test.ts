import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  createDefaultSheet,
  updateCellInSheet,
} from "./spreadsheetState.helper";
import { useSpreadsheetState } from "./useSpreadsheetState.hook";
import { useSpreadsheetStructureOps } from "./useSpreadsheetStructureOps";

function setup() {
  return renderHook(() => {
    const state = useSpreadsheetState();
    const ops = useSpreadsheetStructureOps(state);
    return { state, ops };
  });
}

describe("useSpreadsheetStructureOps", () => {
  it("chèn dòng phía trên vùng chọn dời công thức, undo một bước về như cũ", () => {
    const { result } = setup();
    act(() => {
      result.current.state.commitSheets((prev) => [
        updateCellInSheet(updateCellInSheet(prev[0], "A2", "5"), "A3", "=A2*2"),
      ]);
    });
    act(() =>
      result.current.state.setSelection({
        start: { row: 1, col: 0 },
        end: { row: 2, col: 0 },
      }),
    );
    act(() => {
      expect(result.current.ops.insertRowsAbove()).toBe(true);
    });
    const cells = result.current.state.activeSheet.cells;
    expect(cells.A4.raw).toBe("5");
    expect(cells.A5.raw).toBe("=A4*2");
    act(() => result.current.state.undo());
    expect(result.current.state.activeSheet.cells.A3.raw).toBe("=A2*2");
  });

  it("xóa cột đang chọn và chọn lại ô đầu", () => {
    const { result } = setup();
    act(() => {
      result.current.state.commitSheets(() => [
        updateCellInSheet(createDefaultSheet(1), "B1", "x"),
      ]);
    });
    act(() =>
      result.current.state.setSelection({
        start: { row: 0, col: 0 },
        end: { row: 0, col: 0 },
      }),
    );
    act(() => {
      expect(result.current.ops.deleteCols()).toBe(true);
    });
    expect(result.current.state.activeSheet.cells.A1.raw).toBe("x");
    expect(result.current.state.selection.start).toEqual({ row: 0, col: 0 });
  });
  it("dời khối dòng đang chọn xuống, chọn lại khối mới, undo một bước", () => {
    const { result } = setup();
    act(() => {
      result.current.state.commitSheets((prev) => [
        updateCellInSheet(
          updateCellInSheet(updateCellInSheet(prev[0], "A1", "a"), "A2", "b"),
          "B5",
          "=A1",
        ),
      ]);
    });
    const cols = result.current.state.activeSheet.colCount;
    act(() =>
      result.current.state.setSelection({
        start: { row: 0, col: 0 },
        end: { row: 0, col: cols - 1 },
      }),
    );
    act(() => {
      expect(result.current.ops.moveRows(3)).toBe(true);
    });
    const cells = result.current.state.activeSheet.cells;
    expect(cells.A1.raw).toBe("b");
    expect(cells.A3.raw).toBe("a");
    expect(cells.B5.raw).toBe("=A3");
    expect(result.current.state.selection).toEqual({
      start: { row: 2, col: 0 },
      end: { row: 2, col: cols - 1 },
    });
    act(() => result.current.state.undo());
    expect(result.current.state.activeSheet.cells.A1.raw).toBe("a");
  });
});
