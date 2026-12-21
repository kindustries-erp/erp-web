import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { GarageCaseStatusGroup } from "@/v2/core/cases-garage";
import { useV2ModuleTabState } from "@/v2/shared/hooks/useV2ModuleTabState";
import { useGarageCaseStatusGroup } from "./useGarageCaseStatusGroup";

const setup = () =>
  renderHook(() => ({
    tabs: useV2ModuleTabState({ tabKeys: ["overview", "cases"] }),
    status: useGarageCaseStatusGroup(),
  }));

describe("useGarageCaseStatusGroup", () => {
  beforeEach(() =>
    window.history.replaceState(
      null,
      "",
      "/cases-garage?tab=cases&cases.page=3&cases.q=an",
    ),
  );

  it("đổi nhóm thì về trang 1 và giữ bộ lọc khác", () => {
    const { result } = setup();
    act(() => result.current.status.setStatusGroup("completed"));
    expect(window.location.search).toBe(
      "?tab=cases&cases.q=an&cases.status=completed",
    );
    expect(result.current.status.statusGroup).toBe(
      GarageCaseStatusGroup.COMPLETED,
    );

    act(() => result.current.status.setStatusGroup("all"));
    expect(window.location.search).toBe("?tab=cases&cases.q=an");
  });

  it("sang tab Tổng quan rồi quay lại vẫn giữ nhóm đang chọn", () => {
    const { result } = setup();
    act(() => result.current.status.setStatusGroup("quotation"));

    act(() => result.current.tabs.setActiveTab("overview"));
    expect(window.location.search).toBe("?tab=overview");
    expect(result.current.status.statusGroup).toBe(
      GarageCaseStatusGroup.QUOTATION,
    );

    act(() => result.current.tabs.setActiveTab("cases"));
    expect(window.location.search).toContain("cases.status=quotation");
    expect(result.current.status.statusGroup).toBe(
      GarageCaseStatusGroup.QUOTATION,
    );
  });

  it("tab KGara CN2 dùng khóa riêng, không đụng nhóm của tab Phiếu dịch vụ", () => {
    window.history.replaceState(
      null,
      "",
      "/cases-garage?tab=kgara-cn2&cases.status=completed",
    );
    const { result } = renderHook(() => useGarageCaseStatusGroup("kgara-cn2"));
    expect(result.current.statusGroup).toBe(GarageCaseStatusGroup.ALL);
    act(() => result.current.setStatusGroup("quotation"));
    expect(window.location.search).toBe(
      "?tab=kgara-cn2&cases.status=completed&kgara-cn2.status=quotation",
    );
    expect(result.current.statusGroup).toBe(GarageCaseStatusGroup.QUOTATION);
  });
});
