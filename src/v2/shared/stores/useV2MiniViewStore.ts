import type { ReactNode } from "react";
import { create } from "zustand";

export type MiniViewDocType =
  | "garage_case"
  | "invoice"
  | "procurement_request"
  | "procurement_order"
  | "cashflow_voucher"
  | "cashflow_management"
  | "purchase_order"
  | "sales_order"
  | "garage_stock_voucher"
  | "traceability_canvas"
  | "calculator"
  | "generic";

export interface MiniViewTabLink {
  key: string;
  label: string;
}

export type MiniViewFieldTone =
  | "default"
  | "muted"
  | "primary"
  | "success"
  | "warning"
  | "destructive";

export type MiniViewStatsLayout = "grid-2" | "grid-3" | "list";

export interface MiniViewFieldItem {
  label: string;
  value: string;
  badge?: string;
  hint?: string;
  tone?: MiniViewFieldTone;
  colSpan?: 1 | 2;
  renderValue?: (item: MiniViewFieldItem, entry: MiniViewEntry) => ReactNode;
}

export interface MiniViewCustomRenderContext<TData = unknown> {
  entry: MiniViewEntry;
  data: TData;
  openFullDrawer: (tabKey?: string) => void;
}

export type MiniViewCustomRenderer = (
  ctx: MiniViewCustomRenderContext<unknown>,
) => ReactNode;

export interface MiniViewEntry {
  instanceId: string;
  docType: MiniViewDocType;
  recordId: string;
  title: string;
  subtitle?: string;
  statusLabel?: string;
  x: number;
  y: number;
  width: number;
  height: number | null;
  isPinned: boolean;
  isMinimized: boolean;
  zIndex: number;
  /** Ảnh chụp nhanh thông số chính cho chế độ generic hoặc hiển thị tức thì trước khi cache tải xong */
  snapshot?: MiniViewFieldItem[];
  tabs?: MiniViewTabLink[];
  /** Props tuỳ biến truyền từ caller vào Mini View / Adapter */
  extraProps?: Record<string, unknown>;
  /** Custom JSX render toàn bộ vùng stats trên Mini View Card */
  renderStats?: MiniViewCustomRenderer;
  /** Custom JSX render nội dung Popover Xem nhanh chi tiết */
  renderPopover?: MiniViewCustomRenderer;
  statsLayout?: MiniViewStatsLayout;
  /** Callback mở lại drawer gốc (dùng cho generic fallback) */
  onOpenFull?: (tabKey?: string) => void;
}

export interface OpenMiniViewInput {
  docType: MiniViewDocType;
  recordId: string;
  title: string;
  subtitle?: string;
  statusLabel?: string;
  isPinned?: boolean;
  width?: number;
  height?: number | null;
  snapshot?: MiniViewFieldItem[];
  tabs?: MiniViewTabLink[];
  extraProps?: Record<string, unknown>;
  renderStats?: MiniViewCustomRenderer;
  renderPopover?: MiniViewCustomRenderer;
  statsLayout?: MiniViewStatsLayout;
  onOpenFull?: (tabKey?: string) => void;
}

export type MiniViewDrawerConfig = Omit<OpenMiniViewInput, "title"> & {
  title?: string;
};

export const MINI_VIEW_DEFAULT_WIDTH = 360;
export const MINI_VIEW_MIN_WIDTH = 280;
export const MINI_VIEW_MAX_WIDTH = 680;
export const MINI_VIEW_MIN_HEIGHT = 180;
export const MINI_VIEW_MAX_HEIGHT = 640;
/** Máy tính fx-570ES cần cao hơn để đủ bàn phím khi có thanh đích hoặc cỡ chữ lớn. */
export const MINI_VIEW_CALCULATOR_MAX_HEIGHT = 720;
const MINI_VIEW_MARGIN = 16;
const TOP_NAV_CLEARANCE = 52;
export const MINI_VIEW_UNPINNED_BASE_Z = 30;
/** Công cụ nổi toàn cục (vd: máy tính fx-570ES) luôn nổi trên Drawer/Modal thường & TopNavBar */
export const MINI_VIEW_FLOATING_TOOL_BASE_Z = 605;
export const MINI_VIEW_PINNED_BASE_Z = 615;

export function getMiniViewMaxHeight(docType: MiniViewDocType): number {
  return docType === "calculator"
    ? MINI_VIEW_CALCULATOR_MAX_HEIGHT
    : MINI_VIEW_MAX_HEIGHT;
}

function resolveDefaultMinTop(): number {
  if (
    typeof document !== "undefined" &&
    document.querySelector('[data-testid="v2-top-nav-bar"]')
  ) {
    return TOP_NAV_CLEARANCE;
  }
  return MINI_VIEW_MARGIN;
}

export function clampMiniViewBounds(bounds: {
  x: number;
  y: number;
  width: number;
  height: number | null;
  maxWidth?: number;
  maxHeight?: number;
  viewportWidth?: number;
  viewportHeight?: number;
  minTop?: number;
}) {
  const vw =
    bounds.viewportWidth ??
    (typeof window !== "undefined" ? window.innerWidth : 1440);
  const vh =
    bounds.viewportHeight ??
    (typeof window !== "undefined" ? window.innerHeight : 900);
  const minTop = bounds.minTop ?? resolveDefaultMinTop();
  const maxWidth = bounds.maxWidth ?? MINI_VIEW_MAX_WIDTH;
  const maxHeight = bounds.maxHeight ?? MINI_VIEW_MAX_HEIGHT;
  const width = Math.round(
    Math.min(
      Math.max(bounds.width, MINI_VIEW_MIN_WIDTH),
      maxWidth,
      vw - MINI_VIEW_MARGIN * 2,
    ),
  );
  const height =
    bounds.height !== null
      ? Math.round(
          Math.min(
            Math.max(bounds.height, MINI_VIEW_MIN_HEIGHT),
            maxHeight,
            vh - minTop - MINI_VIEW_MARGIN,
          ),
        )
      : null;
  const maxX = Math.max(MINI_VIEW_MARGIN, vw - width - MINI_VIEW_MARGIN);
  const maxY = Math.max(minTop, vh - (height ?? 260) - MINI_VIEW_MARGIN);
  const x = Math.round(Math.min(Math.max(bounds.x, MINI_VIEW_MARGIN), maxX));
  const y = Math.round(Math.min(Math.max(bounds.y, minTop), maxY));
  return { x, y, width, height };
}

function recomputeLayerZIndexes(
  entries: Record<string, MiniViewEntry>,
  order: string[],
): Record<string, MiniViewEntry> {
  const next: Record<string, MiniViewEntry> = {};
  let unpinnedIdx = 0;
  let floatingToolIdx = 0;
  let pinnedIdx = 0;
  for (const id of order) {
    const entry = entries[id];
    if (!entry) continue;
    if (entry.isPinned) {
      next[id] = {
        ...entry,
        zIndex: MINI_VIEW_PINNED_BASE_Z + Math.min(pinnedIdx, 18),
      };
      pinnedIdx += 1;
    } else if (entry.docType === "calculator") {
      next[id] = {
        ...entry,
        zIndex: MINI_VIEW_FLOATING_TOOL_BASE_Z + Math.min(floatingToolIdx, 9),
      };
      floatingToolIdx += 1;
    } else {
      next[id] = {
        ...entry,
        zIndex: MINI_VIEW_UNPINNED_BASE_Z + Math.min(unpinnedIdx, 18),
      };
      unpinnedIdx += 1;
    }
  }
  return next;
}

function computeInitialPosition(
  existingCount: number,
  width: number,
  height: number | null = null,
  maxHeight?: number,
) {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1440;
  const vh = typeof window !== "undefined" ? window.innerHeight : 900;
  const minTop = resolveDefaultMinTop();
  const offset = (existingCount % 5) * 24;
  return clampMiniViewBounds({
    x: MINI_VIEW_MARGIN + offset,
    y: minTop + offset,
    width,
    height,
    maxHeight,
    viewportWidth: vw,
    viewportHeight: vh,
    minTop,
  });
}

interface MiniViewStoreState {
  entries: Record<string, MiniViewEntry>;
  order: string[];
  topSeq: number;
  openMiniView: (input: OpenMiniViewInput) => string;
  closeMiniView: (instanceId: string) => void;
  togglePinMiniView: (instanceId: string) => void;
  minimizeMiniView: (instanceId: string) => void;
  restoreMiniView: (instanceId: string) => void;
  bringToFront: (instanceId: string) => void;
  updateBounds: (
    instanceId: string,
    bounds: Partial<Pick<MiniViewEntry, "x" | "y" | "width" | "height">>,
  ) => void;
  closeAllMinimized: () => void;
  resetMiniViews: () => void;
}

export const useV2MiniViewStore = create<MiniViewStoreState>((set, get) => ({
  entries: {},
  order: [],
  topSeq: 0,

  openMiniView: (input) => {
    const instanceId = `${input.docType}:${input.recordId}`;
    const state = get();
    const existing = state.entries[instanceId];
    const nextOrder = [
      ...state.order.filter((id) => id !== instanceId),
      instanceId,
    ];

    if (existing) {
      const merged = {
        ...state.entries,
        [instanceId]: {
          ...existing,
          title: input.title || existing.title,
          subtitle: input.subtitle ?? existing.subtitle,
          statusLabel: input.statusLabel ?? existing.statusLabel,
          snapshot: input.snapshot ?? existing.snapshot,
          tabs: input.tabs ?? existing.tabs,
          extraProps: input.extraProps ?? existing.extraProps,
          renderStats: input.renderStats ?? existing.renderStats,
          renderPopover: input.renderPopover ?? existing.renderPopover,
          statsLayout: input.statsLayout ?? existing.statsLayout,
          onOpenFull: input.onOpenFull ?? existing.onOpenFull,
          isMinimized: false,
        },
      };
      set({
        topSeq: state.topSeq + 1,
        entries: recomputeLayerZIndexes(merged, nextOrder),
        order: nextOrder,
      });
      return instanceId;
    }

    const activeCount = Object.values(state.entries).filter(
      (e) => !e.isMinimized,
    ).length;
    const width = input.width ?? MINI_VIEW_DEFAULT_WIDTH;
    const height = input.height ?? null;
    const initialBounds = computeInitialPosition(
      activeCount,
      width,
      height,
      getMiniViewMaxHeight(input.docType),
    );
    const isPinned = input.isPinned ?? false;

    const merged = {
      ...state.entries,
      [instanceId]: {
        instanceId,
        docType: input.docType,
        recordId: input.recordId,
        title: input.title,
        subtitle: input.subtitle,
        statusLabel: input.statusLabel,
        ...initialBounds,
        isPinned,
        isMinimized: false,
        zIndex: isPinned
          ? MINI_VIEW_PINNED_BASE_Z
          : input.docType === "calculator"
            ? MINI_VIEW_FLOATING_TOOL_BASE_Z
            : MINI_VIEW_UNPINNED_BASE_Z,
        snapshot: input.snapshot,
        tabs: input.tabs,
        extraProps: input.extraProps,
        renderStats: input.renderStats,
        renderPopover: input.renderPopover,
        statsLayout: input.statsLayout,
        onOpenFull: input.onOpenFull,
      },
    };
    set({
      topSeq: state.topSeq + 1,
      entries: recomputeLayerZIndexes(merged, nextOrder),
      order: nextOrder,
    });
    return instanceId;
  },

  closeMiniView: (instanceId) =>
    set((state) => {
      if (!state.entries[instanceId]) return state;
      const next = { ...state.entries };
      delete next[instanceId];
      const nextOrder = state.order.filter((id) => id !== instanceId);
      return {
        entries: recomputeLayerZIndexes(next, nextOrder),
        order: nextOrder,
      };
    }),

  togglePinMiniView: (instanceId) =>
    set((state) => {
      const entry = state.entries[instanceId];
      if (!entry) return state;
      const nextPinned = !entry.isPinned;
      const nextOrder = [
        ...state.order.filter((id) => id !== instanceId),
        instanceId,
      ];
      const merged = {
        ...state.entries,
        [instanceId]: {
          ...entry,
          isPinned: nextPinned,
        },
      };
      return {
        topSeq: state.topSeq + 1,
        entries: recomputeLayerZIndexes(merged, nextOrder),
        order: nextOrder,
      };
    }),

  minimizeMiniView: (instanceId) =>
    set((state) => {
      const entry = state.entries[instanceId];
      if (!entry) return state;
      return {
        entries: {
          ...state.entries,
          [instanceId]: { ...entry, isMinimized: true },
        },
      };
    }),

  restoreMiniView: (instanceId) =>
    set((state) => {
      const entry = state.entries[instanceId];
      if (!entry) return state;
      const nextOrder = [
        ...state.order.filter((id) => id !== instanceId),
        instanceId,
      ];
      const merged = {
        ...state.entries,
        [instanceId]: {
          ...entry,
          isMinimized: false,
        },
      };
      return {
        topSeq: state.topSeq + 1,
        entries: recomputeLayerZIndexes(merged, nextOrder),
        order: nextOrder,
      };
    }),

  bringToFront: (instanceId) =>
    set((state) => {
      const entry = state.entries[instanceId];
      if (!entry) return state;
      if (state.order[state.order.length - 1] === instanceId) {
        return state;
      }
      const nextOrder = [
        ...state.order.filter((id) => id !== instanceId),
        instanceId,
      ];
      return {
        topSeq: state.topSeq + 1,
        entries: recomputeLayerZIndexes(state.entries, nextOrder),
        order: nextOrder,
      };
    }),

  updateBounds: (instanceId, bounds) =>
    set((state) => {
      const entry = state.entries[instanceId];
      if (!entry) return state;
      const clamped = clampMiniViewBounds({
        x: bounds.x ?? entry.x,
        y: bounds.y ?? entry.y,
        width: bounds.width ?? entry.width,
        height: bounds.height !== undefined ? bounds.height : entry.height,
        maxHeight: getMiniViewMaxHeight(entry.docType),
      });
      return {
        entries: {
          ...state.entries,
          [instanceId]: { ...entry, ...clamped },
        },
      };
    }),

  closeAllMinimized: () =>
    set((state) => {
      const next: Record<string, MiniViewEntry> = {};
      const nextOrder: string[] = [];
      for (const id of state.order) {
        const entry = state.entries[id];
        if (entry && !entry.isMinimized) {
          next[id] = entry;
          nextOrder.push(id);
        }
      }
      return { entries: next, order: nextOrder };
    }),

  resetMiniViews: () => set({ entries: {}, order: [], topSeq: 0 }),
}));
