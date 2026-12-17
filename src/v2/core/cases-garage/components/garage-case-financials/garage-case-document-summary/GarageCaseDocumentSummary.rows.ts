import type { DrawerRowProps } from "@/v2/shared/components/molecules/v2-drawer-field";
import type {
  TraceabilityNode,
  TranslateFn,
} from "@/v2/shared/components/organisms/v2-document-traceability";
import type {
  GarageCaseLinkedInvoiceDetail,
  GarageCaseSettlementDetail,
} from "../../../cases";
import { formatQuoteMoney } from "../../garage-case-quote/garage-quote-summary/GarageQuoteSummary.sections";
import {
  formatDocumentDate,
  INSURER_PAYER_TYPE,
  invoiceTitle,
  settlementCategoryLabel,
  settlementSourceLabel,
  settlementTitle,
} from "../garageCaseDocument.helper";
import {
  GarageCaseDocumentKind,
  type GarageCaseDocumentRef,
} from "../garageCaseFinancials.type";

const K = "v2.garageCaseFinancials.document.";

type Field = [key: string, value: string | null | undefined];

/** Dòng không có giá trị thì bỏ, để bảng tóm tắt chỉ hiện dữ liệu đã ghi. */
const toRows = (fields: Field[], t: TranslateFn) =>
  fields
    .filter((field): field is [string, string] => Boolean(field[1]))
    .map<DrawerRowProps & { key: string }>(([key, value]) => ({
      key,
      label: t(`${K}${key}`),
      value,
      multiline: 3,
    }));

const optionalMoney = (value: number | null | undefined) =>
  value === null || value === undefined ? null : formatQuoteMoney(value);

function settlementFields(
  item: GarageCaseSettlementDetail,
  t: TranslateFn,
): Field[] {
  const payer = item.payerType === INSURER_PAYER_TYPE ? "INSURER" : "CUSTOMER";
  return [
    ["amount", formatQuoteMoney(item.amount)],
    ["date", formatDocumentDate(item.transDate)],
    ["source", settlementSourceLabel(item, t)],
    ["category", settlementCategoryLabel(item.category, t)],
    [
      "payer",
      item.settlementType === "RECEIPT"
        ? t(`v2.garageCaseFinancials.summary.payer.${payer}`)
        : null,
    ],
    ["receiptNumber", item.receiptNumber],
    ["referenceNumber", item.referenceNumber],
    ["bankName", item.bankName],
    ["accountNumber", item.accountNumber],
    ["correspondent", item.correspondentName],
    ["cashBook", item.cashBookName],
    ["partner", item.partnerName],
    ["note", item.note],
  ];
}

function invoiceFields(item: GarageCaseLinkedInvoiceDetail): Field[] {
  return [
    ["invoiceNo", item.invoiceNo],
    ["serialNo", item.serialNo],
    ["invoiceDate", formatDocumentDate(item.invoiceDate)],
    ["seller", item.sellerName],
    ["buyer", item.buyerName],
    ["description", item.description],
    ["preVat", optionalMoney(item.preVatAmount)],
    ["vat", optionalMoney(item.vatAmount)],
    ["total", optionalMoney(item.totalAmount)],
    ["bankSettled", formatQuoteMoney(item.bankSettledAmount)],
    ["note", item.note],
  ];
}

const nodeFields = (node: TraceabilityNode): Field[] => [
  ["docNo", node.docNo],
  ["date", formatDocumentDate(node.date ?? null)],
  ["amount", optionalMoney(node.amount)],
  ["netOff", optionalMoney(node.netOffAmount)],
  ["partner", node.partnerName],
];

export function buildGarageDocumentSummary(
  document: GarageCaseDocumentRef,
  t: TranslateFn,
) {
  switch (document.kind) {
    case GarageCaseDocumentKind.SETTLEMENT:
      return {
        title: settlementTitle(document.record, t),
        rows: toRows(settlementFields(document.record, t), t),
        deleted: false,
      };
    case GarageCaseDocumentKind.INVOICE:
      return {
        title: invoiceTitle(document.record, t),
        rows: toRows(invoiceFields(document.record), t),
        deleted: document.record.isInvoiceDeleted,
      };
    default:
      return {
        title: document.node.title,
        rows: toRows(nodeFields(document.node), t),
        deleted: false,
      };
  }
}
