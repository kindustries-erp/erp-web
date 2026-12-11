import { useEffect, useRef } from "react";
import { useV2DrawerHostTab } from "@/v2/shared/context/V2DrawerHostTabContext";
import { useV2DrawerSlot } from "@/v2/shared/context/V2DrawerSlotContext";
import {
  useV2DrawerDockStore,
  type DockedDrawerSource,
} from "@/v2/shared/stores/useV2DrawerDockStore";

export interface UseDrawerDockSyncOptions {
  id: string;
  open: boolean;
  title: string;
  subtitle?: string;
  source: DockedDrawerSource;
  isMinimized: boolean;
  isPinned: boolean;
  isFullscreen: boolean;
  customWidthPx: number | null;
  restore: (maximize?: boolean) => void;
  close: () => void;
  togglePin: () => void;
}

/**
 * Đồng bộ trạng thái Minimize / Pin của một Drawer (V2 hoặc V1) vào store toàn cục
 * để giữ sống tab nguồn khi chuyển trang và hiển thị trên V2DrawerFloatingDock.
 */
export function useDrawerDockSync({
  id,
  open,
  title,
  subtitle,
  source,
  isMinimized,
  isPinned,
  isFullscreen,
  customWidthPx,
  restore,
  close,
  togglePin,
}: UseDrawerDockSyncOptions) {
  const hostTab = useV2DrawerHostTab();
  const slotKey = useV2DrawerSlot();
  const upsertEntry = useV2DrawerDockStore((s) => s.upsertEntry);
  const removeEntry = useV2DrawerDockStore((s) => s.removeEntry);

  const callbacksRef = useRef({ restore, close, togglePin });
  callbacksRef.current = { restore, close, togglePin };

  const minimizedAtRef = useRef<number>(0);
  const prevMinimizedRef = useRef(false);
  const hasDockedRef = useRef(false);
  if (isMinimized && !prevMinimizedRef.current) {
    minimizedAtRef.current = Date.now();
  } else if (!isMinimized) {
    minimizedAtRef.current = 0;
  }
  prevMinimizedRef.current = isMinimized;

  if (!open) {
    hasDockedRef.current = false;
  } else if (isMinimized || isPinned) {
    hasDockedRef.current = true;
  }

  // Giữ entry trong store sau khi đã dock (minimize/pin) cho đến khi drawer đóng hẳn,
  // để khi user khôi phục/maximize drawer trên page khác thì tab nguồn không bị unmount.
  const active = open && (isMinimized || isPinned || hasDockedRef.current);

  useEffect(() => {
    if (!active) {
      removeEntry(id);
      return;
    }

    upsertEntry({
      id,
      slotKey,
      title,
      subtitle,
      source,
      hostInstanceId: hostTab.instanceId,
      hostPageLabel: hostTab.pageLabel,
      isMinimized,
      isPinned,
      isFullscreen,
      customWidthPx,
      minimizedAt: minimizedAtRef.current,
      restore: (maximize) => callbacksRef.current.restore(maximize),
      close: () => callbacksRef.current.close(),
      togglePin: () => callbacksRef.current.togglePin(),
    });
  }, [
    active,
    id,
    slotKey,
    title,
    subtitle,
    source,
    hostTab.instanceId,
    hostTab.pageLabel,
    isMinimized,
    isPinned,
    isFullscreen,
    customWidthPx,
    upsertEntry,
    removeEntry,
  ]);

  useEffect(() => () => removeEntry(id), [id, removeEntry]);
}
