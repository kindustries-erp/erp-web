import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useV2DebouncedValue } from "./useV2DebouncedValue";

describe("useV2DebouncedValue", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("chỉ đổi giá trị sau khi ngừng gõ đủ thời gian trễ", () => {
    const { result, rerender } = renderHook(
      ({ v }) => useV2DebouncedValue(v, 300),
      { initialProps: { v: "a" } },
    );
    rerender({ v: "ab" });
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe("a");
    rerender({ v: "abc" });
    act(() => vi.advanceTimersByTime(299));
    expect(result.current).toBe("a");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe("abc");
  });
});
