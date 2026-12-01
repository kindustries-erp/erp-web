import { describe, expect, it, beforeEach } from "vitest";
import {
  V2FontSizePreset,
  V2_FONT_SIZE_OPTIONS,
  applyV2FontScale,
  isV2FontSizePreset,
  resolveV2FontScale,
} from "./v2FontScaleHelper";

describe("v2FontScaleHelper", () => {
  beforeEach(() => {
    document.documentElement.style.removeProperty("--app-font-scale");
    document.documentElement.removeAttribute("data-v2-font-size");
  });

  it("exposes 10 presets (11px..20px)", () => {
    expect(V2_FONT_SIZE_OPTIONS.map((o) => o.basePx)).toEqual([
      11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    ]);
  });

  it("validates font size presets and falls back to scale 1 for unknown values", () => {
    expect(isV2FontSizePreset("xs")).toBe(true);
    expect(isV2FontSizePreset("lg")).toBe(true);
    expect(isV2FontSizePreset("xxl")).toBe(true);
    expect(isV2FontSizePreset("xxxl")).toBe(true);
    expect(isV2FontSizePreset("4xl")).toBe(true);
    expect(isV2FontSizePreset("6xl")).toBe(true);
    expect(isV2FontSizePreset("huge")).toBe(false);
    expect(resolveV2FontScale("xs")).toBeCloseTo(11 / 13, 3);
    expect(resolveV2FontScale("md")).toBe(1);
    expect(resolveV2FontScale("xl")).toBeCloseTo(15 / 13, 3);
    expect(resolveV2FontScale("xxl")).toBeCloseTo(16 / 13, 3);
    expect(resolveV2FontScale("xxxl")).toBeCloseTo(17 / 13, 3);
    expect(resolveV2FontScale("6xl")).toBeCloseTo(20 / 13, 3);
  });

  it("applies --app-font-scale and data-v2-font-size to documentElement", () => {
    const scale = applyV2FontScale(V2FontSizePreset.XXXL);
    expect(scale).toBeCloseTo(17 / 13, 3);
    expect(
      document.documentElement.style.getPropertyValue("--app-font-scale"),
    ).toBe(String(scale));
    expect(document.documentElement.getAttribute("data-v2-font-size")).toBe(
      "xxxl",
    );
  });

  it("falls back to md when invalid preset is passed to applyV2FontScale", () => {
    const scale = applyV2FontScale("invalid" as V2FontSizePreset);
    expect(scale).toBe(1);
    expect(document.documentElement.getAttribute("data-v2-font-size")).toBe(
      "md",
    );
  });
});
