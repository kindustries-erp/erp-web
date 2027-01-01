import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SpreadsheetCrosshairState {
  enabled: boolean;
  toggle: () => void;
}

/** Bật, tắt tô sáng hàng và cột của ô đang đứng; nhớ trên máy, chung cho mọi lưới bảng tính. */
export const useSpreadsheetCrosshairStore = create<SpreadsheetCrosshairState>()(
  persist(
    (set) => ({
      enabled: true,
      toggle: () => set((s) => ({ enabled: !s.enabled })),
    }),
    { name: "v2.spreadsheet.crosshair" },
  ),
);
