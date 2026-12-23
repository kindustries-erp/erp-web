/** Chỉ tiêu B03 (khớp API `B03_LINES`). */
export type CashflowB03RowKind = "line" | "total" | "balance" | "extra";

export interface CashflowB03Row {
  code: string;
  label: string;
  kind: CashflowB03RowKind;
  /** 12 tháng; thu dương, chi âm. */
  months: number[];
  /** Cả năm; 60 là đầu năm, 70 là cuối năm. */
  total: number;
}

export interface CashflowB03ReportData {
  /** Theo chế độ kế toán của hồ sơ công ty. */
  form?: "B03-DN" | "B03-DNN";
  regime?: "TT200" | "TT133";
  year: number;
  branchId: string | null;
  rows: CashflowB03Row[];
}
