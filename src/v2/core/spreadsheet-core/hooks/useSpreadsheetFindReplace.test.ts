import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  createDefaultSheet,
  updateCellInSheet,
} from "./spreadsheetState.helper";
import { useSpreadsheetEditOps } from "./useSpreadsheetEditOps";
import { useSpreadsheetState } from "./useSpreadsheetState.hook";

function setup() {
  return renderHook(() => {
    const state = useSpreadsheetState();
    const edit = useSpreadsheetEditOps(state);
    return { state, find: edit.find };
  });
}

describe("useSpreadsheetFindReplace", () => {
  it("tìm, nhảy tới ô khớp, thay tất cả trong một bước undo", () => {
    const { result } = setup();
    act(() => {
      result.current.state.commitSheets(() => [
        ["A1", "B3", "C2"].reduce(
          (s, addr) => updateCellInSheet(s, addr, "Hà Nội"),
          createDefaultSheet(1),
        ),
      ]);
    });
    act(() => result.current.find.openPanel(true));
    act(() => result.current.find.setQuery("hà nội"));
    expect(result.current.find.matches).toEqual(["A1", "C2", "B3"]);

    act(() => result.current.find.next());
    expect(result.current.state.selection.start).toEqual({ row: 1, col: 2 });

    act(() => result.current.find.setReplacement("HN"));
    act(() => result.current.find.replaceAll());
    const cells = result.current.state.activeSheet.cells;
    expect([cells.A1.raw, cells.B3.raw, cells.C2.raw]).toEqual([
      "HN",
      "HN",
      "HN",
    ]);
    expect(result.current.find.matches).toEqual([]);

    act(() => result.current.state.undo());
    expect(result.current.state.activeSheet.cells.B3.raw).toBe("Hà Nội");
  });
});
