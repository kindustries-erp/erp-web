import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { getV2UserPreferences } from "@/v2/shared/api/userPreferencesApi";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { parseViewPresetState } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2ViewPresets";
import { useV2TablePreferencesStore } from "./useV2TablePreferencesStore";
import type {
  V2TablePreferenceEntry,
  V2TablePreferenceListResponse,
} from "./v2TablePreferences.type";
import { V2_TABLE_PREFERENCES_V2_PATH } from "./v2TablePreferences.sync";

/** Quá thời gian này thì dùng cấu hình đang lưu ở trình duyệt, không bắt người dùng chờ */
export const V2_TABLE_PREFERENCES_TIMEOUT_MS = 3000;

const hasKeys = (value: object | null | undefined) =>
  Boolean(value && Object.keys(value).length);

/** Server trả `{}` cho phần chưa từng lưu và có thể thiếu khóa con; bảng cần đủ khóa */
const toEntry = ({
  columns,
  views,
}: V2TablePreferenceEntry): V2TablePreferenceEntry => ({
  columns: hasKeys(columns)
    ? { visibility: {}, order: [], sizing: {}, ...columns }
    : undefined,
  views: hasKeys(views)
    ? (parseViewPresetState(views) ?? undefined)
    : undefined,
});

/** Gộp danh sách v2 thành map `tableId -> entry` */
export function toTableMap(
  response: V2TablePreferenceListResponse,
): Record<string, V2TablePreferenceEntry> {
  return Object.fromEntries(
    response.items.map((item) => [item.tableId, toEntry(item)]),
  );
}

/** Nạp cấu hình bảng của người dùng. Lỗi hoặc quá giờ thì giữ nguyên cấu hình ở trình duyệt */
export async function loadV2TablePreferences(userId?: string): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    V2_TABLE_PREFERENCES_TIMEOUT_MS,
  );
  try {
    const { data } = await v2HttpClient.get<V2TablePreferenceListResponse>(
      V2_TABLE_PREFERENCES_V2_PATH,
      { signal: controller.signal },
    );
    if (controller.signal.aborted || !Array.isArray(data?.items)) return;
    useV2TablePreferencesStore
      .getState()
      .applyServerTables(toTableMap(data), userId);
  } catch {
    // Mất mạng hoặc quá giờ: bảng vẫn mở bằng cấu hình đang có
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Sau khi đăng nhập: nạp toàn bộ cấu hình bảng từ `/api/v2/table-preferences`
 * và ngôn ngữ + `uiConfigs` từ `/api/v2/user-preferences`.
 */
export async function loadV2ServerPreferences(userId?: string): Promise<void> {
  const [, uiPrefs] = await Promise.allSettled([
    loadV2TablePreferences(userId),
    getV2UserPreferences(),
  ]);

  if (uiPrefs.status === "fulfilled") {
    useV2LocaleStore.getState().applyServerLanguage(uiPrefs.value.language);
    useV2UiSettingsStore
      .getState()
      .applyServerUiConfigs(uiPrefs.value.uiConfigs);
  }
}
