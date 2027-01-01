import { create } from "zustand";
import { persist } from "zustand/middleware";
import { scheduleTablePreferenceSync } from "./v2TablePreferences.sync";
import {
  mapV1TablePreference,
  readV1TablePreferences,
} from "./v2TablePreferences.migrate";
import { renameV2TablePreferenceIds } from "./v2TablePreferences.rename";
import type { V2TablePreferenceEntry } from "./v2TablePreferences.type";

export const V2_PREFERENCES_STORAGE_KEY = "v2_table_preferences";
/** Tăng khi cần chạy lại migration từ V1 cho mọi bảng */
export const V2_PREFERENCES_MIGRATION_VERSION = 1;

export interface V2TablePreferencesState {
  tables: Record<string, V2TablePreferenceEntry>;
  migrationVersion: number;
  /** Người dùng sở hữu cấu hình đang lưu; bản cũ chưa ghi thì để trống */
  ownerId?: string;
  /** Bảng đã đổi ở máy này nhưng server chưa nhận: không để server ghi đè */
  unsynced: Record<string, true>;
  /** Ghi đè một phần cấu hình bảng, lưu local và đồng bộ server nền */
  patchTable: (tableId: string, patch: V2TablePreferenceEntry) => void;
  /**
   * Áp cấu hình đã lưu trên server: server ghi đè local cùng key, trừ bảng chưa gửi kịp
   * (gửi lại). Đổi sang người dùng khác thì bỏ hết cấu hình local của người trước.
   */
  applyServerTables: (
    remote: Record<string, V2TablePreferenceEntry>,
    ownerId?: string,
  ) => void;
}

/** Server đã nhận `entry`: bỏ đánh dấu, trừ khi người dùng đã đổi tiếp trong lúc gửi */
const markSynced = (tableId: string, entry: V2TablePreferenceEntry) =>
  useV2TablePreferencesStore.setState((state) => {
    if (state.tables[tableId] !== entry) return state;
    const unsynced = { ...state.unsynced };
    delete unsynced[tableId];
    return { unsynced };
  });

export const useV2TablePreferencesStore = create<V2TablePreferencesState>()(
  persist(
    (set, get) => ({
      tables: {},
      migrationVersion: 0,
      unsynced: {},
      patchTable: (tableId, patch) => {
        const next = { ...get().tables[tableId], ...patch };
        set((state) => ({
          tables: { ...state.tables, [tableId]: next },
          unsynced: { ...state.unsynced, [tableId]: true },
        }));
        scheduleTablePreferenceSync(tableId, next, markSynced);
      },
      applyServerTables: (remote, ownerId) => {
        const state = get();
        const otherOwner =
          ownerId !== undefined &&
          state.ownerId !== undefined &&
          state.ownerId !== ownerId;
        const tables = otherOwner ? remote : { ...state.tables, ...remote };
        const unsynced = otherOwner ? {} : state.unsynced;
        for (const tableId of Object.keys(unsynced)) {
          const local = state.tables[tableId];
          if (!local) continue;
          tables[tableId] = local;
          scheduleTablePreferenceSync(tableId, local, markSynced);
        }
        set({ tables, unsynced, ownerId: ownerId ?? state.ownerId });
      },
    }),
    { name: V2_PREFERENCES_STORAGE_KEY },
  ),
);

/**
 * Chép cấu hình bảng từ V1 sang V2 đúng một lần. Bảng đã có cấu hình V2 được giữ nguyên;
 * alias `_2` / `__n` của V1 bị bỏ qua để không nhân bản dữ liệu.
 */
export function migrateV1TablePreferences(): void {
  const state = useV2TablePreferencesStore.getState();
  if (state.migrationVersion >= V2_PREFERENCES_MIGRATION_VERSION) return;

  const migrated: Record<string, V2TablePreferenceEntry> = {};
  for (const [tableId, legacy] of Object.entries(readV1TablePreferences())) {
    if (/(_2|__\d+)$/.test(tableId) || state.tables[tableId]) continue;
    try {
      migrated[tableId] = mapV1TablePreference(legacy);
    } catch {
      // Bảng V1 hỏng thì bỏ qua, không chặn các bảng còn lại
    }
  }

  useV2TablePreferencesStore.setState({
    tables: { ...state.tables, ...migrated },
    migrationVersion: V2_PREFERENCES_MIGRATION_VERSION,
  });
}

/**
 * Đổi tableId local sang tên theo feature. Chạy sau migration V1 để đổi luôn các bảng
 * vừa được chép từ V1 dưới id cũ. Chạy lại không đổi gì thêm.
 */
export function renameTablePreferenceIdsLocal(): void {
  const { tables } = useV2TablePreferencesStore.getState();
  const renamed = renameV2TablePreferenceIds(tables);
  if (renamed) useV2TablePreferencesStore.setState({ tables: renamed });
}

try {
  migrateV1TablePreferences();
  renameTablePreferenceIdsLocal();
} catch {
  // Lỗi preference không được làm sập app
}
