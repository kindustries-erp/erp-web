import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  useV2DrawerDockStore,
  type DockedDrawerEntry,
} from "./useV2DrawerDockStore";

const makeEntry = (
  overrides: Partial<DockedDrawerEntry> = {},
): DockedDrawerEntry => ({
  id: "drawer-1",
  title: "Đề nghị mua #001",
  source: "v2",
  hostInstanceId: "garage-procurement",
  isMinimized: true,
  isPinned: false,
  isFullscreen: false,
  customWidthPx: null,
  minimizedAt: 1000,
  restore: vi.fn(),
  close: vi.fn(),
  togglePin: vi.fn(),
  ...overrides,
});

describe("useV2DrawerDockStore", () => {
  beforeEach(() => {
    useV2DrawerDockStore.getState().resetDock();
  });

  it("registers and updates docked drawer entries", () => {
    const store = useV2DrawerDockStore.getState();
    store.upsertEntry(makeEntry({ id: "d1", title: "Phiếu 1" }));
    store.upsertEntry(
      makeEntry({ id: "d2", title: "Phiếu 2", isPinned: true }),
    );

    const entries = useV2DrawerDockStore.getState().entries;
    expect(Object.keys(entries)).toHaveLength(2);
    expect(entries.d1.title).toBe("Phiếu 1");
    expect(entries.d2.isPinned).toBe(true);
  });

  it("removes entry cleanly without affecting others", () => {
    const store = useV2DrawerDockStore.getState();
    store.upsertEntry(makeEntry({ id: "d1" }));
    store.upsertEntry(makeEntry({ id: "d2" }));

    store.removeEntry("d1");
    const entries = useV2DrawerDockStore.getState().entries;
    expect(entries.d1).toBeUndefined();
    expect(entries.d2).toBeDefined();
  });

  it("stores and clears session width overrides by drawer id", () => {
    const store = useV2DrawerDockStore.getState();
    store.setWidthOverride("po-drawer", 760);
    expect(useV2DrawerDockStore.getState().widthOverrides["po-drawer"]).toBe(
      760,
    );

    store.setWidthOverride("po-drawer", null);
    expect(
      useV2DrawerDockStore.getState().widthOverrides["po-drawer"],
    ).toBeUndefined();
  });

  it("checks whether a slotKey is docked and restores by slotKey", () => {
    const restore = vi.fn();
    const store = useV2DrawerDockStore.getState();
    store.upsertEntry(
      makeEntry({
        id: "slot-1::r1",
        slotKey: "slot-1",
        isMinimized: true,
        restore,
      }),
    );
    store.upsertEntry(
      makeEntry({
        id: "slot-2::r2",
        slotKey: "slot-2",
        isMinimized: false,
        isPinned: false,
      }),
    );

    expect(useV2DrawerDockStore.getState().isSlotDocked("slot-1")).toBe(true);
    expect(useV2DrawerDockStore.getState().isSlotDocked("slot-2")).toBe(false);

    useV2DrawerDockStore.getState().restoreSlot("slot-1", false);
    expect(restore).toHaveBeenCalledWith(false);
  });
});
