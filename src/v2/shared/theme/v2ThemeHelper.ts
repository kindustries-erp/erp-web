import {
  V2Theme,
  V2ThemeEnum,
  V2ThemeGroup,
  V2ThemeOption,
} from "./v2Theme.type";

export const V2_THEMES: V2ThemeOption[] = [
  {
    id: V2ThemeEnum.SYSTEM,
    name: "Theo hệ thống",
    nameEn: "System",
    isDark: false,
    group: V2ThemeGroup.SYSTEM,
  },
  {
    id: V2ThemeEnum.CLASSIC_LIGHT,
    name: "Light Classic",
    nameEn: "Light Classic",
    isDark: false,
    group: V2ThemeGroup.LIGHT,
  },
  {
    id: V2ThemeEnum.SHELL_LIGHT,
    name: "Light Shell",
    nameEn: "Light Shell",
    isDark: false,
    group: V2ThemeGroup.LIGHT,
  },
  {
    id: V2ThemeEnum.MODERN_LIGHT,
    name: "Light Modern",
    nameEn: "Light Modern",
    isDark: false,
    group: V2ThemeGroup.LIGHT,
  },
  {
    id: V2ThemeEnum.CLASSIC_DARK,
    name: "Dark Classic",
    nameEn: "Dark Classic",
    isDark: true,
    group: V2ThemeGroup.DARK,
  },
  {
    id: V2ThemeEnum.SHELL_DARK,
    name: "Dark Shell",
    nameEn: "Dark Shell",
    isDark: true,
    group: V2ThemeGroup.DARK,
  },
  {
    id: V2ThemeEnum.MODERN_DARK,
    name: "Dark Modern",
    nameEn: "Dark Modern",
    isDark: true,
    group: V2ThemeGroup.DARK,
  },
  {
    id: V2ThemeEnum.MIDNIGHT,
    name: "Midnight (Dark)",
    nameEn: "Midnight (Dark)",
    isDark: true,
    group: V2ThemeGroup.DARK,
  },
];

export function getGroupedV2Themes() {
  return {
    system: V2_THEMES.filter((item) => item.group === V2ThemeGroup.SYSTEM),
    light: V2_THEMES.filter((item) => item.group === V2ThemeGroup.LIGHT),
    dark: V2_THEMES.filter((item) => item.group === V2ThemeGroup.DARK),
  };
}

export function normalizeV2Theme(theme?: string | null): V2Theme {
  if (theme === V2ThemeEnum.SHELL || theme === V2ThemeEnum.DEFAULT) {
    return V2ThemeEnum.SHELL_LIGHT;
  }
  if (theme === "google-light") return V2ThemeEnum.MODERN_LIGHT;
  if (theme === "google-dark") return V2ThemeEnum.MODERN_DARK;
  return (theme as V2Theme) || V2ThemeEnum.SYSTEM;
}

export function isV2TopNavTheme(theme?: string | null): boolean {
  const normalized = normalizeV2Theme(theme);
  return (
    normalized === V2ThemeEnum.MODERN_LIGHT ||
    normalized === V2ThemeEnum.MODERN_DARK
  );
}

export function applyV2Theme(theme: V2Theme | string): void {
  const root = document.documentElement;
  const normalizedTheme: V2Theme = normalizeV2Theme(theme);

  const isClassicFamily =
    normalizedTheme === V2ThemeEnum.CLASSIC ||
    normalizedTheme === V2ThemeEnum.CLASSIC_LIGHT ||
    normalizedTheme === V2ThemeEnum.CLASSIC_DARK;

  let isDark = false;
  let isClassicDark = false;

  if (
    normalizedTheme === V2ThemeEnum.MIDNIGHT ||
    normalizedTheme === V2ThemeEnum.SHELL_DARK ||
    normalizedTheme === V2ThemeEnum.MODERN_DARK
  ) {
    isDark = true;
  } else if (normalizedTheme === V2ThemeEnum.SYSTEM) {
    isDark =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
  } else if (normalizedTheme === V2ThemeEnum.CLASSIC_DARK) {
    isDark = true;
    isClassicDark = true;
  } else if (
    normalizedTheme === V2ThemeEnum.CLASSIC_LIGHT ||
    normalizedTheme === V2ThemeEnum.MODERN_LIGHT
  ) {
    isDark = false;
    isClassicDark = false;
  } else if (normalizedTheme === V2ThemeEnum.CLASSIC) {
    const isSystemDark =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    isDark = isSystemDark;
    isClassicDark = isSystemDark;
  }

  const isShellLight =
    normalizedTheme === V2ThemeEnum.SHELL_LIGHT ||
    (normalizedTheme === V2ThemeEnum.SYSTEM && !isDark);
  const isShellDark =
    normalizedTheme === V2ThemeEnum.SHELL_DARK ||
    (normalizedTheme === V2ThemeEnum.SYSTEM && isDark);

  const isModernLight = normalizedTheme === V2ThemeEnum.MODERN_LIGHT;
  const isModernDark = normalizedTheme === V2ThemeEnum.MODERN_DARK;
  const isModernFamily = isModernLight || isModernDark;

  root.classList.toggle("theme-classic", isClassicFamily);
  root.classList.toggle("theme-classic-dark", isClassicDark);
  root.classList.toggle("theme-shell-light", isShellLight);
  root.classList.toggle("theme-shell-dark", isShellDark);
  root.classList.toggle("theme-modern", isModernFamily);
  root.classList.toggle("theme-modern-light", isModernLight);
  root.classList.toggle("theme-modern-dark", isModernDark);
  root.classList.toggle(
    "theme-midnight",
    normalizedTheme === V2ThemeEnum.MIDNIGHT,
  );
  root.classList.remove("theme-orcaq");
  root.classList.toggle("dark", isDark);
}
