import * as React from "react";
import type {
  CashflowQrChangeMeta,
  CashflowVoucherQrFields,
} from "@/v2/core/cashflow-vouchers";

/** 6 field chuyển khoản của phiếu đang sửa (phiếu mới: rỗng). */
const pickVoucherQr = (
  record?: CashflowVoucherQrFields,
): CashflowVoucherQrFields =>
  record
    ? {
        qrCompanyAccountId: record.qrCompanyAccountId ?? null,
        qrBankBin: record.qrBankBin ?? null,
        qrBankCode: record.qrBankCode ?? null,
        qrAccountNumber: record.qrAccountNumber ?? null,
        qrAccountName: record.qrAccountName ?? null,
        qrTransferContent: record.qrTransferContent ?? null,
      }
    : {};

const QR_KEYS = Object.keys(
  pickVoucherQr({}),
) as (keyof CashflowVoucherQrFields)[];

/** Hai bộ field chuyển khoản giống nhau (coi `undefined` như `null`). */
const sameQr = (a: CashflowVoucherQrFields, b: CashflowVoucherQrFields) =>
  QR_KEYS.every((key) => (a[key] ?? null) === (b[key] ?? null));

/** Thông tin chuyển khoản đang soạn; `record` có khi sửa phiếu. */
export function useGarageCashflowQr(record?: CashflowVoucherQrFields) {
  const [qr, setQr] = React.useState(() => pickVoucherQr(record));
  // Mốc so "đã sửa": thay đổi section tự làm (`meta.auto`) dời mốc theo, không tính là sửa.
  const [qrBase, setQrBase] = React.useState(qr);
  const resetQr = React.useCallback(() => {
    const next = pickVoucherQr(record);
    setQr(next);
    setQrBase(next);
  }, [record]);
  const changeQr = (
    next: CashflowVoucherQrFields,
    meta?: CashflowQrChangeMeta,
  ) => {
    setQr(next);
    if (meta?.auto) setQrBase(next);
  };
  return { qr, setQr, changeQr, resetQr, qrDirty: !sameQr(qr, qrBase) };
}
