/** Một dòng của `GET /api/v2/audit-logs/INVOICE/:id/timeline` */
export interface InvoiceAuditEntryDto {
  id: string;
  actionType: string;
  actorEmail: string | null;
  message: string | null;
  status: string;
  createdAt: string;
}

/** `POST /api/v2/invoices/:id/sync-detail` */
export interface InvoiceSyncDetailDto {
  id: string;
  detailSynced: boolean;
  /** Các bước Cổng không trả dữ liệu */
  warnings: string[];
}
