import { ShieldCheck } from "lucide-react";
import type { InsuranceBranchRow } from "@/v2/core/social-insurance";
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
import {
  CHANGES_TAB,
  SHEET_TAB,
  useSocialInsurancePage,
} from "./SocialInsurancePage.hook";
import { buildSocialInsuranceTabs } from "./SocialInsurancePage.tabs";

function SocialInsuranceContent() {
  const state = useSocialInsurancePage();
  const { s, branches, current } = state;
  const [tab] = useV2UrlParam("tab");
  return (
    <V2ModulePage<InsuranceBranchRow>
      title={s("title")}
      description={s("description")}
      icon={<ShieldCheck className="h-4 w-4" />}
      tabVariant={V2ModulePageTabVariant.HEADER}
      tabs={buildSocialInsuranceTabs(state)}
      actions={
        <div className="flex w-full items-center gap-2 sm:w-auto">
          {(tab === SHEET_TAB || tab === CHANGES_TAB) &&
            branches.length > 1 && (
              <V2Combobox
                className="min-w-0 flex-1 sm:w-52 sm:flex-none"
                aria-label={s("branch")}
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
            aria-label={s("month")}
            value={state.period}
            onValueChange={state.setPeriod}
          />
        </div>
      }
    />
  );
}

/** BHXH `/social-insurance-finance?tab=overview|sheet|changes`: theo chi nhánh và tháng. */
export function SocialInsurancePage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.SOCIAL_INSURANCE,
        action: V2ErpAction.READ,
      }}
    >
      <EmployeeDetailProvider>
        <SocialInsuranceContent />
      </EmployeeDetailProvider>
    </V2PermissionGate>
  );
}
