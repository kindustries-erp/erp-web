import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  useWorkshopUrlFilters,
  useWorkshopUrlScope,
} from "./useWorkshopUrlFilters";

describe("useWorkshopUrlFilters", () => {
  beforeEach(() => window.history.replaceState(null, "", "/x"));

  it("tìm kiếm và phân loại sống qua mount lại", () => {
    const first = renderHook(() => useWorkshopUrlFilters());
    act(() => {
      first.result.current.setSearch("51A");
      first.result.current.setClassification("OJ");
    });
    first.unmount();
    const second = renderHook(() => useWorkshopUrlFilters());
    expect(second.result.current.search).toBe("51A");
    expect(second.result.current.classification).toBe("OJ");
  });

  it("scope mặc định all (xưởng chưa chia chi nhánh), chỉ ghi URL khi chọn current", () => {
    const { result } = renderHook(() => useWorkshopUrlScope());
    expect(result.current[0]).toBe("all");
    act(() => result.current[1]("current"));
    expect(window.location.search).toBe("?workshop.scope=current");
    expect(result.current[0]).toBe("current");
    act(() => result.current[1]("all"));
    expect(window.location.search).toBe("");
  });
});
