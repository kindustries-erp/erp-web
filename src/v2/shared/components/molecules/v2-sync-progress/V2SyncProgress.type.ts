export type V2SyncProgressStatus = "idle" | "running" | "done" | "error";

export type V2SyncProgressLevel = "info" | "success" | "warn" | "error";

/** Bộ lọc của terminal: tất cả dòng, hoặc chỉ dòng cảnh báo và lỗi */
export type V2SyncProgressFilter = "all" | "issues";

export interface V2SyncProgressEntry {
  at: number;
  message: string;
  level?: V2SyncProgressLevel;
  /** Nhãn bước ngắn (đã dịch), hiện trong ngoặc trước nội dung, ví dụ "XML" */
  tag?: string;
  /** Khóa nhóm (ví dụ id hóa đơn). Các dòng liền nhau cùng khóa được gom dưới một tiêu đề */
  group?: string;
  /** Tiêu đề hiển thị của nhóm, ví dụ "HĐ 1847 · C26MSP" */
  groupLabel?: string;
}

export interface V2SyncProgressLabels {
  /** Hiện trong console khi chưa có dòng nào (đã dịch) */
  empty: string;
  /** Nhãn trên thanh khi đang chạy (đã dịch) */
  running?: string;
  /** Nhãn trên thanh khi hoàn tất (đã dịch) */
  done?: string;
  /** Nhãn trên thanh khi lỗi (đã dịch) */
  error?: string;
  /** Tiền tố trước hóa đơn đang xử lý (đã dịch), ví dụ "Đang xử lý" */
  currentItem?: string;
}

export interface V2SyncProgressProps {
  status: V2SyncProgressStatus;
  /** 0–100. Bỏ trống nghĩa là chưa biết tiến độ (thanh nhấp nháy) */
  progress?: number;
  /** Hóa đơn đang xử lý, hiện một dòng khi đang chạy */
  currentItem?: string;
  logs: V2SyncProgressEntry[];
  /** Console giãn lấp hết chiều cao của phần tử cha (thay cho chiều cao cố định) */
  fillHeight?: boolean;
  labels: V2SyncProgressLabels;
  /**
   * Bật chế độ terminal: thanh công cụ (lọc Tất cả / Cảnh báo & lỗi, sao chép log,
   * tạm dừng tự cuộn) và gom dòng theo `group`. Mặc định tắt để giữ giao diện cũ.
   */
  terminal?: boolean;
  className?: string;
}
