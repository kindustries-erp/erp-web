import * as React from "react";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import {
  GarageCashflowDrawerMode,
  type GarageCashflowDrawerState,
} from "../../drawers/garage-cashflow-drawer";

const OPEN = "open";

/**
 * Drawer phiếu thu chi. Phiếu đang xem nằm trên URL (`?open=<id>`): tải lại và gửi link vẫn mở đúng,
 * Back đóng lại. Tạo và sửa giữ trong state, ưu tiên hơn URL, nên Back không làm mất form đang nhập.
 */
export function useGarageCashflowDrawerState() {
  const openId = useV2SearchParams().get(OPEN);
  const [form, setForm] = React.useState<GarageCashflowDrawerState | null>(
    null,
  );
  const drawer = React.useMemo<GarageCashflowDrawerState | null>(
    () =>
      form ??
      (openId
        ? { mode: GarageCashflowDrawerMode.VIEW, recordId: openId }
        : null),
    [form, openId],
  );

  const setDrawer = React.useCallback(
    (next: GarageCashflowDrawerState | null) => {
      const isView = next?.mode === GarageCashflowDrawerMode.VIEW;
      setForm(isView ? null : next);
      if (next && !isView) return;
      updateV2SearchParams(
        (search) => {
          if (next?.recordId) search.set(OPEN, next.recordId);
          else search.delete(OPEN);
        },
        next ? "push" : "replace",
      );
    },
    [],
  );

  return { drawer, setDrawer };
}
