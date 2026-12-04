import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useDebtGroupByParam } from "./useDebtGroupByParam";

describe("useDebtGroupByParam", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/garage-debts-v2");
  });

  it("URL không có tham số thì mặc định theo xe", () => {
    const { result } = renderHook(() => useDebtGroupByParam());
    expect(result.current.groupBy).toBe("vehicle");
  });

  it("đọc groupBy từ URL; giá trị lạ về mặc định", () => {
    window.history.replaceState(null, "", "/x?groupBy=party");
    expect(renderHook(() => useDebtGroupByParam()).result.current.groupBy).toBe(
      "party",
    );
    window.history.replaceState(null, "", "/x?groupBy=abc");
    expect(renderHook(() => useDebtGroupByParam()).result.current.groupBy).toBe(
      "vehicle",
    );
  });

  it("đổi sang khách hàng thì ghi URL, về theo xe thì bỏ tham số, giữ tham số khác", () => {
    window.history.replaceState(null, "", "/garage-debts-v2?tab=receivable");
    const { result } = renderHook(() => useDebtGroupByParam());
    act(() => result.current.setGroupBy("customer"));
    expect(result.current.groupBy).toBe("customer");
    expect(window.location.search).toBe("?tab=receivable&groupBy=customer");
    act(() => result.current.setGroupBy("vehicle"));
    expect(result.current.groupBy).toBe("vehicle");
    expect(window.location.search).toBe("?tab=receivable");
  });
});
