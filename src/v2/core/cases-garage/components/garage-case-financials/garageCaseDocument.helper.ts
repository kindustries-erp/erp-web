import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell/v2TableDate";
import type { TranslateFn } from "@/v2/shared/components/organisms/v2-document-traceability";
import type {
  GarageCaseLinkedInvoiceDetail,
  GarageCaseSettlementDetail,
} from "../../cases";
import {
  GarageCaseDocumentKind,
  GarageCaseSide,
  type GarageCaseDocumentRef,
} from "./garageCaseFinancials.type";

const K = "v2.garageCaseFinancials.";

export const INSURER_PAYER_TYPE = "BH";
const MANUAL_CHANNEL = "OFF_SYSTEM_MANUAL";

export const joinParts = (parts: (string | null | undefined)[]): string =>
  parts.filter(Boolean).join(" · ");

export const formatDocumentDate = (value: string | null): string | null =>
  formatDateTimeParts(value)?.date ?? null;

/** Tỷ trọng trên tổng; không có tổng thì không tính. */
export function formatShare(
  amount: number | null,
  total: number | null,
): string {
  if (amount === null || !total || total <= 0) return "—";
  return `${((amount / total) * 100).toLocaleString("vi-VN", {
    maximumFractionDigits: 1,
  })}%`;
}

/** Nguồn ghi nhận của khoản thu, chi. */
export function settlementSourceLabel(
  item: GarageCaseSettlementDetail,
  t: TranslateFn,
): string {
  if (item.sourceChannel === MANUAL_CHANNEL) return t(`${K}source.manual`);
  if (item.cashflowVoucherId) return t(`${K}source.cashBook`);
  if (item.bankTransactionId) return t(`${K}source.bank`);
  return t(`${K}source.system`);
}

/** Loại khoản đã ghi; mã chưa có nhãn thì giữ nguyên mã. */
export function settlementCategoryLabel(
  category: string | null,
  t: TranslateFn,
): string | null {
  if (!category) return null;
  const key = `${K}category.${category}`;
  const label = t(key);
  return label === key ? category : label;
}

export function settlementTitle(
  item: GarageCaseSettlementDetail,
  t: TranslateFn,
): string {
  const kind = t(
    `${K}settlement.${item.settlementType === "RECEIPT" ? "receipt" : "payment"}`,
  );
  const reference = item.receiptNumber || item.referenceNumber;
  return reference ? `${kind} ${reference}` : kind;
}

export function invoiceTitle(
  item: GarageCaseLinkedInvoiceDetail,
  t: TranslateFn,
): string {
  const kind = t(`${K}invoice.${item.linkType === "OUT" ? "out" : "in"}`);
  return item.invoiceNo ? `${kind} #${item.invoiceNo}` : kind;
}

export interface GarageCaseDocumentRow {
  key: string;
  title: string;
  subtitle: string;
  amount: number | null;
  /** Chỉ khoản thu, chi mới cộng vào số đã thu, đã chi. */
  counted: boolean;
  /** Người trả ghi trên khoản thu; không suy từ tên đối tác. */
  insurerPaid: boolean;
  invoiceDeleted: boolean;
  ref: GarageCaseDocumentRef;
}

/** Dòng của một phía: khoản thu/chi trước, hóa đơn tham chiếu sau; giữ thứ tự API trả. */
export function buildGarageCaseDocumentRows(
  side: GarageCaseSide,
  settlements: GarageCaseSettlementDetail[],
  invoices: GarageCaseLinkedInvoiceDetail[],
  t: TranslateFn,
): GarageCaseDocumentRow[] {
  const receivable = side === GarageCaseSide.RECEIVABLE;
  const settlementRows = settlements
    .filter((s) => (s.settlementType === "RECEIPT") === receivable)
    .map<GarageCaseDocumentRow>((record) => ({
      key: `settlement-${record.id}`,
      title: settlementTitle(record, t),
      subtitle: joinParts([
        formatDocumentDate(record.transDate),
        settlementSourceLabel(record, t),
        settlementCategoryLabel(record.category, t),
        record.partnerName || record.correspondentName,
        record.note,
      ]),
      amount: record.amount,
      counted: true,
      insurerPaid: receivable && record.payerType === INSURER_PAYER_TYPE,
      invoiceDeleted: false,
      ref: { kind: GarageCaseDocumentKind.SETTLEMENT, record },
    }));
  const invoiceRows = invoices
    .filter((i) => (i.linkType === "OUT") === receivable)
    .map<GarageCaseDocumentRow>((record) => ({
      key: `invoice-${record.id}`,
      title: invoiceTitle(record, t),
      subtitle: joinParts([
        formatDocumentDate(record.invoiceDate),
        record.serialNo,
        receivable ? record.buyerName : record.sellerName,
      ]),
      amount: record.totalAmount,
      counted: false,
      insurerPaid: false,
      invoiceDeleted: record.isInvoiceDeleted,
      ref: { kind: GarageCaseDocumentKind.INVOICE, record },
    }));
  return [...settlementRows, ...invoiceRows];
}
