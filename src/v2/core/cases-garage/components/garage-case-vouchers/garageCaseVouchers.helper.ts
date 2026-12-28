import type { V2BadgeVariantType } from "@/v2/shared/components/atoms/v2-badge";
import type {
  GarageCaseVoucherItem,
  GarageCaseVoucherTotals,
} from "./garageCaseVouchers.type";

export const GARAGE_VOUCHER_STATUSES = [
  "EXPECTED",
  "PENDING",
  "APPROVED",
  "PAID",
  "CANCELLED",
] as const;

const STATUS_BADGE: Record<string, V2BadgeVariantType> = {
  EXPECTED: "outline",
  PENDING: "warning",
  APPROVED: "secondary",
  PAID: "success",
  CANCELLED: "destructive",
};

export const garageVoucherStatusBadge = (status: string): V2BadgeVariantType =>
  STATUS_BADGE[status] ?? "outline";

export const isKnownGarageVoucherStatus = (status: string) =>
  (GARAGE_VOUCHER_STATUSES as readonly string[]).includes(status);

const numberOf = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

/** Tiền của phiếu dịch vụ đang xem trong một phiếu thu chi, tách phần Khác. */
export const garageCaseVoucherMoney = (item: GarageCaseVoucherItem) => {
  const other = numberOf(item.caseShare?.otherAmount);
  const main = numberOf(item.caseShare ? item.caseShare.amount : item.amount);
  return { main, other, total: main + other };
};

/** Cộng tiền theo loại; PAID là đã thu chi (phần Khác để riêng), các trạng thái khác (trừ hủy) là đang chờ. */
export function summarizeGarageCaseVouchers(
  items: GarageCaseVoucherItem[],
): GarageCaseVoucherTotals {
  const totals: GarageCaseVoucherTotals = {
    receiptPaid: 0,
    paymentPaid: 0,
    receiptPending: 0,
    paymentPending: 0,
    receiptOther: 0,
    paymentOther: 0,
  };
  for (const item of items) {
    if (item.status === "CANCELLED") continue;
    const { main, other, total } = garageCaseVoucherMoney(item);
    const side = item.voucherType === "PAYMENT" ? "payment" : "receipt";
    if (item.status === "PAID") {
      totals[`${side}Paid`] += main;
      totals[`${side}Other`] += other;
    } else totals[`${side}Pending`] += total;
  }
  return totals;
}

/** Mới nhất lên đầu; cùng ngày thì theo mã giảm dần. */
export const sortGarageCaseVouchers = (items: GarageCaseVoucherItem[]) =>
  [...items].sort(
    (a, b) =>
      b.transDate.localeCompare(a.transDate) ||
      b.voucherCode.localeCompare(a.voucherCode),
  );
