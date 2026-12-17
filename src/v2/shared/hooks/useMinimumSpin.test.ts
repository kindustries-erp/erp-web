import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMinimumSpin } from "./useMinimumSpin";

describe("useMinimumSpin", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("giữ spinning tối thiểu 600ms sau khi trigger() dù active vẫn false", () => {
    const { result } = renderHook(() => useMinimumSpin(false, 600));
    expect(result.current.spinning).toBe(false);

    act(() => {
      result.current.trigger();
    });
    expect(result.current.spinning).toBe(true);

    act(() => {
      vi.advanceTimersByTime(599);
    });
    expect(result.current.spinning).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.spinning).toBe(false);
  });

  it("giữ spinning khi active vẫn true quá thời gian tối thiểu", () => {
    const { result, rerender } = renderHook(
      ({ active }) => useMinimumSpin(active, 600),
      { initialProps: { active: true } },
    );
    expect(result.current.spinning).toBe(true);

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(result.current.spinning).toBe(true);

    rerender({ active: false });
    expect(result.current.spinning).toBe(false);
  });
});
