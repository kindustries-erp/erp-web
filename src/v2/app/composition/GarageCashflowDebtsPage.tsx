import * as React from "react";
import { ArrowDownCircle, ArrowUpCircle, Scale } from "lucide-react";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import {
  GarageCashflowListPage,
  type GarageCashflowExtension,
  type UseGarageCashflowExtension,
} from "@/v2/modules/cashflow-vouchers-garage";
import {
  useDebtsAnalyticsQuery,
  useGarageDebtsTabs,
} from "@/v2/modules/debts-garage";
import type { V2ModuleTab } from "@/v2/shared/components";
import type { V2TabMetric } from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";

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
  "debts-overview": { icon: Scale, tone: "neutral" },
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
  // Cùng khóa cache với tab Tổng quan công nợ nên không gọi thêm API khi đã mở tab đó.
  const summary = useDebtsAnalyticsQuery("vehicle", canRead).data?.summary;
  return React.useMemo<GarageCashflowExtension>(() => {
    if (!canRead) return NO_DEBTS;
    const receivable: V2TabMetric | undefined = summary && {
      value: formatCompactCurrency(summary.remainingReceivable),
      fullValue: formatFullCurrency(summary.remainingReceivable),
      icon: ArrowDownCircle,
      tooltip: t(
        "v2.debtsGarage.tabs.stats.remainingReceivable",
        "Còn phải thu",
      ),
    };
    const payable: V2TabMetric | undefined = summary && {
      value: formatCompactCurrency(summary.remainingPayable),
      fullValue: formatFullCurrency(summary.remainingPayable),
      icon: ArrowUpCircle,
      tooltip: t("v2.debtsGarage.tabs.stats.remainingPayable", "Còn phải trả"),
    };
    const metricsByKey: Record<string, V2TabMetric[] | undefined> = {
      "debts-overview":
        receivable && payable ? [receivable, payable] : undefined,
      receivable: receivable ? [receivable] : undefined,
      payable: payable ? [payable] : undefined,
    };
    return {
      // Khung không trộn dòng giữa các tab (mỗi tab giữ dữ liệu riêng) nên ép kiểu dòng là an toàn.
      tabs: debts.tabs.map((tab) => ({
        ...tab,
        ...DEBT_TAB_STYLE[tab.key],
        metrics: tab.metrics ?? metricsByKey[tab.key],
      })) as unknown as V2ModuleTab<CashflowVoucherRecord>[],
      actions: debts.actions,
      overlays: debts.overlays,
    };
  }, [canRead, summary, debts.tabs, debts.actions, debts.overlays, t]);
};

/** Trang `/garage-cashflow-v2`: Thu chi và Công nợ garage trong một trang nhiều tab. */
export function GarageCashflowDebtsPage() {
  return <GarageCashflowListPage useExtension={useGarageDebtsExtension} />;
}
