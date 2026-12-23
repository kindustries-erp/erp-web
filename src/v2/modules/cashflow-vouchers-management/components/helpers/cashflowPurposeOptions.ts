import {
  b03CodeOf,
  purposesForDirection,
  type CashflowDirection,
} from "@/v2/core/cashflow-vouchers";

export interface CashflowPurposeOption {
  value: string;
  label: string;
  description?: string;
}

/**
 * Mục đích chọn được theo chiều thu / chi, kèm mã chỉ tiêu B03 ở phần mô tả.
 * Chưa rõ chiều thì hiện tất cả và không gắn mã.
 */
export function purposeOptionsFor(
  direction: CashflowDirection | null | undefined,
  t: (key: string) => string,
): CashflowPurposeOption[] {
  return purposesForDirection(direction).map((value) => {
    const code = direction ? b03CodeOf(value, direction) : null;
    return {
      value,
      label: t(`v2.cashflowVouchers.purpose.${value}`),
      description: code
        ? `${t("v2.cashflowVouchers.b03Code")} ${code}`
        : undefined,
    };
  });
}
