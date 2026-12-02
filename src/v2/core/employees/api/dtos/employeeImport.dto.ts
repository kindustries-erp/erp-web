/** Một lỗi hoặc cảnh báo của file import, gắn với dòng (0 = cấp file) và cột trên sheet. */
export interface EmployeeImportIssueDto {
  row: number;
  column?: string;
  code: string;
  message: string;
  severity?: "error" | "warning";
  /** Key cột (field) để giao diện biết ô nào cần sửa */
  key?: string;
}

/** Giá trị thô của một dòng lỗi/cảnh báo (như trong file, đã áp bản sửa) theo key cột */
export interface EmployeeImportRawRowDto {
  rowNumber: number;
  values: Record<string, string>;
}

/** Bản sửa trên giao diện gửi kèm file: thay giá trị ô (`null` = để trống) và bỏ qua dòng */
export interface EmployeeImportOverrides {
  cells: Record<number, Record<string, string | null>>;
  skipRows: number[];
}

/** Dòng hợp lệ trong bản xem trước; CCCD chỉ có bản che. */
export interface EmployeeImportPreviewRowDto {
  rowNumber: number;
  employeeCode: string | null;
  fullName: string;
  nationalIdMasked: string | null;
  branchCode: string | null;
  jobTitle: string | null;
  /** Hình thức đã nhận ra: ô "Hình thức làm việc" hoặc đoán từ chức vụ ("HỌC VIỆC CVDV") */
  employmentType?: string | null;
  employmentTypeLabel?: string | null;
  startDate: string | null;
  statusText: string | null;
}

export interface EmployeeImportSummaryDto {
  toCreate?: number;
  toUpdate?: number;
}

/** Response `POST /api/v2/employees/import` (dryRun: chỉ xem trước; có `result` khi đã ghi). */
export interface EmployeeImportPreviewDto {
  dryRun: boolean;
  totalRows: number;
  validCount: number;
  errorCount: number;
  warningCount: number;
  summary: EmployeeImportSummaryDto;
  errors: EmployeeImportIssueDto[];
  warnings: EmployeeImportIssueDto[];
  rows: EmployeeImportPreviewRowDto[];
  /** Dòng có lỗi/cảnh báo kèm giá trị thô để sửa (có thể vắng ở API cũ) */
  issueRows?: EmployeeImportRawRowDto[];
  skippedRows?: number[];
  result?: EmployeeImportResultDto;
}

export interface EmployeeImportResultDto {
  created: number;
  updated: number;
}
