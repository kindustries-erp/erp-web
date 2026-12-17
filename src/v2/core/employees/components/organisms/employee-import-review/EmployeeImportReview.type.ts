import type { V2ComboboxOption } from "@/v2/shared/components";
import type { EmployeeImportPreviewDto } from "../../../api/dtos/employeeImport.dto";

export type ImportReviewTranslate = (key: string, fallback?: string) => string;

/** Thao tác sửa / bỏ qua dùng chung cho các khu của màn review */
export interface ImportReviewActions {
  disabled?: boolean;
  branchOptions: V2ComboboxOption[];
  /** Ngân hàng theo mã cho ô sửa "Ngân hàng" */
  bankOptions?: V2ComboboxOption[];
  /** Danh mục chọn một theo key cột (phòng ban, hình thức), giá trị là nhãn */
  catalogOptions?: Record<string, V2ComboboxOption[]>;
  /** Giá trị đang sửa; `undefined` = chưa sửa, `null` = đã xóa trống */
  cellValue: (row: number, key: string) => string | null | undefined;
  editCell: (row: number, key: string, value: string) => void;
  setSkipped: (rows: number[], skipped: boolean) => void;
}

export interface EmployeeImportReviewProps extends ImportReviewActions {
  preview: EmployeeImportPreviewDto;
  t: ImportReviewTranslate;
  /** Dòng đang bỏ qua (theo bản sửa) */
  skippedRows: number[];
  /** Tên theo số dòng, nhớ từ các lần kiểm tra trước (dòng bỏ qua không còn trong issueRows) */
  rowNames: Record<number, string>;
  /** Đang tự kiểm tra lại sau khi sửa */
  checking?: boolean;
}

/** Giá trị hiển thị trong ô sửa: bản sửa nếu có, không thì giá trị trong file */
export const displayValue = (
  actions: Pick<ImportReviewActions, "cellValue">,
  row: number,
  key: string,
  original: string | undefined,
): { value: string; edited: boolean } => {
  const edited = actions.cellValue(row, key);
  if (edited === undefined) return { value: original ?? "", edited: false };
  return { value: edited ?? "", edited: true };
};
