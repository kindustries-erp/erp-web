import * as React from "react";
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2TabPanelContext } from "@/v2/shared/components/molecules/v2-tab-panel/V2PageTabs.context";
import { useV2SearchShortcut } from "./useV2SearchShortcut";

describe("useV2SearchShortcut", () => {
  const createInput = () => {
    const input = document.createElement("input");
    input.value = "abc";
    document.body.appendChild(input);
    const focusSpy = vi.spyOn(input, "focus");
    const selectSpy = vi.spyOn(input, "select");
    return {
      input,
      focusSpy,
      selectSpy,
      cleanup: () => input.remove(),
    };
  };

  it("focuses and selects input on Ctrl+F and Cmd+F", () => {
    const { input, focusSpy, selectSpy, cleanup } = createInput();
    const ref = { current: input };
    renderHook(() => useV2SearchShortcut({ enabled: true, inputRef: ref }));

    const ctrlEvent = new KeyboardEvent("keydown", {
      key: "f",
      ctrlKey: true,
      cancelable: true,
    });
    window.dispatchEvent(ctrlEvent);
    expect(ctrlEvent.defaultPrevented).toBe(true);
    expect(focusSpy).toHaveBeenCalledTimes(1);
    expect(selectSpy).toHaveBeenCalledTimes(1);

    const cmdEvent = new KeyboardEvent("keydown", {
      key: "F",
      metaKey: true,
      cancelable: true,
    });
    window.dispatchEvent(cmdEvent);
    expect(cmdEvent.defaultPrevented).toBe(true);
    expect(focusSpy).toHaveBeenCalledTimes(2);
    cleanup();
  });

  it("ignores shortcut when disabled, inside inactive tab, or when shift/alt is held", () => {
    const { input, focusSpy, cleanup } = createInput();
    const ref = { current: input };

    const { rerender } = renderHook(
      ({ enabled }) => useV2SearchShortcut({ enabled, inputRef: ref }),
      { initialProps: { enabled: false } },
    );

    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "f", ctrlKey: true }),
    );
    expect(focusSpy).not.toHaveBeenCalled();

    rerender({ enabled: true });
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "f", ctrlKey: true, shiftKey: true }),
    );
    expect(focusSpy).not.toHaveBeenCalled();

    const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
      <V2TabPanelContext.Provider value={{ tabKey: "tab-2", isActive: false }}>
        {children}
      </V2TabPanelContext.Provider>
    );
    renderHook(() => useV2SearchShortcut({ enabled: true, inputRef: ref }), {
      wrapper,
    });
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "f", ctrlKey: true }),
    );
    // Chỉ hook đầu (active) được gọi, hook thứ 2 (inactive) không gọi thêm
    expect(focusSpy).toHaveBeenCalledTimes(1);
    cleanup();
  });

  it("does not intercept Ctrl+F when a modal dialog is open", () => {
    const { input, focusSpy, cleanup } = createInput();
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("data-state", "open");
    document.body.appendChild(dialog);

    const ref = { current: input };
    renderHook(() => useV2SearchShortcut({ enabled: true, inputRef: ref }));

    const ev = new KeyboardEvent("keydown", {
      key: "f",
      ctrlKey: true,
      cancelable: true,
    });
    window.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
    expect(focusSpy).not.toHaveBeenCalled();

    dialog.remove();
    cleanup();
  });
});
