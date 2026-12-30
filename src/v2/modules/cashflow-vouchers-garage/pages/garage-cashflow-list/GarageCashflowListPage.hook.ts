import * as React from "react";
import { buildCashflowColumns } from "@/v2/core/cashflow-vouchers";
import { readV2ViewState } from "@/v2/shared/components";
import type { V2DateRangeValue } from "@/v2/shared/components/molecules/v2-date-picker";
import { v2ViewPresetStorage } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2TabDrill } from "@/v2/shared/hooks/useV2TabDrill";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { GarageCashflowDrawerMode } from "../../drawers/garage-cashflow-drawer";
import { useGarageCashflowContentFormatter } from "../../components/garage-cashflow-content";
import { useGarageCashflowPrint } from "../../components/garage-cashflow-print";
import {
  GARAGE_CASHFLOW_TABLE_ID,
  GarageCashflowTab,
} from "./garageCashflowList.config";
import { buildGarageCashflowRowActions } from "./GarageCashflowListPage.actions";
import { useGarageCashflowCommands } from "./GarageCashflowListPage.commands.hook";
import { currentMonthRange } from "./overview/garageCashflowPeriod.helper";
import { useGarageCashflowDrawerState } from "./useGarageCashflowDrawerState";

const usePerm = (action: V2ErpAction) =>
  useV2HasPermission({ collection: V2ErpResource.GARAGE_CASHFLOW, action });

/** Trạng thái trang thu chi (tab đang mở nằm trên URL, do khung trang giữ): kỳ tổng quan, quyền, cột bảng, drawer phiếu, xuất Excel. */
export function useGarageCashflowListPage() {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const [period, setPeriod] =
    React.useState<V2DateRangeValue>(currentMonthRange);
  const [view, setView] = React.useState<"overview" | "all">(() => {
    const { activeKey, customViews } = readV2ViewState(
      GARAGE_CASHFLOW_TABLE_ID,
      v2ViewPresetStorage,
    );
    const custom = customViews.find((v) => v.key === activeKey);
    const base = custom ? custom.baseKey : activeKey;
    return base === "all" ? "all" : "overview";
  });
  const selectView = React.useCallback(
    (key: string) => setView(key === "all" ? "all" : "overview"),
    [],
  );
  const { drill, resetKeyOf } = useV2TabDrill();
  /** Bấm một tháng trên biểu đồ: mở tab Thu chi lọc đúng các phiếu tạo nên cột đó (đã thu, đã chi). */
  const openMonth = React.useCallback(
    (month: string) =>
      drill(GarageCashflowTab.VOUCHERS, {
        dateRanges: { transDate: v2MonthRange(month) },
        columnFilters: { status: ["PAID"] },
      }),
    [drill],
  );
  const { drawer, setDrawer, renderDrawers } = useGarageCashflowDrawerState();
  const [exportOpen, setExportOpen] = React.useState(false);
  /** Query bảng mới nhất của từng tab, cho chế độ xuất "Theo filter hiện tại" */
  const tableQueries = React.useRef<
    Partial<Record<GarageCashflowTab, V2TableQuery>>
  >({});
  const canCreate = usePerm(V2ErpAction.CREATE);
  const canUpdate = usePerm(V2ErpAction.UPDATE);
  const canCancel = usePerm(V2ErpAction.DELETE);
  const commands = useGarageCashflowCommands();
  const printer = useGarageCashflowPrint();

  const onListError = React.useCallback(
    (error: unknown) =>
      showToast({
        title: extractV2ApiError(error, t("v2.garageCashflow.toast.listError")),
        variant: "destructive",
      }),
    [showToast, t],
  );

  const openDetail = React.useCallback(
    (id: string) =>
      setDrawer({ mode: GarageCashflowDrawerMode.VIEW, recordId: id }),
    [setDrawer],
  );
  const formatContent = useGarageCashflowContentFormatter();
  const columns = React.useMemo(
    () =>
      buildCashflowColumns(t, {
        openDetail,
        formatContent,
        showCaseCode: true,
      }),
    [formatContent, openDetail, t],
  );

  const { approve, markPaid, askCancel } = commands;
  const rowActions = React.useMemo(
    () =>
      buildGarageCashflowRowActions({
        t,
        canUpdate,
        canCancel,
        onView: (row) => openDetail(row.id),
        onOpenMiniView: (row) =>
          useV2MiniViewStore.getState().openMiniView({
            docType: "cashflow_voucher",
            recordId: row.id,
            title: row.voucherCode,
            subtitle: row.partnerName ?? undefined,
            statusLabel: row.status,
          }),
        onEdit: (row) =>
          setDrawer({ mode: GarageCashflowDrawerMode.EDIT, recordId: row.id }),
        onApprove: approve,
        onMarkPaid: markPaid,
        onPrint: printer.print,
        onCancel: askCancel,
      }),
    [
      approve,
      askCancel,
      canCancel,
      canUpdate,
      markPaid,
      openDetail,
      printer.print,
      setDrawer,
      t,
    ],
  );

  return {
    t,
    rowActions,
    commands,
    printer,
    period,
    setPeriod,
    openMonth,
    resetKeyOf,
    view,
    selectView,
    canCreate,
    canUpdate,
    columns,
    openDetail,
    onListError,
    drawer,
    setDrawer,
    renderDrawers,
    openCreate: (
      voucherType: "RECEIPT" | "PAYMENT" = "RECEIPT",
      expected = false,
    ) =>
      setDrawer({
        mode: GarageCashflowDrawerMode.CREATE,
        voucherType,
        expected,
      }),
    closeDrawer: () => setDrawer(null),
    exportOpen,
    setExportOpen,
    tableQueries,
  };
}

export type GarageCashflowListState = ReturnType<
  typeof useGarageCashflowListPage
>;
