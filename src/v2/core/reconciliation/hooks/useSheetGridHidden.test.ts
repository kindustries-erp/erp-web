import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { SheetGridColumn } from "../domain/types/sheetGrid.types";
import { useSheetGridHidden } from "./useSheetGridHidden";

const columns: SheetGridColumn[] = ["a", "b", "c"].map((key, i) => ({
  key,
  header: key,
  width: 1,
  format: "text",
  required: i === 0,
}));

describe("useSheetGridHidden", () => {
  beforeEach(() => localStorage.clear());

  it("ẩn, hiện từng cột, giữ vị trí gốc; cột bắt buộc luôn hiện; mở lại vẫn nhớ", () => {
    const { result } = renderHook(() => useSheetGridHidden());
    act(() => result.current.hide("s", ["a", "b"]));
    expect(result.current.of("s", columns).hidden.map((c) => c.key)).toEqual([
      "b",
    ]);
    const again = renderHook(() => useSheetGridHidden()).result.current;
    expect(
      again.of("s", columns).visible.map((c) => [c.key, c.position]),
    ).toEqual([
      ["a", 0],
      ["c", 2],
    ]);
    expect(again.of("other", columns).hidden).toEqual([]);
    act(() => result.current.show("s", ["b"]));
    expect(result.current.of("s", columns).visible).toHaveLength(3);
  });
});
