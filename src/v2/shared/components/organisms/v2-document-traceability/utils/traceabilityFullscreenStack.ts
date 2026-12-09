import { useEffect, useId, useSyncExternalStore } from "react";

type FullscreenListener = () => void;
const listeners = new Set<FullscreenListener>();
let activeFullscreenStack: string[] = [];

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function registerFullscreenLayer(id: string): void {
  if (!activeFullscreenStack.includes(id)) {
    activeFullscreenStack = [...activeFullscreenStack, id];
    notify();
  }
}

export function unregisterFullscreenLayer(id: string): void {
  if (activeFullscreenStack.includes(id)) {
    activeFullscreenStack = activeFullscreenStack.filter((item) => item !== id);
    notify();
  }
}

export function getActiveFullscreenStackSnapshot(): string[] {
  return activeFullscreenStack;
}

export function subscribeFullscreenStack(
  listener: FullscreenListener,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Reset stack toàn màn hình (chỉ dùng cho tear-down trong unit test) */
export function resetFullscreenStack(): void {
  activeFullscreenStack = [];
  notify();
}

export interface TraceabilityFullscreenStackState {
  fullscreenId: string;
  depth: number;
  isTopmost: boolean;
}

/**
 * Điều phối nhiều lớp V2DocumentTraceability đang ở chế độ toàn màn hình theo thứ tự LIFO
 * (ví dụ Canvas A mở Detail Drawer, bên trong lại phóng to Canvas B).
 */
export function useTraceabilityFullscreenStack(
  isFullscreen: boolean,
): TraceabilityFullscreenStackState {
  const fullscreenId = useId();

  useEffect(() => {
    if (!isFullscreen) return undefined;
    registerFullscreenLayer(fullscreenId);
    return () => {
      unregisterFullscreenLayer(fullscreenId);
    };
  }, [fullscreenId, isFullscreen]);

  const stack = useSyncExternalStore(
    subscribeFullscreenStack,
    getActiveFullscreenStackSnapshot,
    getActiveFullscreenStackSnapshot,
  );

  const index = stack.indexOf(fullscreenId);
  const depth = index >= 0 ? index : 0;
  const isTopmost =
    isFullscreen &&
    stack.length > 0 &&
    stack[stack.length - 1] === fullscreenId;

  return { fullscreenId, depth, isTopmost };
}

/** Tính z-index cho modal toàn màn hình để luôn nổi trên drawer cha và các tầng fullscreen trước */
export function resolveTraceFullscreenZIndex({
  propZIndex,
  drawerContextZIndex,
  parentDrawerZIndex,
  fullscreenDepth,
}: {
  propZIndex?: number;
  drawerContextZIndex?: number;
  parentDrawerZIndex: number | null;
  fullscreenDepth: number;
}): number {
  return Math.max(
    propZIndex ?? 0,
    drawerContextZIndex ?? 0,
    parentDrawerZIndex !== null ? parentDrawerZIndex + 5 : 0,
    55 + fullscreenDepth * 10,
  );
}
