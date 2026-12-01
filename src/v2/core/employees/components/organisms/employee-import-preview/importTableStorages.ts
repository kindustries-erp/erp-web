import type {
  V2ColumnPreferencesStorage,
  V2ViewPresetStorage,
} from "@/v2/shared/components/organisms/v2-standard-table";

/** Bảng tạm trong drawer import: không lưu cột/chế độ xem vào localStorage */
export const IMPORT_NO_PREFERENCES: V2ColumnPreferencesStorage = {
  load: () => null,
  save: () => {},
  clear: () => {},
};

export const IMPORT_NO_VIEW_PRESETS: V2ViewPresetStorage = {
  load: () => null,
  save: () => {},
  clear: () => {},
};
