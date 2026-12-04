import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import {
  buildGarageCashflowPrintData,
  type GarageCashflowPrintData,
} from "@/shared/components/print-templates/garage-cashflow-print-template";

/** Phiếu V2 → dữ liệu mẫu in phiếu thu chi (dùng chung mẫu V1, chưa có QR). */
export const toGarageCashflowPrintData = (
  record: CashflowVoucherRecord,
): GarageCashflowPrintData =>
  buildGarageCashflowPrintData({
    voucherCode: record.voucherCode,
    voucherType: record.voucherType,
    transDate: record.transDate,
    amount: record.amount,
    partnerName: record.partnerName,
    licensePlate: record.licensePlate,
    paymentContent: record.paymentContent,
    note: record.note,
  });
