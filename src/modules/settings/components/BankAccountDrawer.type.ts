import {
  DEFAULT_FINANCE_BOOK_TYPE,
  type FinanceBankAccount,
  type FinanceBookType,
} from "@/modules/settings/api/financeMastersApi";

export interface BankAccountFormState {
  selectedBranchId: string;
  accountingAccountId: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  currency: string;
  isActive: boolean;
  bookType: FinanceBookType;
  openingBalance: number;
  periodDate: string;
}

export interface UseBankAccountDrawerProps {
  open: boolean;
  bankAccount: FinanceBankAccount | null;
  onSuccess: () => void;
  onClose: () => void;
}

export const DEFAULT_BANK_ACCOUNT_STATE: BankAccountFormState = {
  selectedBranchId: "",
  accountingAccountId: "",
  bankCode: "",
  bankName: "",
  accountNumber: "",
  accountName: "",
  currency: "VND",
  isActive: true,
  bookType: DEFAULT_FINANCE_BOOK_TYPE,
  openingBalance: 0,
  periodDate: "",
};
