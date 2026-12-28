import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  cashflowMainTabOf,
  cashflowSubTabOf,
  toCashflowDrawerTab,
} from "./cashflowDrawerTabs.rule";
import { useCashflowDrawerNav } from "./CashflowManagementDrawer.nav.hook";

describe("cashflowDrawerTabs.rule", () => {
  it("khóa lạ về Chi tiết", () => {
    expect(toCashflowDrawerTab("documents")).toBe("documents");
    expect(toCashflowDrawerTab("xyz")).toBe("detail");
    expect(toCashflowDrawerTab(undefined)).toBe("detail");
  });

  it.each([
    ["detail", "detail", "netoff"],
    ["netoff", "detail", "netoff"],
    ["documents", "detail", "documents"],
    ["attachments", "detail", "attachments"],
    ["history", "history", "netoff"],
  ] as const)("%s: tab chính %s, tab con %s", (tab, main, sub) => {
    expect(cashflowMainTabOf(tab, true)).toBe(main);
    expect(cashflowSubTabOf(tab, true)).toBe(sub);
  });

  it("thiếu quyền xem hóa đơn thì bỏ Cấn trừ và Lịch sử", () => {
    expect(cashflowMainTabOf("history", false)).toBe("detail");
    expect(cashflowSubTabOf("netoff", false)).toBe("documents");
  });

  it("từ Lịch sử về Chi tiết giữ tab con cũ; đổi dòng thì về đầu", () => {
    const { result, rerender } = renderHook(
      ({ id }) => useCashflowDrawerNav(id, true),
      { initialProps: { id: "v1" } },
    );
    act(() => result.current.onTabChange("attachments"));
    act(() => result.current.onTabChange("history"));
    expect(result.current.main).toBe("history");
    act(() => result.current.onTabChange("detail"));
    expect(result.current).toMatchObject({
      main: "detail",
      sub: "attachments",
    });
    rerender({ id: "v2" });
    expect(result.current.sub).toBe("netoff");
  });

  it("mở thẳng Lịch sử rồi bấm Chi tiết thì ra Chi tiết", () => {
    const { result } = renderHook(() =>
      useCashflowDrawerNav("v1", true, "history"),
    );
    act(() => result.current.onTabChange("detail"));
    expect(result.current).toMatchObject({ main: "detail", sub: "netoff" });
  });
});
