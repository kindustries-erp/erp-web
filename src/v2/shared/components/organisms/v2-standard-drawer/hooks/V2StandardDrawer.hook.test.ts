import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useStandardDrawer } from "./V2StandardDrawer.hook";
import {
  markNextDrawerFromCanvas,
  resetDrawerStack,
} from "../utils/v2DrawerStack";
import {
  V2_DRAWER_SIZE_CLASSES,
  type V2StandardDrawerProps,
} from "../V2StandardDrawer.type";

const tabs = [
  { key: "details", label: "Chi tiết" },
  { key: "history", label: "Lịch sử" },
] as unknown as V2StandardDrawerProps["tabs"];

const makeProps = (overrides: Partial<V2StandardDrawerProps> = {}) =>
  ({
    open: true,
    onClose: vi.fn(),
    tabs,
    id: "drawer-hook-test",
    ...overrides,
  }) as unknown as V2StandardDrawerProps;

describe("useStandardDrawer", () => {
  beforeEach(() => {
    resetDrawerStack();
  });

  it("defaults to the first header tab and the 2-column xl layout", () => {
    const { result } = renderHook(() => useStandardDrawer(makeProps()));

    expect(result.current.activeTabKey).toBe("details");
    expect(result.current.activeTabItem?.key).toBe("details");
    expect(result.current.effectiveLayout).toBe("2-columns");
    expect(result.current.enableFullscreen).toBe(true);
    expect(result.current.collapsibleRightPanel).toBe(true);
    expect(result.current.sizeClass).toBe(V2_DRAWER_SIZE_CLASSES.xl);
  });

  it("uses 1-column layout and disables fullscreen and collapse for sm size", () => {
    const { result } = renderHook(() =>
      useStandardDrawer(makeProps({ size: "sm" })),
    );

    expect(result.current.effectiveLayout).toBe("1-column");
    expect(result.current.enableFullscreen).toBe(false);
    expect(result.current.collapsibleRightPanel).toBe(false);
  });

  it("closes immediately in view mode", () => {
    const onClose = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(makeProps({ onClose })),
    );

    act(() => result.current.requestClose());

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(result.current.showConfirmClose).toBe(false);
  });

  it("asks for confirmation in edit mode and closes only after confirm", () => {
    const onClose = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(
        makeProps({ onClose, mode: "edit", confirmOnClose: true }),
      ),
    );

    act(() => result.current.requestClose());
    expect(result.current.showConfirmClose).toBe(true);
    expect(onClose).not.toHaveBeenCalled();

    act(() => result.current.cancelClose());
    expect(result.current.showConfirmClose).toBe(false);

    act(() => result.current.requestClose());
    act(() => result.current.confirmClose());
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(result.current.showConfirmClose).toBe(false);
  });

  it("asks for confirmation when confirmOnClose is set, even in view mode", () => {
    const onClose = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(
        makeProps({ onClose, mode: "view", confirmOnClose: true }),
      ),
    );

    act(() => result.current.requestClose());
    expect(result.current.showConfirmClose).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("calls onCancelEdit immediately when confirmOnCancelEdit is false", () => {
    const onCancelEdit = vi.fn();
    const onClose = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(
        makeProps({
          onClose,
          mode: "edit",
          onCancelEdit,
          confirmOnCancelEdit: false,
        }),
      ),
    );

    act(() => result.current.requestCancelEdit?.());
    expect(onCancelEdit).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    expect(result.current.showConfirmClose).toBe(false);
  });

  it("prompts confirmation when confirmOnCancelEdit is true and calls onCancelEdit only after confirm", () => {
    const onCancelEdit = vi.fn();
    const onClose = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(
        makeProps({
          onClose,
          mode: "edit",
          onCancelEdit,
          confirmOnCancelEdit: true,
        }),
      ),
    );

    act(() => result.current.requestCancelEdit?.());
    expect(result.current.showConfirmClose).toBe(true);
    expect(result.current.confirmIntent).toBe("cancelEdit");
    expect(onCancelEdit).not.toHaveBeenCalled();

    act(() => result.current.cancelClose());
    expect(result.current.showConfirmClose).toBe(false);

    act(() => result.current.requestCancelEdit?.());
    act(() => result.current.confirmClose());
    expect(onCancelEdit).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    expect(result.current.showConfirmClose).toBe(false);
  });

  it("toggles fullscreen with internal state and notifies the parent", () => {
    const onFullscreenChange = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(makeProps({ onFullscreenChange })),
    );

    act(() => result.current.toggleFullscreen());

    expect(result.current.isFullscreen).toBe(true);
    expect(result.current.sizeClass).toContain("w-screen");
    expect(onFullscreenChange).toHaveBeenCalledWith(true);
  });

  it("keeps fullscreen controlled by the parent when isFullscreen is provided", () => {
    const onFullscreenChange = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(makeProps({ isFullscreen: false, onFullscreenChange })),
    );

    act(() => result.current.toggleFullscreen());

    expect(result.current.isFullscreen).toBe(false);
    expect(onFullscreenChange).toHaveBeenCalledWith(true);
  });

  it("toggles right panel collapse and notifies the parent", () => {
    const onRightPanelCollapseChange = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(makeProps({ onRightPanelCollapseChange })),
    );

    act(() => result.current.toggleRightPanel());

    expect(result.current.isRightPanelCollapsed).toBe(true);
    expect(onRightPanelCollapseChange).toHaveBeenCalledWith(true);
  });

  it("closes the topmost drawer on Escape", () => {
    const onClose = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(makeProps({ onClose })),
    );
    expect(result.current.isTopmost).toBe(true);

    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("exits fullscreen on Escape before closing the drawer", () => {
    const onClose = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(makeProps({ onClose })),
    );

    act(() => result.current.toggleFullscreen());
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });

    expect(result.current.isFullscreen).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("disables top and bottom scroll shadows when opened from canvas or with disableScrollShadow", () => {
    markNextDrawerFromCanvas();
    const { result } = renderHook(() => useStandardDrawer(makeProps()));
    const fakeEl = {
      scrollTop: 50,
      scrollHeight: 800,
      clientHeight: 300,
    } as HTMLDivElement;
    Object.assign(result.current.scrollContainerRef, { current: fakeEl });

    act(() => result.current.checkScroll());
    expect(result.current.isScrolledTop).toBe(false);
    expect(result.current.isScrolledBottom).toBe(false);

    // Subsequent normal drawer without canvas marker restores scroll shadow
    const normal = renderHook(() =>
      useStandardDrawer(makeProps({ id: "normal" })),
    );
    Object.assign(normal.result.current.scrollContainerRef, {
      current: fakeEl,
    });
    act(() => normal.result.current.checkScroll());
    expect(normal.result.current.isScrolledTop).toBe(true);
    expect(normal.result.current.isScrolledBottom).toBe(true);
  });

  it("keeps pin disabled on full drawer (pin belongs exclusively to Mini View)", () => {
    const onClose = vi.fn();
    const { result } = renderHook(() =>
      useStandardDrawer(makeProps({ onClose })),
    );

    act(() => result.current.togglePin());
    expect(result.current.isPinned).toBe(false);
    expect(result.current.enablePin).toBe(false);

    act(() => result.current.toggleFullscreen());
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });
    expect(result.current.isFullscreen).toBe(false);
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("minimizes and restores (optionally maximizing) without losing drawer open state", () => {
    const { result } = renderHook(() => useStandardDrawer(makeProps()));

    act(() => result.current.minimize());
    expect(result.current.isMinimized).toBe(true);

    act(() => result.current.restore(true));
    expect(result.current.isMinimized).toBe(false);
    expect(result.current.isFullscreen).toBe(true);
  });

  it("enables fullscreen on 1-column drawer when enableFullscreen=true is explicitly passed", () => {
    const { result } = renderHook(() =>
      useStandardDrawer(
        makeProps({ layout: "1-column", size: "xl", enableFullscreen: true }),
      ),
    );
    expect(result.current.effectiveLayout).toBe("1-column");
    expect(result.current.enableFullscreen).toBe(true);
  });

  it("elevates zIndex above 660 when a lower drawer in stack is fullscreen", () => {
    const lower = renderHook(() =>
      useStandardDrawer(
        makeProps({
          id: "compare-drawer",
          layout: "1-column",
          enableFullscreen: true,
          isFullscreen: true,
        }),
      ),
    );
    const upper = renderHook(() =>
      useStandardDrawer(makeProps({ id: "detail-drawer" })),
    );

    expect(lower.result.current.isFullscreen).toBe(true);
    expect(upper.result.current.depth).toBe(1);
    expect(upper.result.current.zIndex).toBe(670);
  });
});
