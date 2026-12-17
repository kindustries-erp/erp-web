import {
  buildCashflowTransferContent,
  cashflowQrMode,
  formatCashflowQrBankHint,
  renderCashflowQrDataUrl,
  resolveCashflowQrInfo,
  type CashflowVoucherRecord,
} from "@/v2/core/cashflow-vouchers";
import {
  resolveBankLogoUrl,
  VIETQR_BANKS,
  type TransferQrAccountOption,
} from "@/v2/core/transfer-qr-core";
import {
  buildGarageCashflowPrintData,
  type GarageCashflowPrintData,
} from "@/shared/components/print-templates/garage-cashflow-print-template";

type PrintQrOptions = Parameters<typeof buildGarageCashflowPrintData>[1];

/**
 * Thẻ QR của bản in, theo thông tin đã lưu trên phiếu (phiếu thu chưa lưu thì dùng tài khoản công ty
 * đầu tiên). Số tiền QR = số tiền phiếu. Không dựng được QR thì bản in không có thẻ.
 */
export async function buildGarageCashflowPrintQr(
  record: CashflowVoucherRecord,
  companyAccounts: readonly TransferQrAccountOption[],
  companyName?: string | null,
): Promise<PrintQrOptions> {
  const info = resolveCashflowQrInfo({
    voucherType: record.voucherType,
    saved: record,
    defaultContent: buildCashflowTransferContent(record),
    companyAccounts,
    companyName,
  });
  const qrCodeDataUrl = await renderCashflowQrDataUrl({
    bin: info.bin,
    accountNumber: info.accountNumber,
    amount: record.amount || null,
    content: info.content,
  });
  if (!qrCodeDataUrl || !info.bin) return undefined;
  const bank = VIETQR_BANKS.find(
    (b) => b.bin === info.bin || b.code === info.bankCode,
  );
  const bankCode = bank?.code || info.bankCode;
  const account = companyAccounts.find((a) => a.id === info.accountId);
  return {
    qrCodeDataUrl,
    qrBankHint: formatCashflowQrBankHint(info),
    qrTarget: {
      bin: info.bin,
      bankCode,
      accountNumber: info.accountNumber,
      accountName: info.accountName,
      logoUrl: bankCode
        ? resolveBankLogoUrl(bankCode, account?.logoUrl ?? bank?.logoUrl)
        : null,
    },
    qrContent: info.content,
    qrMode: cashflowQrMode(record.voucherType),
  };
}

/** Phiếu V2 → dữ liệu mẫu in phiếu thu chi (dùng chung mẫu V1), kèm thẻ QR nếu có. */
export const toGarageCashflowPrintData = (
  record: CashflowVoucherRecord,
  qr?: PrintQrOptions,
  /** Nhãn hiển thị của nội dung (hàm dịch); mặc định in đúng chuỗi đã lưu. */
  contentLabel: (value: string | null) => string | null = (value) => value,
): GarageCashflowPrintData =>
  buildGarageCashflowPrintData(
    {
      voucherCode: record.voucherCode,
      voucherType: record.voucherType,
      transDate: record.transDate,
      amount: record.amount,
      partnerName: record.partnerName,
      licensePlate: record.licensePlate,
      paymentContent: contentLabel(record.paymentContent),
      note: record.note,
    },
    qr,
  );
