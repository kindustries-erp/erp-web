import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import { computeGarageCaseEntrySummary } from "../garage-case-entry/garage-case-entry-lines/garageCaseEntrySummaryTable.helper";
import { createGarageCaseQuoteDraft } from "../garage-case-entry/garageCaseEntryQuote.helper";
import { buildGarageInvoiceQuotePrint } from "./garageCaseInvoicePrint.helper";
import {
  buildGarageRepairQuotePrint,
  type GaragePrintLineRow,
} from "./garageCasePrint.helper";

const r2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const sumBy = <T>(items: readonly T[], pick: (item: T) => number) =>
  r2(items.reduce((total, item) => total + pick(item), 0));

/** Phiếu xe bảo hiểm in mẫu "Quyết toán lệnh" thay cho "Báo giá sửa chữa". */
export const isGarageInsurancePrint = (record: GarageCaseDetail) =>
  Boolean(record.quoteDetail?.isInsuranceVehicle);

export interface GarageSettlementPrintRow extends GaragePrintLineRow {
  /** Đơn giá XHĐ: tiền dòng sau giảm giá cả phiếu (chia theo tỷ lệ). */
  invoiceAmount: number;
}

export interface GarageSettlementPartyAmounts {
  preTax: number;
  tax: number;
  afterTax: number;
}

/**
 * Dữ liệu bản in Quyết toán lệnh. Tiền khách trả, bảo hiểm trả và thuế lấy theo cùng công thức với bảng
 * "Điều chỉnh & Phân bổ" của màn nhập (`computeGarageCaseEntrySummary`). Dòng Tổng cộng của bảng hạng mục
 * bằng Thành tiền cộng Tiền thuế như mẫu giấy; số phải thanh toán nằm ở bảng chia cuối.
 */
export function buildGarageInsuranceSettlementPrint(
  record: GarageCaseDetail,
  invoiceLines?: readonly GarageCaseInvoiceLine[],
) {
  const base = invoiceLines
    ? buildGarageInvoiceQuotePrint(record, invoiceLines)
    : buildGarageRepairQuotePrint(record);
  const lines = [...base.services.rows, ...base.parts.rows];
  const preTax = sumBy(lines, (row) => row.afterDiscount);
  const withTax = sumBy(
    lines,
    (row) => row.afterDiscount * (1 + (row.taxRate ?? 0) / 100),
  );
  const s = computeGarageCaseEntrySummary(
    record,
    createGarageCaseQuoteDraft(record),
    preTax,
    withTax,
  );
  const ratio = preTax > 0 ? s.afterDiscount / preTax : 1;
  const rows: GarageSettlementPrintRow[] = lines.map((row, index) => ({
    ...row,
    stt: index + 1,
    taxRate: row.taxRate || s.insurerRate || null,
    invoiceAmount: r2(row.afterDiscount * ratio),
  }));
  const quote = record.quoteDetail;
  return {
    party: {
      ...base.party,
      insurerName: quote?.insurerName ?? record.payerName ?? "",
    },
    rows,
    totals: {
      amount: preTax,
      tax: s.totalTax,
      total: r2(preTax + s.totalTax),
      invoiceTotal: s.afterDiscount,
    },
    adjustments: {
      discountRate: s.displayRate ?? 0,
      deductible: quote?.deductibleAmount ?? 0,
      penalty: quote?.penaltyAmount ?? 0,
      internalPromotion: 0,
    },
    split: {
      internal: { preTax: 0, tax: 0, afterTax: 0 },
      customer: {
        preTax: s.customerPreTax,
        tax: s.customerTax,
        afterTax: s.customerAfterTax,
      },
      insurer: {
        preTax: s.insurerPreTax,
        tax: s.insurerTax,
        afterTax: s.insurerAfterTax,
      },
      total: {
        preTax: s.afterDiscount,
        tax: s.totalTax,
        afterTax: s.totalWithTax,
      },
    } satisfies Record<string, GarageSettlementPartyAmounts>,
  };
}

export type GarageInsuranceSettlementPrintModel = ReturnType<
  typeof buildGarageInsuranceSettlementPrint
>;
