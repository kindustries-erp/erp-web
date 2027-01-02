import * as React from "react";
import { monthLabel } from "@/v2/core/attendance";
import { V2Text } from "@/v2/shared/components/atoms";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { payMoney } from "../../../domain/payroll.rules";
import type {
  PayrollSummaryRow,
  SummaryGroup,
} from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const MONEY = [
  ["gross", "fields.gross"],
  ["employeeInsurance", "fields.insurance"],
  ["tax", "fields.tax"],
  ["deductions", "fields.deductions"],
  ["net", "fields.net"],
  ["employerInsurance", "fields.employerInsurance"],
  ["employerCost", "summary.paidCost"],
  ["costBorne", "summary.costBorne"],
] as const;

export interface PayrollSummaryTableProps {
  rows: PayrollSummaryRow[];
  groupBy: SummaryGroup;
  loading: boolean;
}

/** Mỗi chi nhánh, tháng hoặc phòng ban một dòng; hàng cuối là tổng. */
export function PayrollSummaryTable({
  rows,
  groupBy,
  loading,
}: PayrollSummaryTableProps) {
  const p = usePayrollText();
  // Không được xem chi phí chịu thì bỏ hẳn cột, không hiện số 0
  const hideBorne = rows.some((row) => row.costBorne === null);
  const columns = React.useMemo<V2Column<PayrollSummaryRow>[]>(() => {
    const number = (value: number | null) => (
      <V2Text
        as="span"
        variant="body-sm"
        color="inherit"
        className="tabular-nums"
      >
        {payMoney(value ?? 0)}
      </V2Text>
    );
    return [
      {
        key: "label",
        label: p(`summary.groups.${groupBy}`),
        size: 220,
        mobileSlot: "title",
        cell: ({ label }) =>
          groupBy === "MONTH"
            ? monthLabel(label)
            : label || p("summary.noDepartment"),
      },
      {
        key: "runs",
        label: p("summary.runs"),
        size: 130,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        cell: (row) => number(row.runs),
      },
      {
        // Một người có mặt ở nhiều dòng nên cột này không cộng
        key: "employees",
        label: p("fields.employees"),
        size: 120,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        cell: (row) => number(row.employees),
      },
      ...MONEY.filter(([key]) => key !== "costBorne" || !hideBorne).map(
        ([key, label]): V2Column<PayrollSummaryRow> => ({
          key,
          label: p(label),
          size: 180,
          align: TableColumnAlign.RIGHT,
          mobileSlot: "meta",
          accessor: (row) => row[key] ?? 0,
          summary: { variant: "amount", accessor: (row) => row[key] ?? 0 },
          cell: (row) => number(row[key]),
        }),
      ),
    ];
  }, [p, groupBy, hideBorne]);
  return (
    <V2StandardTable<PayrollSummaryRow>
      tableId="payroll-summary"
      mode="client"
      columns={columns}
      items={rows}
      loading={loading}
      getRowKey={(row) => row.key || "none"}
      hideToolbar
      hidePagination
      enableColumnVisibility={false}
      emptyLabel={p("summary.empty")}
    />
  );
}
