import { AppThemeEnum, type AppTheme } from "@/core/config/appStore";

const DARK_THEMES = new Set<string>([
  AppThemeEnum.CLASSIC_DARK,
  AppThemeEnum.SHELL_DARK,
  AppThemeEnum.MIDNIGHT,
  AppThemeEnum.MODERN_DARK,
]);

export function isAppThemeDark(appTheme: AppTheme): boolean {
  if (DARK_THEMES.has(appTheme)) return true;
  if (appTheme === AppThemeEnum.SYSTEM && typeof window !== "undefined") {
    return Boolean(
      window.matchMedia?.("(prefers-color-scheme: dark)")?.matches,
    );
  }
  return false;
}

export function resolveToggledAppTheme(
  appTheme: AppTheme,
  isDark: boolean,
): AppTheme {
  if (
    appTheme === AppThemeEnum.MODERN_LIGHT ||
    appTheme === AppThemeEnum.MODERN_DARK
  ) {
    return isDark ? AppThemeEnum.MODERN_LIGHT : AppThemeEnum.MODERN_DARK;
  }
  if (
    appTheme === AppThemeEnum.SHELL_LIGHT ||
    appTheme === AppThemeEnum.SHELL_DARK
  ) {
    return isDark ? AppThemeEnum.SHELL_LIGHT : AppThemeEnum.SHELL_DARK;
  }
  return isDark ? AppThemeEnum.CLASSIC_LIGHT : AppThemeEnum.CLASSIC_DARK;
}
