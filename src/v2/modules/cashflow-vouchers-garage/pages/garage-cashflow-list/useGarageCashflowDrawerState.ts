import * as React from "react";
import { useV2RecordRef } from "@/v2/shared/hooks/useV2RecordRef";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import { useGarageCashflowDetailQuery } from "../../api/queries/useGarageCashflowQueries";
import { garageCashflowApi } from "../../api/garageCashflowApi";
import {
  GarageCashflowDrawerMode,
  type GarageCashflowDrawerState,
} from "../../drawers/garage-cashflow-drawer";

const OPEN = "open";

/**
 * Drawer phiếu thu chi. Phiếu đang xem nằm trên URL (`?open=<số phiếu>`): tải lại và gửi link vẫn mở đúng,
 * Back đóng lại. Tạo và sửa giữ trong state, ưu tiên hơn URL, nên Back không làm mất form đang nhập.
 */
export function useGarageCashflowDrawerState() {
  const {
    ref,
    id: openId,
    isShowing,
    showCode,
  } = useV2RecordRef({
    resource: "cashflow-voucher-garage",
    fetchByCode: garageCashflowApi.getByCode,
    param: OPEN,
  });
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

  const getIdentity = React.useCallback(
    (target: GarageCashflowDrawerState) =>
      target.mode === GarageCashflowDrawerMode.CREATE
        ? null
        : target.recordId
          ? `cashflow:${target.recordId}`
          : null,
    [],
  );
  const drawerSlots =
    useV2DockedDrawerSlots<GarageCashflowDrawerState>(getIdentity);

  React.useEffect(() => {
    drawerSlots.setDrawer(drawer);
  }, [drawer]);

  // Cùng khóa cache với drawer nên không gọi thêm API.
  const record = useGarageCashflowDetailQuery(drawer?.recordId ?? null).data;
  React.useEffect(() => {
    if (record?.voucherCode) showCode(record.id, record.voucherCode);
  }, [record, ref, showCode]);

  const setDrawer = React.useCallback(
    (next: GarageCashflowDrawerState | null) => {
      const isView = next?.mode === GarageCashflowDrawerMode.VIEW;
      setForm(isView ? null : next);
      if (next && !isView) return;
      // URL đã trỏ đúng phiếu (bằng số) thì giữ nguyên, không thêm lịch sử.
      if (next?.recordId && isShowing(next.recordId)) return;
      updateV2SearchParams(
        (search) => {
          if (next?.recordId) search.set(OPEN, next.recordId);
          else search.delete(OPEN);
        },
        next ? "push" : "replace",
      );
    },
    [isShowing],
  );

  return {
    drawer,
    setDrawer,
    renderDrawers: drawerSlots.renderSlots,
  };
}
