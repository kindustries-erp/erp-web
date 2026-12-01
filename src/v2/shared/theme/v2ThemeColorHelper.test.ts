import { describe, expect, it, beforeEach } from "vitest";
import {
  applyV2ThemeColors,
  computeContrastForeground,
  normalizeHexColor,
  normalizeV2ThemeColors,
} from "./v2ThemeColorHelper";

describe("v2ThemeColorHelper", () => {
  beforeEach(() => {
    const style = document.documentElement.style;
    style.removeProperty("--primary");
    style.removeProperty("--primary-fg");
    style.removeProperty("--primary-accent");
    style.removeProperty("--secondary");
    style.removeProperty("--secondary-fg");
  });

  it("normalizes valid 6-digit hex colors and rejects invalid strings", () => {
    expect(normalizeHexColor(" #14B8A6 ")).toBe("#14b8a6");
    expect(normalizeHexColor("red")).toBeUndefined();
    expect(normalizeHexColor("#fff")).toBeUndefined();
  });

  it("computes high-contrast foreground color based on luminance", () => {
    expect(computeContrastForeground("#0f172a")).toBe("#ffffff");
    expect(computeContrastForeground("#f4f4f5")).toBe("#0f172a");
  });

  it("normalizes nested light/dark themeColors object", () => {
    expect(
      normalizeV2ThemeColors({
        light: { primary: "#14B8A6", secondary: "bad" },
        dark: { secondary: "#A78BFA" },
      }),
    ).toEqual({
      light: { primary: "#14b8a6" },
      dark: { secondary: "#a78bfa" },
    });
  });

  it("applies light or dark CSS variables and clears overrides when undefined", () => {
    const config = {
      light: { primary: "#14b8a6", secondary: "#e2e8f0" },
      dark: { primary: "#2dd4bf" },
    };

    applyV2ThemeColors(config, false);
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe(
      "#14b8a6",
    );
    expect(document.documentElement.style.getPropertyValue("--secondary")).toBe(
      "#e2e8f0",
    );
    expect(
      document.documentElement.style.getPropertyValue("--secondary-fg"),
    ).toBe("#0f172a");

    applyV2ThemeColors(config, true);
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe(
      "#2dd4bf",
    );
    expect(document.documentElement.style.getPropertyValue("--secondary")).toBe(
      "",
    );
  });
});
