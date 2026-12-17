import { describe, expect, it, vi, beforeEach } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  V2_USER_PREFERENCES_V2_PATH,
  getV2UserPreferences,
  patchV2UserPreferences,
} from "./userPreferencesApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

describe("userPreferencesApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches user preferences from /api/v2/user-preferences", async () => {
    const sample = {
      theme: "classic-dark",
      language: "vi",
      uiConfigs: {
        fontSize: "md",
        loadingVariant: "supercar-road",
        topProgressBarEnabled: true,
      },
    };
    vi.mocked(v2HttpClient.get).mockResolvedValueOnce({
      data: { message: "ok", data: sample },
    });

    const result = await getV2UserPreferences();
    expect(v2HttpClient.get).toHaveBeenCalledWith(V2_USER_PREFERENCES_V2_PATH);
    expect(result).toEqual(sample);
  });

  it("patches user preferences to /api/v2/user-preferences", async () => {
    const payload = { uiConfigs: { fontSize: "lg" as const } };
    vi.mocked(v2HttpClient.patch).mockResolvedValueOnce({
      data: {
        message: "ok",
        data: {
          theme: "classic-dark",
          language: "vi",
          uiConfigs: {
            fontSize: "lg",
            loadingVariant: "supercar-road",
            topProgressBarEnabled: true,
          },
        },
      },
    });

    const result = await patchV2UserPreferences(payload);
    expect(v2HttpClient.patch).toHaveBeenCalledWith(
      V2_USER_PREFERENCES_V2_PATH,
      payload,
    );
    expect(result.uiConfigs.fontSize).toBe("lg");
  });
});
