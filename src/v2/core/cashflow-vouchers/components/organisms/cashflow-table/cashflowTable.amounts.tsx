import { V2Text, type V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { CashflowVoucherRecord } from "../../../domain/types/cashflowVoucher.types";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.cashflowVouchers.${key}`;

const amountColumn = (
  t: Translate,
  key: "receiptAmount" | "paymentAmount",
  type: CashflowVoucherRecord["voucherType"],
  label: string,
  totalTitle: string,
): V2Column<CashflowVoucherRecord> => ({
  key,
  label,
  size: 140,
  align: TableColumnAlign.RIGHT,
  mobileSlot: type === "RECEIPT" ? "meta" : "hidden",
  summary: { variant: "amount", metricTitle: totalTitle },
  cell: (row) =>
    row.voucherType === type ? (
      <V2Text
        as="span"
        weight="semibold"
        color={type === "RECEIPT" ? "success" : "destructive"}
      >
        {formatAmount(row.amount)}
      </V2Text>
    ) : (
      <V2Text as="span" color="muted">
        —
      </V2Text>
    ),
});

/** Cột Thu và Chi tách riêng; dòng tổng lấy `summaries.receiptAmount` / `paymentAmount` của API (không tính phiếu hủy). */
export const buildCashflowAmountColumns = (
  t: Translate,
): V2Column<CashflowVoucherRecord>[] => [
  amountColumn(
    t,
    "receiptAmount",
    "RECEIPT",
    t(k("fields.receipt"), "Thu"),
    t(k("fields.receiptTotal"), "Tổng thu (không tính phiếu hủy)"),
  ),
  amountColumn(
    t,
    "paymentAmount",
    "PAYMENT",
    t(k("fields.payment"), "Chi"),
    t(k("fields.paymentTotal"), "Tổng chi (không tính phiếu hủy)"),
  ),
];
