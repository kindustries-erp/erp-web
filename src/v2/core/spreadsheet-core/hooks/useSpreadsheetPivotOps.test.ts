import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ROWS, sheetOf } from "../engine/pivot/pivot.fixtures";
import { useSpreadsheetEditOps } from "./useSpreadsheetEditOps";
import {
  SpreadsheetPivotNotice as Notice,
  useSpreadsheetPivotOps,
} from "./useSpreadsheetPivotOps";
import { useSpreadsheetState } from "./useSpreadsheetState.hook";

const at = (row: number, col: number) => ({
  start: { row, col },
  end: { row, col },
});

const setup = () => {
  const onNotice = vi.fn();
  const onPivotLocked = vi.fn();
  const initial = {
    workbookId: null,
    title: "Ví dụ",
    sheets: [sheetOf("Data", ROWS)],
    activeSheetId: "Data",
    selection: at(2, 1),
    isDirty: false,
  };
  const { result } = renderHook(() => {
    const state = useSpreadsheetState(initial, { onPivotLocked });
    const edit = useSpreadsheetEditOps(state);
    const pivot = useSpreadsheetPivotOps({
      ...state,
      detailName: "Chi tiết",
      onNotice,
    });
    return { state, edit, pivot };
  });
  return { result, onNotice, onPivotLocked };
};
const created = () => {
  const all = setup();
  act(() => all.result.current.pivot.create());
  return all;
};

describe("useSpreadsheetPivotOps", () => {
  it("tạo pivot ở sheet mới, mở sheet đó; hoàn tác thì mất", () => {
    const { result } = created();
    const { state, pivot } = result.current;
    expect(state.sheets.map((s) => s.name)).toEqual(["Data", "Pivot 1"]);
    expect(state.activeSheet.name).toBe("Pivot 1");
    expect(state.activeSheet.cells.B6.raw).toBe("5020000");
    expect(pivot.sourceName).toBe("Data");
    expect(state.isDirty).toBe(true);
    act(() => state.undo());
    expect(result.current.state.sheets).toHaveLength(1);
    expect(result.current.state.activeSheetId).toBe("Data");
  });

  it("không có dữ liệu quanh ô: báo, không tạo", () => {
    const { result, onNotice } = setup();
    act(() => result.current.state.setSelection(at(40, 9)));
    act(() => result.current.pivot.create());
    expect(onNotice).toHaveBeenCalledWith(Notice.NO_DATA);
    expect(result.current.state.sheets).toHaveLength(1);
  });

  it("mọi cách sửa trên sheet pivot đều bị chặn và báo, trừ độ rộng cột", () => {
    const { result, onPivotLocked } = created();
    const before = result.current.state.activeSheet.cells;
    const tries: (() => unknown)[] = [
      () => result.current.state.setCellValue("B2", "1"),
      () => result.current.state.applyStyle({ bold: true }),
      () => result.current.state.sortColumn(0, "asc"),
      () => result.current.edit.clearContents(),
      () => result.current.edit.fillRange(at(5, 5)),
      () => result.current.edit.structure.deleteRows(),
      () => result.current.edit.structure.insertColsLeft(),
      () => result.current.edit.visibility.hideRows(),
      () => result.current.edit.note.openEditor(),
    ];
    tries.forEach((run) => act(() => void run()));
    expect(onPivotLocked).toHaveBeenCalledTimes(tries.length);
    expect(result.current.state.activeSheet.cells).toEqual(before);
    expect(result.current.edit.note.editorAddr).toBeNull();
    act(() => result.current.state.resizeCol(0, 240));
    expect(result.current.state.activeSheet.colWidths?.["0"]).toBe(240);
  });

  it("sửa nguồn thì pivot đổi; đổi cấu hình hoàn tác được", () => {
    const { result } = created();
    act(() => result.current.state.setActiveSheetId("Data"));
    act(() => result.current.state.setCellValue("E2", "1200001"));
    expect(result.current.state.sheets[1].cells.B6.raw).toBe("5020001");
    const id = result.current.state.sheets[1].id;
    act(() => result.current.state.setActiveSheetId(id));
    act(() =>
      result.current.pivot.update({ rows: [{ col: 2, title: "Loại" }] }),
    );
    expect(result.current.state.activeSheet.cells.A2.raw).toBe("Chi");
    act(() => result.current.state.undo());
    expect(result.current.state.activeSheet.cells.A2.raw).toBe("Khách C");
  });

  it("bấm đúp số ra sheet chi tiết; bấm đúp nhãn thì báo", () => {
    const { result, onNotice } = created();
    act(() => result.current.pivot.drill(2, 0));
    expect(onNotice).toHaveBeenCalledWith(Notice.NOT_A_VALUE);
    act(() => result.current.pivot.drill(2, 1));
    const { activeSheet } = result.current.state;
    expect(activeSheet.name).toBe("Chi tiết 1");
    expect(activeSheet.cells.E2.raw).toBe("500000");
    expect(activeSheet.cells.E3.raw).toBe("350000");
    expect(activeSheet.cells.E4).toBeUndefined();
  });

  it("chuyển thành bảng thường thì sửa được và giữ số", () => {
    const { result } = created();
    act(() => result.current.pivot.detach());
    expect(result.current.pivot.config).toBeNull();
    act(() => result.current.state.setCellValue("B2", "7"));
    expect(result.current.state.activeSheet.cells.B2.raw).toBe("7");
    expect(result.current.state.activeSheet.cells.B6.raw).toBe("5020000");
  });

  it("xóa sheet nguồn: hỏi trước, pivot giữ số cuối dưới dạng bảng thường", () => {
    const { result } = created();
    act(() => result.current.pivot.removeSheet("Data"));
    expect(result.current.pivot.removing).toEqual({
      name: "Data",
      pivots: ["Pivot 1"],
    });
    expect(result.current.state.sheets).toHaveLength(2);
    act(() => void result.current.pivot.confirmRemove());
    const [left] = result.current.state.sheets;
    expect(result.current.state.sheets).toHaveLength(1);
    expect(left.pivot).toBeUndefined();
    expect(left.cells.B6.raw).toBe("5020000");
  });
});
