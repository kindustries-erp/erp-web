import type { ReactNode } from "react";
import type {
  StockIssueFormError,
  StockIssueFormLine,
  StockIssueFormValue,
} from "../../../domain/stockIssue";

export type StockIssueTranslate = (key: string, fallback?: string) => string;

export interface StockIssueLinesTableProps {
  lines: StockIssueFormLine[];
  viewing: boolean;
  t: StockIssueTranslate;
  onChangeLines: (lines: StockIssueFormLine[]) => void;
}

export interface StockIssueFormProps {
  form: StockIssueFormValue;
  /** Chế độ xem: đầu phiếu thành danh sách dòng chỉ đọc, bảng dòng hiện giá vốn */
  viewing: boolean;
  t: StockIssueTranslate;
  onChange: (form: StockIssueFormValue) => void;
  /** Khóa lỗi đầu tiên của form (từ `validateStockIssueForm`) */
  error?: StockIssueFormError | null;
  /** Số phiếu, chỉ hiện ở chế độ xem */
  voucherNo?: string;
  /** Mã chứng từ nguồn (số phiếu dịch vụ) của phiếu sinh tự động */
  sourceCode?: string | null;
  /** Lý do phiếu sinh tự động còn ở nháp */
  pendingReason?: string | null;
  pendingItemCodes?: string[];
  /** Ô kho xuất do drawer dựng; họ không theo dõi kho thì bỏ trống */
  warehouseField?: ReactNode;
}

export interface StockIssueLineCellContext {
  line: StockIssueFormLine;
  index: number;
  viewing: boolean;
  t: StockIssueTranslate;
  onPatch: (index: number, patch: Partial<StockIssueFormLine>) => void;
  onRemove: (index: number) => void;
}
