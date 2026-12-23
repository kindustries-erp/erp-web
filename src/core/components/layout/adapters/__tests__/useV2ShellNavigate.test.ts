import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAppStore } from "@/core/config/appStore";
import { openSectionProcess, useV2ShellNavigate } from "../useV2ShellNavigate";

describe("useV2ShellNavigate", () => {
  const popstate = vi.fn();

  beforeEach(() => {
    popstate.mockClear();
    window.history.replaceState(null, "", "/erp-invoices?tab=in");
    useAppStore.setState({
      currentInstanceId: "erp-invoices",
      openTabs: [
        {
          instanceId: "erp-invoices",
          pageKey: "erp-invoices",
          instanceIndex: 1,
        },
      ],
    });
    window.addEventListener("popstate", popstate, { once: true });
  });

  it("mục menu thường mở trang theo id", () => {
    const navigate = vi.fn();
    const { result } = renderHook(() => useV2ShellNavigate(navigate));
    result.current.handleNavigate({ id: "opex" });
    expect(navigate).toHaveBeenCalledWith("opex");
    expect(popstate).not.toHaveBeenCalled();
  });

  it("bấm tên nhóm có processGroup mở trang quy trình và giữ URL tab đang rời", () => {
    const navigate = vi.fn();
    const { result } = renderHook(() => useV2ShellNavigate(navigate));
    result.current.handleSectionOpen({ processGroup: "accounting" });
    expect(window.location.pathname + window.location.search).toBe(
      "/workflow?group=accounting",
    );
    expect(popstate).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
    expect(useAppStore.getState().openTabs[0].url).toBe("/erp-invoices?tab=in");
  });

  it("nhóm không có processGroup thì không làm gì", () => {
    const { result } = renderHook(() => useV2ShellNavigate(vi.fn()));
    result.current.handleSectionOpen({});
    expect(window.location.pathname).toBe("/erp-invoices");
  });

  it("dòng Quy trình của danh mục mobile mở trang quy trình", () => {
    const navigate = vi.fn();
    const { result } = renderHook(() => useV2ShellNavigate(navigate));
    result.current.handleNavigate({ id: "workflow:accounting" });
    expect(window.location.search).toBe("?group=accounting");
    expect(navigate).not.toHaveBeenCalled();
  });

  it("mở kèm câu Tôi muốn thì URL có intent", () => {
    openSectionProcess("accounting", "accrual");
    expect(window.location.search).toBe("?group=accounting&intent=accrual");
  });
});
