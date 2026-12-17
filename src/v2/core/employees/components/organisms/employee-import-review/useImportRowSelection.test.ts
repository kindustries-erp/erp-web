import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useImportRowSelection } from "./useImportRowSelection";

describe("useImportRowSelection", () => {
  it("chọn từng dòng, trạng thái chọn tất cả đổi theo", () => {
    const { result } = renderHook(() => useImportRowSelection([1, 2, 3]));
    expect(result.current.allState).toBe(false);
    act(() => result.current.toggle(2, true));
    expect(result.current.selected).toEqual([2]);
    expect(result.current.allState).toBe("indeterminate");
    act(() => result.current.setAll(true));
    expect(result.current.selected).toEqual([1, 2, 3]);
    expect(result.current.allState).toBe(true);
    act(() => result.current.toggle(1, false));
    expect(result.current.selected).toEqual([2, 3]);
    act(() => result.current.clear());
    expect(result.current.selected).toEqual([]);
  });

  it("dòng không còn trong danh sách thì rơi khỏi lựa chọn", () => {
    const { result, rerender } = renderHook(
      ({ rows }) => useImportRowSelection(rows),
      { initialProps: { rows: [1, 2, 3] } },
    );
    act(() => result.current.setAll(true));
    rerender({ rows: [2, 3] });
    expect(result.current.selected).toEqual([2, 3]);
    expect(result.current.allState).toBe(true);
  });
});
