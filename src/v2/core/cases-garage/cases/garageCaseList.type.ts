import type { V2PaginatedResponseWithSummaries } from "@/v2/shared/types/v2-pagination";
import type { GarageCaseLine, GarageCaseRecord } from "./garageCaseRecord.type";
import type { GarageCaseCustomAttributes } from "./garageCaseConfig.type";
import type { GarageCaseExportedEinvoice } from "./garageCaseEinvoice.type";
import type { GarageCaseInvoiceLinesSummary } from "./garageCaseInvoiceLines.type";
import type { GarageCaseWarningCode } from "./garageCaseWarning.type";

export interface GarageCaseListItem extends Omit<GarageCaseRecord, "services"> {
  category: { id: string; code: string | null; name: string | null } | null;
  /** Biên lợi nhuận (%), null khi chưa có doanh thu. */
  margin: number | null;
  /** HH chung KGara, đã nằm trong chi phí. */
  generalCommissionAmount: number;
  /** HH chung chưa biết khách hay bảo hiểm chịu: KH + BH + khoản này = tổng phải thu. */
  unassignedCommissionAmount: number;
  /** Số phải trả (chi phí trừ HH chung); null khi chưa ghi nhận chi phí. */
  payableAmount: number | null;
  /** Hoa hồng đã trả không có dòng cấn trừ; đã nằm trong `paidOutAmount`. */
  commissionPaidAmount: number;
  /** Tiền chi thường vượt phần NCC; không nằm trong `paidOutAmount`. */
  supplierExcessAmount: number;
  /** Tổng đã chi: cấn trừ chi, cộng hoa hồng đã trả, trừ chi vượt phần NCC. */
  paidOutAmount: number;
  /** Null khi chưa ghi nhận chi phí. */
  remainingPayable: number | null;
  /** Chi dư; null khi chưa ghi nhận chi phí. */
  overPaidAmount: number | null;
  /** Thu dư. */
  overCollectedAmount: number;
  agingDays: number | null;
  dataWarnings: GarageCaseWarningCode[];
  vatAmount: number | null;
  /** Tiền phụ tùng / dịch vụ: tổng trước chiết khấu của dòng còn hiệu lực; null khi phiếu không có dòng. */
  partsAmount?: number | null;
  serviceAmount?: number | null;
  /** Tách Tổng phải trả theo bút toán KGara: TK 1541, 1542, 1543, còn lại; null khi chưa có chi phí hoặc bút toán. */
  payablePartsAmount?: number | null;
  payableOutsourceAmount?: number | null;
  payableCommissionAmount?: number | null;
  payableOtherAmount?: number | null;
  /** Chiết khấu phiếu (báo giá). */
  discountAmount?: number | null;
  /** Tiền chưa thuế sau chiết khấu = tổng phải thu − thuế GTGT. */
  preTaxAmount?: number | null;
  customerReceivableAmount: number | null;
  insurerReceivableAmount: number | null;
  /** Đã thu theo bên: BH là payer BH (KGara) hoặc khoản phải thu bảo hiểm (sổ nợ V2); KH là phần còn lại. */
  customerPaidAmount?: number;
  insurerPaidAmount?: number;
  /** Còn thu theo bên; null khi phiếu chưa hoàn thành hoặc bên đó không có phần phải thu. */
  customerOutstandingAmount?: number | null;
  insurerOutstandingAmount?: number | null;
  branchName: string | null;
  linkedInvoiceCount: number;
  linkedInvoiceOutCount: number;
  linkedInvoiceInCount: number;
  linkedInvoiceNumbers: string[];
  /** Null khi không phải phiếu OJ. */
  ojHasInvoice: boolean | null;
  /** Phiếu chọn "Xuất hóa đơn"; thiếu ở API cũ. */
  wantsInvoice?: boolean;
  /** Hóa đơn Viettel đã xuất từ ERP (nháp hoặc đã phát hành); chỉ có ở danh sách. */
  einvoices?: GarageCaseExportedEinvoice[];
}

/** Đầu phiếu báo giá từ KGara; null với phiếu nhập tay. */
export interface GarageCaseQuoteDetail {
  customerAddress: string | null;
  customerPhone: string | null;
  taxCode: string | null;
  driverName: string | null;
  engineNumber: string | null;
  odometerKm: number | null;
  previousOdometerKm: number | null;
  isInsuranceVehicle: boolean;
  /** Tên bên bảo hiểm (xe bảo hiểm), nhập ở ERP. */
  insurerName?: string | null;
  /** Nhãn "Có VAT". */
  hasVatInvoice: boolean;
  /** Khách muốn xuất hóa đơn; thiếu là chưa chọn (giao diện suy từ thuế suất các dòng). */
  wantsInvoice?: boolean | null;
  /** Phiếu NATIVE xe bảo hiểm: tính thuế phần BH trả/khách trả; thiếu là theo `wantsInvoice`. */
  insuranceSplitWithTax?: boolean | null;
  goodsTotalAmount: number | null;
  preTaxAmount: number | null;
  totalPayableAmount: number | null;
  discountRate: number | null;
  discountAmount: number | null;
  deductibleAmount: number | null;
  penaltyAmount: number | null;
  afterPenaltyAmount: number | null;
  /** Nội bộ thanh toán (trước đây là Hoa hồng KH): tiền xưởng chịu thay khách. */
  generalCommissionAmount: number | null;
  /** Đã trừ Nội bộ thanh toán vào phần khách trả; thiếu là phiếu cũ chưa lưu lại. */
  internalPaymentApplied?: boolean;
  insurerCommissionAmount: number | null;
  assessorName: string | null;
  brokerCommissionAmount: number | null;
  brokerName: string | null;
  externalPartsCost: number | null;
  outsourceLaborCost: number | null;
}

export interface GarageCaseStockIssueRef {
  id: string;
  voucherNo: string;
  status: string;
  /** `INSUFFICIENT_STOCK`, `ITEM_NOT_IN_CATALOG`; null khi phiếu không chờ */
  pendingReason: string | null;
  pendingItemCodes: string[];
}

/** Tiền của một bên theo sổ công nợ. */
export interface GarageCasePayerMoney {
  due: number;
  paid: number;
  outstanding: number;
  overCollected: number;
}

export interface GarageCasePayerMoneySplit {
  customer: GarageCasePayerMoney;
  insurer: GarageCasePayerMoney;
}

export interface GarageCaseDetail extends GarageCaseListItem {
  services?: GarageCaseLine[];
  customAttributes: GarageCaseCustomAttributes;
  quoteDetail: GarageCaseQuoteDetail | null;
  /** Tiền gia công ngoài KGara không tìm được dòng tương ứng. */
  unallocatedOutsourceCost?: number;
  /** Phiếu xuất kho sinh từ phiếu dịch vụ; không có khi chưa sinh hoặc tính năng trừ kho chưa bật */
  stockIssue?: GarageCaseStockIssueRef | null;
  /** Bật "Xuất hóa đơn theo hạng mục riêng": phiếu có bộ dịch vụ xuất hóa đơn khác dịch vụ thực làm. */
  separateInvoiceLines?: boolean;
  /** Đối chiếu tổng dịch vụ xuất hóa đơn với tổng phiếu. */
  invoiceLinesSummary?: GarageCaseInvoiceLinesSummary;
  /** Tiền từng bên theo sổ công nợ, dùng cho bản in; null khi phiếu chưa có khoản nợ hoặc sổ lệch. */
  payerCollection?: GarageCasePayerMoneySplit | null;
}

export interface GarageCaseSummaryMetric {
  total: number;
  pageSubtotal: number;
  cumulative: number;
}

export type GarageCaseSummaries = Record<
  string,
  GarageCaseSummaryMetric | null
>;

export type GarageCaseListResponse = V2PaginatedResponseWithSummaries<
  GarageCaseListItem,
  GarageCaseSummaries
>;
