import * as React from "react";
import { ArrowDownCircle, ArrowUpCircle, Scale } from "lucide-react";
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
import {
  OPEX_GARAGE_EMBEDDED_TAB,
  useOpexGarageEmbeddedTab,
} from "@/v2/modules/operating-expenses-garage";
import type { V2ModuleTab } from "@/v2/shared/components";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  GARAGE_LEDGER_TAB,
  GarageLedgerDebtsTab,
} from "./GarageLedgerDebtsTab";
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
        // Trên trang Thu chi & công nợ ghi rõ là công nợ; trang công nợ riêng giữ nhãn ngắn.
        label: t(`v2.garageCashflow.tabs.${tab.key}`, String(tab.label)),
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
 * Chi phí vận hành Garage là một tab của Thu chi & công nợ, chỉ hiện khi có quyền đọc Garage
 * (cùng quyền với trang `/garage-opex` trước đây). Nút và drawer của nó chỉ dùng khi tab này đang mở.
 */
const useGarageOpexExtension = (activeKey: string) => {
  const canRead = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.READ,
  });
  const opex = useOpexGarageEmbeddedTab();
  return React.useMemo(
    () => ({
      tabs: canRead
        ? [opex.tab as unknown as V2ModuleTab<CashflowVoucherRecord>]
        : [],
      actions:
        canRead && activeKey === OPEX_GARAGE_EMBEDDED_TAB ? opex.actions : null,
      overlays: canRead ? opex.overlays : null,
    }),
    [canRead, activeKey, opex.tab, opex.actions, opex.overlays],
  );
};

/** Công nợ sổ cái 131/331, chỉ để đối chiếu; cùng quyền với trang `/invoice-debts-finance`. */
const useGarageLedgerTabs = () => {
  const { t } = useV2Translation();
  const canReadDebts = useV2HasPermission({
    collection: V2ErpResource.INVOICE_DEBTS,
    action: V2ErpAction.READ,
  });
  const canReadInvoices = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.READ,
  });
  const canRead = canReadDebts || canReadInvoices;
  return React.useMemo<V2ModuleTab<CashflowVoucherRecord>[]>(
    () =>
      canRead
        ? [
            {
              key: GARAGE_LEDGER_TAB,
              label: t("v2.garageCashflow.tabs.ledger", "Đối chiếu sổ cái"),
              icon: Scale,
              kind: "dashboard",
              content: <GarageLedgerDebtsTab />,
            },
          ]
        : [],
    [canRead, t],
  );
};

/**
 * Ghép công nợ, chi phí vận hành, đối chiếu sổ cái với Đối soát thu chi & hóa đơn (menu Tra cứu ở các tab thu chi). Đối chiếu có hiệu lực
 * cả khi không có quyền công nợ.
 */
const useGarageFinanceExtension: UseGarageCashflowExtension = (context) => {
  const debts = useGarageDebtsExtension(context);
  const opex = useGarageOpexExtension(context.activeKey);
  const ledgerTabs = useGarageLedgerTabs();
  const reconcile = useGarageReconcileLookup();
  return React.useMemo<GarageCashflowExtension>(
    () => ({
      ...debts,
      tabs: [...debts.tabs, ...opex.tabs, ...ledgerTabs],
      actions: opex.actions ?? debts.actions,
      lookupItems: reconcile.lookupItems,
      overlays: (
        <>
          {debts.overlays}
          {opex.overlays}
          {reconcile.overlay}
        </>
      ),
    }),
    [debts, opex, ledgerTabs, reconcile.lookupItems, reconcile.overlay],
  );
};

/** Trang `/cashflow-garage`: Thu chi & công nợ (thu chi, công nợ, chi phí vận hành, đối chiếu sổ cái) trong một trang nhiều tab. */
export function GarageCashflowDebtsPage() {
  return <GarageCashflowListPage useExtension={useGarageFinanceExtension} />;
}
