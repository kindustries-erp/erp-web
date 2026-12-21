import { CASHFLOW_IMPORT_MAX_FILES } from "../../api/cashflowImportApi";
import type {
  CashflowBankAccount,
  CashflowCashBook,
} from "../../api/dtos/cashflowManagement.dto";
import { formatImportDate } from "../../utils/cashflowImportDate";

type Account = CashflowBankAccount | CashflowCashBook;
type Translate = (key: string, options?: Record<string, unknown>) => string;

/** API chỉ nhận .xlsx và .csv (file .xls phải lưu lại dạng .xlsx). */
export const CASHFLOW_IMPORT_ACCEPT = [".xlsx", ".csv"];
export const CASHFLOW_IMPORT_MAX_SIZE_BYTES = 10 * 1024 * 1024;

/** Gộp tệp mới vào danh sách, tối đa 5 tệp. Chọn lại tệp cùng tên (vừa sửa xong) thì thay tệp cũ. */
export const mergeImportFiles = (current: File[], added: File[]): File[] => {
  const byName = new Map(current.map((f) => [f.name, f]));
  for (const file of added) byName.set(file.name, file);
  return [...byName.values()].slice(0, CASHFLOW_IMPORT_MAX_FILES);
};

/** Chi nhánh gán cho dòng import: chi nhánh của tài khoản/sổ quỹ, không có thì để API tự xử lý. */
export const resolveImportBranchId = (
  account?: Pick<Account, "branchId"> | null,
) => account?.branchId || undefined;

export const accountLabel = (account: Account) =>
  "accountNumber" in account
    ? `${account.bankCode} ${account.accountNumber} · ${account.accountName}`
    : account.name;

/** Lần import gần nhất và ngày giao dịch mới nhất đã có, để người dùng biết cần tải sao kê từ ngày nào. */
export const lastUploadText = (account: Account, t: Translate): string =>
  account.lastUploadDate
    ? t("v2.cashflowManagement.import.lastUpload", {
        upload: formatImportDate(account.lastUploadDate),
        statement: formatImportDate(account.lastStatementDate),
      })
    : t("v2.cashflowManagement.import.never");

/** Tên file mẫu tải về, kèm tài khoản để không nhầm khi có nhiều file. */
export const templateFileName = (account: Account): string => {
  const name =
    "accountNumber" in account
      ? `${account.bankCode}_${account.accountNumber}`
      : account.name;
  return `Mau_import_sao_ke_${name.replace(/[\\/:*?"<>|\s]+/g, "_")}.xlsx`;
};
