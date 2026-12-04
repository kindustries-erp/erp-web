import type { V2ComboboxOption } from "@/v2/shared/components";
import type {
  CashflowPartnerSuggestion,
  CashflowVoucherQrFields,
  CashflowVoucherType,
} from "../types/cashflowVoucher.types";

/** Dòng phụ của gợi ý: "VCB - 0123456789 - NGUYEN VAN A"; đối tượng chỉ có tên thì `undefined`. */
export const formatCashflowPartnerHint = (
  partner: CashflowPartnerSuggestion,
): string | undefined => {
  if (!partner.accountNumber) return undefined;
  return [partner.bankCode, partner.accountNumber, partner.accountName]
    .filter(Boolean)
    .join(" - ");
};

/** Danh bạ → gợi ý ô nhập (số TK nằm ở dòng phụ nên gõ số TK vẫn lọc ra được). */
export const toCashflowPartnerOptions = (
  partners: CashflowPartnerSuggestion[],
): V2ComboboxOption[] =>
  partners.map((p) => ({
    value: p.id,
    label: p.name,
    description: formatCashflowPartnerHint(p),
  }));

export interface CashflowPartnerPatch {
  partnerName: string;
  /** Bên trả của phiếu thu (KH/BH); `null` khi không đổi. */
  payerType: string | null;
  /** Tài khoản nhận của phiếu chi; `null` khi không đổi thông tin chuyển khoản. */
  qr: CashflowVoucherQrFields | null;
}

/**
 * Chọn một đối tượng trong danh bạ: luôn điền tên. Phiếu thu lấy bên trả (QR phiếu thu là tài khoản
 * công ty nên giữ nguyên). Phiếu chi có số TK thì điền ngân hàng, số TK, tên TK, bỏ tài khoản công ty.
 */
export const applyCashflowPartner = (
  partner: CashflowPartnerSuggestion,
  voucherType: CashflowVoucherType,
): CashflowPartnerPatch => {
  if (voucherType === "RECEIPT")
    return {
      partnerName: partner.name,
      payerType: partner.payerType,
      qr: null,
    };
  if (!partner.accountNumber || !partner.bankBin)
    return { partnerName: partner.name, payerType: null, qr: null };
  return {
    partnerName: partner.name,
    payerType: null,
    qr: {
      qrCompanyAccountId: null,
      qrBankBin: partner.bankBin,
      qrBankCode: partner.bankCode,
      qrAccountNumber: partner.accountNumber,
      qrAccountName: partner.accountName,
    },
  };
};
