import * as React from "react";
import { resolveBankLogoUrl } from "@/v2/core/transfer-qr-core";
import {
  cashflowQrMode,
  EMPTY_CASHFLOW_QR_BANK,
  hasSavedCashflowQr,
  isCashflowAccountNumberInvalid,
  isCashflowQrBankMismatch,
  normalizeCashflowAccountNumber,
  renderCashflowQrDataUrl,
  resolveCashflowQrInfo,
  toCashflowQrPatch,
  type CashflowVoucherQrInfo,
} from "../../../domain/rules/cashflowVoucherQr.rule";
import type {
  CashflowPaymentQrSectionProps,
  CashflowQrChangeMeta,
} from "./CashflowPaymentQrSection.type";

/**
 * Điều khiển nhóm Chuyển khoản & QR: thông tin hiệu lực, ghi đúng field vừa sửa, tự điền tài khoản
 * công ty cho phiếu thu mới, bỏ tài khoản lệch loại khi đổi Thu/Chi, dựng ảnh QR.
 */
export function useCashflowPaymentQrSection(p: CashflowPaymentQrSectionProps) {
  const { voucherType, value, onChange, isNew, companyAccounts, banks } = p;
  const editable = Boolean(onChange);
  const companyName = p.companyInfo?.companyName;
  const info = React.useMemo(
    () =>
      resolveCashflowQrInfo({
        voucherType,
        saved: value,
        defaultContent: p.defaultContent,
        companyAccounts,
        companyName,
      }),
    [voucherType, value, p.defaultContent, companyAccounts, companyName],
  );

  // Chưa có thông tin đã lưu: chốt tài khoản đang hiển thị rồi mới áp phần sửa.
  const update = (
    patch: Partial<CashflowVoucherQrInfo>,
    meta?: CashflowQrChangeMeta,
  ) => {
    if (!onChange) return;
    const base = hasSavedCashflowQr(value)
      ? value
      : {
          ...value,
          ...toCashflowQrPatch({
            accountId: info.accountId,
            bin: info.bin,
            bankCode: info.bankCode,
            accountNumber: info.accountNumber,
            accountName: info.accountName,
          }),
        };
    onChange({ ...base, ...toCashflowQrPatch(patch) }, meta);
  };

  const mismatch =
    isNew && editable && isCashflowQrBankMismatch(voucherType, value);
  const seed = isNew && editable && !hasSavedCashflowQr(value) && !!info.bin;
  React.useEffect(() => {
    if (mismatch)
      onChange?.({ ...value, ...EMPTY_CASHFLOW_QR_BANK }, { auto: true });
    else if (seed) update({}, { auto: true });
  }, [mismatch, seed]);

  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);
  React.useEffect(() => {
    let cancelled = false;
    void renderCashflowQrDataUrl({
      bin: info.bin,
      accountNumber: info.accountNumber,
      amount: p.amount,
      content: info.content,
    }).then((url) => !cancelled && setQrDataUrl(url));
    return () => {
      cancelled = true;
    };
  }, [info.bin, info.accountNumber, info.content, p.amount]);

  const target = React.useMemo(() => {
    if (!info.bin || !info.accountNumber) return null;
    const bank = banks.findBank?.(info.bin) ?? banks.findBank?.(info.bankCode);
    const bankCode = bank?.code || info.bankCode;
    const account = companyAccounts.find((a) => a.id === info.accountId);
    return {
      bin: info.bin,
      bankCode,
      accountNumber: info.accountNumber,
      accountName: info.accountName,
      logoUrl:
        bank?.logoUrl ??
        (bankCode ? resolveBankLogoUrl(bankCode, account?.logoUrl) : null),
    };
  }, [info, banks, companyAccounts]);

  return {
    info,
    editable,
    isReceipt: voucherType === "RECEIPT",
    mode: cashflowQrMode(voucherType),
    qrDataUrl,
    target,
    accountNumberInvalid: isCashflowAccountNumberInvalid(info.accountNumber),
    selectCompanyAccount: (id: string) => {
      const acc = companyAccounts.find((a) => a.id === id);
      if (acc)
        update({
          accountId: acc.id,
          bin: acc.bin,
          bankCode: acc.bankCode,
          accountNumber: acc.accountNumber,
          accountName: companyName || acc.accountName,
        });
    },
    selectPartnerBank: (bin: string) =>
      update({
        accountId: null,
        bin,
        bankCode: banks.findBank?.(bin)?.code ?? "",
      }),
    setAccountNumber: (v: string) =>
      update({ accountNumber: normalizeCashflowAccountNumber(v) }),
    setAccountName: (v: string) => update({ accountName: v }),
    setContent: (v: string) => update({ content: v }),
  };
}

export type CashflowPaymentQrController = ReturnType<
  typeof useCashflowPaymentQrSection
>;
