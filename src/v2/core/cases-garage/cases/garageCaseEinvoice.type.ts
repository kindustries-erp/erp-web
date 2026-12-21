/** Người mua của hóa đơn nháp Viettel SInvoice. */
export enum GarageCaseEinvoiceRole {
  CUSTOMER = "CUSTOMER",
  INSURER = "INSURER",
}

/** Trạng thái nháp: PENDING đang gửi, SENT đã có nháp, ISSUED đã phát hành, FAILED lỗi (tạo lại được). */
export enum GarageCaseEinvoiceStatus {
  PENDING = "PENDING",
  SENT = "SENT",
  ISSUED = "ISSUED",
  FAILED = "FAILED",
}

export interface GarageCaseEinvoiceDraft {
  id: string;
  buyerRole: GarageCaseEinvoiceRole;
  status: GarageCaseEinvoiceStatus;
  attempt: number;
  transactionUuid: string;
  supplierTaxCode: string;
  templateCode: string;
  invoiceSeries: string;
  totalAmountWithTax: number;
  invoiceNo: string | null;
  reservationCode: string | null;
  issuedAt: string | null;
  errorMessage: string | null;
  createdAt: string;
}

export interface GarageCaseEinvoiceDraftsResponse {
  items: GarageCaseEinvoiceDraft[];
  extraData: {
    /** Người mua tạo được nháp (phiếu kết thúc, muốn xuất hóa đơn, phần tiền > 0). */
    availableRoles: GarageCaseEinvoiceRole[];
    /** Trang SInvoice để mở nháp (Viettel không có link riêng từng nháp). */
    portalUrl: string;
  };
}

export interface GarageCaseEinvoiceCreateResponse {
  /** `false` khi đã có nháp: trả nháp cũ. */
  created: boolean;
  draft: GarageCaseEinvoiceDraft;
}

export interface GarageCaseEinvoicePdf {
  fileName: string;
  /** PDF base64. */
  base64: string;
}

/**
 * Phiếu tạo được hóa đơn nháp: đã kết thúc và chọn "Xuất hóa đơn" (backend kiểm lại). Dòng danh sách có
 * `wantsInvoice`, chi tiết phiếu có `quoteDetail.wantsInvoice`.
 */
export const isGarageCaseEinvoiceEligible = (record: {
  status: string;
  wantsInvoice?: boolean | null;
  quoteDetail?: { wantsInvoice?: boolean | null } | null;
}): boolean =>
  record.status === "COMPLETED" &&
  (record.wantsInvoice ?? record.quoteDetail?.wantsInvoice) === true;

/** Nháp còn hiệu lực của một bên (bỏ nháp lỗi); danh sách từ API đã xếp mới nhất trước. */
export const liveGarageCaseEinvoiceDraft = (
  items: readonly GarageCaseEinvoiceDraft[],
  role: GarageCaseEinvoiceRole,
): GarageCaseEinvoiceDraft | undefined =>
  items.find(
    (d) => d.buyerRole === role && d.status !== GarageCaseEinvoiceStatus.FAILED,
  );
