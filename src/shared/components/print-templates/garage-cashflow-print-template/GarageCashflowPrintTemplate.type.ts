import type { V2CompanyProfile } from "@/v2/modules/company-profile-management";
import type {
  TransferQrAccountOption,
  TransferQrMode,
} from "@/v2/core/transfer-qr-core";

export type GarageCashflowPrintVariant = "RECEIPT" | "PAYMENT";

/** Nguồn dữ liệu đầu vào cho bản in (cấu trúc con của GarageCashflowVoucher). */
export interface GarageCashflowPrintSource {
  voucherCode: string;
  voucherType: GarageCashflowPrintVariant;
  transDate: string;
  amount: number;
  partnerName?: string | null;
  licensePlate?: string | null;
  paymentContent?: string | null;
  note?: string | null;
  case?: {
    khachHangName?: string | null;
    bienSoXe?: string | null;
  } | null;
}

/** Dữ liệu đã chuẩn hóa dùng để render bản in. */
export interface GarageCashflowPrintData {
  variant: GarageCashflowPrintVariant;
  voucherCode: string;
  transDate: string;
  partyName: string;
  partyAddress: string;
  reason: string;
  amount: number;
  amountInWords: string;
  note: string;
  qrCodeDataUrl?: string | null;
  qrBankHint?: string | null;
  qrTarget?: Pick<
    TransferQrAccountOption,
    "bin" | "bankCode" | "accountNumber" | "accountName" | "logoUrl"
  > | null;
  qrContent?: string;
  qrMode?: TransferQrMode;
}

export interface GarageCashflowPrintLabels {
  templateNo: string;
  title: string;
  partyLabel: string;
  reasonLabel: string;
  signerLabel: string;
}

export interface GarageCashflowPrintTemplateProps {
  companyProfile?: V2CompanyProfile | null;
  data: GarageCashflowPrintData | null;
}
