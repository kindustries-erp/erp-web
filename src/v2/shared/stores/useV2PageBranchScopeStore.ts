import { create } from "zustand";

export interface V2PageBranchScopeState {
  /** Chi nhánh trang đang khóa; `null` là toàn công ty. `v2HttpClient` đọc để gắn header. */
  branchId: string | null;
  setBranchId: (branchId: string | null) => void;
}

export const useV2PageBranchScopeStore = create<V2PageBranchScopeState>()(
  (set) => ({
    branchId: null,
    setBranchId: (branchId) => set({ branchId }),
  }),
);
