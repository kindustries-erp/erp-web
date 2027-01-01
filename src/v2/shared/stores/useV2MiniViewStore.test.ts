import { beforeEach, describe, it, expect, vi } from "vitest";
import { clampMiniViewBounds, useV2MiniViewStore } from "./useV2MiniViewStore";

describe("useV2MiniViewStore", () => {
  beforeEach(() => {
    useV2MiniViewStore.getState().resetMiniViews();
  });

  it("opens unique mini views, deduplicates same docType:recordId and restores minimized state", () => {
    const store = useV2MiniViewStore.getState();
    const id1 = store.openMiniView({
      docType: "garage_case",
      recordId: "case-1",
      title: "PDV-001",
    });
    const id2 = store.openMiniView({
      docType: "invoice",
      recordId: "inv-2",
      title: "HD-002",
    });

    expect(id1).toBe("garage_case:case-1");
    expect(id2).toBe("invoice:inv-2");
    expect(useV2MiniViewStore.getState().order).toEqual([id1, id2]);

    useV2MiniViewStore.getState().minimizeMiniView(id1);
    expect(useV2MiniViewStore.getState().entries[id1]?.isMinimized).toBe(true);

    // Mở lại cùng phiếu -> không trùng, tự khôi phục
    useV2MiniViewStore.getState().openMiniView({
      docType: "garage_case",
      recordId: "case-1",
      title: "PDV-001 (Mới)",
    });
    const next = useV2MiniViewStore.getState();
    expect(next.order).toHaveLength(2);
    expect(next.entries[id1]?.isMinimized).toBe(false);
    expect(next.entries[id1]?.title).toBe("PDV-001 (Mới)");
  });

  it("promotes pinned cards z-index tier above unpinned cards", () => {
    const store = useV2MiniViewStore.getState();
    const id1 = store.openMiniView({
      docType: "garage_case",
      recordId: "c1",
      title: "PDV-1",
    });
    const id2 = store.openMiniView({
      docType: "invoice",
      recordId: "i2",
      title: "HD-2",
    });

    useV2MiniViewStore.getState().togglePinMiniView(id1);
    useV2MiniViewStore.getState().bringToFront(id2);

    const entries = useV2MiniViewStore.getState().entries;
    expect(entries[id1]!.isPinned).toBe(true);
    expect(entries[id1]!.zIndex).toBeGreaterThanOrEqual(615);
    expect(entries[id2]!.zIndex).toBeGreaterThanOrEqual(30);
    expect(entries[id2]!.zIndex).toBeLessThan(50);
    expect(entries[id1]!.zIndex).toBeGreaterThan(entries[id2]!.zIndex);
  });

  it("clamps dragged/resized bounds inside viewport limits and clears top nav when present", () => {
    const clamped = clampMiniViewBounds({
      x: 5000,
      y: -100,
      width: 900,
      height: 80,
      viewportWidth: 1280,
      viewportHeight: 720,
    });
    expect(clamped.width).toBe(680);
    expect(clamped.height).toBe(180);
    expect(clamped.y).toBe(16);
    expect(clamped.x).toBe(1280 - 680 - 16);

    const clampedWithTopNav = clampMiniViewBounds({
      x: 100,
      y: 10,
      width: 360,
      height: 240,
      viewportWidth: 1280,
      viewportHeight: 720,
      minTop: 52,
    });
    expect(clampedWithTopNav.y).toBe(52);
  });

  it("preserves extraProps and renderStats passed via openMiniView", () => {
    const renderStats = () => "custom";
    const id = useV2MiniViewStore.getState().openMiniView({
      docType: "garage_case",
      recordId: "c-custom",
      title: "PDV-CUSTOM",
      extraProps: { highlightDebt: true },
      renderStats,
      statsLayout: "grid-3",
    });
    const entry = useV2MiniViewStore.getState().entries[id];
    expect(entry?.extraProps).toEqual({ highlightDebt: true });
    expect(entry?.renderStats).toBe(renderStats);
    expect(entry?.statsLayout).toBe("grid-3");
  });

  it("opens new mini views at top-left by default and cascades offset", () => {
    const store = useV2MiniViewStore.getState();
    const id1 = store.openMiniView({
      docType: "garage_case",
      recordId: "tl-1",
      title: "PDV-TL-1",
    });
    const id2 = store.openMiniView({
      docType: "invoice",
      recordId: "tl-2",
      title: "HD-TL-2",
    });
    const entries = useV2MiniViewStore.getState().entries;
    expect(entries[id1]?.x).toBe(16);
    expect(entries[id1]?.y).toBe(16);
    expect(entries[id2]?.x).toBe(40);
    expect(entries[id2]?.y).toBe(40);
  });

  it("places calculator floating tool above standard drawers while keeping doc mini-views below 50, and skips bringToFront when already topmost", () => {
    const store = useV2MiniViewStore.getState();
    const docId = store.openMiniView({
      docType: "invoice",
      recordId: "inv-top",
      title: "HD-TOP",
    });
    const calcId = store.openMiniView({
      docType: "calculator",
      recordId: "fx-570es",
      title: "CASIO fx-570ES",
    });

    let entries = useV2MiniViewStore.getState().entries;
    expect(entries[docId]!.zIndex).toBeGreaterThanOrEqual(30);
    expect(entries[docId]!.zIndex).toBeLessThan(50);
    expect(entries[calcId]!.zIndex).toBeGreaterThanOrEqual(605);
    expect(entries[calcId]!.zIndex).toBeLessThan(615);

    const prevTopSeq = useV2MiniViewStore.getState().topSeq;
    const prevEntries = useV2MiniViewStore.getState().entries;
    useV2MiniViewStore.getState().bringToFront(calcId);
    expect(useV2MiniViewStore.getState().topSeq).toBe(prevTopSeq);
    expect(useV2MiniViewStore.getState().entries).toBe(prevEntries);

    useV2MiniViewStore.getState().togglePinMiniView(calcId);
    entries = useV2MiniViewStore.getState().entries;
    expect(entries[calcId]!.zIndex).toBeGreaterThanOrEqual(615);
  });

  it("allows a taller calculator while keeping the 640px cap for other mini views", () => {
    vi.stubGlobal("innerHeight", 1000);
    const store = useV2MiniViewStore.getState();
    const calc = store.openMiniView({
      docType: "calculator",
      recordId: "fx",
      title: "fx",
      height: 700,
    });
    const doc = store.openMiniView({
      docType: "invoice",
      recordId: "inv",
      title: "HD",
      height: 700,
    });
    expect(useV2MiniViewStore.getState().entries[calc]?.height).toBe(700);
    expect(useV2MiniViewStore.getState().entries[doc]?.height).toBe(640);
    store.updateBounds(calc, { height: 900 });
    expect(useV2MiniViewStore.getState().entries[calc]?.height).toBe(720);
    vi.unstubAllGlobals();
  });
});
