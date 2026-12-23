/** Trạng thái nháp: PENDING đang gửi, SENT đã có nháp, ISSUED đã phát hành, FAILED lỗi hoặc đã xóa. */
export enum EinvoiceDraftStatus {
  PENDING = "PENDING",
  SENT = "SENT",
  ISSUED = "ISSUED",
  FAILED = "FAILED",
}

/** Nguồn của nháp; backend có thể thêm loại khác. */
export const EinvoiceDraftSource = {
  MANUAL: "MANUAL",
  GARAGE_CASE: "GARAGE_CASE",
} as const;

export interface ManualEinvoiceBuyer {
  name: string;
  taxCode?: string | null;
  address?: string | null;
  email?: string | null;
  phone?: string | null;
  idNumber?: string | null;
}

export interface ManualEinvoiceLine {
  itemCode?: string | null;
  itemName: string;
  unitName?: string | null;
  quantity: number;
  unitPrice: number;
  /** Trống là không chịu thuế. */
  taxRate?: number | null;
}

/** Nội dung hóa đơn nhập tay gửi lên `api/v2/einvoice-drafts-finance`. */
export interface ManualEinvoice {
  buyer: ManualEinvoiceBuyer;
  lines: ManualEinvoiceLine[];
  note?: string | null;
}

export interface EinvoiceDraftRow {
  id: string;
  documentType: string;
  documentId: string;
  documentCode: string | null;
  status: EinvoiceDraftStatus;
  transactionUuid: string;
  invoiceSeries: string;
  totalAmountWithTax: number;
  summary: { buyerName: string | null; buyerTaxCode: string | null } | null;
  /** Trang nháp SInvoice đã lọc sẵn theo ngày tạo và MST. */
  portalUrl: string;
  /** Mở thẳng màn hình sửa nháp; trống khi chưa biết id nháp trên SInvoice. */
  editUrl: string | null;
  invoiceNo: string | null;
  errorMessage: string | null;
  createdAt: string;
  /** Nội dung đã nhập; chỉ có ở nháp nhập tay. */
  manual: ManualEinvoice | null;
  /** Hóa đơn đã đồng bộ về ứng với nháp đã phát hành. */
  financeInvoiceId: string | null;
}

export interface EinvoiceDraftCreateResult {
  /** `false` khi đã có nháp: trả nháp cũ, không gửi lại Viettel. */
  created: boolean;
  draft: Pick<EinvoiceDraftRow, "id" | "status">;
}

export interface EinvoicePdf {
  fileName: string;
  base64: string;
}

/** Phiếu garage cần mở hộp hóa đơn nháp; `null` là để người dùng chọn phiếu. */
export interface GarageEinvoiceOverlayProps {
  target: { caseId: string; caseCode: string } | null;
  onClose: () => void;
}
