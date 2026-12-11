export type V2ThemeColorMode = "light" | "dark";
export type V2ThemeColorSlot = "primary" | "secondary";

export interface V2ThemeColorPair {
  primary?: string;
  secondary?: string;
}

export interface V2ThemeColorsConfig {
  light?: V2ThemeColorPair;
  dark?: V2ThemeColorPair;
}

export interface V2ThemeColorPreset {
  id: string;
  hex: string;
  labelKey: string;
  defaultLabel: string;
}

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const V2_THEME_COLOR_PRESETS: readonly V2ThemeColorPreset[] = [
  {
    id: "teal",
    hex: "#14b8a6",
    labelKey: "v2.userSettings.themeColors.presets.teal",
    defaultLabel: "Xanh ngọc",
  },
  {
    id: "emerald",
    hex: "#10b981",
    labelKey: "v2.userSettings.themeColors.presets.emerald",
    defaultLabel: "Lục bảo",
  },
  {
    id: "amber",
    hex: "#f59e0b",
    labelKey: "v2.userSettings.themeColors.presets.amber",
    defaultLabel: "Hổ phách",
  },
  {
    id: "rose",
    hex: "#f43f5e",
    labelKey: "v2.userSettings.themeColors.presets.rose",
    defaultLabel: "Hồng đậm",
  },
  {
    id: "violet",
    hex: "#8b5cf6",
    labelKey: "v2.userSettings.themeColors.presets.violet",
    defaultLabel: "Tím",
  },
  {
    id: "slate",
    hex: "#0f172a",
    labelKey: "v2.userSettings.themeColors.presets.slate",
    defaultLabel: "Đen than",
  },
];

export function normalizeHexColor(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return HEX_COLOR_REGEX.test(trimmed) ? trimmed.toLowerCase() : undefined;
}

export function normalizeV2ThemeColors(raw: unknown): V2ThemeColorsConfig {
  if (!raw || typeof raw !== "object") return {};
  const src = raw as Record<string, unknown>;
  const result: V2ThemeColorsConfig = {};

  for (const mode of ["light", "dark"] as const) {
    const pairRaw = src[mode];
    if (!pairRaw || typeof pairRaw !== "object") continue;
    const pairObj = pairRaw as Record<string, unknown>;
    const primary = normalizeHexColor(pairObj.primary);
    const secondary = normalizeHexColor(pairObj.secondary);
    if (primary || secondary) {
      result[mode] = {
        ...(primary ? { primary } : {}),
        ...(secondary ? { secondary } : {}),
      };
    }
  }
  return result;
}

/** Tính màu chữ tương phản (#ffffff hoặc #0f172a) dựa trên độ sáng W3C */
export function computeContrastForeground(hex: string): string {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return "#ffffff";
  const r = parseInt(normalized.slice(1, 3), 16);
  const g = parseInt(normalized.slice(3, 5), 16);
  const b = parseInt(normalized.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#0f172a" : "#ffffff";
}

export function isDocumentDarkMode(
  targetElement: HTMLElement | null = typeof document !== "undefined"
    ? document.documentElement
    : null,
): boolean {
  return Boolean(targetElement?.classList.contains("dark"));
}

export function applyV2ThemeColors(
  themeColors: V2ThemeColorsConfig | undefined,
  isDark: boolean = isDocumentDarkMode(),
  targetElement: HTMLElement | null = typeof document !== "undefined"
    ? document.documentElement
    : null,
): void {
  if (!targetElement) return;
  const mode: V2ThemeColorMode = isDark ? "dark" : "light";
  const pair = themeColors?.[mode];
  const primary = normalizeHexColor(pair?.primary);
  const secondary = normalizeHexColor(pair?.secondary);

  if (primary) {
    targetElement.style.setProperty("--primary", primary);
    targetElement.style.setProperty(
      "--primary-fg",
      computeContrastForeground(primary),
    );
    targetElement.style.setProperty("--primary-accent", primary);
  } else {
    targetElement.style.removeProperty("--primary");
    targetElement.style.removeProperty("--primary-fg");
    targetElement.style.removeProperty("--primary-accent");
  }

  if (secondary) {
    targetElement.style.setProperty("--secondary", secondary);
    targetElement.style.setProperty(
      "--secondary-fg",
      computeContrastForeground(secondary),
    );
  } else {
    targetElement.style.removeProperty("--secondary");
    targetElement.style.removeProperty("--secondary-fg");
  }
}
