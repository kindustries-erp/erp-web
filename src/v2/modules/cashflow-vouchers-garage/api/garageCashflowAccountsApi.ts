import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { TransferQrAccountOption } from "@/v2/core/transfer-qr-core";
import {
  toTransferQrAccountOptions,
  type TransferQrBankStatementsAccount,
} from "@/v2/modules/transfer-qr-bank-statements";

/** Tài khoản ngân hàng của dòng tiền V2 (`finance_bank_accounts`); API trả mảng phẳng. */
export const GARAGE_COMPANY_ACCOUNTS_URL =
  "/api/v2/cashflow-vouchers-management/bank-accounts";

interface CompanyAccountDto extends TransferQrBankStatementsAccount {
  isActive?: boolean;
  isDeleted?: boolean;
}

/** Tài khoản nhận tiền của phiếu thu: chỉ tài khoản đang dùng, khớp mã BIN cho VietQR. */
export async function fetchGarageCompanyAccounts(): Promise<
  TransferQrAccountOption[]
> {
  const { data } = await v2HttpClient.get<
    CompanyAccountDto[] | { data?: CompanyAccountDto[] }
  >(GARAGE_COMPANY_ACCOUNTS_URL);
  const rows = Array.isArray(data) ? data : (data?.data ?? []);
  return toTransferQrAccountOptions(
    rows.filter((a) => a.isActive !== false && a.isDeleted !== true),
  );
}
