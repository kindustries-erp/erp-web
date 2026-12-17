// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import { useV2TabShortcuts } from "./useV2TabShortcuts";

describe("useV2TabShortcuts", () => {
  it("Alt+T gọi onOpenTabs và chặn hành vi mặc định", () => {
    const onOpenTabs = vi.fn();
    renderHook(() => useV2TabShortcuts({ enabled: true, onOpenTabs }));

    const event = new KeyboardEvent("keydown", {
      code: "KeyT",
      altKey: true,
      cancelable: true,
    });
    window.dispatchEvent(event);

    expect(onOpenTabs).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it("Alt+Shift+T gọi onToggleTabBar", () => {
    const onOpenTabs = vi.fn();
    const onToggleTabBar = vi.fn();
    renderHook(() =>
      useV2TabShortcuts({ enabled: true, onOpenTabs, onToggleTabBar }),
    );

    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        code: "KeyT",
        altKey: true,
        shiftKey: true,
      }),
    );

    expect(onToggleTabBar).toHaveBeenCalledTimes(1);
    expect(onOpenTabs).not.toHaveBeenCalled();
  });

  it("không bắt phím khi enabled = false", () => {
    const onOpenTabs = vi.fn();
    renderHook(() => useV2TabShortcuts({ enabled: false, onOpenTabs }));

    window.dispatchEvent(
      new KeyboardEvent("keydown", { code: "KeyT", altKey: true }),
    );

    expect(onOpenTabs).not.toHaveBeenCalled();
  });

  it("gỡ listener khi unmount", () => {
    const onOpenTabs = vi.fn();
    const { unmount } = renderHook(() =>
      useV2TabShortcuts({ enabled: true, onOpenTabs }),
    );
    unmount();

    window.dispatchEvent(
      new KeyboardEvent("keydown", { code: "KeyT", altKey: true }),
    );

    expect(onOpenTabs).not.toHaveBeenCalled();
  });

  it("không bắt phím khi đang gõ trong ô nhập", () => {
    const onOpenTabs = vi.fn();
    renderHook(() => useV2TabShortcuts({ enabled: true, onOpenTabs }));

    const input = document.createElement("input");
    document.body.appendChild(input);
    fireEvent.keyDown(input, { code: "KeyT", altKey: true });
    input.remove();

    expect(onOpenTabs).not.toHaveBeenCalled();
  });
});
