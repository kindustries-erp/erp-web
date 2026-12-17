import * as React from "react";
import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import type { GarageCashflowDrawerState } from "@/v2/modules/cashflow-vouchers-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  buildGarageCasesBulkVoucher,
  type GarageCasesVoucherType,
} from "./garageCasesBulkVoucher.helper";

/**
 * Tạo một phiếu thu/chi cho nhiều phiếu DV chọn ở bảng. Bảng chỉ trả ID đã chọn nên hook nhớ các dòng
 * đã tải (mọi trang đã xem) để dựng dòng cấn trừ; drawer thu chi do trang gắn qua `voucherState`.
 */
export function useGarageCasesBulkVoucher() {
  const { t } = useV2Translation();
  const canCreate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.UPDATE,
  });
  const rows = React.useRef(new Map<string, GarageCaseListItem>());
  const [voucherState, setVoucherState] =
    React.useState<GarageCashflowDrawerState | null>(null);

  const rememberRows = React.useCallback((items: GarageCaseListItem[]) => {
    for (const item of items) rows.current.set(item.id, item);
  }, []);

  const openVoucher = React.useCallback(
    (type: GarageCasesVoucherType, keys: string[]) => {
      const picked = keys
        .map((id) => rows.current.get(id))
        .filter((row): row is GarageCaseListItem => !!row);
      const { state, skippedCodes } = buildGarageCasesBulkVoucher(type, picked);
      const { showToast } = useV2ToastStore.getState();
      if (!state) {
        showToast({
          title: t("v2.garageCasesPage.bulkVoucher.none"),
          variant: "warning",
        });
        return;
      }
      if (skippedCodes.length)
        showToast({
          title: t("v2.garageCasesPage.bulkVoucher.skipped", {
            codes: skippedCodes.join(", "),
          }),
          variant: "warning",
        });
      setVoucherState(state);
    },
    [t],
  );

  return {
    canCreate,
    canUpdate,
    rememberRows,
    openVoucher,
    voucherState,
    setVoucherState,
    closeVoucher: React.useCallback(() => setVoucherState(null), []),
  };
}

export type GarageCasesBulkVoucher = ReturnType<
  typeof useGarageCasesBulkVoucher
>;
