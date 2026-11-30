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
  setFontSize: (fontSize: V2FontSizePreset) => void;
  setLoadingVariant: (variant: V2LoadingVariantType) => void;
  setTopProgressBarEnabled: (enabled: boolean) => void;
  resetUiSettings: () => void;
  applyServerUiConfigs: (uiConfigs: unknown) => void;
}

export const DEFAULT_V2_UI_SETTINGS = {
  fontSize: V2FontSizePreset.MD,
  loadingVariant: V2LoadingVariant.SUPERCAR_ROAD,
  topProgressBarEnabled: true,
};

export const useV2UiSettingsStore = create<V2UiSettingsState>()(
  persist(
    (set) => ({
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

      resetUiSettings: () => {
        set({ ...DEFAULT_V2_UI_SETTINGS });
        applyV2FontScale(DEFAULT_V2_UI_SETTINGS.fontSize);
        syncUiConfigsToServer({ ...DEFAULT_V2_UI_SETTINGS });
      },

      applyServerUiConfigs: (uiConfigs) => {
        if (!uiConfigs || typeof uiConfigs !== "object") return;
        const raw = uiConfigs as Record<string, unknown>;
        const patch: Partial<
          Pick<
            V2UiSettingsState,
            "fontSize" | "loadingVariant" | "topProgressBarEnabled"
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

        if (Object.keys(patch).length > 0) {
          set(patch);
        }
      },
    }),
    {
      name: V2_UI_SETTINGS_STORAGE_KEY,
      onRehydrateStorage: () => (state) => {
        applyV2FontScale(state?.fontSize ?? V2FontSizePreset.MD);
      },
    },
  ),
);
