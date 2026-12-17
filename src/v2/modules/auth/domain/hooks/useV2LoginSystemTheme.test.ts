import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useV2LoginSystemTheme } from "./useV2LoginSystemTheme";
import * as v2ThemeModule from "@/v2/shared/theme";

describe("useV2LoginSystemTheme", () => {
  let changeListeners: Array<() => void> = [];
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    changeListeners = [];
    vi.spyOn(v2ThemeModule, "applyV2Theme").mockImplementation(() => {});

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn((event: string, cb: () => void) => {
          if (event === "change") changeListeners.push(cb);
        }),
        removeEventListener: vi.fn((event: string, cb: () => void) => {
          if (event === "change") {
            changeListeners = changeListeners.filter((fn) => fn !== cb);
          }
        }),
      })),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: originalMatchMedia,
    });
  });

  it("applies SYSTEM theme on mount and updates on OS color-scheme change", () => {
    const { unmount } = renderHook(() => useV2LoginSystemTheme());

    expect(v2ThemeModule.applyV2Theme).toHaveBeenCalledWith(
      v2ThemeModule.V2ThemeEnum.SYSTEM,
    );
    expect(changeListeners).toHaveLength(1);

    changeListeners[0]();
    expect(v2ThemeModule.applyV2Theme).toHaveBeenCalledTimes(2);
    expect(v2ThemeModule.applyV2Theme).toHaveBeenLastCalledWith(
      v2ThemeModule.V2ThemeEnum.SYSTEM,
    );

    unmount();
    expect(changeListeners).toHaveLength(0);
  });
});
