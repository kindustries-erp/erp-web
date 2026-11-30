import { describe, it, expect, beforeEach, vi } from "vitest";
import { applyV2Theme, V2_THEMES } from "./v2ThemeHelper";
import { V2ThemeEnum } from "./v2Theme.type";

describe("v2ThemeHelper", () => {
  beforeEach(() => {
    document.documentElement.className = "";
    vi.restoreAllMocks();
  });

  it("should have 6 predefined themes matching ERP", () => {
    expect(V2_THEMES).toHaveLength(6);
    expect(V2_THEMES.map((t) => t.id)).toEqual([
      V2ThemeEnum.SYSTEM,
      V2ThemeEnum.SHELL_LIGHT,
      V2ThemeEnum.SHELL_DARK,
      V2ThemeEnum.CLASSIC_LIGHT,
      V2ThemeEnum.CLASSIC_DARK,
      V2ThemeEnum.MIDNIGHT,
    ]);
  });

  it("should apply default/shell-light theme by clearing other theme classes and removing dark", () => {
    document.documentElement.classList.add(
      "theme-midnight",
      "theme-classic",
      "theme-classic-dark",
      "theme-shell-dark",
      "dark",
    );
    applyV2Theme("default");
    expect(
      document.documentElement.classList.contains("theme-shell-light"),
    ).toBe(true);
    expect(
      document.documentElement.classList.contains("theme-shell-dark"),
    ).toBe(false);
    expect(document.documentElement.classList.contains("theme-classic")).toBe(
      false,
    );
    expect(
      document.documentElement.classList.contains("theme-classic-dark"),
    ).toBe(false);
    expect(document.documentElement.classList.contains("theme-midnight")).toBe(
      false,
    );
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("should apply classic-light theme with theme-classic and without dark", () => {
    applyV2Theme("classic-light");
    expect(document.documentElement.classList.contains("theme-classic")).toBe(
      true,
    );
    expect(
      document.documentElement.classList.contains("theme-classic-dark"),
    ).toBe(false);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.classList.contains("theme-midnight")).toBe(
      false,
    );
  });

  it("should apply classic-dark theme with theme-classic, theme-classic-dark, and dark", () => {
    applyV2Theme("classic-dark");
    expect(document.documentElement.classList.contains("theme-classic")).toBe(
      true,
    );
    expect(
      document.documentElement.classList.contains("theme-classic-dark"),
    ).toBe(true);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("theme-midnight")).toBe(
      false,
    );
  });

  it("should apply shell-dark theme with theme-shell-dark and dark class", () => {
    applyV2Theme("shell-dark");
    expect(
      document.documentElement.classList.contains("theme-shell-dark"),
    ).toBe(true);
    expect(
      document.documentElement.classList.contains("theme-shell-light"),
    ).toBe(false);
    expect(document.documentElement.classList.contains("theme-classic")).toBe(
      false,
    );
    expect(
      document.documentElement.classList.contains("theme-classic-dark"),
    ).toBe(false);
    expect(document.documentElement.classList.contains("theme-midnight")).toBe(
      false,
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("should apply midnight theme with dark class", () => {
    applyV2Theme("midnight");
    expect(document.documentElement.classList.contains("theme-midnight")).toBe(
      true,
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("theme-classic")).toBe(
      false,
    );
    expect(
      document.documentElement.classList.contains("theme-classic-dark"),
    ).toBe(false);
    expect(
      document.documentElement.classList.contains("theme-shell-dark"),
    ).toBe(false);
  });

  it("should respect explicit light theme even if OS is in dark mode (preventing dark mode override bug)", () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes("prefers-color-scheme: dark"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    // User selects Default Light
    applyV2Theme("default");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    // User selects Classic Light
    applyV2Theme("classic-light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.classList.contains("theme-classic")).toBe(
      true,
    );
    expect(
      document.documentElement.classList.contains("theme-classic-dark"),
    ).toBe(false);

    // User selects Classic (system-auto mode)
    applyV2Theme("classic");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(
      document.documentElement.classList.contains("theme-classic-dark"),
    ).toBe(true);
  });

  it("should apply Light Shell when system theme is selected and OS is light, and Dark Shell when OS is dark", () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    applyV2Theme("system");
    expect(
      document.documentElement.classList.contains("theme-shell-light"),
    ).toBe(true);
    expect(
      document.documentElement.classList.contains("theme-shell-dark"),
    ).toBe(false);
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes("prefers-color-scheme: dark"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    applyV2Theme("system");
    expect(
      document.documentElement.classList.contains("theme-shell-dark"),
    ).toBe(true);
    expect(
      document.documentElement.classList.contains("theme-shell-light"),
    ).toBe(false);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
