import type { V2BadgeVariantType } from "@/v2/shared/components/atoms/v2-badge";
import {
  CashflowVoucherStatus,
  type CashflowVoucherRecord,
} from "../types/cashflowVoucher.types";

const S = CashflowVoucherStatus;

/** Khóa nhãn trạng thái theo loại phiếu (Dự thu / Dự chi, Đã thu / Đã chi). */
export function cashflowStatusLabelKey(
  status: string,
  voucherType: CashflowVoucherRecord["voucherType"],
): string {
  const side = voucherType === "PAYMENT" ? "PAYMENT" : "RECEIPT";
  if (status === S.EXPECTED || status === S.PAID) return `${status}_${side}`;
  return status;
}

/** Loại hiển thị 4 giá trị, khớp cột tính `cashflowKind` của API. */
export enum CashflowKind {
  RECEIPT = "RECEIPT",
  PAYMENT = "PAYMENT",
  EXPECTED_RECEIPT = "EXPECTED_RECEIPT",
  EXPECTED_PAYMENT = "EXPECTED_PAYMENT",
}

/** Thu / Chi / Dự thu / Dự chi: dự = phiếu đang ở trạng thái EXPECTED. */
export function cashflowKind(
  row: Pick<CashflowVoucherRecord, "status" | "voucherType">,
): CashflowKind {
  const side = row.voucherType === "PAYMENT" ? "PAYMENT" : "RECEIPT";
  return (
    row.status === S.EXPECTED ? `EXPECTED_${side}` : side
  ) as CashflowKind;
}

/** Số tiền có dấu: thu dương, chi âm (khớp cột `signedAmount` của API). */
export const cashflowSignedAmount = (
  row: Pick<CashflowVoucherRecord, "amount" | "voucherType">,
): number => (row.voucherType === "PAYMENT" ? -row.amount : row.amount);

const BADGE: Record<string, V2BadgeVariantType> = {
  [S.EXPECTED]: "outline",
  [S.PENDING]: "warning",
  [S.APPROVED]: "secondary",
  [S.PAID]: "success",
  [S.CANCELLED]: "destructive",
};

export const cashflowStatusBadge = (status: string): V2BadgeVariantType =>
  BADGE[status] ?? "outline";

/** Luồng trạng thái (khớp `CASHFLOW_VOUCHER_TRANSITIONS` của API). Hủy đi qua lệnh riêng. */
export function cashflowVoucherCommands(status: string) {
  const active = status !== S.CANCELLED;
  return {
    canEdit: active,
    canApprove: status === S.EXPECTED || status === S.PENDING,
    canMarkPaid: active && status !== S.PAID,
    canCancel: active,
  };
}

export enum CashflowOverdueBucket {
  NOT_DUE = "NOT_DUE",
  D1_30 = "D1_30",
  D31_90 = "D31_90",
  D90_PLUS = "D90_PLUS",
}

const pad = (n: number) => String(n).padStart(2, "0");
const DAY_MS = 86_400_000;

/** Ngày quá hạn của phiếu dự thu/chi tính theo ngày lịch (không lệch múi giờ); `null` nếu không áp dụng. */
export function cashflowOverdueDays(
  row: Pick<CashflowVoucherRecord, "status" | "transDate">,
  today: Date = new Date(),
): number | null {
  if (row.status !== S.EXPECTED || !row.transDate) return null;
  const todayKey = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const diff =
    (Date.parse(`${todayKey}T00:00:00Z`) -
      Date.parse(`${row.transDate.slice(0, 10)}T00:00:00Z`)) /
    DAY_MS;
  return Math.round(diff);
}

export function cashflowOverdueBucket(
  days: number | null,
): CashflowOverdueBucket | null {
  if (days === null) return null;
  if (days <= 0) return CashflowOverdueBucket.NOT_DUE;
  if (days <= 30) return CashflowOverdueBucket.D1_30;
  if (days <= 90) return CashflowOverdueBucket.D31_90;
  return CashflowOverdueBucket.D90_PLUS;
}

/** Tổng đang trừ: chỉ dòng chưa bị đảo và không phải dòng đảo. */
export const activeAllocationTotal = (
  rows: { amount: number; reversedAt: string | null }[],
) => rows.filter((r) => !r.reversedAt).reduce((s, r) => s + r.amount, 0);
