import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { getV2UserPreferences } from "@/v2/shared/api/userPreferencesApi";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { useV2TablePreferencesStore } from "./useV2TablePreferencesStore";
import type {
  V2TablePreferenceEntry,
  V2TablePreferenceListResponse,
} from "./v2TablePreferences.type";
import { V2_TABLE_PREFERENCES_V2_PATH } from "./v2TablePreferences.sync";

/** Gộp danh sách v2 thành map `tableId -> entry` */
export function toTableMap(
  response: V2TablePreferenceListResponse,
): Record<string, V2TablePreferenceEntry> {
  return Object.fromEntries(
    response.items.map((item) => [
      item.tableId,
      { columns: item.columns, views: item.views },
    ]),
  );
}

/**
 * Sau khi đăng nhập: nạp toàn bộ cấu hình bảng từ `/api/v2/table-preferences`
 * và ngôn ngữ + `uiConfigs` từ `/api/v2/user-preferences`.
 */
export async function loadV2ServerPreferences(): Promise<void> {
  const [v2Tables, uiPrefs] = await Promise.allSettled([
    v2HttpClient.get<V2TablePreferenceListResponse>(
      V2_TABLE_PREFERENCES_V2_PATH,
    ),
    getV2UserPreferences(),
  ]);

  if (
    v2Tables.status === "fulfilled" &&
    Array.isArray(v2Tables.value.data?.items)
  ) {
    useV2TablePreferencesStore
      .getState()
      .applyServerTables(toTableMap(v2Tables.value.data));
  }

  if (uiPrefs.status === "fulfilled") {
    useV2LocaleStore.getState().applyServerLanguage(uiPrefs.value.language);
    useV2UiSettingsStore
      .getState()
      .applyServerUiConfigs(uiPrefs.value.uiConfigs);
  }
}
