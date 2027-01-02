import { create } from "zustand";
import { persist } from "zustand/middleware";
import { V2_BRANCH_UNIT } from "@/v2/shared/utils/v2BranchUnits";

export const V2_MOBILE_NAV_STORAGE_KEY = "v2_mobile_nav_pinned_v6";
export const MAX_PINNED_MOBILE_NAV = 6;

const toUnitNavId = (id: string) =>
  id
    .replace(/^branch:PQ01:/, `branch:${V2_BRANCH_UNIT.GARAGE}:`)
    .replace(/^branch:ĐT02:/, `branch:${V2_BRANCH_UNIT.DAO_TRI}:`);

export interface V2MobileNavState {
  /** Danh sách các ID mục đã ghim làm quick actions (tối đa 5) */
  pinnedIds: string[];
  /** Gán trực tiếp danh sách IDs đã chọn (tự động cắt về tối đa 5) */
  setPinnedIds: (ids: string[]) => void;
  /** Bật/tắt ghim một mục. Trả về true nếu thành công, false nếu đã đạt tối đa 5 */
  togglePinnedId: (id: string) => boolean;
  /** Kiểm tra một ID có đang được ghim không */
  isPinned: (id: string) => boolean;
  /** Khôi phục về mặc định (danh sách rỗng để layout tự chọn theo quyền) */
  resetToDefault: () => void;
}

export const useV2MobileNavStore = create<V2MobileNavState>()(
  persist(
    (set, get) => ({
      pinnedIds: [],

      setPinnedIds: (ids) => {
        set({ pinnedIds: ids.slice(0, MAX_PINNED_MOBILE_NAV) });
      },

      togglePinnedId: (id) => {
        const { pinnedIds } = get();
        if (pinnedIds.includes(id)) {
          set({ pinnedIds: pinnedIds.filter((item) => item !== id) });
          return true;
        }

        if (pinnedIds.length >= MAX_PINNED_MOBILE_NAV) {
          return false;
        }

        set({ pinnedIds: [...pinnedIds, id] });
        return true;
      },

      isPinned: (id) => get().pinnedIds.includes(id),

      resetToDefault: () => {
        set({ pinnedIds: [] });
      },
    }),
    {
      name: V2_MOBILE_NAV_STORAGE_KEY,
      version: 1,
      // Bản 0 ghim mục theo mã chi nhánh; menu nay dùng khóa nhóm.
      migrate: (saved) => {
        const state = saved as V2MobileNavState;
        return {
          ...state,
          pinnedIds: (state?.pinnedIds ?? []).map(toUnitNavId),
        };
      },
    },
  ),
);
