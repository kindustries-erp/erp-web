import * as React from "react";
import { EmployeeLink } from "@/v2/core/employees";
import { V2Badge } from "@/v2/shared/components/atoms";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { payMoney } from "../../../domain/payroll.rules";
import type { PaymentLine } from "../../../domain/settlement.types";
import { useOpenDetail } from "../../../hooks/useOpenDetail";
import { usePayrollText } from "../../../hooks/usePayrollText";

const MONEY = ["net", "paid", "remaining"] as const;

export interface PaymentLineTableProps {
  lines: PaymentLine[];
  loading: boolean;
  onOpen: (line: PaymentLine) => void;
}

/** Mỗi người: phải trả, đã trả, còn thiếu; bấm dòng xem các phiếu chi đã khớp. */
export function PaymentLineTable({
  lines,
  loading,
  onOpen,
}: PaymentLineTableProps) {
  const p = usePayrollText();
  const detail = useOpenDetail(onOpen);
  const columns = React.useMemo<V2Column<PaymentLine>[]>(
    () => [
      {
        key: "employee",
        label: p("fields.employee"),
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
        key: "state",
        label: p("fields.status"),
        size: 140,
        mobileSlot: "badge",
        accessor: (row) => row.remaining,
        cell: (row) => {
          const key =
            row.remaining <= 0 ? "FULL" : row.paid > 0 ? "PART" : "NONE";
          return (
            <V2Badge
              size="sm"
              variant={
                key === "FULL"
                  ? "success"
                  : key === "PART"
                    ? "warning"
                    : "outline"
              }
            >
              {p(`pay.state.${key}`)}
            </V2Badge>
          );
        },
      },
      ...MONEY.map<V2Column<PaymentLine>>((key) => ({
        key,
        label: p(key === "net" ? "fields.net" : `pay.${key}`),
        size: 170,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        accessor: (row) => row[key],
        summary: { variant: "amount", accessor: (row) => row[key] },
        cell: (row) => payMoney(row[key]),
      })),
      {
        key: "vouchers",
        label: p("pay.vouchers"),
        size: 260,
        mobileSlot: "meta",
        accessor: (row) => row.matches.map((m) => m.voucherCode).join(" "),
        cell: (row) =>
          row.matches
            .map((m) => m.voucherCode ?? p("pay.lostVoucher"))
            .join(", ") || "—",
      },
    ],
    [p],
  );
  return (
    <V2StandardTable<PaymentLine>
      tableId="payroll-payment-lines"
      mode="client"
      columns={columns}
      items={lines}
      loading={loading}
      getRowKey={(row) => row.lineId}
      {...detail}
      enableColumnVisibility={false}
      emptyLabel={p("sheet.empty")}
    />
  );
}
