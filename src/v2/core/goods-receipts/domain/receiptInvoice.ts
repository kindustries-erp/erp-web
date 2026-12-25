import type { V2SummaryMetric, V2TableQuery } from "@/v2/shared/types/v2-table";
import type {
  ReceiptInvoiceDocumentInput,
  ReceiptInvoiceOptions,
  ReceiptInvoiceProposal,
} from "./receiptInvoiceDocument";

/** Chờ hóa đơn, đã có hóa đơn, không có hóa đơn; khớp API phiếu nhập */
export const RECEIPT_INVOICE_STATUSES = [
  "PENDING",
  "INVOICED",
  "NO_INVOICE",
] as const;
export type ReceiptInvoiceStatus = (typeof RECEIPT_INVOICE_STATUSES)[number];

/** Một hóa đơn đã khớp với dòng phiếu nhập; `id` là id của cặp khớp */
export interface ReceiptMatchedInvoice {
  id: string;
  invoiceId: string;
  invoiceNo: string;
  invoiceDate: string;
  sellerName?: string | null;
  qty: number;
  matchedBy: string;
}

/** Tình trạng hóa đơn của một dòng phiếu nhập */
export interface ReceiptLineInvoice {
  invoiceStatus?: ReceiptInvoiceStatus | null;
  matchedQty?: number;
  noInvoiceQty?: number;
  matchedInvoices?: ReceiptMatchedInvoice[];
}

/** Một dòng phiếu nhập gợi ý cho dòng hóa đơn đang mở */
export interface ReceiptInvoiceCandidate {
  linkId: string;
  receiptLineId: string;
  documentId: string;
  documentNo: string;
  documentDate: string;
  supplierName: string | null;
  branchName: string | null;
  itemCode: string;
  itemName: string | null;
  unit: string | null;
  qty: number;
  openQty: number;
  /** Số hai dòng này đã khớp với nhau từ trước */
  matchedQty: number;
  unitPrice: number;
  /** Đơn giá hóa đơn lệch so với phiếu nhập; 0.04 là cao hơn 4% */
  priceDiff: number | null;
  sameSupplier: boolean;
}

/** Đơn mua cùng nhà cung cấp, cùng mã còn chưa nhận đủ hàng */
export interface ReceiptInvoiceOpenOrder {
  orderId: string;
  orderNo: string;
  orderDate: string;
  remainingQty: number;
}

export interface ReceiptInvoiceCandidates {
  /** Số còn khớp được của dòng đang xét; null khi dòng chưa đủ điều kiện khớp */
  openQty: number | null;
  items: ReceiptInvoiceCandidate[];
  openOrders: ReceiptInvoiceOpenOrder[];
}

/** Một dòng phiếu nhập đang chờ hóa đơn */
export interface PendingReceiptLine {
  lineId: string;
  receiptId: string;
  receiptNo: string;
  receiptDate: string;
  supplierName: string | null;
  branchName: string | null;
  orderNo: string | null;
  itemCode: string;
  itemName: string;
  unit: string | null;
  qty: number;
  openQty: number;
  unitCost: number;
  openAmount: number;
  daysWaiting: number;
  suggestionCount: number;
}

/** Một phiếu nhập đã khớp với dòng hóa đơn; `id` là id của cặp khớp */
export interface InvoiceMatchedReceipt {
  id: string;
  qty: number;
  receiptNo: string;
  receiptDate: string;
}

export interface ReceiptInvoiceMatchInput {
  linkId: string;
  receiptLineId: string;
  /** Tổng số khớp của cặp; gửi lại cặp đã có thì thay số cũ */
  qty: number;
}

/** Dòng hóa đơn đang được tìm phiếu nhập để khớp, kèm chữ mô tả hiện trên cửa sổ */
export interface ReceiptInvoiceTarget {
  id: string;
  label: string;
}

/** Hợp đồng API hóa đơn của phiếu nhập; module cung cấp endpoint riêng */
export interface ReceiptInvoiceApi {
  pending: (query: V2TableQuery) => Promise<{
    items: PendingReceiptLine[];
    total: number;
    summaries?: Record<string, V2SummaryMetric | null>;
  }>;
  candidates: (
    target: ReceiptInvoiceTarget,
  ) => Promise<ReceiptInvoiceCandidates>;
  /** Phiếu nhập đã khớp với một dòng hóa đơn */
  matchedReceipts: (invoiceItemId: string) => Promise<InvoiceMatchedReceipt[]>;
  match: (items: ReceiptInvoiceMatchInput[]) => Promise<unknown>;
  removeMatch: (matchId: string) => Promise<unknown>;
  /** Hóa đơn chọn được cho cả phiếu nhập */
  invoicesOfReceipt: (
    receiptId: string,
    search: string,
  ) => Promise<ReceiptInvoiceOptions>;
  /** Các món của phiếu đã xếp sẵn với dòng của hóa đơn */
  proposal: (
    receiptId: string,
    invoiceId: string,
  ) => Promise<ReceiptInvoiceProposal>;
  matchInvoice: (
    receiptId: string,
    invoiceId: string,
    items: ReceiptInvoiceDocumentInput[],
  ) => Promise<unknown>;
  /** Gỡ hóa đơn khỏi mọi món của phiếu */
  removeInvoice: (receiptId: string, invoiceId: string) => Promise<unknown>;
  confirmNoInvoice: (receiptLineIds: string[]) => Promise<unknown>;
  revertNoInvoice: (receiptLineIds: string[]) => Promise<unknown>;
}

/** Chênh giá trên mức này thì phần mềm không tự khớp, cửa sổ chọn tô cảnh báo */
export const PRICE_DIFF_WARNING = 0.01;
const EPS = 0.0005;

/** `0.04` thành `+4%` */
export const formatPriceDiff = (ratio: number) =>
  `${ratio > 0 ? "+" : ""}${(ratio * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`;

export const pairKeyOf = (
  row: Pick<ReceiptInvoiceCandidate, "linkId" | "receiptLineId">,
) => `${row.linkId}|${row.receiptLineId}`;

/** Trạng thái hiện trên dòng; phiếu chưa lưu chưa có trạng thái từ API nên suy từ `hasInvoice` */
export const receiptLineInvoiceStatus = (
  line: ReceiptLineInvoice & { hasInvoice?: boolean },
): ReceiptInvoiceStatus =>
  line.invoiceStatus ?? (line.hasInvoice === false ? "NO_INVOICE" : "PENDING");

/** Trạng thái của cả phiếu: còn dòng chờ thì là chờ */
export function receiptInvoiceStatusOf(
  lines: readonly (ReceiptLineInvoice & { hasInvoice?: boolean })[],
): ReceiptInvoiceStatus | null {
  const statuses = lines.map(receiptLineInvoiceStatus);
  if (!statuses.length) return null;
  if (statuses.includes("PENDING")) return "PENDING";
  return statuses.includes("INVOICED") ? "INVOICED" : "NO_INVOICE";
}

/** Số điền sẵn khi tích một dòng: phần còn lại của dòng đang xét, không quá số còn của dòng gợi ý */
export const suggestMatchQty = (
  openQty: number,
  picked: Record<string, number>,
  row: ReceiptInvoiceCandidate,
): number => {
  const used = Object.values(picked).reduce((sum, qty) => sum + qty, 0);
  return Math.max(
    0,
    Math.round(Math.min(openQty - used, row.openQty) * 1000) / 1000,
  );
};

/** Lỗi của lựa chọn hiện tại; null là gửi được */
export function matchSelectionError(
  openQty: number,
  picked: Record<string, number>,
  rows: readonly ReceiptInvoiceCandidate[],
): "EMPTY" | "OVER_TOTAL" | "OVER_LINE" | null {
  const entries = rows.filter((row) => pairKeyOf(row) in picked);
  if (!entries.length || entries.some((row) => !(picked[pairKeyOf(row)] > 0)))
    return "EMPTY";
  if (entries.some((row) => picked[pairKeyOf(row)] > row.openQty + EPS))
    return "OVER_LINE";
  const total = entries.reduce((sum, row) => sum + picked[pairKeyOf(row)], 0);
  return total > openQty + EPS ? "OVER_TOTAL" : null;
}

/** Nội dung gửi API: cặp đã khớp từ trước thì cộng số cũ vì API thay số chứ không cộng dồn */
export const toMatchInputs = (
  picked: Record<string, number>,
  rows: readonly ReceiptInvoiceCandidate[],
): ReceiptInvoiceMatchInput[] =>
  rows
    .filter((row) => pairKeyOf(row) in picked)
    .map((row) => ({
      linkId: row.linkId,
      receiptLineId: row.receiptLineId,
      qty:
        Math.round((picked[pairKeyOf(row)] + (row.matchedQty ?? 0)) * 1000) /
        1000,
    }));

/** Ngày `yyyy-MM-dd` thành `dd/MM/yyyy`, không đổi múi giờ */
export const formatReceiptDay = (value?: string | null): string => {
  const [year, month, day] = (value ?? "").slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : "—";
};
