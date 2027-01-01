import { ErpApiEndpoint } from "@/shared/constants/apiEndpoints";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2TablePreferenceEntry } from "./v2TablePreferences.type";

/** V2 (`/erp-api-structure`): module `table-preferences` của API v2 */
export const V2_TABLE_PREFERENCES_V2_PATH = ErpApiEndpoint.TABLE_PREFERENCES_V2;
const SYNC_DEBOUNCE_MS = 500;

type OnSynced = (tableId: string, entry: V2TablePreferenceEntry) => void;

let pending: Record<
  string,
  { entry: V2TablePreferenceEntry; onSynced?: OnSynced }
> = {};
let timer: ReturnType<typeof setTimeout> | null = null;

/** Toàn bộ bảng V2 hiện đi qua API v2 */
// Giữ tham số để không đổi chữ ký hàm nơi gọi.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const isV2TablePreferenceId = (_tableId: string) => true;

export const v2TablePreferencePath = (tableId: string) =>
  `${V2_TABLE_PREFERENCES_V2_PATH}/${encodeURIComponent(tableId)}`;

/** URL GET danh sách v2 (lọc theo prefix tùy chọn) */
export const v2TablePreferenceListPath = (prefix?: string) =>
  prefix
    ? `${V2_TABLE_PREFERENCES_V2_PATH}?tableIdPrefix=${encodeURIComponent(prefix)}`
    : V2_TABLE_PREFERENCES_V2_PATH;

const flush = () => {
  const batch = pending;
  pending = {};
  timer = null;
  // Đồng bộ nền: lỗi mạng không chặn thao tác của người dùng (giống V1)
  for (const [tableId, { entry, onSynced }] of Object.entries(batch)) {
    void v2HttpClient
      .patch(v2TablePreferencePath(tableId), entry)
      .then(() => onSynced?.(tableId, entry))
      .catch(() => undefined);
  }
};

export function scheduleTablePreferenceSync(
  tableId: string,
  entry: V2TablePreferenceEntry,
  onSynced?: OnSynced,
) {
  pending[tableId] = { entry, onSynced };
  if (timer) clearTimeout(timer);
  timer = setTimeout(flush, SYNC_DEBOUNCE_MS);
}
