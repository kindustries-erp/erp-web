import { create } from "zustand";

interface ReceptionQuickPrintState {
  /** Phiếu đang chờ in nhanh từ danh sách */
  id: string | null;
  request: (id: string) => void;
  clear: () => void;
}

/** In nhanh từ dòng bảng: dòng bấm In ghi id, `ReceptionQuickPrint` tải phiếu và mở hộp thoại in. */
export const useReceptionQuickPrintStore = create<ReceptionQuickPrintState>(
  (set) => ({
    id: null,
    request: (id) => set({ id }),
    clear: () => set({ id: null }),
  }),
);
