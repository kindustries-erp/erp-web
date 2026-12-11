import { useSyncExternalStore, useEffect, useId } from "react";

export const V2_DESKTOP_STACK_OFFSET_PX = 20;
export const V2_MOBILE_STACK_OFFSET_PX = 16;
export const V2_BASE_DRAWER_Z_INDEX = 50;
/**
 * Mức z-index để drawer V2 mở chồng lên drawer v1 (DrawerModal: 400 + 50 mỗi tầng).
 * Lưu ý: cao hơn V2Popover (450) nên popover/dropdown V2 mở từ bên trong drawer này sẽ bị che.
 */
export const V2_ABOVE_V1_DRAWER_Z_INDEX = 600;
export const V2_Z_INDEX_STEP = 10;

export interface V2DrawerStackState {
  depth: number;
  isTopmost: boolean;
  isUnderlying: boolean;
  totalOpen: number;
  desktopShiftPx: number;
  mobileTopOffsetPx: number;
  zIndex: number;
}

export interface UseV2DrawerStackOptions {
  stackOffsetPx?: number;
  mobileOffsetPx?: number;
  disableStackOffset?: boolean;
  /** z-index của tầng đầu tiên; mặc định `V2_BASE_DRAWER_Z_INDEX` */
  baseZIndex?: number;
  /** Drawer hiện tại có đang ở chế độ toàn màn hình hay không. */
  isFullscreen?: boolean;
}

type StackListener = () => void;
const listeners = new Set<StackListener>();
let activeStack: string[] = [];
let fullscreenDrawers = new Set<string>();
let pendingFromCanvasUntil = 0;

/** Đánh dấu drawer kế tiếp chuẩn bị mở được kích hoạt từ sơ đồ Canvas (tự hết hạn sau 1 giây) */
export function markNextDrawerFromCanvas(): void {
  pendingFromCanvasUntil = Date.now() + 1000;
}

/** Đọc và tiêu thụ cờ mở từ Canvas cho một lượt mở drawer */
export function consumeNextDrawerFromCanvas(): boolean {
  const active = pendingFromCanvasUntil > Date.now();
  pendingFromCanvasUntil = 0;
  return active;
}

export function registerDrawer(id: string): void {
  if (!activeStack.includes(id)) {
    activeStack = [...activeStack, id];
    notify();
  }
}

export function unregisterDrawer(id: string): void {
  const removedFs = fullscreenDrawers.delete(id);
  if (activeStack.includes(id)) {
    activeStack = activeStack.filter((item) => item !== id);
    notify();
  } else if (removedFs) {
    notify();
  }
}

export function setDrawerFullscreen(id: string, isFullscreen: boolean): void {
  const has = fullscreenDrawers.has(id);
  if (isFullscreen && !has) {
    fullscreenDrawers = new Set(fullscreenDrawers).add(id);
    notify();
  } else if (!isFullscreen && has) {
    const next = new Set(fullscreenDrawers);
    next.delete(id);
    fullscreenDrawers = next;
    notify();
  }
}

export function bringDrawerToFront(id: string): void {
  if (!activeStack.includes(id)) return;
  if (activeStack[activeStack.length - 1] === id) return;
  activeStack = [...activeStack.filter((item) => item !== id), id];
  notify();
}

export function getActiveStackSnapshot(): string[] {
  return activeStack;
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeDrawerStack(listener: StackListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Reset all active drawers in stack - primarily for test tear-downs
 */
export function resetDrawerStack(): void {
  activeStack = [];
  fullscreenDrawers = new Set();
  pendingFromCanvasUntil = 0;
  notify();
}

/**
 * Hook to coordinate stacking behavior, depth, z-index and active layer priority
 * across multiple open V2StandardDrawer instances.
 */
export function useV2DrawerStack(
  customId?: string,
  isOpen: boolean = false,
  options?: UseV2DrawerStackOptions,
): V2DrawerStackState & { drawerId: string } {
  const generatedId = useId();
  const drawerId = customId || generatedId;

  useEffect(() => {
    if (isOpen) {
      registerDrawer(drawerId);
      return () => {
        unregisterDrawer(drawerId);
      };
    }
    return undefined;
  }, [drawerId, isOpen]);

  const isFullscreen = Boolean(isOpen && options?.isFullscreen);
  useEffect(() => {
    setDrawerFullscreen(drawerId, isFullscreen);
    return () => {
      if (isFullscreen) setDrawerFullscreen(drawerId, false);
    };
  }, [drawerId, isFullscreen]);

  const stack = useSyncExternalStore(
    subscribeDrawerStack,
    getActiveStackSnapshot,
    getActiveStackSnapshot,
  );

  const index = stack.indexOf(drawerId);
  const depth = index >= 0 ? index : 0;
  const isTopmost = stack.length > 0 && stack[stack.length - 1] === drawerId;
  const isUnderlying = isOpen && !isTopmost && stack.length > 1;
  const totalOpen = stack.length;

  const desktopStep = options?.stackOffsetPx ?? V2_DESKTOP_STACK_OFFSET_PX;
  const mobileStep = options?.mobileOffsetPx ?? V2_MOBILE_STACK_OFFSET_PX;
  const disableOffset = options?.disableStackOffset ?? false;

  const desktopShiftPx = disableOffset ? 0 : depth * desktopStep;
  const mobileTopOffsetPx = disableOffset ? 0 : depth * mobileStep;
  const baseZIndex = options?.baseZIndex ?? V2_BASE_DRAWER_Z_INDEX;
  const hasUnderlyingFullscreen =
    index > 0 && stack.slice(0, index).some((id) => fullscreenDrawers.has(id));
  const effectiveBaseZ = hasUnderlyingFullscreen
    ? Math.max(baseZIndex, 660)
    : baseZIndex;
  const zIndex = effectiveBaseZ + depth * V2_Z_INDEX_STEP;

  return {
    drawerId,
    depth,
    isTopmost,
    isUnderlying,
    totalOpen,
    desktopShiftPx,
    mobileTopOffsetPx,
    zIndex,
  };
}
