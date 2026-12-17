import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useV2DrawerDockStore } from "@/v2/shared/stores/useV2DrawerDockStore";
import { useV2DockedDrawerSlots } from "./useV2DockedDrawerSlots";

interface DemoTarget {
  id: string | null;
  mode: "view" | "edit";
}

describe("useV2DockedDrawerSlots", () => {
  beforeEach(() => {
    useV2DrawerDockStore.getState().resetDock();
  });

  it("keeps minimized/pinned slots with stable slotKey when opening a new drawer", () => {
    const { result } = renderHook(() =>
      useV2DockedDrawerSlots<DemoTarget>((t) => t.id),
    );

    act(() => result.current.setDrawer({ id: "A", mode: "edit" }));
    const slotAKey = result.current.slots[0].slotKey;

    // Giả lập slot A đã được minimize/pin
    act(() => {
      useV2DrawerDockStore.getState().upsertEntry({
        id: `${slotAKey}::1`,
        slotKey: slotAKey,
        title: "Phiếu A",
        source: "v2",
        hostInstanceId: "tab-1",
        isMinimized: true,
        isPinned: false,
        isFullscreen: false,
        customWidthPx: null,
        minimizedAt: 1000,
        restore: vi.fn(),
        close: vi.fn(),
        togglePin: vi.fn(),
      });
    });

    // Mở phiếu B trên cùng trang: slot A vẫn giữ nguyên slotKey
    act(() => result.current.setDrawer({ id: "B", mode: "view" }));

    expect(result.current.slots).toHaveLength(2);
    expect(result.current.slots[0].slotKey).toBe(slotAKey);
    expect(result.current.slots[0].target.id).toBe("A");
    expect(result.current.slots[1].target.id).toBe("B");
  });

  it("replaces non-docked slot when opening another drawer", () => {
    const { result } = renderHook(() =>
      useV2DockedDrawerSlots<DemoTarget>((t) => t.id),
    );

    act(() => result.current.setDrawer({ id: "A", mode: "view" }));
    act(() => result.current.setDrawer({ id: "B", mode: "view" }));

    expect(result.current.slots).toHaveLength(1);
    expect(result.current.slots[0].target.id).toBe("B");
  });

  it("restores existing docked slot instead of duplicating when clicking same record id", () => {
    const restore = vi.fn();
    const { result } = renderHook(() =>
      useV2DockedDrawerSlots<DemoTarget>((t) => t.id),
    );

    act(() => result.current.setDrawer({ id: "A", mode: "edit" }));
    const slotAKey = result.current.slots[0].slotKey;

    act(() => {
      useV2DrawerDockStore.getState().upsertEntry({
        id: `${slotAKey}::1`,
        slotKey: slotAKey,
        title: "Phiếu A",
        source: "v2",
        hostInstanceId: "tab-1",
        isMinimized: true,
        isPinned: false,
        isFullscreen: false,
        customWidthPx: null,
        minimizedAt: 1000,
        restore,
        close: vi.fn(),
        togglePin: vi.fn(),
      });
    });

    act(() => result.current.setDrawer({ id: "B", mode: "view" }));
    act(() => result.current.setDrawer({ id: "A", mode: "edit" }));

    expect(result.current.slots).toHaveLength(1);
    expect(result.current.slots[0].slotKey).toBe(slotAKey);
    expect(restore).toHaveBeenCalledWith(false);
  });

  it("closes only the targeted slot via closeSlot", () => {
    const { result } = renderHook(() =>
      useV2DockedDrawerSlots<DemoTarget>((t) => t.id),
    );

    act(() => result.current.setDrawer({ id: "A", mode: "view" }));
    const slotAKey = result.current.slots[0].slotKey;
    act(() => {
      useV2DrawerDockStore.getState().upsertEntry({
        id: `${slotAKey}::1`,
        slotKey: slotAKey,
        title: "Phiếu A",
        source: "v2",
        hostInstanceId: null,
        isMinimized: false,
        isPinned: true,
        isFullscreen: false,
        customWidthPx: null,
        minimizedAt: 0,
        restore: vi.fn(),
        close: vi.fn(),
        togglePin: vi.fn(),
      });
    });
    act(() => result.current.setDrawer({ id: "B", mode: "view" }));

    act(() => result.current.closeSlot(slotAKey));
    expect(result.current.slots).toHaveLength(1);
    expect(result.current.slots[0].target.id).toBe("B");
  });
});
