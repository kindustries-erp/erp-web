import * as React from "react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components/atoms";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { payMoney } from "../../../domain/payroll.rules";
import type { PayrollBranchRow } from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const COUNTS = ["employees", "missing"] as const;
const MONEY = [
  "gross",
  "employeeInsurance",
  "tax",
  "deductions",
  "net",
  "employerInsurance",
  "employerCost",
] as const;
const LABEL: Partial<Record<(typeof MONEY)[number], string>> = {
  employeeInsurance: "insurance",
};

export interface PayrollBranchTableProps {
  rows: PayrollBranchRow[];
  loading: boolean;
  onOpen: (branchId: string) => void;
}

/** Mỗi chi nhánh một dòng, hàng tổng cuối bảng là số của công ty. */
export function PayrollBranchTable({
  rows,
  loading,
  onOpen,
}: PayrollBranchTableProps) {
  const p = usePayrollText();
  const columns = React.useMemo<V2Column<PayrollBranchRow>[]>(() => {
    const numeric = (
      key: (typeof COUNTS)[number] | (typeof MONEY)[number],
      size: number,
    ): V2Column<PayrollBranchRow> => ({
      key,
      label: p(`fields.${LABEL[key as (typeof MONEY)[number]] ?? key}`),
      size,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      accessor: (row) => row[key],
      summary: {
        variant: COUNTS.some((c) => c === key) ? "count" : "amount",
        accessor: (row) => row[key],
      },
      cell: (row) => (
        <V2Text
          as="span"
          variant="body-sm"
          color="inherit"
          className="tabular-nums"
        >
          {payMoney(row[key])}
        </V2Text>
      ),
    });
    return [
      {
        key: "branch",
        label: p("branch"),
        size: 200,
        mobileSlot: "title",
        cell: (row) => `${row.branch.code} · ${row.branch.name}`,
      },
      {
        key: "status",
        label: p("fields.status"),
        size: 120,
        mobileSlot: "badge",
        cell: (row) => (
          <V2Badge
            size="sm"
            variant={row.status === "LOCKED" ? "success" : "warning"}
          >
            {p(`status.${row.status}`)}
          </V2Badge>
        ),
      },
      ...COUNTS.map((key) => numeric(key, 150)),
      ...MONEY.map((key) => numeric(key, 180)),
      {
        key: "action",
        label: p("fields.action"),
        size: 150,
        mobileSlot: "meta",
        cell: (row) => (
          <V2Button
            size="sm"
            variant="outline"
            onClick={() => onOpen(row.branch.id)}
          >
            {p("overview.open")}
          </V2Button>
        ),
      },
    ];
  }, [p, onOpen]);
  return (
    <V2StandardTable<PayrollBranchRow>
      tableId="payroll-branches"
      mode="client"
      columns={columns}
      items={rows}
      loading={loading}
      getRowKey={(row) => row.branch.id}
      hideToolbar
      hidePagination
      enableColumnVisibility={false}
      emptyLabel={p("overview.empty")}
    />
  );
}
