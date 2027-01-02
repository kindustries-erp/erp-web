import * as React from "react";
import { formatDays } from "@/v2/core/attendance";
import { EmployeeLink } from "@/v2/core/employees";
import { V2Badge, V2Text, V2Tooltip } from "@/v2/shared/components/atoms";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { payMoney } from "../../../domain/payroll.rules";
import type { PayrollLine } from "../../../domain/payroll.types";
import { SLIP_VARIANT } from "../../../domain/settlement.rules";
import type { PayrollSlip } from "../../../domain/settlement.types";
import { useOpenDetail } from "../../../hooks/useOpenDetail";
import { usePayrollText } from "../../../hooks/usePayrollText";

const MONEY: readonly [string, (line: PayrollLine) => number][] = [
  ["salary", (l) => l.result.salary],
  ["overtimePay", (l) => l.result.overtimePay],
  ["allowanceTotal", (l) => l.result.allowanceTotal],
  ["itemIncome", (l) => l.result.itemIncome],
  ["gross", (l) => l.result.gross],
  ["insurance", (l) => l.result.insurance.employeeTotal],
  ["tax", (l) => l.result.tax],
  ["deductions", (l) => l.result.deductions],
  ["net", (l) => l.result.net],
  ["employerCost", (l) => l.result.employerCost],
];

export interface PayrollLineTableProps {
  lines: PayrollLine[];
  slips?: PayrollSlip[];
  loading?: boolean;
  onOpen: (line: PayrollLine) => void;
}

/** Bảng lương: mỗi người một dòng, bấm dòng mở phiếu lương. */
export function PayrollLineTable({
  lines,
  slips,
  loading,
  onOpen,
}: PayrollLineTableProps) {
  const p = usePayrollText();
  const detail = useOpenDetail(onOpen);
  const slipOf = React.useMemo(
    () => new Map(slips?.map((s) => [s.employeeId, s])),
    [slips],
  );
  const columns = React.useMemo<V2Column<PayrollLine>[]>(
    () => [
      {
        key: "employee",
        label: p("fields.employee"),
        size: 230,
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
        key: "warnings",
        label: p("fields.warnings"),
        size: 110,
        mobileSlot: "badge",
        accessor: (row) => row.result.warnings.length,
        cell: ({ result: { warnings } }) =>
          warnings.length ? (
            <V2Tooltip
              content={warnings.map((w) => p(`warnings.${w}`)).join(". ")}
            >
              <V2Badge
                size="sm"
                variant={
                  warnings.includes("NEGATIVE_NET") ? "destructive" : "warning"
                }
              >
                {p("sheet.warningCount", { count: warnings.length })}
              </V2Badge>
            </V2Tooltip>
          ) : (
            "—"
          ),
      },
      {
        key: "slip",
        label: p("slip.status"),
        size: 150,
        mobileSlot: "badge",
        accessor: (row) => slipOf.get(row.employeeId)?.status ?? "",
        cell: (row) => {
          const slip = slipOf.get(row.employeeId);
          if (!slip) return p("slipStatus.NONE");
          const stale = slip.stale && slip.status !== "DISPUTED";
          return (
            <V2Badge
              size="sm"
              variant={stale ? "warning" : SLIP_VARIANT[slip.status]}
            >
              {p(stale ? "slipStatus.STALE" : `slipStatus.${slip.status}`)}
            </V2Badge>
          );
        },
      },
      {
        key: "work",
        label: p("fields.work"),
        size: 120,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        accessor: (row) => row.attendance.work,
        cell: (row) => formatDays(row.attendance.work),
      },
      ...MONEY.map<V2Column<PayrollLine>>(([key, valueOf]) => ({
        key,
        label: p(`fields.${key}`),
        size: 170,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        accessor: valueOf,
        summary: {
          variant: "amount",
          accessor: valueOf,
        },
        cell: (row) => (
          <V2Text
            as="span"
            variant="body-sm"
            color={valueOf(row) < 0 ? "destructive" : "inherit"}
            className={
              key === "net" ? "font-medium tabular-nums" : "tabular-nums"
            }
          >
            {payMoney(valueOf(row))}
          </V2Text>
        ),
      })),
    ],
    [p, slipOf],
  );
  return (
    <V2StandardTable<PayrollLine>
      tableId="payroll-lines"
      mode="client"
      columns={columns}
      items={lines}
      loading={loading}
      getRowKey={(row) => row.employeeId}
      {...detail}
      emptyLabel={p("sheet.empty")}
    />
  );
}
