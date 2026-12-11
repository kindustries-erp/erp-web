import { V2Text, type V2Column } from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { cashflowSignedAmount } from "../../../domain/rules/cashflowStatus.rule";
import {
  CashflowVoucherStatus,
  type CashflowVoucherRecord,
} from "../../../domain/types/cashflowVoucher.types";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.cashflowVouchers.${key}`;

/** Số có dấu: `+1.500.000 đ` cho thu, `−1.500.000 đ` cho chi (dấu trừ Unicode cho dễ đọc). */
export const formatSignedAmount = (value: number): string =>
  `${value < 0 ? "−" : "+"}${formatAmount(Math.abs(value))}`;

/** Dòng chỉ cần số tiền, loại phiếu và trạng thái. */
export type CashflowAmountRow = Pick<
  CashflowVoucherRecord,
  "amount" | "voucherType" | "status"
>;

/**
 * Một cột Số tiền có dấu (thu dương xanh, chi âm đỏ, phiếu hủy nhạt).
 * Dòng tổng lấy `summaries.signedAmount` của API: thu − chi, không tính phiếu hủy.
 * Dùng chung cho phiếu thu chi garage và sao kê / sổ quỹ.
 */
export const buildCashflowAmountColumns = <T extends CashflowAmountRow>(
  t: Translate,
): V2Column<T>[] => [
  {
    key: "signedAmount",
    ...headerFilter.amount(t(k("fields.amount"), "Số tiền")),
    size: 150,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    accessor: (row) => cashflowSignedAmount(row),
    summary: {
      variant: "amount",
      metricTitle: t(k("fields.netTotal"), "Thu − Chi (không tính phiếu hủy)"),
    },
    cell: (row) => {
      const cancelled = row.status === CashflowVoucherStatus.CANCELLED;
      const isPayment = row.voucherType === "PAYMENT";
      return (
        <V2Text
          as="span"
          weight="semibold"
          color={cancelled ? "muted" : isPayment ? "destructive" : "success"}
          className={cancelled ? "line-through" : undefined}
        >
          {formatSignedAmount(cashflowSignedAmount(row))}
        </V2Text>
      );
    },
  },
];
