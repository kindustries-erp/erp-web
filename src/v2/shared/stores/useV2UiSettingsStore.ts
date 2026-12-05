import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import {
  patchV2UserPreferences,
  type V2UiConfigsPayload,
} from "@/v2/shared/api/userPreferencesApi";
import {
  V2LoadingVariant,
  type V2LoadingVariantType,
} from "@/v2/shared/components/atoms/v2-loading/V2Loading.type";
import {
  V2FontSizePreset,
  applyV2FontScale,
  isV2FontSizePreset,
} from "@/v2/shared/theme/v2FontScaleHelper";
import {
  applyV2ThemeColors,
  normalizeHexColor,
  normalizeV2ThemeColors,
  type V2ThemeColorMode,
  type V2ThemeColorSlot,
  type V2ThemeColorsConfig,
} from "@/v2/shared/theme/v2ThemeColorHelper";
import {
  V2_SYSTEM_TIMEZONE,
  isValidTimezoneSetting,
} from "@/v2/shared/utils/v2TimezoneHelper";

export const V2_UI_SETTINGS_STORAGE_KEY = "v2_ui_settings";

const VALID_LOADING_VARIANTS = new Set<string>(Object.values(V2LoadingVariant));

function isV2LoadingVariant(value: unknown): value is V2LoadingVariant {
  return typeof value === "string" && VALID_LOADING_VARIANTS.has(value);
}

function syncUiConfigsToServer(uiConfigs: V2UiConfigsPayload): void {
  if (!useAuthStore.getState().accessToken) return;
  void patchV2UserPreferences({ uiConfigs }).catch(() => undefined);
}

export interface V2UiSettingsState {
  fontSize: V2FontSizePreset;
  loadingVariant: V2LoadingVariant;
  topProgressBarEnabled: boolean;
  showTabBar: boolean;
  themeColors: V2ThemeColorsConfig;
  timezone: string;
  setFontSize: (fontSize: V2FontSizePreset) => void;
  setLoadingVariant: (variant: V2LoadingVariantType) => void;
  setTopProgressBarEnabled: (enabled: boolean) => void;
  setShowTabBar: (enabled: boolean) => void;
  toggleTabBar: () => void;
  setThemeColor: (
    mode: V2ThemeColorMode,
    slot: V2ThemeColorSlot,
    hex?: string,
  ) => void;
  setTimezone: (timezone: string) => void;
  resetThemeColors: () => void;
  resetUiSettings: () => void;
  applyServerUiConfigs: (uiConfigs: unknown) => void;
}

export const DEFAULT_V2_UI_SETTINGS: {
  fontSize: V2FontSizePreset;
  loadingVariant: V2LoadingVariant;
  topProgressBarEnabled: boolean;
  showTabBar: boolean;
  themeColors: V2ThemeColorsConfig;
  timezone: string;
} = {
  fontSize: V2FontSizePreset.MD,
  loadingVariant: V2LoadingVariant.SUPERCAR_ROAD,
  topProgressBarEnabled: true,
  showTabBar: false,
  themeColors: {},
  timezone: V2_SYSTEM_TIMEZONE,
};

export const useV2UiSettingsStore = create<V2UiSettingsState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_V2_UI_SETTINGS,

      setFontSize: (fontSize) => {
        const next = isV2FontSizePreset(fontSize)
          ? fontSize
          : V2FontSizePreset.MD;
        set({ fontSize: next });
        applyV2FontScale(next);
        syncUiConfigsToServer({ fontSize: next });
      },

      setLoadingVariant: (variant) => {
        const next = isV2LoadingVariant(variant)
          ? variant
          : V2LoadingVariant.SUPERCAR_ROAD;
        set({ loadingVariant: next });
        syncUiConfigsToServer({ loadingVariant: next });
      },

      setTopProgressBarEnabled: (enabled) => {
        const next = Boolean(enabled);
        set({ topProgressBarEnabled: next });
        syncUiConfigsToServer({ topProgressBarEnabled: next });
      },

      setShowTabBar: (enabled) => {
        const next = Boolean(enabled);
        set({ showTabBar: next });
        syncUiConfigsToServer({ showTabBar: next });
      },

      toggleTabBar: () => {
        const next = !get().showTabBar;
        set({ showTabBar: next });
        syncUiConfigsToServer({ showTabBar: next });
      },

      setThemeColor: (mode, slot, hex) => {
        const current = get().themeColors;
        const normalized = normalizeHexColor(hex);
        const nextPair = { ...(current[mode] ?? {}) };
        if (normalized) {
          nextPair[slot] = normalized;
        } else {
          delete nextPair[slot];
        }
        const nextColors = normalizeV2ThemeColors({
          ...current,
          [mode]: nextPair,
        });
        set({ themeColors: nextColors });
        applyV2ThemeColors(nextColors);
        syncUiConfigsToServer({ themeColors: nextColors });
      },

      resetThemeColors: () => {
        set({ themeColors: {} });
        applyV2ThemeColors({});
        syncUiConfigsToServer({ themeColors: {} });
      },

      setTimezone: (timezone) => {
        const next = isValidTimezoneSetting(timezone)
          ? timezone.trim()
          : V2_SYSTEM_TIMEZONE;
        set({ timezone: next });
        syncUiConfigsToServer({ timezone: next });
      },

      resetUiSettings: () => {
        set({ ...DEFAULT_V2_UI_SETTINGS });
        applyV2FontScale(DEFAULT_V2_UI_SETTINGS.fontSize);
        applyV2ThemeColors({});
        syncUiConfigsToServer({ ...DEFAULT_V2_UI_SETTINGS });
      },

      applyServerUiConfigs: (uiConfigs) => {
        if (!uiConfigs || typeof uiConfigs !== "object") return;
        const raw = uiConfigs as Record<string, unknown>;
        const patch: Partial<
          Pick<
            V2UiSettingsState,
            | "fontSize"
            | "loadingVariant"
            | "topProgressBarEnabled"
            | "showTabBar"
            | "themeColors"
            | "timezone"
          >
        > = {};

        if (isV2FontSizePreset(raw.fontSize)) {
          patch.fontSize = raw.fontSize;
          applyV2FontScale(raw.fontSize);
        }
        if (isV2LoadingVariant(raw.loadingVariant)) {
          patch.loadingVariant = raw.loadingVariant;
        }
        if (typeof raw.topProgressBarEnabled === "boolean") {
          patch.topProgressBarEnabled = raw.topProgressBarEnabled;
        }
        if (typeof raw.showTabBar === "boolean") {
          patch.showTabBar = raw.showTabBar;
        }
        if (raw.themeColors && typeof raw.themeColors === "object") {
          const normalizedColors = normalizeV2ThemeColors(raw.themeColors);
          patch.themeColors = normalizedColors;
          applyV2ThemeColors(normalizedColors);
        }
        if (isValidTimezoneSetting(raw.timezone)) {
          patch.timezone = raw.timezone.trim();
        }

        if (Object.keys(patch).length > 0) {
          set(patch);
        }
      },
    }),
    {
      name: V2_UI_SETTINGS_STORAGE_KEY,
      onRehydrateStorage: () => (state) => {
        applyV2FontScale(state?.fontSize ?? V2FontSizePreset.MD);
        applyV2ThemeColors(state?.themeColors);
      },
    },
  ),
);

if (
  typeof document !== "undefined" &&
  typeof MutationObserver !== "undefined"
) {
  let lastIsDark = document.documentElement.classList.contains("dark");
  const observer = new MutationObserver(() => {
    const nextIsDark = document.documentElement.classList.contains("dark");
    if (nextIsDark !== lastIsDark) {
      lastIsDark = nextIsDark;
      applyV2ThemeColors(
        useV2UiSettingsStore.getState().themeColors,
        nextIsDark,
      );
    }
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
}
