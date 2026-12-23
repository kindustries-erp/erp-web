/** Kiểu dòng: chỉ tiêu thường, dòng tổng (nền đậm) hoặc dòng phụ (chữ nghiêng mờ). */
export type V2ReportMatrixRowTone = "line" | "total" | "extra";

export interface V2ReportMatrixRow {
  /** Khóa duy nhất của dòng (thường là mã chỉ tiêu). */
  key: string;
  label: string;
  /** Mã hiển thị ở cột Mã; để trống thì ô trống. */
  code?: string;
  /** Mức thụt lề (0 = sát trái). */
  level?: number;
  tone?: V2ReportMatrixRowTone;
  /** Giá trị cột đầu (chỉ dùng khi bảng có `leadingHeader`). */
  leading?: number | null;
  /** Giá trị theo từng kỳ, cùng độ dài `periodHeaders`. */
  values: (number | null)[];
  /** Giá trị cột cuối (tổng hoặc số cuối kỳ). */
  trailing?: number | null;
}

export interface V2ReportMatrixTableProps {
  rows: V2ReportMatrixRow[];
  itemHeader: string;
  codeHeader: string;
  periodHeaders: string[];
  /** Có giá trị thì thêm cột đầu (ví dụ số đầu năm). */
  leadingHeader?: string;
  trailingHeader: string;
  /** Định dạng số; mặc định `toLocaleString("vi-VN")`, null là ô trống. */
  formatValue?: (value: number | null | undefined) => string;
  /** `data-testid` của mỗi dòng, mặc định `report-row-<key>`. */
  rowTestId?: (row: V2ReportMatrixRow) => string;
  ariaLabel?: string;
  className?: string;
}
