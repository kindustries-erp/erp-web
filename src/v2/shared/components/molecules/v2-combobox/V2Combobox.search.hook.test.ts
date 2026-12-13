import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useV2ComboboxSearch } from "./V2Combobox.search.hook";

describe("useV2ComboboxSearch", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("gõ liền chỉ gửi chuỗi cuối sau độ trễ", () => {
    const send = vi.fn();
    const { result } = renderHook(() => useV2ComboboxSearch(send));

    act(() => {
      result.current.report("b");
      result.current.report("ba");
      result.current.report("bao");
    });
    expect(send).not.toHaveBeenCalled();
    expect(result.current.pending).toBe(true);

    act(() => vi.advanceTimersByTime(300));
    expect(send.mock.calls).toEqual([["bao"]]);
    expect(result.current.pending).toBe(false);
  });

  it("xóa hết chữ hoặc độ trễ 0 thì gửi ngay", () => {
    const send = vi.fn();
    const { result } = renderHook(() => useV2ComboboxSearch(send));
    act(() => {
      result.current.report("a");
      result.current.report("");
    });
    act(() => vi.advanceTimersByTime(300));
    expect(send.mock.calls).toEqual([[""]]);

    const instant = renderHook(() => useV2ComboboxSearch(send, 0));
    act(() => instant.result.current.report("x"));
    expect(send).toHaveBeenLastCalledWith("x");
  });

  it("không gửi khi component đã gỡ", () => {
    const send = vi.fn();
    const { result, unmount } = renderHook(() => useV2ComboboxSearch(send));
    act(() => result.current.report("a"));
    unmount();
    act(() => vi.advanceTimersByTime(300));
    expect(send).not.toHaveBeenCalled();
  });
});
