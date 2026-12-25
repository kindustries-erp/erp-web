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

  it("bản hòa vào trang: ô tiêu đề không tô nền, không đóng khung, phần còn lại giữ nguyên", () => {
    const framed = renderHook(() => useWorkflowTheme(false)).result.current;
    const seamless = renderHook(() => useWorkflowTheme(false, true)).result
      .current;
    expect(seamless.header.background).toBe("transparent");
    expect(seamless.header.border).toBe("transparent");
    expect(seamless.header.borderStrong).toBe(framed.header.borderStrong);
    expect(seamless.card).toEqual(framed.card);
    expect(framed.header.background).not.toBe("transparent");
  });
});
