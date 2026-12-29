import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell/v2TableDate";
import type { TranslateFn } from "@/v2/shared/components/organisms/v2-document-traceability";
import type {
  GarageCaseLinkedInvoiceDetail,
  GarageCaseSettlementDetail,
} from "../../cases";

const K = "v2.garageCaseFinancials.";

export const INSURER_PAYER_TYPE = "BH";
const MANUAL_CHANNEL = "OFF_SYSTEM_MANUAL";

export const joinParts = (parts: (string | null | undefined)[]): string =>
  parts.filter(Boolean).join(" · ");

export const formatDocumentDate = (value: string | null): string | null =>
  formatDateTimeParts(value)?.date ?? null;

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
