import { SpreadsheetEditingSource } from "../../../model";
import type * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  useSpreadsheetGridPointer,
  type UseSpreadsheetGridPointerParams,
} from "./useSpreadsheetGridPointer";

const SEL = { start: { row: 0, col: 0 }, end: { row: 0, col: 0 } };

function mouse() {
  return { preventDefault: vi.fn() } as unknown as React.MouseEvent;
}

function setup(initial: Partial<UseSpreadsheetGridPointerParams>) {
  const props: UseSpreadsheetGridPointerParams = {
    sheet: { id: "s", name: "S", rowCount: 10, colCount: 5, cells: {} },
    selection: SEL,
    editingAddr: null,
    editingSource: null,
    editingValue: "",
    caretPos: 0,
    onSelect: vi.fn(),
    onCommitEdit: vi.fn(),
    onChangeEditingValue: vi.fn(),
    onCaretChange: vi.fn(),
    ...initial,
  };
  const hook = renderHook(
    (p: UseSpreadsheetGridPointerParams) => useSpreadsheetGridPointer(p),
    {
      initialProps: props,
    },
  );
  return { props, hook };
}

describe("useSpreadsheetGridPointer", () => {
  it("inserts a reference at caret and extends it to a range on drag", () => {
    const { props, hook } = setup({
      editingAddr: "A3",
      editingSource: SpreadsheetEditingSource.CELL,
      editingValue: "=SUM(",
      caretPos: 5,
    });
    const ev = mouse();

    act(() => hook.result.current.handleCellMouseDown(0, 0, false, ev));
    expect(ev.preventDefault).toHaveBeenCalled();
    expect(props.onChangeEditingValue).toHaveBeenLastCalledWith("=SUM(A1");

    hook.rerender({ ...props, editingValue: "=SUM(A1", caretPos: 7 });
    act(() => hook.result.current.handleCellMouseEnter(1, 0));
    expect(props.onChangeEditingValue).toHaveBeenLastCalledWith("=SUM(A1:A2");
    expect(props.onSelect).not.toHaveBeenCalled();
  });

  it("does not reuse a stale span after the editing session changes (AC-1)", () => {
    const { props, hook } = setup({
      editingAddr: "A3",
      editingSource: SpreadsheetEditingSource.CELL,
      editingValue: "=SUM(",
      caretPos: 5,
    });
    act(() => hook.result.current.handleCellMouseDown(0, 0, false, mouse()));
    // Span cũ: [5, 7) = "A1". Sang ô B3 với công thức khác có caret trùng span.end.
    hook.rerender({
      ...props,
      editingAddr: "B3",
      editingValue: "=1+2+3",
      caretPos: 7,
    });

    act(() => hook.result.current.handleCellMouseDown(1, 1, false, mouse()));

    // Ký tự trước caret là "3" nên không được chèn; không đè lên "+3".
    expect(props.onChangeEditingValue).toHaveBeenCalledTimes(1);
    expect(props.onCommitEdit).toHaveBeenCalledWith("B3", "=1+2+3");
  });

  it("ignores a span whose text was edited away by typing", () => {
    const { props, hook } = setup({
      editingAddr: "A3",
      editingSource: SpreadsheetEditingSource.CELL,
      editingValue: "=SUM(",
      caretPos: 5,
    });
    act(() => hook.result.current.handleCellMouseDown(0, 0, false, mouse()));
    // Người dùng gõ đè "A1" thành "AB" (caret vẫn ở 7).
    hook.rerender({ ...props, editingValue: "=SUM(AB", caretPos: 7 });

    act(() => hook.result.current.handleCellMouseDown(2, 2, false, mouse()));

    expect(props.onChangeEditingValue).toHaveBeenCalledTimes(1);
  });

  it("selects cells normally when not in formula mode", () => {
    const { props, hook } = setup({});
    expect(hook.result.current.isFormulaMode).toBe(false);
    act(() => hook.result.current.handleCellMouseDown(2, 1, false, mouse()));
    expect(props.onSelect).toHaveBeenCalledWith({
      start: { row: 2, col: 1 },
      end: { row: 2, col: 1 },
    });
  });

  it("treats the formula bar as formula mode via editingSource", () => {
    const { props, hook } = setup({
      editingAddr: "C1",
      editingSource: SpreadsheetEditingSource.BAR,
      editingValue: "=",
      caretPos: 1,
    });
    expect(hook.result.current.isFormulaMode).toBe(true);
    act(() => hook.result.current.handleCellMouseDown(0, 1, false, mouse()));
    expect(props.onChangeEditingValue).toHaveBeenLastCalledWith("=B1");
  });

  it("click vào ô bị gộp phủ thì chọn cả khối, active ở ô trên-trái", () => {
    const { props, hook } = setup({
      sheet: {
        id: "s",
        name: "S",
        rowCount: 10,
        colCount: 5,
        cells: {},
        merges: [{ row: 1, col: 1, rowSpan: 2, colSpan: 2 }],
      },
    });
    act(() => hook.result.current.handleCellMouseDown(2, 2, false, mouse()));
    expect(props.onSelect).toHaveBeenLastCalledWith({
      start: { row: 1, col: 1 },
      end: { row: 2, col: 2 },
    });
  });
});
