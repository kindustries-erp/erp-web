import * as React from "react";
import { payMoney } from "@/v2/core/payroll";
import { EmployeeLink } from "@/v2/core/employees";
import { V2Badge, V2Skeleton } from "@/v2/shared/components/atoms";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { useInsuranceSheetQuery } from "../../../api/insuranceQueries";
import type {
  ChangeKind,
  InsuranceChange,
} from "../../../domain/insurance.types";
import { useInsuranceText } from "../../../hooks/useInsuranceText";

const VARIANT: Record<ChangeKind, "success" | "destructive" | "warning"> = {
  INCREASE: "success",
  DECREASE: "destructive",
  BASE_CHANGE: "warning",
};

export interface InsuranceChangePanelProps {
  period: string;
  branchId: string | null;
}

/** Người tăng, giảm, đổi mức đóng so với tháng trước để báo cơ quan BHXH. */
export function InsuranceChangePanel({
  period,
  branchId,
}: InsuranceChangePanelProps) {
  const s = useInsuranceText();
  const query = useInsuranceSheetQuery(period, branchId);
  const columns = React.useMemo<V2Column<InsuranceChange>[]>(
    () => [
      {
        key: "employee",
        label: s("fields.employee"),
        size: 260,
        mobileSlot: "title",
        accessor: (row) => `${row.employeeCode} ${row.fullName}`,
        cell: (row) => (
          <EmployeeLink
            employeeId={row.employeeId}
            text={`${row.fullName} · ${row.employeeCode}`}
          />
        ),
      },
      {
        key: "kind",
        label: s("fields.kind"),
        size: 150,
        mobileSlot: "badge",
        cell: (row) => (
          <V2Badge size="sm" variant={VARIANT[row.kind]}>
            {s(`change.${row.kind}`)}
          </V2Badge>
        ),
      },
      {
        key: "code",
        label: s("fields.code"),
        size: 150,
        mobileSlot: "meta",
        cell: (row) => row.code ?? "—",
      },
      ...(["before", "after"] as const).map<V2Column<InsuranceChange>>(
        (key) => ({
          key,
          label: s(`fields.${key}`),
          size: 190,
          align: TableColumnAlign.RIGHT,
          mobileSlot: "meta",
          cell: (row) => payMoney(row[key]),
        }),
      ),
    ],
    [s],
  );
  if (!query.data)
    return query.isLoading ? (
      <V2Skeleton className="h-72 w-full" />
    ) : (
      <V2EmptyState title={s("sheet.pickBranch")} />
    );
  const { changes } = query.data;
  if (!changes) return <V2EmptyState title={s("changes.firstMonth")} />;
  return (
    <V2StandardTable<InsuranceChange>
      tableId="insurance-changes"
      mode="client"
      columns={columns}
      items={changes}
      loading={query.isFetching}
      getRowKey={(row) => row.employeeId}
      emptyLabel={s("changes.empty")}
    />
  );
}
