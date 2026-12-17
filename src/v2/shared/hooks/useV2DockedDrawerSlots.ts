import * as React from "react";
import { V2DrawerSlotProvider } from "@/v2/shared/context/V2DrawerSlotContext";
import { useV2DrawerDockStore } from "@/v2/shared/stores/useV2DrawerDockStore";

export interface V2DockedSlot<T> {
  slotKey: string;
  target: T;
}

export interface V2DockedSlotControls<T> {
  slotKey: string;
  close: () => void;
  update: (next: T | ((prev: T) => T)) => void;
}

/**
 * Quản lý nhiều drawer slot đồng thời trên một trang:
 * - Các drawer đang Minimize hoặc Pin được giữ nguyên `slotKey` (bảo toàn 100% React state/form)
 *   khi user mở thêm drawer khác trên cùng trang.
 * - Mở lại bản ghi đang có trong dock sẽ khôi phục slot cũ thay vì tạo bản trùng.
 */
export function useV2DockedDrawerSlots<T>(
  getIdentityKey?: (target: T) => string | null,
) {
  const [slots, setSlots] = React.useState<V2DockedSlot<T>[]>([]);
  const seqRef = React.useRef(0);
  const idFnRef = React.useRef(getIdentityKey);
  idFnRef.current = getIdentityKey;

  const setDrawer = React.useCallback((next: T | null) => {
    const store = useV2DrawerDockStore.getState();

    if (next === null) {
      setSlots((prev) => prev.filter((s) => store.isSlotDocked(s.slotKey)));
      return;
    }

    const nextIdentity = idFnRef.current?.(next) ?? null;

    setSlots((prev) => {
      if (nextIdentity !== null) {
        const existing = prev.find(
          (s) => idFnRef.current?.(s.target) === nextIdentity,
        );
        if (existing) {
          store.restoreSlot(existing.slotKey, false);
          return prev
            .filter(
              (s) =>
                s.slotKey === existing.slotKey || store.isSlotDocked(s.slotKey),
            )
            .map((s) =>
              s.slotKey === existing.slotKey ? { ...s, target: next } : s,
            );
        }
      }

      const keptDocked = prev.filter((s) => store.isSlotDocked(s.slotKey));
      seqRef.current += 1;
      return [
        ...keptDocked,
        { slotKey: `slot-${seqRef.current}`, target: next },
      ];
    });
  }, []);

  const closeSlot = React.useCallback((slotKey: string) => {
    setSlots((prev) => prev.filter((s) => s.slotKey !== slotKey));
  }, []);

  const updateSlot = React.useCallback(
    (slotKey: string, next: T | ((prev: T) => T)) => {
      setSlots((prev) =>
        prev.map((s) =>
          s.slotKey === slotKey
            ? {
                ...s,
                target:
                  typeof next === "function"
                    ? (next as (p: T) => T)(s.target)
                    : next,
              }
            : s,
        ),
      );
    },
    [],
  );

  const renderSlots = React.useCallback(
    (
      renderFn: (
        target: T,
        controls: V2DockedSlotControls<T>,
      ) => React.ReactNode,
    ) =>
      slots.map((slot) =>
        React.createElement(V2DrawerSlotProvider, {
          key: slot.slotKey,
          slotKey: slot.slotKey,
          children: renderFn(slot.target, {
            slotKey: slot.slotKey,
            close: () => closeSlot(slot.slotKey),
            update: (next) => updateSlot(slot.slotKey, next),
          }),
        }),
      ),
    [slots, closeSlot, updateSlot],
  );

  const drawer = slots.length > 0 ? slots[slots.length - 1].target : null;

  return {
    slots,
    drawer,
    setDrawer,
    closeSlot,
    updateSlot,
    renderSlots,
  };
}
