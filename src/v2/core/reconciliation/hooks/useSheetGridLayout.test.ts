import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { SheetGridColumn } from "../domain/types/sheetGrid.types";
import { useSheetGridLayout } from "./useSheetGridLayout";

const columns: SheetGridColumn[] = ["a", "b", "c"].map((key, i) => ({
  key,
  header: key,
  width: 1,
  format: "text",
  required: i === 0,
  pinned: i === 0,
}));

describe("useSheetGridLayout", () => {
  beforeEach(() => localStorage.clear());

  it("ẩn, đổi chỗ, cố định theo từng sheet; mở lại vẫn nhớ; khôi phục về mặc định", () => {
    const { result } = renderHook(() => useSheetGridLayout());
    act(() => {
      result.current.hide("s", columns, ["a", "b"]);
      result.current.move("s", columns, ["c"], "a");
      result.current.pin("s", columns, 2);
    });
    const again = renderHook(() => useSheetGridLayout()).result.current;
    const saved = again.of("s", columns);
    expect(saved.visible.map((c) => [c.key, c.position, c.pinned])).toEqual([
      ["c", 0, true],
      ["a", 1, true],
    ]);
    expect(saved.hidden.map((c) => c.key)).toEqual(["b"]);
    expect(saved.customized).toBe(true);
    expect(again.of("other", columns).customized).toBe(false);
    act(() => result.current.toggle("s", columns, "b"));
    expect(result.current.of("s", columns).visible).toHaveLength(3);
    act(() => result.current.reset("s", columns));
    const fresh = result.current.of("s", columns);
    expect(fresh.visible.map((c) => c.key).join("")).toBe("abc");
    expect(fresh.customized).toBe(false);
  });

  it("bản trước: giữ cột đã ẩn, bỏ thứ tự đã kéo một lần để nhận bố cục mới", () => {
    localStorage.setItem("v2.sheetGrid.hidden.s", '["b"]');
    localStorage.setItem("v2.sheetGrid.layout.s", '{"order":["c","b","a"]}');
    const { result } = renderHook(() => useSheetGridLayout());
    expect(result.current.of("s", columns).visible.map((c) => c.key)).toEqual([
      "a",
      "c",
    ]);
    act(() => result.current.move("s", columns, ["c"], "a"));
    expect(result.current.of("s", columns).visible[0].key).toBe("c");
  });

  it("cột ẩn sẵn: không tính là đã đổi, bật lên thì nhớ, khôi phục thì ẩn lại", () => {
    const list = columns.map((c) => ({ ...c, hiddenByDefault: c.key === "c" }));
    const { result } = renderHook(() => useSheetGridLayout());
    const state = () => result.current.of("s", list);
    expect(state().hidden.map((c) => c.key)).toEqual(["c"]);
    expect(state().customized).toBe(false);
    act(() => result.current.toggle("s", list, "c"));
    expect(state().hidden).toEqual([]);
    expect(state().customized).toBe(true);
    act(() => result.current.reset("s", list));
    expect(state().hidden.map((c) => c.key)).toEqual(["c"]);
  });
});
