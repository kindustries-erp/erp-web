import {
  buildVietQrPayload,
  isValidAccountNumber,
  renderVietQrDataUrl,
  TransferQrMode,
  type TransferQrAccountOption,
} from "@/v2/core/transfer-qr-core";
import type {
  CashflowVoucherQrFields,
  CashflowVoucherType,
} from "../types/cashflowVoucher.types";

/** Thông tin chuyển khoản đang hiệu lực để dựng QR (đã lưu, hoặc mặc định khi phiếu chưa có). */
export interface CashflowVoucherQrInfo {
  accountId: string | null;
  bin: string | null;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  content: string;
}

export const CASHFLOW_QR_CONTENT_MAX = 95;

/** Nội dung CK mặc định: ghi chú, không có thì `mã phiếu + biển số`. */
export function buildCashflowTransferContent(source: {
  note?: string | null;
  voucherCode?: string | null;
  licensePlate?: string | null;
}): string {
  const note = (source.note ?? "").trim();
  if (note) return note.slice(0, CASHFLOW_QR_CONTENT_MAX);
  const code = (source.voucherCode ?? "").trim();
  const plate = (source.licensePlate ?? "").trim();
  return code ? (plate ? `${code} ${plate}` : code) : "";
}

export function hasSavedCashflowQr(saved: CashflowVoucherQrFields): boolean {
  return Boolean(saved.qrBankBin || saved.qrAccountNumber);
}

/**
 * Ưu tiên thông tin đã lưu. Chưa lưu: phiếu thu dùng tài khoản công ty đầu tiên (tên người nhận là
 * tên công ty), phiếu chi để trống (chưa có QR).
 */
export function resolveCashflowQrInfo(params: {
  voucherType: CashflowVoucherType;
  saved: CashflowVoucherQrFields;
  defaultContent: string;
  companyAccounts: readonly TransferQrAccountOption[];
  companyName?: string | null;
}): CashflowVoucherQrInfo {
  const { voucherType, saved, defaultContent, companyAccounts, companyName } =
    params;
  const content = saved.qrTransferContent ?? defaultContent;
  if (hasSavedCashflowQr(saved)) {
    return {
      accountId: saved.qrCompanyAccountId ?? null,
      bin: saved.qrBankBin ?? null,
      bankCode: saved.qrBankCode ?? "",
      accountNumber: saved.qrAccountNumber ?? "",
      accountName: saved.qrAccountName ?? "",
      content,
    };
  }
  const first = voucherType === "RECEIPT" ? companyAccounts[0] : undefined;
  return {
    accountId: first?.id ?? null,
    bin: first?.bin ?? null,
    bankCode: first?.bankCode ?? "",
    accountNumber: first?.accountNumber ?? "",
    accountName: first ? companyName || first.accountName : "",
    content,
  };
}

/** Bỏ dấu cách, chấm, gạch người dùng hay gõ trong số tài khoản. */
export const normalizeCashflowAccountNumber = (raw: string): string =>
  raw.replace(/[\s.-]/g, "");

/** Số tài khoản đã nhập nhưng sai định dạng (rỗng là hợp lệ). */
export function isCashflowAccountNumberInvalid(value?: string | null) {
  const v = (value ?? "").trim();
  return Boolean(v) && !isValidAccountNumber(v);
}

const PATCH_KEYS: Record<
  keyof CashflowVoucherQrInfo,
  keyof CashflowVoucherQrFields
> = {
  accountId: "qrCompanyAccountId",
  bin: "qrBankBin",
  bankCode: "qrBankCode",
  accountNumber: "qrAccountNumber",
  accountName: "qrAccountName",
  content: "qrTransferContent",
};

/** Chỉ đổi các field có trong patch. */
export function toCashflowQrPatch(
  patch: Partial<CashflowVoucherQrInfo>,
): CashflowVoucherQrFields {
  const out: CashflowVoucherQrFields = {};
  for (const [key, field] of Object.entries(PATCH_KEYS) as [
    keyof CashflowVoucherQrInfo,
    keyof CashflowVoucherQrFields,
  ][]) {
    if (key in patch) out[field] = patch[key] ?? null;
  }
  return out;
}

/** Field ngân hàng (không gồm nội dung), để xóa khi đổi loại phiếu mới. */
export const EMPTY_CASHFLOW_QR_BANK: CashflowVoucherQrFields = {
  qrCompanyAccountId: null,
  qrBankBin: null,
  qrBankCode: null,
  qrAccountNumber: null,
  qrAccountName: null,
};

/** Thông tin hiệu lực sang field lưu trên phiếu (chuỗi rỗng thành null). */
export function toCashflowQrFields(
  info: CashflowVoucherQrInfo,
): CashflowVoucherQrFields {
  return {
    qrCompanyAccountId: info.accountId,
    qrBankBin: info.bin,
    qrBankCode: info.bankCode || null,
    qrAccountNumber: info.accountNumber || null,
    qrAccountName: info.accountName || null,
    qrTransferContent: info.content.trim() || null,
  };
}

/** Phiếu mới đổi loại: tài khoản công ty trên phiếu chi, hoặc tài khoản đối tác trên phiếu thu, là lệch. */
export function isCashflowQrBankMismatch(
  voucherType: CashflowVoucherType,
  qr: CashflowVoucherQrFields,
): boolean {
  return voucherType === "RECEIPT"
    ? hasSavedCashflowQr(qr) && !qr.qrCompanyAccountId
    : Boolean(qr.qrCompanyAccountId);
}

export function formatCashflowQrBankHint(
  info: Pick<CashflowVoucherQrInfo, "bankCode" | "accountNumber">,
): string | null {
  if (!info.bankCode && !info.accountNumber) return null;
  return `${info.bankCode || "BANK"} - ${info.accountNumber}`;
}

export const cashflowQrMode = (voucherType: CashflowVoucherType) =>
  voucherType === "RECEIPT"
    ? TransferQrMode.RECEIVE_FROM_CUSTOMER
    : TransferQrMode.PAY_TO_SUPPLIER;

/** Ảnh QR VietQR; thiếu BIN, số TK sai hoặc lỗi dựng thì null. */
export async function renderCashflowQrDataUrl(params: {
  bin: string | null;
  accountNumber: string;
  amount: number | null;
  content: string;
}): Promise<string | null> {
  const account = params.accountNumber.trim();
  if (!params.bin || !account || !isValidAccountNumber(account)) return null;
  try {
    return await renderVietQrDataUrl(
      buildVietQrPayload({
        bin: params.bin,
        accountNumber: account,
        amount: params.amount && params.amount > 0 ? params.amount : null,
        content: params.content.trim(),
      }),
    );
  } catch {
    return null;
  }
}
