import * as React from "react";
import {
  CashflowPaymentQrSection,
  type CashflowPaymentQrSectionProps,
} from "@/v2/core/cashflow-vouchers";
import type { TransferQrCompanyInfo } from "@/v2/core/transfer-qr-core";
import { useV2CompanyProfile } from "@/v2/modules/company-profile-management";
import { useBanksCatalog } from "@/v2/modules/transfer-qr-bank-statements";
import { useGarageCashflowCompanyAccountsQuery } from "../../api";

export type GarageCashflowPaymentQrProps = Omit<
  CashflowPaymentQrSectionProps,
  "companyAccounts" | "companyInfo" | "banks"
>;

/** Nhóm Chuyển khoản & QR của phiếu garage: nạp tài khoản công ty, danh mục ngân hàng, hồ sơ công ty. */
export function GarageCashflowPaymentQr(props: GarageCashflowPaymentQrProps) {
  const companyAccounts = useGarageCashflowCompanyAccountsQuery();
  const banks = useBanksCatalog();
  const { data: profile } = useV2CompanyProfile();
  const companyInfo = React.useMemo<TransferQrCompanyInfo | undefined>(
    () =>
      profile
        ? {
            companyName: profile.companyName || undefined,
            taxCode: profile.taxCode ?? undefined,
            logo: profile.logo ?? undefined,
          }
        : undefined,
    [profile],
  );
  return (
    <CashflowPaymentQrSection
      {...props}
      companyAccounts={companyAccounts}
      companyInfo={companyInfo}
      banks={{
        options: banks.bankOptions,
        loading: banks.loading,
        onSearchChange: banks.onSearchChange,
        onScrollBottom: banks.onScrollBottom,
        findBank: banks.findBank,
      }}
    />
  );
}
