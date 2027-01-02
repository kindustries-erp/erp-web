import { Banknote } from "lucide-react";
import type { PayrollBranchRow } from "@/v2/core/payroll";
import { EmployeeDetailProvider } from "@/v2/core/employees";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2MonthPicker } from "@/v2/shared/components/molecules/v2-month-picker";
import { V2PermissionGate } from "@/v2/shared/components/organisms/v2-permission-gate";
import {
  V2ModulePage,
  V2ModulePageTabVariant,
} from "@/v2/shared/components/templates/v2-module-page";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { BRANCH_TABS, usePayrollPage } from "./PayrollPage.hook";
import { buildPayrollTabs } from "./PayrollPage.tabs";

function PayrollContent() {
  const state = usePayrollPage();
  const { p, branches, current } = state;
  const [tab] = useV2UrlParam("tab");
  return (
    <V2ModulePage<PayrollBranchRow>
      title={p("title")}
      description={p("description")}
      icon={<Banknote className="h-4 w-4" />}
      tabVariant={V2ModulePageTabVariant.HEADER}
      tabs={buildPayrollTabs(state)}
      actions={
        <div className="flex w-full items-center gap-2 sm:w-auto">
          {BRANCH_TABS.includes(tab) && branches.length > 1 && (
            <V2Combobox
              className="min-w-0 flex-1 sm:w-52 sm:flex-none"
              aria-label={p("branch")}
              searchable={false}
              options={branches.map(({ branch }) => ({
                value: branch.id,
                label: `${branch.code} · ${branch.name}`,
              }))}
              value={current?.branch.id ?? null}
              onValueChange={state.setBranch}
            />
          )}
          <V2MonthPicker
            className="w-36 shrink-0 sm:w-40"
            aria-label={p("month")}
            value={state.period}
            onValueChange={state.setPeriod}
          />
        </div>
      }
    />
  );
}

/** Tính lương `/payroll-finance?tab=overview|sheet|payments|summary|profiles|settings`: theo chi nhánh và tháng. */
export function PayrollPage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.PAYROLL,
        action: V2ErpAction.READ,
      }}
    >
      <EmployeeDetailProvider>
        <PayrollContent />
      </EmployeeDetailProvider>
    </V2PermissionGate>
  );
}
