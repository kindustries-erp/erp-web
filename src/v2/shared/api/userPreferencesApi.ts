import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2LoadingVariantType } from "@/v2/shared/components/atoms/v2-loading/V2Loading.type";
import type { V2FontSizePresetType } from "@/v2/shared/theme/v2FontScaleHelper";
import type { V2ThemeColorsConfig } from "@/v2/shared/theme/v2ThemeColorHelper";

export const V2_USER_PREFERENCES_V2_PATH = "/api/v2/user-preferences";

export interface V2UiConfigsPayload {
  fontSize?: V2FontSizePresetType;
  loadingVariant?: V2LoadingVariantType;
  topProgressBarEnabled?: boolean;
  showTabBar?: boolean;
  sidebarCollapsed?: boolean;
  themeColors?: V2ThemeColorsConfig;
  timezone?: string;
}

export interface V2UserPreferencesResponse {
  theme: string;
  language: string;
  uiConfigs: Required<
    Pick<
      V2UiConfigsPayload,
      "fontSize" | "loadingVariant" | "topProgressBarEnabled"
    >
  > & {
    sidebarCollapsed?: boolean;
    showTabBar?: boolean;
    themeColors?: V2ThemeColorsConfig;
    timezone?: string;
  };
}

export interface UpdateV2UserPreferencesPayload {
  theme?: string;
  language?: string;
  uiConfigs?: V2UiConfigsPayload;
}

interface Envelope<T> {
  message: string;
  data: T;
}

export async function getV2UserPreferences(): Promise<V2UserPreferencesResponse> {
  const res = await v2HttpClient.get<Envelope<V2UserPreferencesResponse>>(
    V2_USER_PREFERENCES_V2_PATH,
  );
  return res.data.data;
}

export async function patchV2UserPreferences(
  payload: UpdateV2UserPreferencesPayload,
): Promise<V2UserPreferencesResponse> {
  const res = await v2HttpClient.patch<Envelope<V2UserPreferencesResponse>>(
    V2_USER_PREFERENCES_V2_PATH,
    payload,
  );
  return res.data.data;
}
