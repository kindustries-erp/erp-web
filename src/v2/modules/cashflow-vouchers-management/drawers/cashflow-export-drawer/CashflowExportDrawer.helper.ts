import type { BankStatementExportAccount } from "@/v2/modules/bank-statements";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { toCashflowManagementListParams } from "../../api/cashflowManagementApi";
import type {
  CashflowBankAccount,
  CashflowCashBook,
  CashflowSourceType,
} from "../../api/dtos/cashflowManagement.dto";

/** Tài khoản NH / sổ quỹ → lựa chọn của drawer xuất (V1 dùng chung kiểu này). */
export const toExportAccounts = (
  rows: (CashflowBankAccount | CashflowCashBook)[],
): BankStatementExportAccount[] =>
  rows.map((row) =>
    "accountNumber" in row
      ? {
          id: row.id,
          bankCode: row.bankCode,
          accountNumber: row.accountNumber,
          accountName: row.accountName,
        }
      : { id: row.id, name: row.name },
  );

/**
 * Tham số list của bảng đang xem (tìm kiếm, cột lọc, sort, tài khoản) cho chế độ "Theo filter hiện tại".
 * Chưa có truy vấn của bảng (chưa mở tab) thì chỉ lọc theo nguồn và tài khoản.
 */
export const buildCashflowExportBaseQuery = (
  query: V2TableQuery | null,
  sourceType: CashflowSourceType,
  accountId: string | null,
): Record<string, unknown> => {
  const filter =
    sourceType === "BANK"
      ? { sourceType, bankAccountId: accountId }
      : { sourceType, cashBookId: accountId };
  if (!query) {
    return Object.fromEntries(
      Object.entries(filter).filter(([, value]) => value),
    );
  }
  const params: Record<string, unknown> = {
    ...toCashflowManagementListParams(query, filter),
  };
  delete params.page;
  delete params.pageSize;
  return params;
};
