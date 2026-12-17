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

/** Cộng tiền theo loại; PAID là đã thu chi, các trạng thái khác (trừ hủy) là đang chờ. */
export function summarizeGarageCaseVouchers(
  items: GarageCaseVoucherItem[],
): GarageCaseVoucherTotals {
  const totals: GarageCaseVoucherTotals = {
    receiptPaid: 0,
    paymentPaid: 0,
    receiptPending: 0,
    paymentPending: 0,
  };
  for (const item of items) {
    if (item.status === "CANCELLED") continue;
    const amount = Number(item.amount);
    if (!Number.isFinite(amount)) continue;
    const side = item.voucherType === "PAYMENT" ? "payment" : "receipt";
    const bucket = item.status === "PAID" ? "Paid" : "Pending";
    totals[`${side}${bucket}`] += amount;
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
