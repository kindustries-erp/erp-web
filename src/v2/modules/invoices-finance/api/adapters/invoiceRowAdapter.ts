import {
  isCountedTaxStatus,
  resolveInvoicePartnerName,
  type FakeInvoice,
  type InvoiceDirection,
} from "@/v2/core/invoices";
import type {
  InvoiceDto,
  InvoiceItemDto,
  InvoiceLineItem,
  InvoicePartnerItem,
  InvoicePartnerItemDto,
  InvoicePartnerLine,
  InvoicePartnerLineDto,
  InvoiceSummariesDto,
} from "@/v2/core/invoices";
import { resolveBranchIds } from "@/v2/shared/utils/branchIds";

const toAmount = (value?: number | string | null) => Number(value ?? 0) || 0;

/** API cũ chưa trả trường thì để trống, màn hình tự suy theo `resolveInvoiceDebt`. */
const toOptionalAmount = (value?: number | string | null) =>
  value == null ? undefined : toAmount(value);

const toNullableNumber = (value?: number | string | null) =>
  value == null ? null : Number(value);

const toInvoiceLineItem = (item: InvoiceItemDto): InvoiceLineItem => ({
  id: item.id,
  lineNo: item.lineNo ?? null,
  itemCode: item.itemCode ?? null,
  description: item.description ?? "",
  unit: item.unit ?? null,
  quantity: toNullableNumber(item.quantity),
  unitPrice: toNullableNumber(item.unitPrice),
  preVatAmount: toAmount(item.preVatAmount),
  discountAmount: toAmount(item.discountAmount),
  vatRate: toNullableNumber(item.vatRate),
  vatRateLabel: item.vatRateLabel ?? null,
  vatAmount: toAmount(item.vatAmount),
  totalAmount: toAmount(item.totalAmount),
  lineKind: item.lineKind ?? null,
  computedFields: item.computedFields ?? [],
});

/** Một dòng của bảng kê dòng hàng theo đối tác */
export const toInvoicePartnerLine = (
  line: InvoicePartnerLineDto,
): InvoicePartnerLine => ({
  ...toInvoiceLineItem(line),
  invoiceId: line.invoiceId,
  invoiceNo: line.invoiceNo ?? "",
  serialNo: line.serialNo ?? "",
  invoiceDate: line.invoiceDate ?? "",
  isCounted: line.isCounted,
  partner: line.partner ?? "",
  taxCode: line.taxCode ?? "",
  taxInvoiceStatus: line.taxInvoiceStatus ?? null,
  branchIds: line.branchIds ?? [],
  branches: line.branches ?? [],
});

/** Một mặt hàng của bảng kê gom theo mặt hàng */
export const toInvoicePartnerItem = (
  item: InvoicePartnerItemDto,
): InvoicePartnerItem => ({
  ...item,
  itemCode: item.itemCode ?? null,
  description: item.description ?? null,
  unit: item.unit ?? null,
  averageUnitPrice: item.averageUnitPrice ?? null,
  invoiceDate: item.invoiceDate ?? "",
});

/** Chuyển một dòng API sang shape cột V2 (`FakeInvoice`) */
export function toInvoiceRow(
  inv: InvoiceDto,
  direction: InvoiceDirection,
): FakeInvoice {
  const isIn = (inv.direction ?? direction) === "IN";
  const preVatAmount = toAmount(inv.preVatAmount);
  const vatAmount = toAmount(inv.vatAmount);
  const totalAmount = toAmount(inv.totalAmount);
  const netOffAmount = toAmount(inv.netOffAmount);
  return {
    id: inv.id,
    direction: inv.direction ?? direction,
    invoiceNo: inv.invoiceNo ?? "",
    serialNo: inv.serialNo ?? "",
    invoiceDate: inv.invoiceDate ? inv.invoiceDate.split("T")[0] : "",
    partner:
      resolveInvoicePartnerName({ ...inv, direction: isIn ? "IN" : "OUT" }) ??
      inv.partner ??
      "",
    taxCode: (isIn ? inv.sellerTaxCode : inv.buyerTaxCode) ?? inv.taxCode ?? "",
    taxTab: (inv.taxTab ?? "new") as FakeInvoice["taxTab"],
    branchId: inv.branchId ?? "",
    branchIds: resolveBranchIds(inv),
    branches: inv.branches ?? undefined,
    status: inv.status ?? null,
    categoryId: inv.categoryId ?? null,
    categoryCode: inv.categoryCode ?? null,
    categoryName: inv.categoryName ?? null,
    categoryGroup: inv.categoryGroup ?? null,
    suggestedAccounting: inv.suggestedAccounting ?? null,
    preVat: preVatAmount,
    vat: vatAmount,
    total: totalAmount,
    paid: netOffAmount,
    posting:
      inv.postingStatus === "POSTED" || inv.postingStatus === "PENDING"
        ? inv.postingStatus
        : "UNPOSTED",
    note: inv.notes ?? inv.description ?? "",
    sellerName: inv.sellerName,
    sellerTaxCode: inv.sellerTaxCode,
    sellerAddress: inv.sellerAddress ?? null,
    sellerBank: inv.sellerBank ?? null,
    buyerName: inv.buyerName,
    buyerPersonalName: inv.buyerPersonalName ?? null,
    buyerTaxCode: inv.buyerTaxCode,
    buyerCccd: inv.buyerCccd ?? null,
    buyerAddress: inv.buyerAddress ?? null,
    taxInvoiceStatus: inv.taxInvoiceStatus,
    relatedInvoiceNo: inv.relatedInvoiceNo ?? null,
    relatedSerialNo: inv.relatedSerialNo ?? null,
    postingStatus: inv.postingStatus,
    description: inv.description ?? null,
    notes: inv.notes ?? undefined,
    preVatAmount,
    vatAmount,
    totalAmount,
    vatRate: inv.vatRate == null ? null : Number(inv.vatRate),
    discountAmount: toAmount(inv.discountAmount),
    grossAmount: toAmount(
      inv.grossAmount ?? preVatAmount + toAmount(inv.discountAmount),
    ),
    isCounted: inv.isCounted ?? isCountedTaxStatus(inv.taxInvoiceStatus),
    relations: inv.relations ?? [],
    adjustmentAmount: toOptionalAmount(inv.adjustmentAmount),
    adjustmentCount: inv.adjustmentCount ?? 0,
    effectiveAmount: toOptionalAmount(inv.effectiveAmount),
    overpaidAmount: toOptionalAmount(inv.overpaidAmount),
    netOffAmount,
    remainingAmount: toOptionalAmount(inv.remainingAmount),
    settlementOrder: inv.settlementOrder ?? null,
    licensePlate: inv.licensePlate ?? null,
    pdfSource: inv.pdfSource ?? null,
    pdfStatus: inv.pdfStatus ?? null,
    pdfError: inv.pdfError ?? null,
    providerCode: inv.providerCode ?? null,
    lookupUrl: inv.lookupUrl ?? null,
    lookupCode: inv.lookupCode ?? null,
    pdfFileKey: inv.pdfFileKey ?? null,
    xmlFileKey: inv.xmlFileKey ?? null,
    attachmentCount: inv.attachmentCount ?? 0,
    items: inv.items?.map(toInvoiceLineItem),
    createdAt: inv.createdAt ?? null,
    updatedAt: inv.updatedAt ?? null,
  };
}

/**
 * `summaries` của API v2 → giữ đúng các key API đã trả (kể cả `null`).
 * Key không có trong kết quả không được điền: bảng tự tính, không hiện 0 giả.
 */
export function toInvoiceSummary(
  summaries?: InvoiceSummariesDto,
): InvoiceSummariesDto {
  return { ...summaries };
}
