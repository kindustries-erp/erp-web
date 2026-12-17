import * as React from "react";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import {
  GarageCashflowListPage,
  type GarageCashflowExtension,
  type UseGarageCashflowExtension,
} from "@/v2/modules/cashflow-vouchers-garage";
import {
  GARAGE_DEBTS_SHARED_PARAMS,
  debtsGarageKeys,
  debtsStatsKey,
  useDebtsStatsQuery,
  useGarageDebtsTabs,
} from "@/v2/modules/debts-garage";
import type { V2ModuleTab } from "@/v2/shared/components";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { buildGarageDebtsChipStats } from "./garageDebtsChipStats";
import { useGarageReconcileLookup } from "./useGarageReconcileLookup";

const NO_DEBTS: GarageCashflowExtension = {
  tabs: [],
  actions: null,
  overlays: null,
};

/** Icon và chấm màu của chip công nợ, cùng kiểu thanh tab của trang Tồn kho Garage. */
const DEBT_TAB_STYLE: Record<
  string,
  Pick<V2ModuleTab<never>, "icon" | "tone">
> = {
  receivable: { icon: ArrowDownCircle, tone: "success" },
  payable: { icon: ArrowUpCircle, tone: "warning" },
};

/**
 * Phần công nợ gắn vào trang Thu chi: chỉ hiện khi có quyền đọc công nợ. Công nợ import thu chi
 * nên thu chi không import ngược lại; hai module được ghép ở đây.
 */
const useGarageDebtsExtension: UseGarageCashflowExtension = ({
  activeKey,
  openVoucher,
}) => {
  const { t } = useV2Translation();
  const canRead = useV2HasPermission({
    collection: V2ErpResource.GARAGE_DEBTS,
    action: V2ErpAction.READ,
  });
  const debts = useGarageDebtsTabs({ activeKey, onOpenVoucher: openVoucher });
  const debtStats = useDebtsStatsQuery(canRead).data;
  const refreshStats = useV2InvalidateQueries(debtsStatsKey);
  const refreshOverview = useV2InvalidateQueries(debtsGarageKeys.all);
  return React.useMemo<GarageCashflowExtension>(() => {
    if (!canRead) return NO_DEBTS;
    const stats = buildGarageDebtsChipStats(debtStats, t);
    return {
      // Khung không trộn dòng giữa các tab (mỗi tab giữ dữ liệu riêng) nên ép kiểu dòng là an toàn.
      tabs: debts.tabs.map((tab) => ({
        ...tab,
        ...DEBT_TAB_STYLE[tab.key],
        ...stats[tab.key as "receivable" | "payable"],
      })) as unknown as V2ModuleTab<CashflowVoucherRecord>[],
      actions: debts.actions,
      overlays: debts.overlays,
      onRefresh: refreshStats,
      overview: {
        section: debts.overviewSection,
        tooltipRows: stats.overviewRows,
        sharedParams: GARAGE_DEBTS_SHARED_PARAMS,
        onRefresh: refreshOverview,
      },
    };
  }, [
    canRead,
    debtStats,
    debts.tabs,
    debts.actions,
    debts.overlays,
    debts.overviewSection,
    refreshStats,
    refreshOverview,
    t,
  ]);
};

/**
 * Ghép công nợ với Đối chiếu thu chi (menu Tra cứu ở các tab thu chi). Đối chiếu có hiệu lực
 * cả khi không có quyền công nợ.
 */
const useGarageFinanceExtension: UseGarageCashflowExtension = (context) => {
  const debts = useGarageDebtsExtension(context);
  const reconcile = useGarageReconcileLookup();
  return React.useMemo<GarageCashflowExtension>(
    () => ({
      ...debts,
      lookupItems: reconcile.lookupItems,
      overlays: (
        <>
          {debts.overlays}
          {reconcile.overlay}
        </>
      ),
    }),
    [debts, reconcile.lookupItems, reconcile.overlay],
  );
};

/** Trang `/cashflow-garage`: Tài chính garage (thu chi và công nợ) trong một trang nhiều tab. */
export function GarageCashflowDebtsPage() {
  return <GarageCashflowListPage useExtension={useGarageFinanceExtension} />;
}
