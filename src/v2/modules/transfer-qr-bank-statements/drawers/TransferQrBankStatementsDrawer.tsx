import * as React from "react";
import {
  resolveCompanyLogoUrl,
  useV2CompanyProfile,
} from "@/v2/modules/company-profile-management";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";
import { TransferQrDrawer } from "@/v2/core/transfer-qr-core";
import {
  toTransferQrAccountOptions,
  type TransferQrBankStatementsAccount,
} from "../transferQrBankStatements.config";
import { useBanksCatalog } from "../hooks/useBanksCatalog";

export interface TransferQrBankStatementsDrawerProps {
  open: boolean;
  onClose: () => void;
  accounts: readonly TransferQrBankStatementsAccount[];
}

/** Lớp ghép: đưa tài khoản công ty của sao kê ngân hàng và hồ sơ công ty vào drawer QR của lõi. */
export function TransferQrBankStatementsDrawer({
  open,
  onClose,
  accounts,
}: TransferQrBankStatementsDrawerProps) {
  const { data: companyProfile } = useV2CompanyProfile();
  const { bankOptions, onScrollBottom, onSearchChange, loading } =
    useBanksCatalog();

  const options = React.useMemo(
    () => toTransferQrAccountOptions(accounts),
    [accounts],
  );

  const companyInfo = React.useMemo(() => {
    if (!companyProfile) return undefined;
    return {
      companyName: companyProfile.companyName || undefined,
      taxCode: companyProfile.taxCode ?? undefined,
      logo: resolveCompanyLogoUrl(companyProfile.logo, V2_API_BASE_URL),
    };
  }, [companyProfile]);

  return (
    <TransferQrDrawer
      open={open}
      onClose={onClose}
      accounts={options}
      companyInfo={companyInfo}
      bankOptions={bankOptions}
      onBankScrollBottom={onScrollBottom}
      onBankSearchChange={onSearchChange}
      isBanksLoading={loading}
    />
  );
}
