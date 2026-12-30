import {
  Banknote,
  Landmark,
  type LucideIcon,
  Scale,
  TrendingUp,
} from "lucide-react";
import type * as React from "react";
import {
  CashflowStatementPanel,
  type StatementPanelProps,
  StatementReportPanel,
  TrialBalancePanel,
} from "@/v2/core/financial-statements";
import { V2ErpResource } from "@/v2/shared/types";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";

const JOURNAL: V2PermissionRequirement = {
  collection: V2ErpResource.JOURNAL_ENTRIES,
};
/** B03 tính từ sao kê và sổ quỹ nên theo quyền của hai nguồn đó, khớp API. */
const CASHFLOW: V2PermissionRequirement = [
  { collection: V2ErpResource.BANK_STATEMENTS },
  { collection: V2ErpResource.CASH_STATEMENTS },
];

/** Có một trong các quyền này thì mở được trang; mỗi tab tự kiểm quyền của mình. */
export const FINANCIAL_STATEMENTS_PERMISSIONS = [JOURNAL, CASHFLOW].flat();

export interface FinancialStatementTabDef {
  key: string;
  labelKey: string;
  icon: LucideIcon;
  permission: V2PermissionRequirement;
  render: (panel: StatementPanelProps) => React.ReactNode;
}

/** Thứ tự tab trên trang; tab đầu tiên người xem có quyền là tab mặc định. */
export const FINANCIAL_STATEMENT_TABS: FinancialStatementTabDef[] = [
  {
    key: "b02",
    labelKey: "b02",
    icon: TrendingUp,
    permission: JOURNAL,
    render: (panel) => <StatementReportPanel form="b02" {...panel} />,
  },
  {
    key: "b03",
    labelKey: "b03",
    icon: Banknote,
    permission: CASHFLOW,
    render: (panel) => <CashflowStatementPanel {...panel} />,
  },
  {
    key: "b01",
    labelKey: "b01",
    icon: Landmark,
    permission: JOURNAL,
    render: (panel) => <StatementReportPanel form="b01" {...panel} />,
  },
  {
    key: "trial-balance",
    labelKey: "trialBalance",
    icon: Scale,
    permission: JOURNAL,
    render: (panel) => <TrialBalancePanel {...panel} />,
  },
];
