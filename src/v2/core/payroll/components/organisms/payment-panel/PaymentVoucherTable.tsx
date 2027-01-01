import * as React from "react";
import { V2Badge, V2Button } from "@/v2/shared/components/atoms";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { payMoney } from "../../../domain/payroll.rules";
import { viDate, voucherLeft } from "../../../domain/settlement.rules";
import type { PayVoucher } from "../../../domain/settlement.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const MONEY: readonly [string, (row: PayVoucher) => number][] = [
  ["voucherAmount", (v) => v.amount],
  ["voucherLeft", voucherLeft],
];

export interface PaymentVoucherTableProps {
  vouchers: PayVoucher[];
  loading: boolean;
  canUpdate: boolean;
  onMatch: (voucher: PayVoucher) => void;
}

/** Phiếu chi trên sao kê, sổ quỹ kèm gợi ý người nhận. */
export function PaymentVoucherTable({
  vouchers,
  loading,
  canUpdate,
  onMatch,
}: PaymentVoucherTableProps) {
  const p = usePayrollText();
  const columns = React.useMemo<V2Column<PayVoucher>[]>(
    () => [
      {
        key: "code",
        label: p("pay.voucher"),
        size: 170,
        mobileSlot: "title",
        cell: (row) => row.code,
      },
      {
        key: "date",
        label: p("pay.date"),
        size: 120,
        mobileSlot: "meta",
        cell: (row) => viDate(row.date),
      },
      {
        key: "source",
        label: p("pay.source"),
        size: 130,
        mobileSlot: "meta",
        cell: (row) => p(`pay.sources.${row.source}`),
      },
      {
        key: "description",
        label: p("pay.description"),
        size: 320,
        mobileSlot: "meta",
        cell: (row) => row.description ?? "—",
      },
      ...MONEY.map<V2Column<PayVoucher>>(([key, valueOf]) => ({
        key,
        label: p(`pay.${key}`),
        size: 160,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        accessor: valueOf,
        summary: { variant: "amount", accessor: valueOf },
        cell: (row) => payMoney(valueOf(row)),
      })),
      {
        key: "suggestion",
        label: p("pay.suggestion"),
        size: 210,
        mobileSlot: "badge",
        accessor: (row) => row.suggestion?.reason ?? "",
        cell: (row) =>
          voucherLeft(row) <= 0 ? (
            <V2Badge size="sm" variant="success">
              {p("pay.done")}
            </V2Badge>
          ) : row.suggestion ? (
            <V2Badge size="sm" variant="warning">
              {p(`pay.suggest.${row.suggestion.reason}`)}
            </V2Badge>
          ) : (
            "—"
          ),
      },
      ...(canUpdate
        ? [
            {
              key: "action",
              label: p("fields.action"),
              size: 130,
              mobileSlot: "meta" as const,
              cell: (row: PayVoucher) =>
                voucherLeft(row) > 0 ? (
                  <V2Button
                    size="sm"
                    variant="outline"
                    onClick={() => onMatch(row)}
                  >
                    {p("pay.match")}
                  </V2Button>
                ) : null,
            },
          ]
        : []),
    ],
    [p, canUpdate, onMatch],
  );
  return (
    <V2StandardTable<PayVoucher>
      tableId="payroll-payment-vouchers"
      mode="client"
      columns={columns}
      items={vouchers}
      loading={loading}
      getRowKey={(row) => row.id}
      emptyLabel={p("pay.noVoucher")}
    />
  );
}
