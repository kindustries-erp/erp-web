import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  GarageCaseDrawerTab,
  useGarageCaseOpenParam,
} from "./useGarageCaseOpenParam";

describe("useGarageCaseOpenParam", () => {
  beforeEach(() =>
    window.history.replaceState(null, "", "/garage-cases-v2?tab=cases"),
  );

  it("đọc phiếu đang mở từ URL; openTab lạ thì về chi tiết", () => {
    window.history.replaceState(null, "", "/garage-cases-v2?open=c1&openTab=x");
    const { result } = renderHook(() => useGarageCaseOpenParam());
    expect(result.current.openId).toBe("c1");
    expect(result.current.openTab).toBe(GarageCaseDrawerTab.DETAIL);
  });

  it("mở tab Tài chính rồi đóng, giữ nguyên tham số khác", () => {
    const { result } = renderHook(() => useGarageCaseOpenParam());
    act(() =>
      result.current.open("c1", { tab: GarageCaseDrawerTab.FINANCIALS }),
    );
    expect(window.location.search).toBe(
      "?tab=cases&open=c1&openTab=financials",
    );
    expect(result.current.openTab).toBe(GarageCaseDrawerTab.FINANCIALS);

    act(() => result.current.open("c2", { edit: true }));
    expect(window.location.search).toBe("?tab=cases&open=c2&openMode=edit");
    expect(result.current.openEdit).toBe(true);

    act(() => result.current.open("c3"));
    expect(window.location.search).toBe("?tab=cases&open=c3");

    act(() => result.current.close());
    expect(window.location.search).toBe("?tab=cases");
    expect(result.current.openId).toBeNull();
  });
});
