import { describe, expect, it } from "vitest";

import {
  TONE_BASE,
  tonePalette,
  WORKFLOW_BUSINESS_COLORS,
} from "./workflowPalette";
import { resolveFlowColor, WORKFLOW_THEMES } from "./workflowTheme";

const { light, dark } = WORKFLOW_THEMES;

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("theme sáng", () => {
  it("giữ nguyên màu đã dùng cho màn hình và PNG/PDF", () => {
    expect(light.canvas.background).toBe("#ffffff");
    expect(light.card).toMatchObject({
      background: "#ffffff",
      border: "#cbd5e1",
      text: "#0f172a",
      muted: "#475569",
    });
    expect(light.edge.stroke).toBe("#334155");
    expect(light.edge.read).toBe("#94a3b8");
    expect(light.statusBorder).toEqual({ 3: "#15803d", 9: "#b91c1c" });
    expect(light.tones.green).toEqual(tonePalette(TONE_BASE.green));
  });
});

describe("theme tối", () => {
  const textPairs: [string, string, string][] = [
    ["chữ thẻ", dark.card.text, dark.card.background],
    ["chữ phụ thẻ", dark.card.muted, dark.card.background],
    ["tiêu đề cột", dark.header.text, dark.header.background],
    ["vòng số", dark.step.text, dark.step.background],
    ["nhãn mũi tên", dark.edge.labelText, dark.edge.labelBg],
    ["cơ chế", dark.edge.mechanism, dark.edge.labelBg],
    ["số mũi tên", dark.edge.badgeText, dark.edge.badgeBg],
    ...Object.entries(dark.tones).map(
      ([name, tone]): [string, string, string] => [
        `lane ${name}`,
        tone.text,
        tone.header,
      ],
    ),
    ...Object.entries(dark.tones).map(
      ([name, tone]): [string, string, string] => [
        `nhóm trên thẻ ${name}`,
        tone.accent,
        dark.card.background,
      ],
    ),
    ...Object.entries(dark.kindAccent).map(
      ([name, accent]): [string, string, string] => [
        `nhóm theo loại ${name}`,
        accent,
        dark.card.background,
      ],
    ),
    ...Object.entries(WORKFLOW_BUSINESS_COLORS).map(
      ([name, hex]): [string, string, string] => [
        `số luồng ${name}`,
        dark.edge.badgeText,
        resolveFlowColor(hex, dark),
      ],
    ),
  ];

  it.each(textPairs)("%s đạt tương phản 4.5:1", (_name, text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  it("mũi tên nổi trên nền canvas ít nhất 3:1", () => {
    [dark.edge.stroke, dark.edge.read].forEach((color) =>
      expect(contrast(color, dark.canvas.background)).toBeGreaterThanOrEqual(3),
    );
  });
});

describe("resolveFlowColor", () => {
  it("nền sáng giữ màu dữ liệu, nền tối đổi sang sắc sáng", () => {
    expect(resolveFlowColor("#059669", light)).toBe("#059669");
    expect(resolveFlowColor("#059669", dark)).toBe("#34d399");
  });

  it("màu ngoài bảng vẫn được làm sáng ở nền tối", () => {
    expect(luminance(resolveFlowColor("#123456", dark))).toBeGreaterThan(
      luminance("#123456"),
    );
  });
});
