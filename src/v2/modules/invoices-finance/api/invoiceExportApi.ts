import { createExportJobApi } from "@/v2/core/export-jobs";
import type {
  InvoiceExportHistoryResponse,
  InvoiceExportQuery,
  InvoiceExportStartResult,
} from "./dtos/invoiceExport.dto";

/** Xuất Excel hóa đơn chạy nền (route V1, job + lịch sử + tải file). */
export const invoiceExportApi = createExportJobApi<
  InvoiceExportQuery,
  InvoiceExportStartResult,
  InvoiceExportHistoryResponse
>("/api/v1/erp-invoices/export/excel/background");
