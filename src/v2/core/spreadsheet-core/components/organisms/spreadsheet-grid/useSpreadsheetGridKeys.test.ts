import type * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SpreadsheetCellFormat } from "../../../model";
import { createDefaultSheet } from "../../../hooks/spreadsheetState.helper";
import {
  useSpreadsheetGridKeys,
  type UseSpreadsheetGridKeysParams,
} from "./useSpreadsheetGridKeys";

function key(
  k: string,
  mods: { shiftKey?: boolean; ctrlKey?: boolean; code?: string } = {},
) {
  return {
    key: k,
    code: mods.code,
    shiftKey: Boolean(mods.shiftKey),
    ctrlKey: Boolean(mods.ctrlKey),
    metaKey: false,
    altKey: false,
    preventDefault: vi.fn(),
  } as unknown as React.KeyboardEvent<HTMLDivElement>;
}

function setup(overrides: Partial<UseSpreadsheetGridKeysParams> = {}) {
  const props: UseSpreadsheetGridKeysParams = {
    sheet: createDefaultSheet(1),
    selection: { start: { row: 2, col: 1 }, end: { row: 2, col: 1 } },
    editingAddr: null,
    onSelect: vi.fn(),
    onStartEdit: vi.fn(),
    onClearRange: vi.fn(),
    onUndo: vi.fn(),
    onRedo: vi.fn(),
    onSave: vi.fn(),
    ...overrides,
  };
  const { result } = renderHook(() => useSpreadsheetGridKeys(props));
  return {
    props,
    press: (e: React.KeyboardEvent<HTMLDivElement>) =>
      act(() => result.current.handleGridKeyDown(e)),
  };
}

const at = (row: number, col: number) => ({
  start: { row, col },
  end: { row, col },
});

describe("useSpreadsheetGridKeys", () => {
  it("Enter/Shift+Enter move down/up like Excel instead of opening the editor", () => {
    const { props, press } = setup();
    const enter = key("Enter");
    press(enter);
    press(key("Enter", { shiftKey: true }));

    expect(enter.preventDefault).toHaveBeenCalled();
    expect(props.onSelect).toHaveBeenNthCalledWith(1, at(3, 1));
    expect(props.onSelect).toHaveBeenNthCalledWith(2, at(1, 1));
    expect(props.onStartEdit).not.toHaveBeenCalled();
  });

  it("F2 opens the editor; typing a character opens it with that character", () => {
    const { props, press } = setup();
    press(key("F2"));
    press(key("7"));
    expect(props.onStartEdit).toHaveBeenNthCalledWith(1, "B3");
    expect(props.onStartEdit).toHaveBeenNthCalledWith(2, "B3", "7");
  });

  it("arrows move the selection and prevent page scrolling", () => {
    const { props, press } = setup();
    const down = key("ArrowDown");
    press(down);
    expect(down.preventDefault).toHaveBeenCalled();
    expect(props.onSelect).toHaveBeenCalledWith(at(3, 1));
  });

  it("Tab/Shift+Tab move right/left", () => {
    const { props, press } = setup();
    press(key("Tab"));
    press(key("Tab", { shiftKey: true }));
    expect(props.onSelect).toHaveBeenNthCalledWith(1, at(2, 2));
    expect(props.onSelect).toHaveBeenNthCalledWith(2, at(2, 0));
  });

  it("keeps Ctrl shortcuts working", () => {
    const onFillDown = vi.fn();
    const { props, press } = setup({ onFillDown });
    press(key("d", { ctrlKey: true }));
    press(key("s", { ctrlKey: true }));
    expect(onFillDown).toHaveBeenCalled();
    expect(props.onSave).toHaveBeenCalled();
  });

  it("Ctrl+5 strike and Ctrl+Shift+1/3/4/5 apply number formats", () => {
    const onToggleStrike = vi.fn();
    const onApplyFormat = vi.fn();
    const { press } = setup({ onToggleStrike, onApplyFormat });
    press(key("5", { ctrlKey: true, code: "Digit5" }));
    press(key("$", { ctrlKey: true, shiftKey: true, code: "Digit4" }));
    press(key("%", { ctrlKey: true, shiftKey: true, code: "Digit5" }));
    expect(onToggleStrike).toHaveBeenCalledTimes(1);
    expect(onApplyFormat).toHaveBeenNthCalledWith(
      1,
      SpreadsheetCellFormat.CURRENCY_VND,
    );
    expect(onApplyFormat).toHaveBeenNthCalledWith(
      2,
      SpreadsheetCellFormat.PERCENT,
    );
  });

  it.each([
    ["Ctrl+C", key("c", { ctrlKey: true })],
    ["Ctrl+X", key("x", { ctrlKey: true })],
    ["Ctrl+V", key("v", { ctrlKey: true })],
    ["Ctrl+Shift+V", key("V", { ctrlKey: true, shiftKey: true, code: "KeyV" })],
  ])("%s không bị chặn để trình duyệt phát sự kiện clipboard", (_, e) => {
    const { props, press } = setup();
    press(e);
    expect(e.preventDefault).not.toHaveBeenCalled();
    expect(props.onStartEdit).not.toHaveBeenCalled();
    expect(props.onClearRange).not.toHaveBeenCalled();
  });

  it("a known shortcut without handler is swallowed, not typed into the cell", () => {
    const { props, press } = setup();
    const e = key("5", { ctrlKey: true });
    press(e);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(props.onStartEdit).not.toHaveBeenCalled();
  });

  it("ignores keys while a cell is being edited", () => {
    const { props, press } = setup({ editingAddr: "B3" });
    press(key("ArrowDown"));
    expect(props.onSelect).not.toHaveBeenCalled();
  });
  it("Ctrl+9 gọi ẩn dòng; mũi tên bỏ qua dòng và cột ẩn", () => {
    const onHideRows = vi.fn();
    const sheet = { ...createDefaultSheet(1), hiddenCols: [2] };
    const { props, press } = setup({
      sheet,
      visibleRows: new Set([0, 1, 2, 5, 6]),
      onHideRows,
    });
    press(key("9", { ctrlKey: true, code: "Digit9" }));
    expect(onHideRows).toHaveBeenCalled();
    press(key("ArrowDown"));
    expect(props.onSelect).toHaveBeenLastCalledWith(at(5, 1));
    press(key("ArrowRight"));
    expect(props.onSelect).toHaveBeenLastCalledWith(at(2, 3));
  });

  it("mũi tên từ ô gộp bước ra khỏi khối; đi vào khối thì chọn cả khối", () => {
    const merged = {
      ...createDefaultSheet(1),
      merges: [{ row: 2, col: 1, rowSpan: 2, colSpan: 2 }],
    };
    const { props, press } = setup({
      sheet: merged,
      selection: { start: { row: 2, col: 1 }, end: { row: 3, col: 2 } },
    });
    press(key("ArrowRight"));
    press(key("ArrowDown"));
    expect(props.onSelect).toHaveBeenNthCalledWith(1, at(2, 3));
    expect(props.onSelect).toHaveBeenNthCalledWith(2, at(4, 1));

    const left = setup({ sheet: merged, selection: at(3, 3) });
    left.press(key("ArrowLeft"));
    expect(left.props.onSelect).toHaveBeenLastCalledWith({
      start: { row: 2, col: 1 },
      end: { row: 3, col: 2 },
    });
  });

  it("Ctrl+- deletes columns when whole columns are selected, otherwise deletes rows", () => {
    const onDeleteRows = vi.fn();
    const onDeleteCols = vi.fn();
    const sheet = createDefaultSheet(1);
    const colSel = setup({
      sheet,
      selection: {
        start: { row: 0, col: 1 },
        end: { row: sheet.rowCount - 1, col: 1 },
      },
      onDeleteRows,
      onDeleteCols,
    });
    colSel.press(key("-", { ctrlKey: true, code: "Minus" }));
    expect(onDeleteCols).toHaveBeenCalledTimes(1);
    expect(onDeleteRows).not.toHaveBeenCalled();

    const rowSel = setup({
      sheet,
      selection: { start: { row: 2, col: 1 }, end: { row: 2, col: 3 } },
      onDeleteRows,
      onDeleteCols,
    });
    rowSel.press(key("-", { ctrlKey: true, code: "Minus" }));
    expect(onDeleteRows).toHaveBeenCalledTimes(1);
  });

  it("Ctrl+Shift++ inserts columns when whole columns are selected, otherwise inserts rows", () => {
    const onInsertRows = vi.fn();
    const onInsertCols = vi.fn();
    const sheet = createDefaultSheet(1);
    const colSel = setup({
      sheet,
      selection: {
        start: { row: 0, col: 1 },
        end: { row: sheet.rowCount - 1, col: 2 },
      },
      onInsertRows,
      onInsertCols,
    });
    colSel.press(key("+", { ctrlKey: true, shiftKey: true, code: "Equal" }));
    expect(onInsertCols).toHaveBeenCalledTimes(1);
    expect(onInsertRows).not.toHaveBeenCalled();

    const rowSel = setup({
      sheet,
      selection: { start: { row: 2, col: 0 }, end: { row: 3, col: 0 } },
      onInsertRows,
      onInsertCols,
    });
    rowSel.press(key("+", { ctrlKey: true, shiftKey: true, code: "Equal" }));
    expect(onInsertRows).toHaveBeenCalledTimes(1);
  });
});
