import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useGarageCaseQuickFocus } from "./useGarageCaseQuickFocus";

describe("useGarageCaseQuickFocus", () => {
  it("bấm ô ở chế độ xem: bật sửa và giữ ô cần mở; thoát sửa thì bỏ", () => {
    const startEdit = vi.fn();
    const { result } = renderHook(() => {
      const [editing, setEditing] = React.useState(false);
      return {
        ...useGarageCaseQuickFocus(editing, () => {
          startEdit();
          setEditing(true);
        }),
        stop: () => setEditing(false),
      };
    });
    act(() => result.current.onQuickEdit?.("classification"));
    expect(startEdit).toHaveBeenCalledOnce();
    expect(result.current.focusField).toBe("classification");
    act(() => result.current.stop());
    expect(result.current.focusField).toBeNull();
  });

  it("không có quyền sửa thì không có onQuickEdit", () => {
    const { result } = renderHook(() => useGarageCaseQuickFocus(false));
    expect(result.current.onQuickEdit).toBeUndefined();
  });
});
