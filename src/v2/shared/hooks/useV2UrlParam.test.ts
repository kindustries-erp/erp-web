import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useV2UrlParam } from "./useV2UrlParam";

describe("useV2UrlParam", () => {
  beforeEach(() => window.history.replaceState(null, "", "/x"));

  it("đọc giá trị có sẵn trên URL", () => {
    window.history.replaceState(null, "", "/x?a.q=abc");
    const { result } = renderHook(() => useV2UrlParam("a.q"));
    expect(result.current[0]).toBe("abc");
  });

  it("ghi lên URL, rỗng hoặc null thì xóa khóa", () => {
    const { result } = renderHook(() => useV2UrlParam("a.q"));
    expect(result.current[0]).toBeNull();
    act(() => result.current[1]("xe"));
    expect(window.location.search).toBe("?a.q=xe");
    expect(result.current[0]).toBe("xe");
    act(() => result.current[1](""));
    expect(window.location.search).toBe("");
    expect(result.current[0]).toBeNull();
  });

  it("giữ nguyên khi mount lại (rời trang rồi quay lại)", () => {
    const first = renderHook(() => useV2UrlParam("a.q"));
    act(() => first.result.current[1]("giữ"));
    first.unmount();
    const second = renderHook(() => useV2UrlParam("a.q"));
    expect(second.result.current[0]).toBe("giữ");
  });
});
