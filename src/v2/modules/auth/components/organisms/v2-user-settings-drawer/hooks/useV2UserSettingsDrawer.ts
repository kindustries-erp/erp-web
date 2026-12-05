import { useCallback, useEffect, useRef, useState } from "react";
import { useAppStore } from "@/core/config/appStore";
import { useUIStore } from "@/core/config/uiStore";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";

const PREVIEW_DURATION_MS = 2000;

export function useV2UserSettingsDrawer() {
  const appTheme = useAppStore((s) => s.appTheme);
  const setAppTheme = useAppStore((s) => s.setAppTheme);
  const locale = useAppStore((s) => s.locale);
  const setAppLocale = useAppStore((s) => s.setLocale);
  const setV2Locale = useV2LocaleStore((s) => s.setLocale);

  const fontSize = useV2UiSettingsStore((s) => s.fontSize);
  const loadingVariant = useV2UiSettingsStore((s) => s.loadingVariant);
  const topProgressBarEnabled = useV2UiSettingsStore(
    (s) => s.topProgressBarEnabled,
  );
  const showTabBar = useV2UiSettingsStore((s) => s.showTabBar);
  const themeColors = useV2UiSettingsStore((s) => s.themeColors);
  const timezone = useV2UiSettingsStore((s) => s.timezone);
  const setFontSize = useV2UiSettingsStore((s) => s.setFontSize);
  const setLoadingVariant = useV2UiSettingsStore((s) => s.setLoadingVariant);
  const setTopProgressBarEnabled = useV2UiSettingsStore(
    (s) => s.setTopProgressBarEnabled,
  );
  const setShowTabBar = useV2UiSettingsStore((s) => s.setShowTabBar);
  const setThemeColor = useV2UiSettingsStore((s) => s.setThemeColor);
  const setTimezone = useV2UiSettingsStore((s) => s.setTimezone);
  const resetThemeColors = useV2UiSettingsStore((s) => s.resetThemeColors);
  const resetUiSettings = useV2UiSettingsStore((s) => s.resetUiSettings);

  const changeLanguage = useCallback(
    (nextLocale: "vi" | "en") => {
      setAppLocale(nextLocale);
      setV2Locale(nextLocale);
    },
    [setAppLocale, setV2Locale],
  );

  const [previewingTopProgress, setPreviewingTopProgress] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerTopProgressPreview = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setPreviewingTopProgress(true);
    useUIStore.getState().setGlobalLoading(true);
    timerRef.current = setTimeout(() => {
      useUIStore.getState().setGlobalLoading(false);
      setPreviewingTopProgress(false);
      timerRef.current = null;
    }, PREVIEW_DURATION_MS);
  }, []);

  return {
    appTheme,
    locale,
    fontSize,
    loadingVariant,
    topProgressBarEnabled,
    showTabBar,
    themeColors,
    timezone,
    previewingTopProgress,
    setAppTheme,
    changeLanguage,
    setFontSize,
    setLoadingVariant,
    setTopProgressBarEnabled,
    setShowTabBar,
    setThemeColor,
    setTimezone,
    resetThemeColors,
    resetUiSettings,
    triggerTopProgressPreview,
  };
}
