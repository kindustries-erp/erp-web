import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAppStore } from "./appStore";

describe("appStore navigate lưu lastActiveAt", () => {
  beforeEach(() => {
    vi.useRealTimers();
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

  it("ghi mốc cho tab đích khi navigate sang tab mới", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-16T09:00:00Z"));

    useAppStore.getState().navigate("purchasing");

    const target = useAppStore
      .getState()
      .openTabs.find((t) => t.instanceId === "purchasing");
    expect(target?.lastActiveAt).toBe(Date.parse("2026-12-16T09:00:00Z"));
  });

  it("ghi mốc cho tab đang rời để tab đó xếp theo lần dùng gần nhất", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-16T09:00:00Z"));
    useAppStore.getState().navigate("purchasing");

    vi.setSystemTime(new Date("2026-12-16T09:05:00Z"));
    useAppStore.getState().navigate("erp-invoices");

    const tabs = useAppStore.getState().openTabs;
    const left = tabs.find((t) => t.instanceId === "purchasing");
    const target = tabs.find((t) => t.instanceId === "erp-invoices");
    expect(left?.lastActiveAt).toBe(Date.parse("2026-12-16T09:05:00Z"));
    expect(target?.lastActiveAt).toBe(Date.parse("2026-12-16T09:05:00Z"));
  });

  it("tab cũ chưa có lastActiveAt vẫn dùng được", () => {
    const legacy = useAppStore
      .getState()
      .openTabs.find((t) => t.instanceId === "garage-cases-legacy");
    expect(legacy?.lastActiveAt).toBeUndefined();

    expect(() => useAppStore.getState().navigate("purchasing")).not.toThrow();
    expect(useAppStore.getState().openTabs.length).toBeGreaterThanOrEqual(2);
  });
});
