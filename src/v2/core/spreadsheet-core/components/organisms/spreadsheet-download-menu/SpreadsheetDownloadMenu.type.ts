import type { SpreadsheetSheet } from "../../../model";

export enum SpreadsheetDownloadKind {
  EXCEL = "excel",
  CSV = "csv",
  PDF = "pdf",
}

export enum SpreadsheetDownloadScope {
  ACTIVE = "active",
  ALL = "all",
}

export interface SpreadsheetDownloadSource {
  sheets: SpreadsheetSheet[];
  activeSheetId: string;
}

export interface SpreadsheetDownloadMenuProps {
  /** Tên file, chưa kèm đuôi. */
  title: string;
  /** Đọc số liệu lúc bấm tải; file PDF có thể khác (ví dụ thêm dòng tổng). */
  getSource: (kind: SpreadsheetDownloadKind) => SpreadsheetDownloadSource;
  /** Gọi máy chủ tạo file Excel; lỗi thì tạo ngay trong trình duyệt, không kèm định dạng. */
  exportExcel: (title: string, sheets: SpreadsheetSheet[]) => Promise<Blob>;
  /** Câu thay cho phần giải thích mặc định trong hộp chọn. */
  note?: string;
  activeSheetName: string;
  /** Cỡ nút theo thanh công cụ chứa nó. */
  /** Chỉ hiện biểu tượng, cho thanh công cụ chật. */
  iconOnly?: boolean;
  size?: "xs" | "sm";
  className?: string;
}
