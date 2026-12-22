import type {
  ExportHistoryItem,
  ExportHistoryResponse,
  ExportStartResult,
} from "@/v2/core/export-jobs";
import type { InvoiceSyncDirection } from "./invoiceSync.dto";

/**
 * Bộ lọc xuất Excel nền của route V1 `erp-invoices/export/excel/background`
 * (cùng field `ErpInvoiceQuery`, snake_case). Dữ liệu đọc từ `erp_invoices` (đã mirror từ V2).
 */
export interface InvoiceExportQuery {
  direction?: InvoiceSyncDirection;
  date_from?: string;
  date_to?: string;
  search?: string;
  /** Key cột Excel cần xuất; bỏ trống = đủ cột mặc định. */
  selected_columns?: string[];
}

export type InvoiceExportStartResult = ExportStartResult;
export type InvoiceExportHistoryItem = ExportHistoryItem;
export type InvoiceExportHistoryResponse = ExportHistoryResponse;
