import type {
  V2ColumnPreferencesStorage,
  V2ViewPresetStorage,
} from "@/v2/shared/components/organisms/v2-standard-table";

// Bảng phụ trong drawer: không lưu cột hay chế độ xem vào localStorage.
export const NO_PREFERENCES: V2ColumnPreferencesStorage = {
  load: () => null,
  save: () => {},
  clear: () => {},
};
export const NO_VIEW_PRESETS: V2ViewPresetStorage = {
  load: () => null,
  save: () => {},
  clear: () => {},
};
