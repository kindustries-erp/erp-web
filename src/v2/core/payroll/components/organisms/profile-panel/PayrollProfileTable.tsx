import * as React from "react";
import { monthLabel } from "@/v2/core/attendance";
import { EmployeeLink } from "@/v2/core/employees";
import { V2Badge, V2Text } from "@/v2/shared/components/atoms";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  allowanceTotal,
  payMoney,
  payPercent,
} from "../../../domain/payroll.rules";
import type {
  PayrollProfile,
  PayrollProfileRow,
} from "../../../domain/payroll.types";
import { useOpenDetail } from "../../../hooks/useOpenDetail";
import { usePayrollText } from "../../../hooks/usePayrollText";

export interface PayrollProfileTableProps {
  rows: PayrollProfileRow[];
  loading: boolean;
  branchName: (id: string) => string;
  onOpen: (row: PayrollProfileRow) => void;
}

/** Nhân viên của chi nhánh và hồ sơ lương đang áp dụng trong tháng. */
export function PayrollProfileTable({
  rows,
  loading,
  branchName,
  onOpen,
}: PayrollProfileTableProps) {
  const p = usePayrollText();
  const detail = useOpenDetail(onOpen, (row) => !row.paidBy);
  const columns = React.useMemo<V2Column<PayrollProfileRow>[]>(() => {
    const col = (
      key: string,
      size: number,
      textOf: (profile: PayrollProfile) => string,
      accessor: (profile: PayrollProfile) => string | number = textOf,
      money = false,
    ): V2Column<PayrollProfileRow> => ({
      key,
      label: p(`fields.${key}`),
      size,
      mobileSlot: "meta",
      ...(money && { align: TableColumnAlign.RIGHT }),
      accessor: (row) => (row.profile ? accessor(row.profile) : null),
      cell: (row) => (
        <V2Text
          as="span"
          variant="body-sm"
          color="inherit"
          className={money ? "tabular-nums" : undefined}
        >
          {row.profile ? textOf(row.profile) : "—"}
        </V2Text>
      ),
    });
    const money = (key: string, valueOf: (q: PayrollProfile) => number) =>
      col(key, 145, (q) => payMoney(valueOf(q)), valueOf, true);
    return [
      {
        key: "employee",
        label: p("fields.employee"),
        size: 240,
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
        key: "status",
        label: p("fields.status"),
        size: 190,
        mobileSlot: "badge",
        accessor: (row) => row.paidBy ?? row.profile?.effectiveFrom ?? "",
        cell: (row) =>
          row.paidBy ? (
            <V2Badge size="sm" variant="secondary">
              {p("profile.paidBy", { branch: row.paidBy })}
            </V2Badge>
          ) : row.profile ? (
            `${p("fields.effectiveFrom")} ${monthLabel(row.profile.effectiveFrom)}`
          ) : (
            <V2Badge size="sm" variant="warning">
              {p("profile.none")}
            </V2Badge>
          ),
      },
      {
        key: "employmentType",
        label: p("fields.employmentType"),
        size: 120,
        mobileSlot: "meta",
        accessor: (row) => row.employmentType,
        cell: (row) =>
          row.employmentType ? p(`employment.${row.employmentType}`) : "—",
      },
      money("baseSalary", (q) => q.baseSalary),
      money("insuranceSalary", (q) => (q.insured ? q.insuranceSalary : 0)),
      money("allowanceTotal", allowanceTotal),
      col(
        "dependents",
        170,
        (q) => String(q.dependents),
        (q) => q.dependents,
        true,
      ),
      col("taxMethod", 150, (q) => p(`tax.${q.taxMethod}`)),
      col("costSplits", 260, (q) =>
        q.costSplits.length
          ? q.costSplits
              .map((s) => `${branchName(s.branchId)} ${payPercent(s.percent)}`)
              .join(", ")
          : p("profile.ownCost"),
      ),
    ];
  }, [p, branchName]);
  return (
    <V2StandardTable<PayrollProfileRow>
      tableId="payroll-profiles"
      mode="client"
      columns={columns}
      items={rows}
      loading={loading}
      getRowKey={(row) => row.employeeId}
      {...detail}
      emptyLabel={p("profile.empty")}
    />
  );
}
