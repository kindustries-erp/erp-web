import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSpreadsheetState } from "./useSpreadsheetState.hook";
import { useSpreadsheetVisibilityOps } from "./useSpreadsheetVisibilityOps";

function setup() {
  return renderHook(() => {
    const state = useSpreadsheetState();
    return { state, ops: useSpreadsheetVisibilityOps(state) };
  });
}

const rows = (a: number, b: number, lastCol = 19) => ({
  start: { row: a, col: 0 },
  end: { row: b, col: lastCol },
});

describe("useSpreadsheetVisibilityOps", () => {
  it("ẩn dòng đang chọn, hiện lại khi chọn qua khối ẩn, undo một bước", () => {
    const { result } = setup();
    act(() => result.current.state.setSelection(rows(2, 3)));
    act(() => result.current.ops.hideRows());
    expect(result.current.state.activeSheet.hiddenRows).toEqual([2, 3]);
    expect(result.current.state.visibleRows?.has(2)).toBe(false);

    act(() => result.current.state.setSelection(rows(1, 4)));
    act(() => result.current.ops.unhideRows());
    expect(result.current.state.activeSheet.hiddenRows).toBeUndefined();
    act(() => result.current.state.undo());
    expect(result.current.state.activeSheet.hiddenRows).toEqual([2, 3]);
  });

  it("chọn một cột kề khối ẩn rồi hiện: hiện cả khối; double-click dấu hiện khối", () => {
    const { result } = setup();
    act(() =>
      result.current.state.setSelection({
        start: { row: 0, col: 1 },
        end: { row: 0, col: 2 },
      }),
    );
    act(() => result.current.ops.hideCols());
    expect(result.current.state.activeSheet.hiddenCols).toEqual([1, 2]);
    act(() =>
      result.current.state.setSelection({
        start: { row: 0, col: 3 },
        end: { row: 0, col: 3 },
      }),
    );
    act(() => result.current.ops.unhideCols());
    expect(result.current.state.activeSheet.hiddenCols).toBeUndefined();

    act(() => result.current.ops.hideCols());
    act(() => result.current.ops.unhideBlockAt("col", 3));
    expect(result.current.state.activeSheet.hiddenCols).toBeUndefined();
  });
});
