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
