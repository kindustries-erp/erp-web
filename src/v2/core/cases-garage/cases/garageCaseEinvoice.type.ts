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

/** Nội dung chính của một hóa đơn (người mua và số tiền sẽ in). */
export interface GarageCaseEinvoiceSummary {
  buyerName: string | null;
  buyerTaxCode: string | null;
  buyerAddress: string | null;
  lineCount: number;
  /** Phần giảm trừ của bảo hiểm, trước thuế; 0 khi không có. */
  deductionAmount: number;
  amountBeforeTax: number;
  taxAmount: number;
  totalAmountWithTax: number;
}

/** Hóa đơn sẽ tạo cho một bên theo dữ liệu hiện tại của phiếu. */
export interface GarageCaseEinvoiceProposal {
  buyerRole: GarageCaseEinvoiceRole;
  /** Phần phải thu của bên này trên phiếu. */
  caseAmount: number;
  summary: GarageCaseEinvoiceSummary | null;
  /** Lý do chưa tạo được; `null` là đủ dữ liệu. */
  error: string | null;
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
  /** Nội dung đã gửi Viettel. */
  summary?: GarageCaseEinvoiceSummary | null;
  /** Phiếu đã đổi so với nháp đã gửi; `null` khi không so được. */
  hasChanges?: boolean | null;
  /** Trang nháp SInvoice đã lọc sẵn theo ngày tạo và MST. */
  portalUrl?: string;
  /** Link mở thẳng màn hình sửa nháp; trống khi backend chưa biết id nháp trên SInvoice. */
  editUrl?: string | null;
  invoiceNo: string | null;
  reservationCode: string | null;
  issuedAt: string | null;
  errorMessage: string | null;
  createdAt: string;
}

/** Hóa đơn Viettel đã xuất của một bên, hiện ở danh sách phiếu. */
export interface GarageCaseExportedEinvoice {
  buyerRole: `${GarageCaseEinvoiceRole}`;
  status: "SENT" | "ISSUED";
  invoiceNo: string | null;
  /** Link mở hóa đơn trên SInvoice. */
  url: string;
}

export interface GarageCaseEinvoiceDraftsResponse {
  items: GarageCaseEinvoiceDraft[];
  extraData: {
    /** Người mua tạo được nháp (phiếu kết thúc, muốn xuất hóa đơn, phần tiền > 0). */
    availableRoles: GarageCaseEinvoiceRole[];
    /** Nội dung sẽ xuất của từng bên trong `availableRoles`. */
    proposals?: GarageCaseEinvoiceProposal[];
    /** Lý do cả phiếu chưa tạo được nháp (backend trả); `null` là tạo được. */
    blockedReason?: string | null;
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

/** Các bên có thẻ hóa đơn trên màn hình: còn tạo được nháp hoặc đã từng có nháp. */
export const garageCaseEinvoiceRoles = (
  data?: GarageCaseEinvoiceDraftsResponse,
): GarageCaseEinvoiceRole[] =>
  [GarageCaseEinvoiceRole.CUSTOMER, GarageCaseEinvoiceRole.INSURER].filter(
    (role) =>
      data?.extraData.availableRoles.includes(role) ||
      data?.items.some((d) => d.buyerRole === role),
  );
