import {
  b03CodeOf,
  purposesForDirection,
  type CashflowDirection,
} from "@/v2/core/cashflow-vouchers";
import { accountOptions } from "@/v2/shared/utils/v2AccountLabel";
import type { PurposeAccount } from "../../domain/purposeAccount.type";

export interface CashflowPurposeOption {
  value: string;
  label: string;
  description?: string;
}

/**
 * Mục đích chọn được theo chiều thu / chi, tài khoản đứng trước và xếp theo tài khoản, kèm mã chỉ tiêu B03 ở phần mô
 * tả. Chưa tải được tài khoản thì giữ thứ tự gốc.
 * Chưa rõ chiều thì hiện tất cả và không gắn mã.
 */
export function purposeOptionsFor(
  direction: CashflowDirection | null | undefined,
  t: (key: string) => string,
  accounts?: readonly PurposeAccount[],
): CashflowPurposeOption[] {
  const options = purposesForDirection(direction).map((value) => {
    const code = direction ? b03CodeOf(value, direction) : null;
    return {
      value,
      name: t(`v2.cashflowVouchers.purpose.${value}`),
      account: accounts?.find(
        (a) => a.purpose === value && a.direction === direction,
      )?.accountCode,
      description: code
        ? `${t("v2.cashflowVouchers.b03Code")} ${code}`
        : undefined,
    };
  });
  return accountOptions(
    options,
    direction && accounts
      ? t("v2.cashflowManagement.purposeUndeclared")
      : undefined,
  ).map(({ value, label, description }) => ({ value, label, description }));
}
