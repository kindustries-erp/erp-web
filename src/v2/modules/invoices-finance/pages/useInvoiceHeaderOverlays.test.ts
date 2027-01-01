import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const search = vi.hoisted(() => ({ value: "" }));
vi.mock("@/v2/shared/hooks/useV2SearchParams", () => ({
  useV2SearchParams: () => new URLSearchParams(search.value),
}));

import {
  directionOfTab,
  useInvoiceHeaderOverlays,
} from "./useInvoiceHeaderOverlays";

describe("useInvoiceHeaderOverlays", () => {
  it("chiều theo tab: bán ra là OUT, còn lại IN", () => {
    expect(directionOfTab("out")).toBe("OUT");
    expect(directionOfTab("in")).toBe("IN");
    expect(directionOfTab("overview")).toBe("IN");
    expect(directionOfTab("out-lines")).toBe("OUT");
    expect(directionOfTab("out-items")).toBe("OUT");
    expect(directionOfTab("in-lines")).toBe("IN");
  });

  it("đọc tab và từ khóa của bảng trên URL; đổi tab thì theo tab mới", () => {
    search.value = "tab=out&out.q=1847&in.q=abc";
    const { result } = renderHook(() => useInvoiceHeaderOverlays());
    expect(result.current.direction).toBe("OUT");
    expect(result.current.search).toBe("1847");
    act(() => result.current.onTabChange("overview"));
    expect(result.current.direction).toBe("IN");
    expect(result.current.search).toBe("");
  });

  it("đăng nhập Cổng mở riêng, không đóng drawer đang mở", () => {
    search.value = "";
    const { result } = renderHook(() => useInvoiceHeaderOverlays());
    act(() => result.current.open("sync"));
    act(() => result.current.open("portalLogin"));
    expect(result.current.active).toBe("sync");
    expect(result.current.loginOpen).toBe(true);
    act(() => result.current.close());
    expect(result.current.active).toBeNull();
  });
});
