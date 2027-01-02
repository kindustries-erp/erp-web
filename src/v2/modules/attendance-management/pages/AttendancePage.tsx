import { CalendarCheck } from "lucide-react";
import type { AttendanceBranchRow } from "@/v2/core/attendance";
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
import { SHEET_TAB, useAttendancePage } from "./AttendancePage.hook";
import { buildAttendanceTabs } from "./AttendancePage.tabs";

function AttendanceContent() {
  const state = useAttendancePage();
  const { a, branches, current } = state;
  const [tab] = useV2UrlParam("tab");
  return (
    <V2ModulePage<AttendanceBranchRow>
      title={a("title")}
      description={a("description")}
      icon={<CalendarCheck className="h-4 w-4" />}
      tabVariant={V2ModulePageTabVariant.HEADER}
      tabs={buildAttendanceTabs(state)}
      actions={
        <div className="flex w-full items-center gap-2 sm:w-auto">
          {tab === SHEET_TAB && branches.length > 1 && (
            <V2Combobox
              className="min-w-0 flex-1 sm:w-52 sm:flex-none"
              aria-label={a("branch")}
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
            aria-label={a("month")}
            value={state.period}
            onValueChange={state.setPeriod}
          />
        </div>
      }
    />
  );
}

/** Chấm công `/attendance-management?tab=overview|sheet`: bảng công theo chi nhánh và tháng. */
export function AttendancePage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.ATTENDANCE,
        action: V2ErpAction.READ,
      }}
    >
      <EmployeeDetailProvider>
        <AttendanceContent />
      </EmployeeDetailProvider>
    </V2PermissionGate>
  );
}
