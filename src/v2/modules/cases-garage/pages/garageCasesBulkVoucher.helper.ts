import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import {
  GarageCashflowDrawerMode,
  type GarageCashflowDrawerState,
  type GarageCashflowSplitPreset,
} from "@/v2/modules/cashflow-vouchers-garage";

export type GarageCasesVoucherType = "RECEIPT" | "PAYMENT";

/**
 * Số tiền điền sẵn của một phiếu DV. Thu: phần khách còn nợ (không có thì còn phải thu cả phiếu).
 * Chi: còn phải trả. `null` khi phiếu chưa có số liệu (chưa hoàn thành, chưa ghi nhận chi phí).
 */
export function garageCaseVoucherAmount(
  type: GarageCasesVoucherType,
  row: GarageCaseListItem,
): number | null {
  if (type === "PAYMENT") return row.remainingPayable;
  const customer = row.customerOutstandingAmount ?? null;
  return customer != null && customer > 0 ? customer : row.outstandingAmount;
}

/** Dòng phiếu DV thành phiếu DV chọn sẵn của drawer thu chi (khớp `pick()` của drawer). */
function toSplitPreset(
  type: GarageCasesVoucherType,
  row: GarageCaseListItem,
  amount: number | null,
): GarageCashflowSplitPreset {
  return {
    option: {
      id: row.id,
      caseCode: row.caseCode,
      status: row.status,
      statusName: row.statusName,
      licensePlate: row.licensePlate,
      customerCode: row.customerCode ?? null,
      customerName: row.customerName,
      revenue: row.totalAmountWithTax,
      receivableBalance: type === "RECEIPT" ? row.outstandingAmount : null,
      cost: row.cost,
      payableAmount: row.payableAmount,
      remainingPayable: row.remainingPayable,
      customerReceivable: row.customerReceivableAmount,
      insurerReceivable: row.insurerReceivableAmount,
    },
    amount,
  };
}

export interface GarageCasesBulkVoucherResult {
  /** `null` khi không còn phiếu nào để lập phiếu. */
  state: GarageCashflowDrawerState | null;
  /** Mã các phiếu bị bỏ vì đã hết nợ. */
  skippedCodes: string[];
}

/**
 * Drawer phiếu thu/chi tạo từ nhiều phiếu DV đã chọn: mỗi phiếu một dòng cấn trừ, số tiền phiếu là
 * tổng các dòng. Phiếu đã hết nợ (số còn lại ≤ 0) bị bỏ; phiếu chưa có số liệu vẫn giữ, số tiền trống.
 */
export function buildGarageCasesBulkVoucher(
  type: GarageCasesVoucherType,
  rows: GarageCaseListItem[],
): GarageCasesBulkVoucherResult {
  const skippedCodes: string[] = [];
  const cases: GarageCashflowSplitPreset[] = [];
  for (const row of rows) {
    const amount = garageCaseVoucherAmount(type, row);
    if (amount != null && amount <= 0) skippedCodes.push(row.caseCode);
    else cases.push(toSplitPreset(type, row, amount));
  }
  if (cases.length === 0) return { state: null, skippedCodes };
  const known = cases.filter((c) => c.amount != null);
  const total = known.length
    ? known.reduce((sum, c) => sum + (c.amount ?? 0), 0)
    : null;
  return {
    state: {
      mode: GarageCashflowDrawerMode.CREATE,
      voucherType: type,
      preset: { cases, amount: total },
    },
    skippedCodes,
  };
}
