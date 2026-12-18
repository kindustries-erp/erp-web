import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useWorkflowTheme } from "./useWorkflowTheme";

describe("useWorkflowTheme", () => {
  afterEach(() => document.documentElement.classList.remove("dark"));

  it("đổi theo class dark khi sơ đồ đang mở", async () => {
    const { result } = renderHook(() => useWorkflowTheme(false));
    expect(result.current.mode).toBe("light");
    await act(async () => {
      document.documentElement.classList.add("dark");
      await Promise.resolve();
    });
    expect(result.current.mode).toBe("dark");
  });

  it("xuất file luôn dùng bản sáng, xong thì trở lại dark", () => {
    document.documentElement.classList.add("dark");
    const { result, rerender } = renderHook(
      ({ exporting }) => useWorkflowTheme(exporting),
      { initialProps: { exporting: true } },
    );
    expect(result.current.mode).toBe("light");
    rerender({ exporting: false });
    expect(result.current.mode).toBe("dark");
  });
});
