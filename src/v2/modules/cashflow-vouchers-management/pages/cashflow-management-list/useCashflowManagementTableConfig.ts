import * as React from "react";
import {
  CASHFLOW_SOURCE_RESOURCE,
  useFinanceReconciliationAccess,
} from "@/v2/core/cashflow-vouchers";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type {
  CashflowManagementRow,
  CashflowSourceType,
} from "../../api/dtos/cashflowManagement.dto";
import { useCashflowBranchOptionsQuery } from "../../api/queries/useCashflowBranchOptionsQuery";
import {
  applyCashflowViewLayout,
  buildCashflowManagementColumns,
  buildCashflowManagementRowActions,
  type CashflowManagementView,
} from "../../components/organisms/cashflow-management-table";
import type { useCashflowManagementDrawerState } from "./useCashflowManagementDrawerState";

export type CashflowManagementPanel =
  | "manual"
  | "import"
  | "export"
  | "reconcile";

const SOURCES: CashflowSourceType[] = ["BANK", "CASH"];

interface Options {
  openDetail: ReturnType<typeof useCashflowManagementDrawerState>["openDetail"];
  openPanel: (panel: CashflowManagementPanel) => void;
  /** Chế độ xem đang chọn của từng bảng */
  views: Record<CashflowSourceType, CashflowManagementView>;
}

/** Cột và hành động dòng của 2 bảng ngân hàng / tiền mặt (giống nhau, khác quyền theo nguồn). */
export function useCashflowManagementTableConfig({
  openDetail,
  openPanel,
  views,
}: Options) {
  const { t } = useV2Translation();
  const can = useV2PermissionChecker();
  const showToast = useV2ToastStore((s) => s.showToast);
  const branchOptions = useCashflowBranchOptionsQuery().data;

  const columnsBySource = React.useMemo(
    () =>
      Object.fromEntries(
        SOURCES.map((sourceType) => [
          sourceType,
          applyCashflowViewLayout(
            buildCashflowManagementColumns(t, {
              sourceType,
              openDetail,
              branchOptions: branchOptions ?? [],
            }),
            views[sourceType],
          ),
        ]),
      ) as Record<
        CashflowSourceType,
        ReturnType<typeof buildCashflowManagementColumns>
      >,
    [branchOptions, openDetail, t, views],
  );

  const canReconcile = useFinanceReconciliationAccess();
  const canReadInvoices = can({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.READ,
  });

  const rowActionsBySource = React.useMemo(() => {
    const onCopyCode = (code: string) => {
      void navigator.clipboard?.writeText(code);
      showToast({
        title: t(
          "v2.cashflowManagement.rowActions.copiedCode",
          "Đã sao chép mã giao dịch",
        ),
      });
    };
    const onOpenMiniView = (row: CashflowManagementRow) =>
      useV2MiniViewStore.getState().openMiniView({
        docType: "cashflow_management",
        recordId: row.id,
        title: row.referenceNumber || row.voucherCode,
        subtitle:
          row.partnerMasterName ||
          row.partnerName ||
          row.correspondentName ||
          undefined,
      });
    const build = (sourceType: CashflowSourceType) =>
      buildCashflowManagementRowActions({
        t,
        canUpdate: can({
          collection: CASHFLOW_SOURCE_RESOURCE[sourceType],
          action: V2ErpAction.UPDATE,
        }),
        canReadInvoices,
        canReconcile: canReconcile(sourceType),
        onOpenDetail: (row, options) => openDetail(row.id, options),
        onOpenMiniView,
        onCopyCode,
        onOpenExport: () => openPanel("export"),
        onOpenReconcile: canReconcile(sourceType)
          ? () => openPanel("reconcile")
          : undefined,
      });
    return { BANK: build("BANK"), CASH: build("CASH") };
  }, [can, canReadInvoices, canReconcile, openDetail, openPanel, showToast, t]);

  return { columnsBySource, rowActionsBySource };
}
