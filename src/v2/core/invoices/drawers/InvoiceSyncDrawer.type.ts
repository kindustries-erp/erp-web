import type { ReactNode } from "react";
import {
  type DrawerAction,
  type V2SyncProgressEntry,
  type V2SyncProgressStatus,
} from "@/v2/shared/components";
import type { InvoiceSyncPeriodState } from "./InvoiceSyncDrawer.period.hook";

export type InvoiceSyncDirection = "IN" | "OUT";
export type InvoiceSyncMethod = "GDT" | "XML";

export interface InvoiceSyncProgressView {
  status: V2SyncProgressStatus;
  progress: number;
  currentItem?: string;
  logs: V2SyncProgressEntry[];
  /** Bật terminal của `V2SyncProgress` (lọc, sao chép, gom theo hóa đơn). V1 bỏ trống */
  terminal?: boolean;
}

/**
 * Props thuần trình bày của drawer đồng bộ hóa đơn (v2).
 * Logic, API và SSE do container V1 cung cấp; phần dialog V1 và kết quả V1 truyền qua slot.
 */
export interface InvoiceSyncDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Có file XML chưa import: hỏi xác nhận trước khi đóng */
  confirmOnClose: boolean;

  direction: InvoiceSyncDirection;
  onDirectionChange: (direction: InvoiceSyncDirection) => void;
  method: InvoiceSyncMethod;
  onMethodChange: (method: InvoiceSyncMethod) => void;

  period: InvoiceSyncPeriodState;
  canEditInvoice: boolean;
  noCredential: boolean;
  syncing: boolean;
  onOpenLogin: () => void;
  onSync: () => void;

  progress: InvoiceSyncProgressView;
  /** Kết quả đồng bộ GDT (component V1, truyền qua slot) */
  gdtResult?: ReactNode;
  /** Luồng tải file XML (component V1, truyền qua slot) */
  xmlPanel?: ReactNode;
  /** Dòng báo lượt đang chạy (giờ bắt đầu, người chạy), hiện trên cột trái */
  runNotice?: ReactNode;

  actions: DrawerAction[];
}
