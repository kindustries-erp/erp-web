import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  GarageCaseDrawerTab,
  useGarageCaseOpenParam,
} from "./useGarageCaseOpenParam";

describe("useGarageCaseOpenParam", () => {
  beforeEach(() =>
    window.history.replaceState(null, "", "/cases-garage?tab=cases"),
  );

  it("đọc phiếu đang mở từ URL; openTab lạ thì về chi tiết", () => {
    window.history.replaceState(null, "", "/cases-garage?open=c1&openTab=x");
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

    act(() => result.current.open("c2", { profit: true }));
    expect(window.location.search).toBe("?tab=cases&open=c2&openMode=profit");
    expect(result.current.openProfit).toBe(true);
    expect(result.current.openEdit).toBe(false);
    act(() => result.current.consumeEdit());
    expect(window.location.search).toBe("?tab=cases&open=c2");

    act(() => result.current.open("c3"));
    expect(window.location.search).toBe("?tab=cases&open=c3");

    act(() => result.current.close());
    expect(window.location.search).toBe("?tab=cases");
    expect(result.current.openId).toBeNull();
  });

  it("open=new là form tạo phiếu, không phải id phiếu; đóng thì bỏ fromReception", () => {
    const { result } = renderHook(() => useGarageCaseOpenParam());
    act(() => result.current.openNew("r1"));
    expect(window.location.search).toBe("?tab=cases&open=new&fromReception=r1");
    expect(result.current.creating).toBe(true);
    expect(result.current.openId).toBeNull();
    expect(result.current.fromReception).toBe("r1");

    act(() => result.current.open("c9"));
    expect(window.location.search).toBe("?tab=cases&open=c9");
    expect(result.current.creating).toBe(false);

    act(() => result.current.openNew());
    expect(window.location.search).toBe("?tab=cases&open=new");
    expect(result.current.fromReception).toBeNull();

    act(() => result.current.close());
    expect(window.location.search).toBe("?tab=cases");
  });

  it("openClone mở form tạo kèm cloneFrom; mở phiếu khác hoặc đóng thì bỏ cloneFrom", () => {
    const { result } = renderHook(() => useGarageCaseOpenParam());
    act(() => result.current.openClone("c7"));
    expect(window.location.search).toBe("?tab=cases&open=new&cloneFrom=c7");
    expect(result.current.creating).toBe(true);
    expect(result.current.cloneFrom).toBe("c7");
    expect(result.current.fromReception).toBeNull();

    act(() => result.current.open("c9"));
    expect(window.location.search).toBe("?tab=cases&open=c9");
    expect(result.current.cloneFrom).toBeNull();

    act(() => result.current.openClone("c7"));
    act(() => result.current.close());
    expect(window.location.search).toBe("?tab=cases");
  });
});
