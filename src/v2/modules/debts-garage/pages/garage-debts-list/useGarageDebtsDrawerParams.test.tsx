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

  it("bỏ chiều nợ khi trùng tab, vẫn đọc link viết hoa cũ", () => {
    window.history.replaceState(null, "", "/x?tab=receivable");
    const { result } = renderHook(() => useGarageDebtsDrawerParams());
    act(() =>
      result.current.setSelectedGroup({
        direction: "RECEIVABLE",
        groupBy: "vehicle",
        groupKey: "71A29087",
        label: "71A29087",
      }),
    );
    expect(window.location.search).toBe(
      "?tab=receivable&group=vehicle:71A29087",
    );
    expect(result.current.selectedGroup?.direction).toBe("RECEIVABLE");
    act(() => {
      window.history.replaceState(null, "", "/x?group=PAYABLE:vehicle:1");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(result.current.selectedGroup?.direction).toBe("PAYABLE");
  });

  it("ghi, đọc loại thu/chi vượt và đóng mọi drawer, giữ tham số khác", () => {
    window.history.replaceState(null, "", "/x?tab=overview");
    const { result } = renderHook(() => useGarageDebtsDrawerParams());
    act(() => result.current.setExcess("over-paid"));
    expect(window.location.search).toBe("?tab=overview&excess=over-paid");
    expect(result.current.excess).toBe("over-paid");
    act(() => result.current.setHorizon("overdue31To60"));
    act(() => result.current.closeDrawers());
    expect(window.location.search).toBe("?tab=overview");
    expect(result.current.excess).toBeNull();
    expect(result.current.horizon).toBeNull();
  });

  it("bỏ qua giá trị sai trên URL", () => {
    window.history.replaceState(
      null,
      "",
      "/x?group=ABC:party:1&horizon=zzz&excess=abc",
    );
    const { result } = renderHook(() => useGarageDebtsDrawerParams());
    expect(result.current.selectedGroup).toBeNull();
    expect(result.current.horizon).toBeNull();
    expect(result.current.excess).toBeNull();
  });
});
