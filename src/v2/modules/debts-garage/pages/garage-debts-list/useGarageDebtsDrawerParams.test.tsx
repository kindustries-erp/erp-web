import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useGarageDebtsDrawerParams } from "./useGarageDebtsDrawerParams";

describe("useGarageDebtsDrawerParams", () => {
  beforeEach(() => window.history.replaceState(null, "", "/x"));

  it("ghi và đọc lại nhóm đang mở, kể cả khóa có dấu :", () => {
    const group = {
      direction: "PAYABLE",
      groupBy: "party",
      groupKey: "code:01",
      label: "Công ty A",
    } as const;
    const { result } = renderHook(() => useGarageDebtsDrawerParams());
    act(() => result.current.setSelectedGroup(group));
    expect(result.current.selectedGroup).toEqual(group);
    act(() => result.current.setSelectedGroup(null));
    expect(window.location.search).toBe("");
  });

  it("bỏ qua giá trị sai trên URL", () => {
    window.history.replaceState(null, "", "/x?group=ABC:party:1&horizon=zzz");
    const { result } = renderHook(() => useGarageDebtsDrawerParams());
    expect(result.current.selectedGroup).toBeNull();
    expect(result.current.horizon).toBeNull();
  });
});
