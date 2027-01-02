import * as React from "react";
import { FileSpreadsheet } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { usePayrollProfilesQuery } from "../../../api/payrollQueries";
import type {
  PayrollBranch,
  PayrollProfileRow,
} from "../../../domain/payroll.types";
import { PayrollImportDrawer } from "../../../drawers/PayrollImportDrawer";
import { PayrollProfileDrawer } from "../../../drawers/PayrollProfileDrawer";
import { usePayrollText } from "../../../hooks/usePayrollText";
import { PayrollProfileTable } from "./PayrollProfileTable";

export interface PayrollProfilePanelProps {
  period: string;
  branch: PayrollBranch | null;
  branches: PayrollBranch[];
  canUpdate: boolean;
}

/** Hồ sơ lương của một chi nhánh: sửa từng người hoặc nạp cả danh sách bằng Excel. */
export function PayrollProfilePanel({
  period,
  branch,
  branches,
  canUpdate,
}: PayrollProfilePanelProps) {
  const p = usePayrollText();
  const query = usePayrollProfilesQuery(period, branch?.id ?? null);
  const [open, setOpen] = React.useState<PayrollProfileRow | null>(null);
  const [importing, setImporting] = React.useState(false);
  const branchName = React.useCallback(
    (id: string) =>
      branches.find((b) => b.id === id)?.code ?? p("profile.otherBranch"),
    [branches, p],
  );
  return (
    <div className="space-y-3" data-testid="payroll-profiles">
      <div className="flex flex-wrap items-center gap-2">
        <V2Text as="p" variant="body-sm" color="muted">
          {p("profile.effectiveHint")}
        </V2Text>
        {canUpdate && branch && (
          <V2Button
            size="sm"
            variant="outline"
            className="ml-auto"
            leftIcon={<FileSpreadsheet className="h-4 w-4" />}
            onClick={() => setImporting(true)}
          >
            {p("profile.import")}
          </V2Button>
        )}
      </div>
      <PayrollProfileTable
        rows={query.data ?? []}
        loading={query.isFetching}
        branchName={branchName}
        onOpen={setOpen}
      />
      {open && branch && (
        <PayrollProfileDrawer
          key={open.employeeId}
          row={open}
          period={period}
          branchId={branch.id}
          branches={branches}
          canUpdate={canUpdate}
          onClose={() => setOpen(null)}
        />
      )}
      {importing && branch && (
        <PayrollImportDrawer
          kind="profiles"
          period={period}
          branch={branch}
          onClose={() => setImporting(false)}
        />
      )}
    </div>
  );
}
