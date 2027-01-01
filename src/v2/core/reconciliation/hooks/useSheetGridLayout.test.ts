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
      result.current.hide("s", ["a", "b"]);
      result.current.move("s", columns, ["c"], "a");
      result.current.pin("s", 2);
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
    act(() => result.current.toggle("s", "b"));
    expect(result.current.of("s", columns).visible).toHaveLength(3);
    act(() => result.current.reset("s"));
    const fresh = result.current.of("s", columns);
    expect(fresh.visible.map((c) => c.key).join("")).toBe("abc");
    expect(fresh.customized).toBe(false);
  });

  it("giữ cột ẩn đã lưu từ bản trước", () => {
    localStorage.setItem("v2.sheetGrid.hidden.s", '["b"]');
    const { result } = renderHook(() => useSheetGridLayout());
    expect(result.current.of("s", columns).hidden[0].key).toBe("b");
  });
});
