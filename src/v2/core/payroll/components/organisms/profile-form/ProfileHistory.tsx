import { Trash2 } from "lucide-react";
import { monthLabel } from "@/v2/core/attendance";
import { V2Button } from "@/v2/shared/components/atoms";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { usePayrollHistoryQuery } from "../../../api/payrollQueries";
import { allowanceTotal, payMoney } from "../../../domain/payroll.rules";
import type { PayrollProfile } from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const MONEY: Record<string, (row: PayrollProfile) => number> = {
  baseSalary: (row) => row.baseSalary,
  insuranceSalary: (row) => (row.insured ? row.insuranceSalary : 0),
  allowanceTotal,
};

export interface ProfileHistoryProps {
  employeeId: string;
  canDelete: boolean;
  onDelete: (row: PayrollProfile) => void;
}

/** Các lần đổi lương của một người, mới nhất ở trên. */
export function ProfileHistory({
  employeeId,
  canDelete,
  onDelete,
}: ProfileHistoryProps) {
  const p = usePayrollText();
  const query = usePayrollHistoryQuery(employeeId);
  return (
    <V2DrawerLinesTable<PayrollProfile>
      ariaLabel={p("profile.history")}
      columns={[
        {
          id: "effectiveFrom",
          header: p("fields.effectiveFrom"),
          grow: true,
          minWidth: 110,
        },
        ...Object.keys(MONEY).map((id) => ({
          id,
          header: p(`fields.${id}`),
          width: 125,
          align: "right" as const,
        })),
        ...(canDelete ? [{ id: "remove", header: "", width: 48 }] : []),
      ]}
      rows={query.data ?? []}
      getRowKey={(row) => row.id}
      emptyLabel={p("profile.historyEmpty")}
      renderCell={({ id }, row) => {
        const month = monthLabel(row.effectiveFrom);
        if (id === "effectiveFrom") return month;
        if (id !== "remove") return payMoney(MONEY[id](row));
        return (
          <V2Button
            size="icon-sm"
            variant="ghost"
            aria-label={p("profile.remove", { month })}
            onClick={() => onDelete(row)}
          >
            <Trash2 className="h-4 w-4" />
          </V2Button>
        );
      }}
    />
  );
}
