import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "./appStore";

describe("appStore tab bar minimum 1 tab & resetTabsToDefault", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    useAppStore.setState({
      currentPage: "garage-cases-legacy",
      currentInstanceId: "garage-cases-legacy",
      openTabs: [
        {
          instanceId: "garage-cases-legacy",
          pageKey: "garage-cases-legacy",
          instanceIndex: 1,
        },
      ],
    });
  });

  it("không cho phép đóng tab cuối cùng còn lại trên top bar", () => {
    useAppStore.getState().closeTab("garage-cases-legacy");
    expect(useAppStore.getState().openTabs).toHaveLength(1);
    expect(useAppStore.getState().openTabs[0].pageKey).toBe(
      "garage-cases-legacy",
    );
  });

  it("cho phép đóng tab dashboard khi có từ 2 tab trở lên", () => {
    useAppStore.getState().resetTabsToDefault("dashboard", false);
    useAppStore.getState().navigate("garage-cases-legacy");
    expect(useAppStore.getState().openTabs).toHaveLength(2);

    useAppStore.getState().closeTab("dashboard");
    expect(useAppStore.getState().openTabs).toHaveLength(1);
    expect(useAppStore.getState().openTabs[0].pageKey).toBe(
      "garage-cases-legacy",
    );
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
    useAppStore.getState().navigate("garage-cases-legacy");
    useAppStore.getState().navigate("purchasing");

    useAppStore.getState().closeOtherTabs("garage-cases-legacy");
    expect(useAppStore.getState().openTabs).toHaveLength(1);
    expect(useAppStore.getState().openTabs[0].pageKey).toBe(
      "garage-cases-legacy",
    );
  });

  it("resetTabsToDefault đặt lại đúng 1 tab mặc định mới", () => {
    useAppStore.getState().navigate("erp-invoices");
    useAppStore.getState().resetTabsToDefault("garage-cases-legacy", false);

    expect(useAppStore.getState().currentPage).toBe("garage-cases-legacy");
    expect(useAppStore.getState().openTabs).toEqual([
      {
        instanceId: "garage-cases-legacy",
        pageKey: "garage-cases-legacy",
        instanceIndex: 1,
      },
    ]);
  });

  it("togglePinTab dồn tab đã ghim lên đầu và bảo vệ khỏi closeTab / closeOtherTabs / closeAllTabs / closeTabsToRight", () => {
    useAppStore.getState().navigate("erp-invoices");
    useAppStore.getState().navigate("purchasing");
    expect(useAppStore.getState().openTabs.map((t) => t.pageKey)).toEqual([
      "garage-cases-legacy",
      "erp-invoices",
      "purchasing",
    ]);

    useAppStore.getState().togglePinTab("purchasing");
    expect(useAppStore.getState().openTabs.map((t) => t.pageKey)).toEqual([
      "purchasing",
      "garage-cases-legacy",
      "erp-invoices",
    ]);
    expect(useAppStore.getState().openTabs[0].pinned).toBe(true);

    // Không thể đóng tab đã ghim
    useAppStore.getState().closeTab("purchasing");
    expect(useAppStore.getState().openTabs).toHaveLength(3);

    // closeOtherTabs & closeAllTabs vẫn giữ tab đã ghim
    useAppStore.getState().closeOtherTabs("garage-cases-legacy");
    expect(useAppStore.getState().openTabs.map((t) => t.pageKey)).toEqual([
      "purchasing",
      "garage-cases-legacy",
    ]);

    useAppStore.getState().closeAllTabs();
    expect(useAppStore.getState().openTabs.map((t) => t.pageKey)).toEqual([
      "purchasing",
    ]);

    // Bỏ ghim xong thì đóng được bình thường khi có > 1 tab
    useAppStore.getState().navigate("erp-invoices");
    useAppStore.getState().togglePinTab("purchasing");
    expect(useAppStore.getState().openTabs[0].pinned).toBe(false);
    useAppStore.getState().closeTab("purchasing");
    expect(useAppStore.getState().openTabs.map((t) => t.pageKey)).toEqual([
      "erp-invoices",
    ]);
  });

  it("setTabOrder và mở tab mới luôn giữ các tab đã ghim nằm ở đầu", () => {
    useAppStore.getState().navigate("erp-invoices");
    useAppStore.getState().navigate("purchasing");
    useAppStore.getState().togglePinTab("garage-cases-legacy");
    useAppStore.getState().togglePinTab("purchasing");

    // Đổi vị trí 2 pinned tabs cho nhau, nhưng nếu cố đưa unpinned lên trước pinned thì vẫn bị đẩy về sau
    useAppStore
      .getState()
      .setTabOrder(["erp-invoices", "purchasing", "garage-cases-legacy"]);
    expect(useAppStore.getState().openTabs.map((t) => t.pageKey)).toEqual([
      "purchasing",
      "garage-cases-legacy",
      "erp-invoices",
    ]);

    // Mở thêm tab mới cùng section (garage-opex): không được chèn lên trước pinned tab
    useAppStore.getState().navigate("garage-opex-legacy");
    const keys = useAppStore.getState().openTabs.map((t) => t.pageKey);
    expect(keys.slice(0, 2)).toEqual(["purchasing", "garage-cases-legacy"]);
    expect(keys).toContain("garage-opex-legacy");
  });

  it("syncFromUrl('dashboard') bị bỏ qua khi trang Tổng quan đang tạm tắt", () => {
    useAppStore.getState().syncFromUrl("dashboard");
    expect(
      useAppStore.getState().openTabs.some((t) => t.pageKey === "dashboard"),
    ).toBe(false);
  });

  it("Trang chủ (home) không được thêm vào openTabs khi navigate, syncFromUrl hoặc preloadTab", () => {
    useAppStore.getState().navigate("garage-cases-legacy");
    useAppStore.getState().navigate("home");
    useAppStore.getState().syncFromUrl("home");
    useAppStore.getState().preloadTab("home");
    expect(useAppStore.getState().currentPage).toBe("home");
    expect(
      useAppStore.getState().openTabs.some((t) => t.pageKey === "home"),
    ).toBe(false);
  });
});
