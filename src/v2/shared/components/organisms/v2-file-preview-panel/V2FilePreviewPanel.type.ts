export interface V2FilePreviewFile {
  name: string;
  mimeType?: string;
  /** Địa chỉ để hiển thị (blob URL hoặc đường dẫn đã xác thực). */
  url?: string;
  /** Nội dung văn bản (XML, JSON, CSV, TXT). Nếu không truyền, panel tự tải từ `fetchBlob` hoặc `url`. */
  text?: string;
  /** Tải Blob qua API proxy có xác thực (tránh CORS từ S3/RustFS/R2). */
  fetchBlob?: () => Promise<Blob>;
}

export type V2FilePreviewKind =
  | "pdf"
  | "image"
  | "text"
  | "excel"
  | "word"
  | "unsupported";

export interface V2ExcelSheetData {
  name: string;
  rows: string[][];
}

export interface V2FilePreviewPanelProps {
  /** `null` là chưa chọn tệp */
  file: V2FilePreviewFile | null;
  loading?: boolean;
  /** Thông báo lỗi tải tệp (đã dịch) */
  error?: string | null;
  /** Có thì hiện nút Tải xuống ở thanh tiêu đề và ở trạng thái không hỗ trợ */
  onDownload?: () => void;
  /** Chiều cao vùng xem; mặc định lấp đầy phần tử cha */
  height?: number | string;
  className?: string;
}
