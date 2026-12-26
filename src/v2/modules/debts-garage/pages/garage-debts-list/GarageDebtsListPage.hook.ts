import * as React from "react";
import {
  DEFAULT_DEBT_LIST_SCOPE,
  buildDebtGroupColumns,
  buildDebtGroupRowActions,
  debtGroupDisplayLabel,
  parseDebtListScope,
  useDebtGroupByParam,
  type DebtAgingHorizon,
  type DebtDiagnosisCreateReceipt,
  type DebtDirection,
  type DebtGroupBy,
  type DebtListScope,
} from "@/v2/core/debts";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { GarageCashflowDrawerState } from "@/v2/modules/cashflow-vouchers-garage";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  GARAGE_DEBTS_SCOPE_PARAM,
  type GarageDebtsTabKey,
} from "./garageDebtsList.config";
import { DebtGroupPaymentDetails } from "../../components/debt-group-payment-details";
import { voucherDrawerStateFromBankLine } from "./diagnosisReceiptDrawer.helper";
import { useGarageDebtsDrawerParams } from "./useGarageDebtsDrawerParams";
import { useGarageDebtsSelection } from "./useGarageDebtsSelection";
import { useGroupVoucherOpener } from "./useGroupVoucherOpener";
import type { DebtVoucherType } from "../../drawers/debt-group-drawer/debtGroupVoucherDrawer.helper";
import type { SelectedDebtGroup } from "../../types/debtsGarage.types";

/** Nhóm đang mở chi tiết (drawer xe/khách/đối tượng, nối ở 3.2.4). */
export type { SelectedDebtGroup };

export interface GarageDebtsListOptions {
  /** Tab đang mở do trang chủ quản điều khiển (trang gộp Tài chính Garage); bỏ trống thì hook tự giữ. */
  activeTab?: GarageDebtsTabKey;
  /**
   * Mở phiếu thu chi bằng drawer của trang chủ quản. Bỏ trống thì hook tự giữ `voucherDrawer`
   * để trang công nợ đứng riêng render `GarageCashflowDrawer` của chính nó.
   */
  onOpenVoucher?: (state: GarageCashflowDrawerState) => void;
}

/** Trạng thái công nợ: tab, cách gộp, phạm vi (cả hai nằm trên URL), cột theo chiều nợ, drawer mốc và nhóm đang mở. */
export function useGarageDebtsListPage(options: GarageDebtsListOptions = {}) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const [ownTab, setActiveTab] =
    React.useState<GarageDebtsTabKey>("debts-overview");
  const activeTab = options.activeTab ?? ownTab;
  // "Xem theo" nằm trên URL (`?groupBy=`); mặc định theo xe cho cả hai chiều.
  const { groupBy, setGroupBy: writeGroupBy } = useDebtGroupByParam();
  // Bảng mặc định chỉ hiện nhóm còn nợ; gạt "Tất cả" để xem cả nhóm đã trả hết (nằm trên URL).
  const [scopeParam, writeScope] = useV2UrlParam(GARAGE_DEBTS_SCOPE_PARAM);
  const scope = parseDebtListScope(scopeParam);
  const setScope = React.useCallback(
    (next: DebtListScope) =>
      writeScope(next === DEFAULT_DEBT_LIST_SCOPE ? null : next),
    [writeScope],
  );
  // Chọn dòng theo chiều nợ; đổi cách gộp hoặc phạm vi thì lựa chọn cũ tự hết hiệu lực.
  const selection = useGarageDebtsSelection(`${groupBy}:${scope}`);
  const [exportOpen, setExportOpen] = React.useState(false);
  const { horizon, setHorizon, selectedGroup, setSelectedGroup } =
    useGarageDebtsDrawerParams();
  const groupSlots = useV2DockedDrawerSlots<SelectedDebtGroup>(
    (g) => `debt-group:${g.direction}:${g.groupBy}:${g.groupKey}`,
  );
  const horizonSlots = useV2DockedDrawerSlots<DebtAgingHorizon>(
    (h) => `debt-horizon:${groupBy}:${h}`,
  );
  React.useEffect(() => {
    groupSlots.setDrawer(selectedGroup);
  }, [selectedGroup]);
  React.useEffect(() => {
    horizonSlots.setDrawer(horizon);
  }, [horizon]);
  // Drawer phiếu thu chi mở từ công nợ (cùng lúc chỉ mở một drawer nhóm hoặc phiếu thu chi).
  const [voucherDrawer, setVoucherDrawer] =
    React.useState<GarageCashflowDrawerState | null>(null);
  // Câu hỏi "Vì sao còn nợ?" gửi từ drawer sang khung chat; object mới là một lần hỏi mới.
  const [diagnosisRequest, setDiagnosisRequest] = React.useState<{
    question: string;
  } | null>(null);
  /** Query bảng mới nhất theo chiều nợ, cho xuất Excel theo bộ lọc hiện tại */
  const tableQueries = React.useRef<
    Partial<Record<DebtDirection, V2TableQuery>>
  >({});

  /** Đổi cách gộp: đóng drawer đang mở (khóa nhóm cũ không còn đúng); bảng tự về trang 1 qua `resetKey`. */
  const setGroupBy = React.useCallback(
    (next: DebtGroupBy) => {
      setSelectedGroup(null);
      setHorizon(null);
      writeGroupBy(next);
    },
    [setHorizon, setSelectedGroup, writeGroupBy],
  );

  const onListError = React.useCallback(
    (error: unknown) =>
      showToast({
        title: extractV2ApiError(error, t("v2.debtsGarage.errors.load")),
        variant: "destructive",
      }),
    [showToast, t],
  );

  const openGroup = React.useCallback(
    (
      direction: DebtDirection,
      row: { groupKey?: string; groupBy?: DebtGroupBy; label: string },
    ) => {
      if (!row.groupKey) return;
      setSelectedGroup({
        direction,
        groupBy: row.groupBy ?? groupBy,
        groupKey: row.groupKey,
        label: row.label,
      });
    },
    [groupBy, setSelectedGroup],
  );

  const columns = React.useMemo(() => {
    const build = (direction: DebtDirection) =>
      buildDebtGroupColumns(t, {
        direction,
        groupBy,
        openGroup: (row) =>
          openGroup(direction, {
            ...row,
            label: debtGroupDisplayLabel(t, row),
          }),
        renderPaymentDetails: (row, party) =>
          React.createElement(DebtGroupPaymentDetails, {
            direction,
            groupBy: row.groupBy,
            groupKey: row.groupKey,
            party,
          }),
      });
    return { RECEIVABLE: build("RECEIVABLE"), PAYABLE: build("PAYABLE") };
  }, [groupBy, openGroup, t]);

  const canCreateVoucher = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });

  /** Mở drawer phiếu thu chi; đóng drawer nhóm và drawer mốc đang mở để không chồng lên nhau. */
  const { onOpenVoucher } = options;
  const openVoucher = React.useCallback(
    (next: GarageCashflowDrawerState) => {
      setSelectedGroup(null);
      setHorizon(null);
      if (onOpenVoucher) onOpenVoucher(next);
      else setVoucherDrawer(next);
    },
    [onOpenVoucher, setHorizon, setSelectedGroup],
  );

  /** Đóng drawer (drawer che khung chat) rồi hỏi trong chat. */
  const askWhyOwed = React.useCallback(
    (question: string) => {
      setSelectedGroup(null);
      setHorizon(null);
      setDiagnosisRequest({ question });
    },
    [setHorizon, setSelectedGroup],
  );

  const openGroupVoucher = useGroupVoucherOpener(openVoucher);
  const rowActions = React.useMemo(() => {
    const build = (direction: DebtDirection) =>
      buildDebtGroupRowActions({
        t,
        canCreateVoucher,
        openGroup: (row) =>
          openGroup(direction, {
            ...row,
            label: debtGroupDisplayLabel(t, row),
          }),
        createVoucher: (type: DebtVoucherType, row) =>
          void openGroupVoucher(type, row),
      });
    return { RECEIVABLE: build("RECEIVABLE"), PAYABLE: build("PAYABLE") };
  }, [canCreateVoucher, openGroup, openGroupVoucher, t]);

  /** Lập phiếu thu từ dòng sao kê trong chat, dùng chung drawer phiếu thu chi. */
  const createDiagnosisReceipt: DebtDiagnosisCreateReceipt = (source, done) =>
    openVoucher(voucherDrawerStateFromBankLine(source, done));

  return {
    t,
    activeTab,
    setActiveTab,
    groupBy,
    setGroupBy,
    scope,
    setScope,
    selection,
    columns,
    rowActions,
    onListError,
    tableQueries,
    exportOpen,
    setExportOpen,
    horizon,
    setHorizon,
    renderHorizonDrawers: horizonSlots.renderSlots,
    selectedGroup,
    setSelectedGroup,
    renderGroupDrawers: groupSlots.renderSlots,
    openGroup,
    voucherDrawer,
    setVoucherDrawer,
    openVoucher,
    diagnosisRequest,
    createDiagnosisReceipt: canCreateVoucher
      ? createDiagnosisReceipt
      : undefined,
    askWhyOwed,
  };
}

export type GarageDebtsListState = ReturnType<typeof useGarageDebtsListPage>;
