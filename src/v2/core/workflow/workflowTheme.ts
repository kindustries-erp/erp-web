import {
  mixHex,
  TONE_BASE,
  tonePalette,
  type TonePalette,
} from "./workflowPalette";
import type {
  WorkflowCanvasNodeKind,
  WorkflowCanvasTone,
} from "./workflowTypes";

export type WorkflowThemeMode = "light" | "dark";

/** Màu vẽ sơ đồ. Dùng hex cố định (không dùng biến CSS) để ảnh PNG/PDF ổn định. */
export interface WorkflowTheme {
  mode: WorkflowThemeMode;
  canvas: { background: string; dots: string };
  card: {
    background: string;
    border: string;
    text: string;
    muted: string;
    shadow: string;
    selectedShadow: string;
  };
  header: {
    background: string;
    border: string;
    borderStrong: string;
    text: string;
    guide: string;
  };
  heading: { text: string; muted: string };
  step: { background: string; text: string; ring: string };
  edge: {
    stroke: string;
    read: string;
    labelBg: string;
    labelBorder: string;
    labelText: string;
    mechanism: string;
    badgeBg: string;
    badgeText: string;
    labelShadow: string;
  };
  /** Vạch màu bên trái thẻ, theo loại thẻ. */
  kindAccent: Record<WorkflowCanvasNodeKind, string>;
  /** Viền thẻ theo mã trạng thái (3 = kết thúc, 9 = hủy). */
  statusBorder: Record<number, string>;
  tones: Record<WorkflowCanvasTone, TonePalette>;
}

const DARK_CANVAS = "#17181a";

/** Sắc sáng của từng màu gốc, đọc được trên nền tối. */
const DARK_TONE: Record<WorkflowCanvasTone, string> = {
  slate: "#94a3b8",
  teal: "#2dd4bf",
  gold: "#fbbf24",
  green: "#34d399",
  orange: "#fb923c",
  rose: "#fb7185",
  violet: "#a78bfa",
};

const TONE_NAMES = Object.keys(TONE_BASE) as WorkflowCanvasTone[];

function buildTones(
  build: (tone: WorkflowCanvasTone) => TonePalette,
): Record<WorkflowCanvasTone, TonePalette> {
  return Object.fromEntries(
    TONE_NAMES.map((tone) => [tone, build(tone)]),
  ) as Record<WorkflowCanvasTone, TonePalette>;
}

function darkTonePalette(tone: WorkflowCanvasTone): TonePalette {
  const base = TONE_BASE[tone];
  return {
    header: mixHex(DARK_CANVAS, base, 0.22),
    body: mixHex(DARK_CANVAS, base, 0.07),
    border: mixHex(DARK_CANVAS, base, 0.4),
    text: DARK_TONE[tone],
    accent: DARK_TONE[tone],
  };
}

export const WORKFLOW_THEMES: Record<WorkflowThemeMode, WorkflowTheme> = {
  light: {
    mode: "light",
    canvas: { background: "#ffffff", dots: "#e2e8f0" },
    card: {
      background: "#ffffff",
      border: "#cbd5e1",
      text: "#0f172a",
      muted: "#475569",
      shadow: "0 1px 2px rgba(15,23,42,0.08)",
      selectedShadow: "0 3px 8px rgba(15,23,42,0.22)",
    },
    header: {
      background: "#f1f5f9",
      border: "#cbd5e1",
      borderStrong: "#475569",
      text: "#334155",
      guide: "#94a3b8",
    },
    heading: { text: "#0f172a", muted: "#475569" },
    step: { background: "#0f172a", text: "#ffffff", ring: "#ffffff" },
    edge: {
      stroke: "#334155",
      read: "#94a3b8",
      labelBg: "#ffffff",
      labelBorder: "#94a3b8",
      labelText: "#0f172a",
      mechanism: "#64748b",
      badgeBg: "#0f172a",
      badgeText: "#ffffff",
      labelShadow: "0 1px 2px rgba(15,23,42,0.1)",
    },
    kindAccent: {
      state: "#64748b",
      module: "#1e3a5f",
      "hub-action": "#4c3f7a",
      voucher: "#115e59",
      report: "#7c5a14",
    },
    statusBorder: { 3: "#15803d", 9: "#b91c1c" },
    tones: buildTones((tone) => tonePalette(TONE_BASE[tone])),
  },
  dark: {
    mode: "dark",
    canvas: { background: DARK_CANVAS, dots: "#2c2e31" },
    card: {
      background: "#242628",
      border: "#44484d",
      text: "#f1f3f4",
      muted: "#b4bac2",
      shadow: "0 1px 2px rgba(0,0,0,0.4)",
      selectedShadow: "0 3px 10px rgba(0,0,0,0.6)",
    },
    header: {
      background: "#242628",
      border: "#44484d",
      borderStrong: "#7d858f",
      text: "#d5d9de",
      guide: "#5c636b",
    },
    heading: { text: "#f1f3f4", muted: "#b4bac2" },
    step: { background: "#e8eaed", text: "#17181a", ring: DARK_CANVAS },
    edge: {
      stroke: "#aeb6c0",
      read: "#7d858f",
      labelBg: "#2c2e31",
      labelBorder: "#5c636b",
      labelText: "#f1f3f4",
      mechanism: "#aeb6c0",
      badgeBg: "#e8eaed",
      badgeText: "#17181a",
      labelShadow: "0 1px 3px rgba(0,0,0,0.5)",
    },
    kindAccent: {
      state: "#94a3b8",
      module: "#7ba3d0",
      "hub-action": "#a99bdc",
      voucher: "#4fb8ae",
      report: "#d0a548",
    },
    statusBorder: { 3: "#4ade80", 9: "#f87171" },
    tones: buildTones(darkTonePalette),
  },
};

const DARK_BY_BASE = new Map(
  TONE_NAMES.map((tone) => [TONE_BASE[tone].toLowerCase(), DARK_TONE[tone]]),
);

/** Màu luồng khai báo trong dữ liệu (hex nền sáng) đổi sang màu đọc được ở theme đang vẽ. */
export function resolveFlowColor(hex: string, theme: WorkflowTheme): string {
  if (theme.mode === "light") return hex;
  return DARK_BY_BASE.get(hex.toLowerCase()) ?? mixHex(hex, "#ffffff", 0.5);
}
