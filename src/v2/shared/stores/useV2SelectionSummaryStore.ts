import { create } from "zustand";
import type { V2SelectionSummaryMetric } from "@/v2/shared/components/molecules/v2-selection-summary/V2SelectionSummary.type";

export interface V2SelectionSummaryPayload {
  count: number;
  metrics: V2SelectionSummaryMetric[];
  primaryKey?: string;
}

interface V2SelectionSummaryState {
  /** Bảng đang đẩy tổng lên footer; chỉ bảng này được xóa tổng của chính nó. */
  owner: string | null;
  payload: V2SelectionSummaryPayload | null;
  setSummary: (owner: string, payload: V2SelectionSummaryPayload) => void;
  clearSummary: (owner: string) => void;
}

/** Tổng các dòng đã chọn của bảng đang mở, hiển thị ở status bar (footer) của app. */
export const useV2SelectionSummaryStore = create<V2SelectionSummaryState>()(
  (set) => ({
    owner: null,
    payload: null,
    setSummary: (owner, payload) => set({ owner, payload }),
    clearSummary: (owner) =>
      set((state) =>
        state.owner === owner ? { owner: null, payload: null } : state,
      ),
  }),
);
