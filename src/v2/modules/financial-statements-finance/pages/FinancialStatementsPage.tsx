import * as React from "react";
import { FileSpreadsheet } from "lucide-react";
import type { StatementFilterValue } from "@/v2/core/financial-statements";
import { V2PermissionGate } from "@/v2/shared/components";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  FINANCIAL_STATEMENT_TABS,
  FINANCIAL_STATEMENTS_PERMISSIONS,
} from "./FinancialStatementsPage.tabs";

const initialFilter = (): StatementFilterValue => ({
  year: new Date().getFullYear(),
  month: 0,
  book: "FINANCIAL",
  includePending: false,
});

/** Báo cáo tài chính V2: bộ lọc dùng chung giữa các tab; chi nhánh theo header. */
export function FinancialStatementsPage() {
  const { t } = useV2Translation();
  const can = useV2PermissionChecker();
  const [filter, setFilter] = React.useState(initialFilter);

  const tabs: V2ModuleTab<never>[] = FINANCIAL_STATEMENT_TABS.filter((tab) =>
    can(tab.permission),
  ).map((tab) => ({
    key: tab.key,
    label: t(`v2.financialStatements.tabs.${tab.labelKey}`),
    icon: tab.icon,
    tone: "neutral",
    kind: "dashboard",
    content: tab.render({ filter, onFilterChange: setFilter }),
  }));

  return (
    <V2PermissionGate permission={FINANCIAL_STATEMENTS_PERMISSIONS}>
      <V2ModulePage<never>
        title={t("v2.financialStatements.title")}
        description={t("v2.financialStatements.description")}
        icon={<FileSpreadsheet className="h-4 w-4" />}
        tabs={tabs}
      />
    </V2PermissionGate>
  );
}
