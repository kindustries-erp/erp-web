import type {
  InvoiceSyncLevel,
  InvoiceSyncStage,
} from "../api/dtos/invoiceSync.dto";

export type InvoiceSyncRunStatus = "idle" | "running" | "done" | "error";

/** Một dòng terminal: một bước của lượt, có thể gắn với một hóa đơn. */
export interface InvoiceSyncLine {
  at: number;
  message: string;
  level: InvoiceSyncLevel;
  stage?: InvoiceSyncStage;
  /** Hóa đơn của dòng, dạng `HĐ 1847 · C26MSP · CÔNG TY ABC`. */
  currentItem?: string;
  invoiceId?: string;
  /** Số thứ tự dòng do server cấp; dòng phía client (lỗi request) không có. */
  seq?: number;
}

export interface InvoiceSyncRunState {
  runId: string | null;
  status: InvoiceSyncRunStatus;
  /** 0–100; null khi chưa biết tổng. */
  progress: number | null;
  current: number;
  total: number;
  currentItem?: string;
  lines: InvoiceSyncLine[];
}
