import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { updateCellInSheet } from "./spreadsheetState.helper";
import { useSpreadsheetEditOps } from "./useSpreadsheetEditOps";
import { useSpreadsheetState } from "./useSpreadsheetState.hook";

const at = (row: number, col: number) => ({
  start: { row, col },
  end: { row, col },
});

function setup() {
  return renderHook(() => {
    const state = useSpreadsheetState();
    const edit = useSpreadsheetEditOps(state);
    return { state, note: edit.note };
  });
}

describe("useSpreadsheetNoteOps", () => {
  it("mở hộp cho ô đang chọn, lưu ghi chú, sửa giá trị ô vẫn giữ ghi chú, rồi xóa", () => {
    const hook = setup();
    act(() => hook.result.current.state.setSelection(at(1, 1)));
    act(() => hook.result.current.note.openEditor());
    expect(hook.result.current.note.editorAddr).toBe("B2");
    act(() => hook.result.current.note.saveNote("Đối chiếu số dư"));
    expect(hook.result.current.note.editorAddr).toBeNull();
    expect(hook.result.current.note.activeNote).toBe("Đối chiếu số dư");

    act(() =>
      hook.result.current.state.commitSheets((prev) => [
        updateCellInSheet(prev[0], "B2", "42"),
      ]),
    );
    expect(hook.result.current.state.activeSheet.cells.B2).toEqual({
      raw: "42",
      note: "Đối chiếu số dư",
    });

    act(() => hook.result.current.note.deleteNote());
    expect(hook.result.current.state.activeSheet.cells.B2).toEqual({
      raw: "42",
    });
  });
});
