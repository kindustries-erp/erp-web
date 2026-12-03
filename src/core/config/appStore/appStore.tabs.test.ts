import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "./appStore";

describe("appStore tab bar minimum 1 tab & resetTabsToDefault", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    useAppStore.setState({
      currentPage: "garage-cases",
      currentInstanceId: "garage-cases",
      openTabs: [
        {
          instanceId: "garage-cases",
          pageKey: "garage-cases",
          instanceIndex: 1,
        },
      ],
    });
  });

  it("không cho phép đóng tab cuối cùng còn lại trên top bar", () => {
    useAppStore.getState().closeTab("garage-cases");
    expect(useAppStore.getState().openTabs).toHaveLength(1);
    expect(useAppStore.getState().openTabs[0].pageKey).toBe("garage-cases");
  });

  it("cho phép đóng tab dashboard khi có từ 2 tab trở lên", () => {
    useAppStore.getState().resetTabsToDefault("dashboard", false);
    useAppStore.getState().navigate("garage-cases");
    expect(useAppStore.getState().openTabs).toHaveLength(2);

    useAppStore.getState().closeTab("dashboard");
    expect(useAppStore.getState().openTabs).toHaveLength(1);
    expect(useAppStore.getState().openTabs[0].pageKey).toBe("garage-cases");
  });

  it("closeAllTabs vẫn giữ lại tối thiểu 1 tab đang active", () => {
    useAppStore.getState().navigate("erp-invoices");
    useAppStore.getState().navigate("purchasing");
    expect(useAppStore.getState().openTabs.length).toBeGreaterThanOrEqual(2);

    useAppStore.getState().closeAllTabs();
    expect(useAppStore.getState().openTabs).toHaveLength(1);
    expect(useAppStore.getState().currentPage).toBe("purchasing");
  });

  it("closeOtherTabs chỉ giữ lại đúng 1 tab đích (không ép giữ dashboard)", () => {
    useAppStore.getState().resetTabsToDefault("dashboard", false);
    useAppStore.getState().navigate("garage-cases");
    useAppStore.getState().navigate("purchasing");

    useAppStore.getState().closeOtherTabs("garage-cases");
    expect(useAppStore.getState().openTabs).toHaveLength(1);
    expect(useAppStore.getState().openTabs[0].pageKey).toBe("garage-cases");
  });

  it("resetTabsToDefault đặt lại đúng 1 tab mặc định mới", () => {
    useAppStore.getState().navigate("erp-invoices");
    useAppStore.getState().resetTabsToDefault("garage-cases", false);

    expect(useAppStore.getState().currentPage).toBe("garage-cases");
    expect(useAppStore.getState().openTabs).toEqual([
      {
        instanceId: "garage-cases",
        pageKey: "garage-cases",
        instanceIndex: 1,
      },
    ]);
  });
});
