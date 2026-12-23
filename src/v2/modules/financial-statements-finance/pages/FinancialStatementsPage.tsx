import * as React from "react";
import { FileSpreadsheet, Landmark, Scale, TrendingUp } from "lucide-react";
import {
  StatementReportPanel,
  type StatementFilterValue,
  TrialBalancePanel,
} from "@/v2/core/financial-statements";
import { V2PermissionGate } from "@/v2/shared/components";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";

const initialFilter = (): StatementFilterValue => ({
  year: new Date().getFullYear(),
  month: 0,
  book: "FINANCIAL",
  includePending: false,
});

/** Báo cáo tài chính V2: bộ lọc dùng chung giữa 3 tab; chi nhánh theo header. */
export function FinancialStatementsPage() {
  const { t } = useV2Translation();
  const [filter, setFilter] = React.useState(initialFilter);
  const tab = (key: string) => t(`v2.financialStatements.tabs.${key}`);
  const panel = { filter, onFilterChange: setFilter };

  const tabs: V2ModuleTab<never>[] = [
    {
      key: "trial-balance",
      label: tab("trialBalance"),
      icon: Scale,
      tone: "neutral",
      kind: "dashboard",
      content: <TrialBalancePanel {...panel} />,
    },
    {
      key: "b02",
      label: tab("b02"),
      icon: TrendingUp,
      tone: "neutral",
      kind: "dashboard",
      content: <StatementReportPanel form="b02" {...panel} />,
    },
    {
      key: "b01",
      label: tab("b01"),
      icon: Landmark,
      tone: "neutral",
      kind: "dashboard",
      content: <StatementReportPanel form="b01" {...panel} />,
    },
  ];

  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.JOURNAL_ENTRIES,
        action: V2ErpAction.READ,
      }}
    >
      <V2ModulePage<never>
        title={t("v2.financialStatements.title")}
        description={t("v2.financialStatements.description")}
        icon={<FileSpreadsheet className="h-4 w-4" />}
        tabs={tabs}
      />
    </V2PermissionGate>
  );
}
