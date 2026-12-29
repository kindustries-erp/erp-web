import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { StockBalanceRow } from "./stockBalance";

/** Trạng thái ghép của một dòng hóa đơn với mã hàng, khớp API kho hóa đơn */
export const INVOICE_ITEM_LINK_STATUSES = [
  "PENDING",
  "MATCHED",
  "POSTED",
  "SHORT",
  "IGNORED",
] as const;
export type InvoiceItemLinkStatus = (typeof INVOICE_ITEM_LINK_STATUSES)[number];

/** `garage`: chỉ hóa đơn đã có dòng ghép mã hàng; `all`: mọi hóa đơn */
export type InvoiceItemLinkScope = "garage" | "all";

/** Một dòng hóa đơn kèm tình trạng ghép; `id` là id dòng hóa đơn */
export interface InvoiceItemLinkRow {
  id: string;
  invoiceId: string;
  invoiceNo: string;
  serialNo: string | null;
  invoiceDate: string;
  direction: "IN" | "OUT";
  partnerName: string | null;
  lineNo: number | null;
  description: string | null;
  /** Mã phân loại do phân hệ hóa đơn gán, không phải mã hàng */
  sourceItemCode: string | null;
  unit: string | null;
  qty: number;
  unitPrice: number;
  status: InvoiceItemLinkStatus;
  itemCode: string | null;
  itemName: string | null;
  matchedBy: "AUTO" | "MANUAL" | null;
  note: string | null;
  /** Dòng hóa đơn đứng thay cho một mặt hàng khác: ghép mã thực, không học tên */
  isSubstitute?: boolean;
  /** Dòng phiếu nhập không hóa đơn mà dòng này đang bù */
  offsetReceiptLineId?: string | null;
  offsetQty?: number | null;
  offsetReceiptNo?: string | null;
  /** Phần của số bù rơi vào hàng đã xuất kho trước khi hóa đơn về */
  offsetIssuedQty?: number | null;
  /** Món ghi trên hóa đơn mà kho hóa đơn theo dõi (dòng thay thế) */
  invoiceItemCode?: string | null;
  invoiceItemName?: string | null;
  /** Hóa đơn mua tự ghép vào món chỉ có trên hóa đơn, chưa chọn hàng thực và phiếu nhập được bù */
  needsOffset?: boolean;
  /** Số đã khớp với phiếu nhập chờ hóa đơn (dòng mua) */
  receiptMatchedQty?: number;
  /** Còn phiếu nhập cùng mã, cùng nhà cung cấp chờ hóa đơn */
  receiptSuggested?: boolean;
}

/** Món chỉ có trên hóa đơn (không vào kho thật) để chọn cho dòng thay thế */
export interface InvoiceOnlyItemOption {
  itemCode: string;
  itemName: string;
  unit?: string | null;
}

/** Dòng phiếu nhập không hóa đơn có thể bù bằng một dòng hóa đơn thay thế */
export interface InvoiceOffsetCandidate {
  id: string;
  receiptId: string;
  receiptNo: string;
  receiptDate: string;
  supplierName: string | null;
  branchName: string | null;
  itemCode: string;
  unit: string | null;
  qtyReceived: number;
  unitCost: number;
  /** Số chưa được hóa đơn nào bù */
  remainingQty: number;
  /** Số bù được: phần chưa bù của dòng, kể cả hàng đã xuất kho */
  maxOffsetQty: number;
  /** Trong phần chưa bù, số đã xuất kho: bù thì chỉ chuyển sổ kế toán, không chuyển ngăn kho */
  issuedQty?: number;
  /** Phiếu nhập của chính bên xuất hóa đơn */
  sameSupplier: boolean;
}

/** Hóa đơn đang bù cho một dòng phiếu nhập */
export interface ReceiptInvoiceOffset {
  receiptLineId: string;
  qty: number;
  invoiceId: string;
  invoiceNo: string;
  invoiceDate: string;
  sellerName: string | null;
}

export interface InvoiceItemLinkListResult {
  items: InvoiceItemLinkRow[];
  total: number;
  statusCounts: Record<string, number>;
}

/** Ghép tay với một mã hàng, bỏ qua dòng (`ignored: true`) hoặc đưa về chờ ghép (`ignored: false`) */
export interface InvoiceItemLinkPayload {
  itemCode?: string;
  ignored?: boolean;
  /** Dòng hóa đơn đứng thay cho hàng khác; gửi kèm `itemCode` */
  substitute?: boolean;
  /** Bù một dòng phiếu nhập không hóa đơn; bỏ trống là gỡ phần bù */
  offsetReceiptLineId?: string;
  offsetQty?: number;
  /** Món ghi trên hóa đơn; bỏ trống thì dùng lại món cùng tên, chưa có thì tự tạo */
  invoiceItemCode?: string;
}

export interface InvoiceStockRescanResult {
  invoices: number;
  matched: number;
  posted: number;
  short: number;
  reversed: number;
}

/** Tồn kho hóa đơn của một mã hàng, kèm tồn kho thật để so */
export interface InvoiceStockBalanceRow extends StockBalanceRow {
  realQtyOnHand: number;
  /** Món chỉ có trên hóa đơn, không vào kho thật */
  isInvoiceOnly?: boolean;
}

/** Hợp đồng API ghép dòng hóa đơn; module cung cấp endpoint riêng */
export interface InvoiceItemLinkApi {
  listLinks: (
    query: V2TableQuery,
    scope: InvoiceItemLinkScope,
  ) => Promise<InvoiceItemLinkListResult>;
  setLink: (
    invoiceItemId: string,
    payload: InvoiceItemLinkPayload,
  ) => Promise<void>;
  rescan: (range: {
    dateFrom: string;
    dateTo: string;
  }) => Promise<InvoiceStockRescanResult>;
  /** Dòng phiếu nhập không hóa đơn cùng mã, còn bù được; module không hỗ trợ thì bỏ trống */
  offsetCandidates?: (
    invoiceItemId: string,
    itemCode: string,
  ) => Promise<InvoiceOffsetCandidate[]>;
  /** Các món chỉ có trên hóa đơn (không vào kho thật) để chọn cho dòng thay thế */
  invoiceOnlyItems?: () => Promise<InvoiceOnlyItemOption[]>;
  /** Hóa đơn đang bù cho các dòng của một phiếu nhập */
  receiptOffsets?: (receiptId: string) => Promise<ReceiptInvoiceOffset[]>;
}

/** Chênh lệch tồn hóa đơn so với tồn thật: dương là hóa đơn còn nhiều hơn hàng thật */
export const invoiceStockGap = (row: InvoiceStockBalanceRow): number =>
  Number(row.qtyOnHand ?? 0) - Number(row.realQtyOnHand ?? 0);

/** Dòng đang chờ xử lý: chưa ghép hoặc bán vượt tồn hóa đơn */
export const isInvoiceLinkOpen = (status: InvoiceItemLinkStatus): boolean =>
  status === "PENDING" || status === "SHORT";

/** Khoảng ngày quét lại mặc định: `days` ngày gần nhất tính đến hôm nay (giờ máy) */
export function recentDateRange(days: number, now = new Date()) {
  const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const from = new Date(now);
  from.setDate(from.getDate() - (days - 1));
  return { dateFrom: iso(from), dateTo: iso(now) };
}
