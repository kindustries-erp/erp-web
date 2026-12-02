import { describe, expect, it, vi, beforeEach } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { getV2UserPreferences } from "@/v2/shared/api/userPreferencesApi";
import {
  DEFAULT_V2_UI_SETTINGS,
  useV2UiSettingsStore,
} from "@/v2/shared/stores/useV2UiSettingsStore";
import { V2LoadingVariant } from "@/v2/shared/components/atoms/v2-loading/V2Loading.type";
import { V2FontSizePreset } from "@/v2/shared/theme/v2FontScaleHelper";
import { loadV2ServerPreferences } from "./v2ServerPreferences";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: {
    get: vi.fn(),
  },
}));

vi.mock("@/v2/shared/api/userPreferencesApi", () => ({
  getV2UserPreferences: vi.fn(),
}));

describe("loadV2ServerPreferences", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2UiSettingsStore.setState({ ...DEFAULT_V2_UI_SETTINGS });
  });

  it("hydrates uiConfigs from /api/v2/user-preferences without blocking on other failures", async () => {
    vi.mocked(v2HttpClient.get).mockRejectedValue(new Error("network"));
    vi.mocked(getV2UserPreferences).mockResolvedValueOnce({
      theme: "midnight",
      language: "vi",
      uiConfigs: {
        fontSize: V2FontSizePreset.LG,
        loadingVariant: V2LoadingVariant.ORBIT,
        topProgressBarEnabled: false,
      },
    });

    await loadV2ServerPreferences();

    expect(v2HttpClient.get).toHaveBeenCalledTimes(1);
    expect(v2HttpClient.get).toHaveBeenCalledWith("/api/v2/table-preferences");
    expect(useV2UiSettingsStore.getState().fontSize).toBe(V2FontSizePreset.LG);
    expect(useV2UiSettingsStore.getState().loadingVariant).toBe(
      V2LoadingVariant.ORBIT,
    );
    expect(useV2UiSettingsStore.getState().topProgressBarEnabled).toBe(false);
  });
});
