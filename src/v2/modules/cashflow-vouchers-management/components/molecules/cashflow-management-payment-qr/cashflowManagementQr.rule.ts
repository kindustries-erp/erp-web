import {
  isCashflowAccountNumberInvalid,
  type CashflowVoucherQrFields,
} from "@/v2/core/cashflow-vouchers";
import { resolveBankBin } from "@/v2/core/transfer-qr-core";

/** Tài khoản nhận tiền: tài khoản công ty (tiền vào) hoặc tài khoản đối ứng (tiền ra). */
export interface CashflowReceiver {
  /** Mã, tên hoặc chuỗi ngân hàng ghi trên sao kê. */
  bank: string | null;
  accountNumber: string | null;
  accountName: string | null;
  companyAccountId?: string | null;
}

/** Lý do chưa dựng được mã QR. */
export enum CashflowQrGap {
  COMPANY_ACCOUNT = "companyAccount",
  RECEIVER = "receiver",
  BANK = "bank",
  ACCOUNT = "account",
  UNKNOWN_BANK = "unknownBank",
  INVALID_ACCOUNT = "invalidAccount",
}

type FindBank = (
  key?: string | null,
) => { bin: string; code: string } | undefined;

/**
 * Đổi dữ liệu dòng tiền sang thông tin QR. Thiếu số tài khoản hoặc không nhận ra ngân hàng thì
 * trả lý do, không đoán.
 */
export function resolveCashflowReceiverQr(
  direction: "IN" | "OUT",
  receiver: CashflowReceiver | null,
  findBank: FindBank,
): { value: CashflowVoucherQrFields; gap: CashflowQrGap | null } {
  const none = (gap: CashflowQrGap) => ({ value: {}, gap });
  const bankText = receiver?.bank?.trim() ?? "";
  const accountNumber = receiver?.accountNumber?.trim() ?? "";
  if (direction === "IN" && (!bankText || !accountNumber))
    return none(CashflowQrGap.COMPANY_ACCOUNT);
  if (!bankText && !accountNumber) return none(CashflowQrGap.RECEIVER);
  if (!accountNumber) return none(CashflowQrGap.ACCOUNT);
  if (!bankText) return none(CashflowQrGap.BANK);
  if (isCashflowAccountNumberInvalid(accountNumber))
    return none(CashflowQrGap.INVALID_ACCOUNT);
  const bank = findBank(bankText) ?? resolveBankBin({ bankName: bankText });
  if (!bank) return none(CashflowQrGap.UNKNOWN_BANK);
  return {
    value: {
      qrCompanyAccountId: receiver?.companyAccountId ?? null,
      qrBankBin: bank.bin,
      qrBankCode: bank.code,
      qrAccountNumber: accountNumber,
      qrAccountName: receiver?.accountName?.trim() || null,
    },
    gap: null,
  };
}
