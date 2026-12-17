import {
  GarageCashflowDrawerMode,
  type GarageCashflowDrawerState,
} from "@/v2/modules/cashflow-vouchers-garage";
import type { DebtGroupCaseRow, DebtGroupRow } from "@/v2/core/debts";

export type DebtVoucherType = "RECEIPT" | "PAYMENT";

/** Drawer phiếu thu chi mở từ dòng xe (menu chuột phải): biển số điền sẵn, chưa chọn phiếu DV. */
export function voucherDrawerStateFromGroup(
  type: DebtVoucherType,
  row: DebtGroupRow,
): GarageCashflowDrawerState {
  const plate = row.groupBy === "vehicle" ? row.licensePlates[0] : undefined;
  return {
    mode: GarageCashflowDrawerMode.CREATE,
    voucherType: type,
    preset: plate ? { licensePlate: plate } : undefined,
  };
}

/**
 * Drawer phiếu thu chi mở từ dòng phiếu DV: phiếu DV chọn sẵn, số tiền là còn nợ.
 * Thu: phần khách còn nợ (không có thì cả phiếu). Chi: còn phải trả của phiếu.
 * `null` khi phiếu không gắn vụ việc hoặc đã hết nợ.
 */
export function voucherDrawerStateFromCase(
  type: DebtVoucherType,
  row: DebtGroupCaseRow,
): GarageCashflowDrawerState | null {
  if (!row.caseId || row.balanceAmount <= 0) return null;
  const outstanding =
    type === "RECEIPT" && row.customerBalance > 0
      ? row.customerBalance
      : row.balanceAmount;
  const plate = row.licensePlate || null;
  return {
    mode: GarageCashflowDrawerMode.CREATE,
    voucherType: type,
    preset: {
      licensePlate: plate ?? undefined,
      case: {
        id: row.caseId,
        caseCode: row.caseCode,
        licensePlate: plate,
        customerName: row.customerName || null,
        // Chỉ phiếu thu có số dư phải thu; phiếu chi để trống (khớp `pick()` của drawer).
        receivableBalance: type === "RECEIPT" ? row.balanceAmount : null,
        // Ô tóm tắt của phiếu DV trong drawer: phải thu KH/BH (thu) hoặc phải trả, còn trả (chi).
        ...(type === "RECEIPT"
          ? {
              revenue: row.totalAmount,
              customerReceivable: row.customerTotal,
              insurerReceivable: row.insurerTotal,
            }
          : {
              payableAmount: row.totalAmount,
              remainingPayable: row.balanceAmount,
            }),
      },
      amount: outstanding,
    },
  };
}
