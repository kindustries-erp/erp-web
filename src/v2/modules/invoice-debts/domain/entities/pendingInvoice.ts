/** Số còn chờ hóa đơn của một đối tượng ở một chi nhánh (TK treo 335 bên mua, 3387 bên bán). */
export interface PendingInvoiceBalance {
  id: string;
  partnerId: string | null;
  taxCode: string | null;
  partnerName: string | null;
  branchId: string | null;
  branchCode: string | null;
  branchName: string | null;
  /** Âm là hóa đơn đã tất toán nhiều hơn số treo */
  balance: number;
  /** Phần thuộc bút toán chờ duyệt */
  pendingBalance: number;
  /** yyyy-MM-dd */
  firstEntryDate: string | null;
  /** yyyy-MM-dd */
  lastEntryDate: string | null;
}
