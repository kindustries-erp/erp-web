import { AppTheme, AppThemeEnum } from "./types";

let currentAppTheme: AppTheme = AppThemeEnum.CLASSIC_LIGHT;
let systemDarkMedia: MediaQueryList | null = null;
let systemDarkListener: ((e: MediaQueryListEvent) => void) | null = null;
let themeChangeCallback: ((theme: AppTheme) => void) | null = null;

export function registerThemeChangeCallback(
  cb: (theme: AppTheme) => void,
): () => void {
  themeChangeCallback = cb;
  return () => {
    if (themeChangeCallback === cb) {
      themeChangeCallback = null;
    }
  };
}

export function isSystemDarkMode(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

export function isLightShellTheme(appTheme: AppTheme): boolean {
  return (
    appTheme === AppThemeEnum.SHELL_LIGHT ||
    appTheme === AppThemeEnum.SHELL ||
    (appTheme === AppThemeEnum.SYSTEM && !isSystemDarkMode())
  );
}

export function normalizeAppTheme(appTheme?: string | null): AppTheme {
  if (appTheme === AppThemeEnum.SHELL) return AppThemeEnum.SHELL_LIGHT;
  if (appTheme === "google-light") return AppThemeEnum.MODERN_LIGHT;
  if (appTheme === "google-dark") return AppThemeEnum.MODERN_DARK;
  return (appTheme as AppTheme) || AppThemeEnum.SYSTEM;
}

export function isTopNavTheme(appTheme?: string | null): boolean {
  const normalized = normalizeAppTheme(appTheme);
  return (
    normalized === AppThemeEnum.MODERN_LIGHT ||
    normalized === AppThemeEnum.MODERN_DARK
  );
}

export function initSystemThemeSync(): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  if (!systemDarkMedia) {
    try {
      systemDarkMedia = window.matchMedia("(prefers-color-scheme: dark)");
      systemDarkListener = (e: MediaQueryListEvent) => {
        if (currentAppTheme === AppThemeEnum.SYSTEM) {
          applyDocumentTheme(AppThemeEnum.SYSTEM);
          return;
        }

        const isClassicFamily =
          currentAppTheme === AppThemeEnum.CLASSIC ||
          currentAppTheme === AppThemeEnum.CLASSIC_LIGHT ||
          currentAppTheme === AppThemeEnum.CLASSIC_DARK;

        // Tự động chuyển đổi giữa Light Classic và Dark Classic khi OS/Browser thay đổi
        if (isClassicFamily) {
          const nextTheme: AppTheme = e.matches
            ? AppThemeEnum.CLASSIC_DARK
            : AppThemeEnum.CLASSIC_LIGHT;
          applyDocumentTheme(nextTheme);
          if (themeChangeCallback) {
            themeChangeCallback(nextTheme);
          }
        } else if (isTopNavTheme(currentAppTheme)) {
          const nextTheme: AppTheme = e.matches
            ? AppThemeEnum.MODERN_DARK
            : AppThemeEnum.MODERN_LIGHT;
          applyDocumentTheme(nextTheme);
          if (themeChangeCallback) {
            themeChangeCallback(nextTheme);
          }
        }
      };
      if (systemDarkMedia.addEventListener) {
        systemDarkMedia.addEventListener("change", systemDarkListener);
      } else if ("addListener" in systemDarkMedia) {
        (systemDarkMedia as any).addListener(systemDarkListener);
      }
    } catch {
      // Ignore if matchMedia unsupported
    }
  }

  return () => {
    if (systemDarkMedia && systemDarkListener) {
      try {
        if (systemDarkMedia.removeEventListener) {
          systemDarkMedia.removeEventListener("change", systemDarkListener);
        } else if ("removeListener" in systemDarkMedia) {
          (systemDarkMedia as any).removeListener(systemDarkListener);
        }
      } catch {
        // Ignore
      }
      systemDarkMedia = null;
      systemDarkListener = null;
    }
  };
}

export function applyDocumentTheme(appTheme: AppTheme | string): void {
  const normalizedTheme: AppTheme = normalizeAppTheme(appTheme);
  currentAppTheme = normalizedTheme;
  const root = document.documentElement;

  const isClassicFamily =
    normalizedTheme === AppThemeEnum.CLASSIC ||
    normalizedTheme === AppThemeEnum.CLASSIC_LIGHT ||
    normalizedTheme === AppThemeEnum.CLASSIC_DARK;

  let isDark = false;
  let isClassicDark = false;

  if (
    normalizedTheme === AppThemeEnum.MIDNIGHT ||
    normalizedTheme === AppThemeEnum.SHELL_DARK ||
    normalizedTheme === AppThemeEnum.MODERN_DARK
  ) {
    isDark = true;
  } else if (normalizedTheme === AppThemeEnum.SYSTEM) {
    isDark = isSystemDarkMode();
  } else if (normalizedTheme === AppThemeEnum.CLASSIC_DARK) {
    isDark = true;
    isClassicDark = true;
  } else if (
    normalizedTheme === AppThemeEnum.CLASSIC_LIGHT ||
    normalizedTheme === AppThemeEnum.MODERN_LIGHT
  ) {
    isDark = false;
    isClassicDark = false;
  } else if (normalizedTheme === AppThemeEnum.CLASSIC) {
    const systemDark = isSystemDarkMode();
    isDark = systemDark;
    isClassicDark = systemDark;
  }

  const isShellLight =
    normalizedTheme === AppThemeEnum.SHELL_LIGHT ||
    (normalizedTheme === AppThemeEnum.SYSTEM && !isDark);
  const isShellDark =
    normalizedTheme === AppThemeEnum.SHELL_DARK ||
    (normalizedTheme === AppThemeEnum.SYSTEM && isDark);
  const isModernLight = normalizedTheme === AppThemeEnum.MODERN_LIGHT;
  const isModernDark = normalizedTheme === AppThemeEnum.MODERN_DARK;
  const isModernFamily = isModernLight || isModernDark;

  // Cập nhật class theme
  root.classList.toggle("theme-classic", isClassicFamily);
  root.classList.toggle("theme-classic-dark", isClassicDark);
  root.classList.toggle("theme-shell-light", isShellLight);
  root.classList.toggle("theme-shell-dark", isShellDark);
  root.classList.toggle("theme-modern", isModernFamily);
  root.classList.toggle("theme-modern-light", isModernLight);
  root.classList.toggle("theme-modern-dark", isModernDark);
  root.classList.toggle(
    "theme-midnight",
    normalizedTheme === AppThemeEnum.MIDNIGHT,
  );
  root.classList.remove("theme-orcaq");

  // Toggle class "dark" cho Tailwind dark:*
  root.classList.toggle("dark", isDark);

  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    !systemDarkMedia
  ) {
    initSystemThemeSync();
  }
}
