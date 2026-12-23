import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import type {
  GarageCaseDetail,
  GarageCaseLine,
  GarageCaseOrigin,
} from "../../cases";
import { splitGarageQuoteLines } from "../garage-case-quote/garage-quote-lines-table";

const num = (value: number | null | undefined) => value ?? 0;

const sum = (lines: GarageCaseLine[], pick: (line: GarageCaseLine) => number) =>
  lines.reduce((total, line) => total + pick(line), 0);

/** Số có dấu phân cách hàng nghìn kiểu vi-VN; trống (null) thì để ô trống. */
export const formatPrintNumber = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : value.toLocaleString("vi-VN");

/** Số kiểu mẫu báo giá Excel: phẩy ngăn nghìn, chấm thập phân (`1,000,000`, `1.3`); trống thì ô trống. */
export const formatQuotePrintNumber = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : value.toLocaleString("en-US");

/** Phần trăm kiểu mẫu báo giá (`0%`, `8%`); trống thì ô trống. */
export const formatQuotePrintPercent = (value: number | null | undefined) =>
  value === null || value === undefined
    ? ""
    : `${formatQuotePrintNumber(value)}%`;

/**
 * SĐT kiểu trong nước như mẫu báo giá (`0912 345 678`) từ số lưu dạng `84xxxxxxxxx` hoặc `0xxxxxxxxx`;
 * số khác dạng di động (máy bàn, số nước ngoài) in nguyên văn.
 */
export function formatPrintDomesticPhone(stored: string | null | undefined) {
  const text = stored?.trim() ?? "";
  const match = text.replace(/[\s.-]/g, "").match(/^(?:\+?84|0)(\d{9})$/);
  if (!match) return text;
  const local = match[1];
  return `0${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

/** Số 0 hoặc trống thì để ô trống (giá vốn, % chiết khấu chưa có). */
export const formatPrintNumberOrBlank = (value: number | null | undefined) =>
  value ? value.toLocaleString("vi-VN") : "";

const lineAmount = (line: GarageCaseLine) =>
  line.amountBeforeTax ?? num(line.quantity) * num(line.unitPrice);

const lineAfterDiscount = (line: GarageCaseLine) =>
  lineAmount(line) - num(line.lineDiscountAmount);

/**
 * Tổng giá vốn của dòng, khớp `lineCost` ở API: `partsCost` của phiếu nhập ở ERP (NATIVE) là tổng vốn,
 * của phiếu KGara là đơn giá vốn. Chưa có giá vốn thì `null`.
 */
export const totalCostOf = (
  line: GarageCaseLine,
  origin: GarageCaseOrigin,
): number | null => {
  if (line.totalCost) return line.totalCost;
  if (!line.partsCost) return null;
  return origin === "NATIVE"
    ? line.partsCost
    : line.partsCost * (line.quantity || 1);
};

/** Giá vốn đơn vị: tổng giá vốn chia số lượng. */
export const unitCostOf = (
  line: GarageCaseLine,
  origin: GarageCaseOrigin,
): number | null => {
  const total = totalCostOf(line, origin);
  return total === null ? null : total / (line.quantity || 1);
};

export interface GaragePrintLineRow {
  key: string;
  stt: number;
  code: string;
  name: string;
  unit: string;
  quantity: number | null;
  unitPrice: number | null;
  amount: number;
  discountRate: number | null;
  afterDiscount: number;
  taxRate: number | null;
  unitCost: number | null;
  totalCost: number | null;
  isOutsourced: boolean;
  /** Tiền gia công ngoài (GCN) của dòng. */
  outsourceCost: number | null;
}

export interface GaragePrintLineGroup {
  rows: GaragePrintLineRow[];
  amount: number;
  afterDiscount: number;
  totalCost: number;
  outsourceCost: number;
}

function toGroup(
  lines: GarageCaseLine[],
  origin: GarageCaseOrigin,
): GaragePrintLineGroup {
  return {
    rows: lines.map((line, index) => ({
      key: line.id,
      stt: index + 1,
      code: line.productCode ?? "",
      name: line.productName ?? line.description ?? "",
      unit: line.unitName ?? "",
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      amount: lineAmount(line),
      discountRate: line.lineDiscountRate,
      afterDiscount: lineAfterDiscount(line),
      taxRate: line.taxRate,
      unitCost: unitCostOf(line, origin),
      totalCost: totalCostOf(line, origin),
      isOutsourced: line.isOutsourced ?? false,
      outsourceCost: line.outsourceCost || null,
    })),
    amount: sum(lines, lineAmount),
    afterDiscount: sum(lines, lineAfterDiscount),
    totalCost: sum(lines, (line) => num(totalCostOf(line, origin))),
    outsourceCost: sum(lines, (line) => num(line.outsourceCost)),
  };
}

/** Thông tin khách và xe in trên cả hai bản in; thiếu thì chuỗi rỗng. */
export function buildGaragePrintParty(record: GarageCaseDetail) {
  const quote = record.quoteDetail;
  const received = formatDateTimeParts(record.issuedAt ?? record.receivedAt);
  const expected = formatDateTimeParts(record.expectedCompletionAt);
  return {
    caseCode: record.caseCode,
    customerName: record.voucherCustomerName ?? record.customerName ?? "",
    address: quote?.customerAddress ?? "",
    phone: formatV2Phone(quote?.customerPhone ?? record.customerPhone),
    /** SĐT kiểu trong nước cho mẫu Báo giá sửa chữa. */
    domesticPhone: formatPrintDomesticPhone(
      quote?.customerPhone ?? record.customerPhone,
    ),
    taxCode: quote?.taxCode ?? "",
    driverName: quote?.driverName ?? "",
    licensePlate: record.licensePlate ?? "",
    brand: record.vehicleBrandName ?? "",
    model: record.vehicleModelName ?? "",
    manufactureYear: record.manufactureYear
      ? String(record.manufactureYear)
      : "",
    chassisNumber: record.chassisNumber ?? "",
    engineNumber: quote?.engineNumber ?? "",
    odometer: formatPrintNumber(quote?.odometerKm),
    receivedDate: received?.date ?? "",
    receivedTime: received?.time ?? "",
    expectedDelivery: expected
      ? [expected.date, expected.time].filter(Boolean).join(" ")
      : "",
    advisorName: record.advisorName ?? "",
    requestDescription: record.requestDescription ?? "",
  };
}

export type GaragePrintParty = ReturnType<typeof buildGaragePrintParty>;

function buildTotals(record: GarageCaseDetail, all: GarageCaseLine[]) {
  const quote = record.quoteDetail;
  const subtotal = quote?.preTaxAmount ?? sum(all, lineAmount);
  const discount =
    quote?.discountAmount ?? sum(all, (line) => num(line.lineDiscountAmount));
  const vat = num(record.vatAmount);
  const total = record.totalAmountWithTax ?? subtotal - discount + vat;
  const paid = num(record.paidAmount);
  return { subtotal, discount, vat, total, paid, remaining: total - paid };
}

/** Dữ liệu bản in Báo giá sửa chữa. */
export function buildGarageRepairQuotePrint(record: GarageCaseDetail) {
  const { services, parts } = splitGarageQuoteLines(record.services);
  return {
    party: buildGaragePrintParty(record),
    services: toGroup(services, record.origin),
    parts: toGroup(parts, record.origin),
    totals: buildTotals(record, [...services, ...parts]),
  };
}

/** Dữ liệu bản in Lợi nhuận dự kiến; giá trị trống tính là 0 khi cộng trừ. */
export function buildGarageExpectedProfitPrint(record: GarageCaseDetail) {
  const { services, parts } = splitGarageQuoteLines(record.services);
  const serviceGroup = toGroup(services, record.origin);
  const partGroup = toGroup(parts, record.origin);
  const quote = record.quoteDetail;
  const totals = buildTotals(record, [...services, ...parts]);
  const afterDiscount =
    quote?.goodsTotalAmount ?? totals.subtotal - totals.discount;
  const deductible = num(quote?.deductibleAmount) + num(quote?.penaltyAmount);
  const commissions = {
    general: num(quote?.generalCommissionAmount),
    insurer: num(quote?.insurerCommissionAmount),
    broker: num(quote?.brokerCommissionAmount),
  };
  const costs = {
    partsInCase: partGroup.totalCost,
    /** Giá vốn dịch vụ không đánh dấu GCN (dòng GCN đã nằm ở `outsource`). */
    servicesInCase: sum(services, (line) =>
      line.isOutsourced ? 0 : num(totalCostOf(line, record.origin)),
    ),
    partsOutside: num(quote?.externalPartsCost),
    outsource:
      serviceGroup.outsourceCost +
      partGroup.outsourceCost +
      num(quote?.outsourceLaborCost) +
      num(record.unallocatedOutsourceCost),
  };
  const totalCost =
    costs.partsInCase +
    costs.servicesInCase +
    costs.partsOutside +
    costs.outsource;
  const profit =
    afterDiscount -
    (commissions.general + commissions.insurer + commissions.broker) -
    totalCost;
  return {
    party: buildGaragePrintParty(record),
    services: serviceGroup,
    parts: partGroup,
    totals: {
      amount: totals.subtotal,
      discount: totals.discount,
      afterDiscount,
      deductible,
      afterPenalty: quote?.afterPenaltyAmount ?? afterDiscount - deductible,
      vat: totals.vat,
      customerPay: num(record.customerReceivableAmount),
      insurerPay: num(record.insurerReceivableAmount),
      afterVat: totals.total,
      commissions,
      costs,
      totalCost,
      profit,
      profitWithTax: profit + totals.vat,
    },
  };
}

export type GarageRepairQuotePrintModel = ReturnType<
  typeof buildGarageRepairQuotePrint
>;
export type GarageExpectedProfitPrintModel = ReturnType<
  typeof buildGarageExpectedProfitPrint
>;
