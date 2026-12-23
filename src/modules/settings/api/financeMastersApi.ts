import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  ErpBankAccount,
  ErpCashBook,
} from "@/modules/bank-statements/api/bankStatementApi";

/** Loại sổ của TK ngân hàng / sổ quỹ: quyết định cờ Y của vế tiền (tài chính = 1, quản trị = 0). */
export type FinanceBookType = "FINANCIAL" | "MANAGEMENT";
export const FINANCE_BOOK_TYPES: FinanceBookType[] = [
  "FINANCIAL",
  "MANAGEMENT",
];
export const DEFAULT_FINANCE_BOOK_TYPE: FinanceBookType = "FINANCIAL";

export type FinanceBankAccount = ErpBankAccount & {
  bookType?: FinanceBookType;
};
export type FinanceCashBook = ErpCashBook & { bookType?: FinanceBookType };

const BASE = "/api/v2/cashflow-vouchers-management";

type Payload = Record<string, unknown>;

/** Danh mục V2 (`finance_bank_accounts`, `finance_cash_books`); cập nhật không đổi chi nhánh. */
export const financeMastersApi = {
  getBankAccounts: async (): Promise<FinanceBankAccount[]> =>
    (await v2HttpClient.get<FinanceBankAccount[]>(`${BASE}/bank-accounts`))
      .data,
  createBankAccount: async (data: Payload) =>
    (await v2HttpClient.post(`${BASE}/bank-accounts`, data)).data,
  updateBankAccount: async (id: string, data: Payload) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { branchId, ...payload } = data;
    return (await v2HttpClient.patch(`${BASE}/bank-accounts/${id}`, payload))
      .data;
  },
  deleteBankAccount: async (id: string) =>
    (await v2HttpClient.delete(`${BASE}/bank-accounts/${id}`)).data,
  getCashBooks: async (): Promise<FinanceCashBook[]> =>
    (await v2HttpClient.get<FinanceCashBook[]>(`${BASE}/cash-books`)).data,
  createCashBook: async (data: Payload) =>
    (await v2HttpClient.post(`${BASE}/cash-books`, data)).data,
  updateCashBook: async (id: string, data: Payload) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { branchId, ...payload } = data;
    return (await v2HttpClient.patch(`${BASE}/cash-books/${id}`, payload)).data;
  },
  deleteCashBook: async (id: string) =>
    (await v2HttpClient.delete(`${BASE}/cash-books/${id}`)).data,
};
