import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { updateCellInSheet } from "./spreadsheetState.helper";
import { useSpreadsheetEditOps } from "./useSpreadsheetEditOps";
import { useSpreadsheetState } from "./useSpreadsheetState.hook";

const range = (r1: number, c1: number, r2: number, c2: number) => ({
  start: { row: r1, col: c1 },
  end: { row: r2, col: c2 },
});

function setup() {
  return renderHook(() => {
    const state = useSpreadsheetState();
    const edit = useSpreadsheetEditOps(state);
    return { state, merge: edit.merge };
  });
}

describe("useSpreadsheetMergeOps", () => {
  it("gộp vùng không mất dữ liệu thì gộp ngay, toggle lần nữa thì hủy gộp", () => {
    const hook = setup();
    act(() =>
      hook.result.current.state.commitSheets((prev) => [
        updateCellInSheet(prev[0], "A1", "x"),
      ]),
    );
    act(() => hook.result.current.state.setSelection(range(1, 1, 0, 0)));
    expect(hook.result.current.merge.canMerge).toBe(true);
    act(() => hook.result.current.merge.toggleMerge());
    expect(hook.result.current.state.activeSheet.merges).toEqual([
      { row: 0, col: 0, rowSpan: 2, colSpan: 2 },
    ]);
    expect(hook.result.current.state.selection).toEqual(range(0, 0, 1, 1));
    expect(hook.result.current.merge.hasMerge).toBe(true);
    act(() => hook.result.current.merge.toggleMerge());
    expect(hook.result.current.state.activeSheet.merges).toBeUndefined();
  });

  it("có dữ liệu ngoài ô trên-trái: hỏi trước, hủy thì không gộp, xác nhận thì gộp", () => {
    const hook = setup();
    act(() =>
      hook.result.current.state.commitSheets((prev) => [
        updateCellInSheet(updateCellInSheet(prev[0], "A1", "x"), "B2", "y"),
      ]),
    );
    act(() => hook.result.current.state.setSelection(range(0, 0, 1, 1)));
    act(() => hook.result.current.merge.mergeCells());
    expect(hook.result.current.merge.confirmOpen).toBe(true);
    act(() => hook.result.current.merge.cancelMerge());
    expect(hook.result.current.state.activeSheet.merges).toBeUndefined();
    act(() => hook.result.current.merge.mergeCells());
    act(() => hook.result.current.merge.confirmMerge());
    const sheet = hook.result.current.state.activeSheet;
    expect(sheet.merges).toHaveLength(1);
    expect(sheet.cells.B2).toBeUndefined();
    expect(sheet.cells.A1.raw).toBe("x");
  });

  it("một ô thì không gộp", () => {
    const hook = setup();
    act(() => hook.result.current.state.setSelection(range(2, 2, 2, 2)));
    act(() => hook.result.current.merge.mergeCells());
    expect(hook.result.current.merge.canMerge).toBe(false);
    expect(hook.result.current.state.activeSheet.merges).toBeUndefined();
  });
});
