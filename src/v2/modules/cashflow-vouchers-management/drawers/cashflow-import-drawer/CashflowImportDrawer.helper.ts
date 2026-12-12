import { CASHFLOW_IMPORT_MAX_FILES } from "../../api/cashflowImportApi";
import type {
  CashflowBankAccount,
  CashflowCashBook,
  CashflowSourceType,
} from "../../api/dtos/cashflowManagement.dto";

export const CASHFLOW_IMPORT_ACCEPT = [".csv", ".xls", ".xlsx"];
export const CASHFLOW_IMPORT_MAX_SIZE_BYTES = 10 * 1024 * 1024;

/**
 * Chỉ sổ quỹ có template mẫu. Sao kê ngân hàng phải là file gốc của ngân hàng (BIDV, TCB): parser
 * không đọc được template tự dựng.
 */
export const hasImportTemplate = (sourceType: CashflowSourceType) =>
  sourceType === "CASH";

/** Gộp tệp mới vào danh sách: bỏ trùng tên + dung lượng, tối đa 5 tệp. */
export const mergeImportFiles = (current: File[], added: File[]): File[] => {
  const seen = new Set(current.map((f) => `${f.name}:${f.size}`));
  const merged = [...current];
  for (const file of added) {
    const key = `${file.name}:${file.size}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(file);
    }
  }
  return merged.slice(0, CASHFLOW_IMPORT_MAX_FILES);
};

/** Chi nhánh gán cho dòng import: chi nhánh của tài khoản/sổ quỹ, không có thì để API tự xử lý. */
export const resolveImportBranchId = (
  account?: Pick<CashflowBankAccount | CashflowCashBook, "branchId"> | null,
) => account?.branchId || undefined;

/**
 * Cột template sổ quỹ khớp `parseCashXlsx`: dòng tiêu đề phải có "STT" và "Ngày giao dịch", Thu/Chi là hai cột
 * riêng. Không thêm cột "Số tham chiếu": parser nhận nhầm "chi" trong "tham chiếu" là cột Chi.
 */
export const CASHFLOW_IMPORT_TEMPLATE_ROWS: (string | number)[][] = [
  [
    "STT",
    "Ngày giao dịch",
    "Thu",
    "Chi",
    "Số dư",
    "Số CT",
    "Diễn giải",
    "Tên đối ứng",
  ],
  [
    1,
    "2026-12-10 14:30:00",
    500000,
    "",
    "",
    "PT001",
    "Nhận thanh toán KH A",
    "CONG TY TNHH A",
  ],
  [
    2,
    "2026-12-10 15:00:00",
    "",
    120000,
    "",
    "PC002",
    "Chi văn phòng phẩm",
    "CUA HANG B",
  ],
];

/** Tải template mẫu; nạp `xlsx` khi cần để không tăng bundle trang. */
export const downloadCashflowImportTemplate = async (
  sourceType: CashflowSourceType,
) => {
  const XLSX = await import("xlsx");
  const ws = XLSX.utils.aoa_to_sheet(CASHFLOW_IMPORT_TEMPLATE_ROWS);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Template");
  XLSX.writeFile(wb, `Template_Import_${sourceType.toLowerCase()}.xlsx`);
};
