import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  SpreadsheetContextAction as Action,
  SpreadsheetContextTarget as Target,
} from "../../../model";
import {
  createDefaultSheet,
  updateCellInSheet,
} from "../../../hooks/spreadsheetState.helper";
import { useSpreadsheetEditOps } from "../../../hooks/useSpreadsheetEditOps";
import { useSpreadsheetState } from "../../../hooks/useSpreadsheetState.hook";
import {
  contextSelection,
  useSpreadsheetContextMenu,
} from "./useSpreadsheetContextMenu";

const sheet = { ...createDefaultSheet(1), rowCount: 10, colCount: 5 };
const range = (r1: number, c1: number, r2: number, c2: number) => ({
  start: { row: r1, col: c1 },
  end: { row: r2, col: c2 },
});

describe("contextSelection", () => {
  it("ô nằm trong vùng đang chọn thì giữ vùng, ngoài vùng thì chọn ô đó", () => {
    const sel = range(1, 1, 3, 2);
    expect(
      contextSelection(sheet, sel, Target.CELL, { row: 2, col: 2 }),
    ).toBeNull();
    expect(
      contextSelection(sheet, sel, Target.CELL, { row: 5, col: 0 }),
    ).toEqual(range(5, 0, 5, 0));
  });

  it("số dòng / tiêu đề cột chọn cả dòng / cả cột", () => {
    const sel = range(0, 0, 0, 0);
    expect(
      contextSelection(sheet, sel, Target.ROW_HEADER, { row: 4, col: 0 }),
    ).toEqual(range(4, 0, 4, 4));
    expect(
      contextSelection(sheet, sel, Target.COL_HEADER, { row: 0, col: 2 }),
    ).toEqual(range(0, 2, 9, 2));
    const fullRows = range(3, 0, 5, 4);
    expect(
      contextSelection(sheet, fullRows, Target.ROW_HEADER, { row: 4, col: 0 }),
    ).toBeNull();
  });
});

function setup(onPasteBlocked = vi.fn()) {
  const clipboard = {
    copySelection: vi.fn(async () => {}),
    cutSelection: vi.fn(async () => {}),
    pasteTsvText: vi.fn(),
  };
  const hook = renderHook(() => {
    const state = useSpreadsheetState();
    const edit = useSpreadsheetEditOps(state);
    const menu = useSpreadsheetContextMenu({
      ...state,
      edit,
      clipboard,
      onPasteBlocked,
    });
    return { state, menu };
  });
  return { hook, clipboard, onPasteBlocked };
}

describe("useSpreadsheetContextMenu", () => {
  it("chuột phải A3 → Chèn dòng phía trên: dữ liệu và công thức dời xuống đúng chỗ", () => {
    const { hook } = setup();
    act(() =>
      hook.result.current.state.commitSheets((prev) => [
        updateCellInSheet(updateCellInSheet(prev[0], "A3", "7"), "B1", "=A3*2"),
      ]),
    );
    act(() =>
      hook.result.current.menu.open({ x: 10, y: 10 }, Target.CELL, {
        row: 2,
        col: 0,
      }),
    );
    expect(hook.result.current.menu.position).toEqual({ x: 10, y: 10 });
    expect(hook.result.current.state.selection).toEqual(range(2, 0, 2, 0));

    act(() => hook.result.current.menu.actions[Action.INSERT_ROW_ABOVE]());
    const cells = hook.result.current.state.activeSheet.cells;
    expect(cells.A3?.raw ?? "").toBe("");
    expect(cells.A4.raw).toBe("7");
    expect(cells.B1.raw).toBe("=A4*2");
  });

  it("lọc theo giá trị ô: tắt ở dòng tiêu đề, bật ở dòng dữ liệu và đặt bộ lọc cột", () => {
    const { hook } = setup();
    act(() =>
      hook.result.current.state.commitSheets((prev) => [
        updateCellInSheet(prev[0], "B3", "Xăng"),
      ]),
    );
    act(() =>
      hook.result.current.menu.open({ x: 0, y: 0 }, Target.CELL, {
        row: 0,
        col: 1,
      }),
    );
    expect(hook.result.current.menu.disabled[Action.FILTER_BY_VALUE]).toBe(
      true,
    );
    act(() =>
      hook.result.current.menu.open({ x: 0, y: 0 }, Target.CELL, {
        row: 2,
        col: 1,
      }),
    );
    expect(hook.result.current.menu.disabled[Action.FILTER_BY_VALUE]).toBe(
      false,
    );
    act(() => hook.result.current.menu.actions[Action.FILTER_BY_VALUE]());
    const s = hook.result.current.state.activeSheet;
    expect(s.filterRow).toBe(0);
    expect(s.columnFilters?.["1"]).toEqual(["Xăng"]);
  });

  it("dán giá trị đọc clipboard hệ thống rồi dán chỉ giá trị", async () => {
    const readText = vi.fn(async () => "1\t2");
    vi.stubGlobal("navigator", { clipboard: { readText } });
    const { hook, clipboard, onPasteBlocked } = setup();
    await act(async () => {
      hook.result.current.menu.actions[Action.PASTE_VALUES]();
    });
    expect(clipboard.pasteTsvText).toHaveBeenCalledWith("1\t2", {
      valuesOnly: true,
    });
    expect(onPasteBlocked).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("dán bị trình duyệt chặn thì gọi onPasteBlocked", async () => {
    const readText = vi.fn(async () => {
      throw new Error("NotAllowedError");
    });
    vi.stubGlobal("navigator", { clipboard: { readText } });
    const { hook, clipboard, onPasteBlocked } = setup();
    await act(async () => {
      hook.result.current.menu.actions[Action.PASTE]();
    });
    expect(clipboard.pasteTsvText).not.toHaveBeenCalled();
    expect(onPasteBlocked).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("Gộp ô / Hủy gộp ô: bật tắt theo vùng chọn và đổi merges của sheet", () => {
    const { hook } = setup();
    act(() =>
      hook.result.current.menu.open({ x: 0, y: 0 }, Target.CELL, {
        row: 0,
        col: 0,
      }),
    );
    expect(hook.result.current.menu.disabled[Action.MERGE_CELLS]).toBe(true);
    expect(hook.result.current.menu.disabled[Action.UNMERGE_CELLS]).toBe(true);
    act(() => hook.result.current.state.setSelection(range(0, 0, 1, 2)));
    expect(hook.result.current.menu.disabled[Action.MERGE_CELLS]).toBe(false);
    act(() => hook.result.current.menu.actions[Action.MERGE_CELLS]());
    expect(hook.result.current.state.activeSheet.merges).toEqual([
      { row: 0, col: 0, rowSpan: 2, colSpan: 3 },
    ]);
    expect(hook.result.current.menu.disabled[Action.UNMERGE_CELLS]).toBe(false);
    act(() => hook.result.current.menu.actions[Action.UNMERGE_CELLS]());
    expect(hook.result.current.state.activeSheet.merges).toBeUndefined();
  });

  it("Thêm/Sửa ghi chú mở hộp cho ô bấm; Xóa ghi chú chỉ bật khi ô có ghi chú", () => {
    const { hook } = setup();
    const edit = () => hook.result.current.menu;
    act(() => edit().open({ x: 0, y: 0 }, Target.CELL, { row: 2, col: 1 }));
    expect(edit().disabled[Action.DELETE_NOTE]).toBe(true);
    act(() => edit().actions[Action.EDIT_NOTE]());
    act(() =>
      hook.result.current.state.commitSheets((prev) => [
        { ...prev[0], cells: { B3: { raw: "", note: "n" } } },
      ]),
    );
    expect(edit().disabled[Action.DELETE_NOTE]).toBe(false);
    act(() => edit().actions[Action.DELETE_NOTE]());
    expect(hook.result.current.state.activeSheet.cells.B3).toBeUndefined();
  });
});
