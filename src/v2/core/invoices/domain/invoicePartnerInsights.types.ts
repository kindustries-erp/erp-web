import type { V2PaginationMeta } from "@/v2/shared/types/v2-pagination";
import type { InvoiceSummariesDto } from "./invoice.types";

/** Một mặt hàng gom từ nhiều dòng hóa đơn cùng đối tác (cùng mã, tên và ĐVT). */
export interface InvoicePartnerItem {
  id: string;
  itemCode: string | null;
  description: string | null;
  unit: string | null;
  quantity: number;
  /** `null` = tổng số lượng bằng 0, không có đơn giá bình quân */
  averageUnitPrice: number | null;
  preVatAmount: number;
  vatAmount: number;
  totalAmount: number;
  lineCount: number;
  /** Ngày hóa đơn gần nhất, yyyy-MM-dd */
  invoiceDate?: string;
}

export type InvoicePartnerItemDto = Pick<
  InvoicePartnerItem,
  "id" | "quantity" | "preVatAmount" | "vatAmount" | "totalAmount" | "lineCount"
> & {
  itemCode?: string | null;
  description?: string | null;
  unit?: string | null;
  averageUnitPrice?: number | null;
  invoiceDate?: string | null;
};

export interface InvoicePartnerItemsResponseDto {
  items: InvoicePartnerItemDto[];
  pagination: V2PaginationMeta;
  summaries: InvoiceSummariesDto;
}

export interface InvoicePartnerDebtNote {
  /** Số hóa đơn */
  count: number;
  amount: number;
}

export interface InvoicePartnerDebtMonth {
  /** yyyy-MM */
  month: string;
  invoiced: number;
  /** Tiền về trong tháng, theo ngày dòng tiền */
  collected: number;
  /** Dư cuối tháng */
  balance: number;
  /** Phần trăm đã thu của các hóa đơn xuất trong tháng; trống khi tháng không có giá trị dương */
  collectionRate?: number | null;
}

/** Phân tích công nợ của một đối tác, một chiều hóa đơn. Mua vào: "đã thu" nghĩa là đã trả. */
export interface InvoicePartnerDebt {
  /** Ngày tính tuổi nợ, yyyy-MM-dd */
  asOf: string;
  totals: {
    invoiceCount: number;
    invoiced: number;
    collected: number;
    remaining: number;
    collectionRate?: number | null;
  };
  aging: {
    aging0_30: number;
    aging31_60: number;
    aging61_90: number;
    agingOver90: number;
  };
  notes: {
    /** Hóa đơn điều chỉnh giảm chưa ghép hết, số âm */
    unmatchedReduction: InvoicePartnerDebtNote;
    overCollected: InvoicePartnerDebtNote;
    /** Tiền đang gắn vào hóa đơn bị thay thế hoặc bị hủy */
    inactiveInvoices: InvoicePartnerDebtNote;
    offsetImbalance: number;
  };
  months: InvoicePartnerDebtMonth[];
}
