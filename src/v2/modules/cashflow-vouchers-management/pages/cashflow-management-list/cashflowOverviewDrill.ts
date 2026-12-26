import type {
  CashflowMoneySource,
  CashflowOverviewHandlers,
} from "@/v2/core/cashflow-vouchers";
import {
  NumberFilterOperator,
  V2_BLANK_VALUE,
  type V2DateRange,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";
import type { CashflowManagementTab } from "./cashflowManagementList.config";

type Drill = (
  tabKey: string,
  query: Partial<V2TableQuery>,
  params?: Record<string, string | null>,
) => void;

/**
 * Bấm vào biểu đồ thì mở bảng nào, lọc gì. Biểu đồ gộp mọi nguồn tiền còn bảng tách theo nguồn,
 * nên tháng và mục đích mở bảng đầu tiên người dùng được xem.
 */
export const buildCashflowOverviewHandlers = (
  tabs: readonly CashflowManagementTab[],
  drill: Drill,
  openVoucher: (id: string) => void,
  period: V2DateRange,
): CashflowOverviewHandlers => {
  const open = (
    source: CashflowMoneySource | undefined,
    query: Partial<V2TableQuery>,
    accountId: string | null = null,
  ) => {
    const tab = source ? tabs.find((x) => x.sourceType === source) : tabs[0];
    if (tab) drill(tab.key, query, { [tab.accountParam]: accountId });
  };
  const inPeriod = { transDate: period };
  const purposeFilter = (purpose: string | null) => ({
    cashflowPurpose: [purpose ?? V2_BLANK_VALUE],
  });

  return {
    onOpenMonth: (month) =>
      open(undefined, { dateRanges: { transDate: v2MonthRange(month) } }),
    onOpenPurpose: (direction, purpose) =>
      open(undefined, {
        dateRanges: inPeriod,
        columnFilters: purposeFilter(purpose),
        columnOperators: {
          signedAmount: {
            operator:
              direction === "IN"
                ? NumberFilterOperator.GREATER_THAN
                : NumberFilterOperator.LESS_THAN,
            value: "0",
          },
        },
      }),
    onOpenUnclassified: (source) =>
      open(source, {
        dateRanges: inPeriod,
        columnFilters: purposeFilter(null),
      }),
    onOpenAccount: (account) =>
      open(account.sourceType, { dateRanges: inPeriod }, account.id),
    onOpenVoucher: openVoucher,
    onOpenPartners: () => drill("partners", {}),
  };
};
