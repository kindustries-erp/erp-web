import { create } from "zustand";

export type DockedDrawerSource = "v2" | "v1";

export interface DockedDrawerEntry {
  id: string;
  slotKey?: string | null;
  title: string;
  subtitle?: string;
  source: DockedDrawerSource;
  hostInstanceId: string | null;
  hostPageLabel?: string;
  isMinimized: boolean;
  isPinned: boolean;
  isFullscreen: boolean;
  customWidthPx: number | null;
  minimizedAt: number;
  restore: (maximize?: boolean) => void;
  close: () => void;
  togglePin: () => void;
}

export interface V2DrawerDockState {
  entries: Record<string, DockedDrawerEntry>;
  widthOverrides: Record<string, number>;
  upsertEntry: (entry: DockedDrawerEntry) => void;
  removeEntry: (id: string) => void;
  setWidthOverride: (id: string, widthPx: number | null) => void;
  isSlotDocked: (slotKey: string) => boolean;
  restoreSlot: (slotKey: string, maximize?: boolean) => void;
  resetDock: () => void;
}

/**
 * Store dùng chung cho Drawer V2 và V1 khi ở trạng thái Minimize hoặc Pin:
 * giữ sống tab nguồn trong App.tsx/V2RouterView, giữ slot đang dock và điều phối Floating Dock.
 */
export const useV2DrawerDockStore = create<V2DrawerDockState>((set, get) => ({
  entries: {},
  widthOverrides: {},

  upsertEntry: (entry) =>
    set((state) => ({
      entries: {
        ...state.entries,
        [entry.id]: entry,
      },
    })),

  removeEntry: (id) =>
    set((state) => {
      if (!(id in state.entries)) return state;
      const next = { ...state.entries };
      delete next[id];
      return { entries: next };
    }),

  setWidthOverride: (id, widthPx) =>
    set((state) => {
      const next = { ...state.widthOverrides };
      if (widthPx === null) {
        delete next[id];
      } else {
        next[id] = widthPx;
      }
      return { widthOverrides: next };
    }),

  isSlotDocked: (slotKey) =>
    Object.values(get().entries).some(
      (e) => e.slotKey === slotKey && (e.isMinimized || e.isPinned),
    ),

  restoreSlot: (slotKey, maximize) => {
    const match = Object.values(get().entries).find(
      (e) => e.slotKey === slotKey,
    );
    match?.restore(maximize);
  },

  resetDock: () => set({ entries: {}, widthOverrides: {} }),
}));
