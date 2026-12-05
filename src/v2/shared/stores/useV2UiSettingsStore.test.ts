import { describe, expect, it, vi, beforeEach } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { patchV2UserPreferences } from "@/v2/shared/api/userPreferencesApi";
import { V2LoadingVariant } from "@/v2/shared/components/atoms/v2-loading/V2Loading.type";
import { V2FontSizePreset } from "@/v2/shared/theme/v2FontScaleHelper";
import {
  DEFAULT_V2_UI_SETTINGS,
  useV2UiSettingsStore,
} from "./useV2UiSettingsStore";

vi.mock("@/v2/shared/api/userPreferencesApi", () => ({
  patchV2UserPreferences: vi.fn().mockResolvedValue({}),
}));

describe("useV2UiSettingsStore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2UiSettingsStore.setState({ ...DEFAULT_V2_UI_SETTINGS });
    useAuthStore.setState({ accessToken: null });
    document.documentElement.style.removeProperty("--app-font-scale");
  });

  it("updates fontSize, applies --app-font-scale, and skips API when logged out", () => {
    useV2UiSettingsStore.getState().setFontSize(V2FontSizePreset.LG);
    expect(useV2UiSettingsStore.getState().fontSize).toBe(V2FontSizePreset.LG);
    expect(document.documentElement.getAttribute("data-v2-font-size")).toBe(
      "lg",
    );
    expect(patchV2UserPreferences).not.toHaveBeenCalled();
  });

  it("syncs fontSize, loadingVariant, and topProgressBarEnabled when authenticated", () => {
    useAuthStore.setState({ accessToken: "token-123" });

    useV2UiSettingsStore.getState().setFontSize(V2FontSizePreset.XL);
    expect(patchV2UserPreferences).toHaveBeenCalledWith({
      uiConfigs: { fontSize: V2FontSizePreset.XL },
    });

    useV2UiSettingsStore
      .getState()
      .setLoadingVariant(V2LoadingVariant.PULSE_BARS);
    expect(useV2UiSettingsStore.getState().loadingVariant).toBe(
      V2LoadingVariant.PULSE_BARS,
    );
    expect(patchV2UserPreferences).toHaveBeenCalledWith({
      uiConfigs: { loadingVariant: V2LoadingVariant.PULSE_BARS },
    });

    useV2UiSettingsStore.getState().setTopProgressBarEnabled(false);
    expect(useV2UiSettingsStore.getState().topProgressBarEnabled).toBe(false);
    expect(patchV2UserPreferences).toHaveBeenCalledWith({
      uiConfigs: { topProgressBarEnabled: false },
    });
  });

  it("resets all settings to defaults", () => {
    useAuthStore.setState({ accessToken: "token-123" });
    useV2UiSettingsStore.getState().setFontSize(V2FontSizePreset.SM);
    useV2UiSettingsStore.getState().setLoadingVariant(V2LoadingVariant.GRID);
    useV2UiSettingsStore.getState().setTopProgressBarEnabled(false);
    useV2UiSettingsStore.getState().setShowTabBar(true);

    useV2UiSettingsStore.getState().resetUiSettings();

    expect(useV2UiSettingsStore.getState().fontSize).toBe(V2FontSizePreset.MD);
    expect(useV2UiSettingsStore.getState().loadingVariant).toBe(
      V2LoadingVariant.SUPERCAR_ROAD,
    );
    expect(useV2UiSettingsStore.getState().topProgressBarEnabled).toBe(true);
    expect(useV2UiSettingsStore.getState().showTabBar).toBe(false);
    expect(DEFAULT_V2_UI_SETTINGS.showTabBar).toBe(false);
    expect(patchV2UserPreferences).toHaveBeenLastCalledWith({
      uiConfigs: DEFAULT_V2_UI_SETTINGS,
    });
  });

  it("applies only valid server uiConfigs fields", () => {
    useV2UiSettingsStore.getState().applyServerUiConfigs({
      fontSize: "lg",
      loadingVariant: "invalid-variant",
      topProgressBarEnabled: false,
    });

    expect(useV2UiSettingsStore.getState().fontSize).toBe(V2FontSizePreset.LG);
    expect(useV2UiSettingsStore.getState().loadingVariant).toBe(
      V2LoadingVariant.SUPERCAR_ROAD,
    );
    expect(useV2UiSettingsStore.getState().topProgressBarEnabled).toBe(false);
  });

  it("sets and resets Light/Dark themeColors and syncs to server", () => {
    useAuthStore.setState({ accessToken: "token-123" });
    document.documentElement.classList.remove("dark");

    useV2UiSettingsStore
      .getState()
      .setThemeColor("light", "primary", "#14B8A6");
    expect(useV2UiSettingsStore.getState().themeColors).toEqual({
      light: { primary: "#14b8a6" },
    });
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe(
      "#14b8a6",
    );
    expect(patchV2UserPreferences).toHaveBeenLastCalledWith({
      uiConfigs: { themeColors: { light: { primary: "#14b8a6" } } },
    });

    useV2UiSettingsStore.getState().resetThemeColors();
    expect(useV2UiSettingsStore.getState().themeColors).toEqual({});
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe(
      "",
    );
  });

  it("updates timezone, syncs to server, hydrates valid server timezone, and resets to system", () => {
    useAuthStore.setState({ accessToken: "token-123" });

    useV2UiSettingsStore.getState().setTimezone("Asia/Tokyo");
    expect(useV2UiSettingsStore.getState().timezone).toBe("Asia/Tokyo");
    expect(patchV2UserPreferences).toHaveBeenLastCalledWith({
      uiConfigs: { timezone: "Asia/Tokyo" },
    });

    useV2UiSettingsStore.getState().applyServerUiConfigs({
      timezone: "America/New_York",
    });
    expect(useV2UiSettingsStore.getState().timezone).toBe("America/New_York");

    useV2UiSettingsStore.getState().applyServerUiConfigs({
      timezone: "Invalid/Zone",
    });
    expect(useV2UiSettingsStore.getState().timezone).toBe("America/New_York");

    useV2UiSettingsStore.getState().resetUiSettings();
    expect(useV2UiSettingsStore.getState().timezone).toBe("system");
  });
});
