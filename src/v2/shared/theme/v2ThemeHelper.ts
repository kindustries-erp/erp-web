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
    id: V2ThemeEnum.GOOGLE_LIGHT,
    name: "Light Google",
    nameEn: "Light Google",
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
    id: V2ThemeEnum.GOOGLE_DARK,
    name: "Dark Google",
    nameEn: "Dark Google",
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

export function isV2TopNavTheme(theme?: string | null): boolean {
  return (
    theme === V2ThemeEnum.GOOGLE_LIGHT || theme === V2ThemeEnum.GOOGLE_DARK
  );
}

export function applyV2Theme(theme: V2Theme): void {
  const root = document.documentElement;
  const normalizedTheme: V2Theme =
    theme === V2ThemeEnum.SHELL || theme === V2ThemeEnum.DEFAULT
      ? V2ThemeEnum.SHELL_LIGHT
      : theme;

  const isClassicFamily =
    normalizedTheme === V2ThemeEnum.CLASSIC ||
    normalizedTheme === V2ThemeEnum.CLASSIC_LIGHT ||
    normalizedTheme === V2ThemeEnum.CLASSIC_DARK;

  let isDark = false;
  let isClassicDark = false;

  if (
    normalizedTheme === V2ThemeEnum.MIDNIGHT ||
    normalizedTheme === V2ThemeEnum.SHELL_DARK ||
    normalizedTheme === V2ThemeEnum.GOOGLE_DARK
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
    normalizedTheme === V2ThemeEnum.GOOGLE_LIGHT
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

  const isGoogleLight = normalizedTheme === V2ThemeEnum.GOOGLE_LIGHT;
  const isGoogleDark = normalizedTheme === V2ThemeEnum.GOOGLE_DARK;
  const isGoogleFamily = isGoogleLight || isGoogleDark;

  root.classList.toggle("theme-classic", isClassicFamily);
  root.classList.toggle("theme-classic-dark", isClassicDark);
  root.classList.toggle("theme-shell-light", isShellLight);
  root.classList.toggle("theme-shell-dark", isShellDark);
  root.classList.toggle("theme-google", isGoogleFamily);
  root.classList.toggle("theme-google-light", isGoogleLight);
  root.classList.toggle("theme-google-dark", isGoogleDark);
  root.classList.toggle(
    "theme-midnight",
    normalizedTheme === V2ThemeEnum.MIDNIGHT,
  );
  root.classList.remove("theme-orcaq");
  root.classList.toggle("dark", isDark);
}
