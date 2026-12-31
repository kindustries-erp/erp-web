import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import { computeGarageCaseEntrySummary } from "../garage-case-entry/garageCaseEntrySummary.helper";
import { sumGarageEntryLinesTotals } from "../garage-case-entry/garageCaseEntryLines.helper";
import { createGarageCaseQuoteDraft } from "../garage-case-entry/garageCaseEntryQuote.helper";
import { buildGarageInvoiceQuotePrint } from "./garageCaseInvoicePrint.helper";
import {
  buildGarageRepairQuotePrint,
  type GaragePrintLineRow,
} from "./garageCasePrint.helper";
import { buildGaragePrintPayments } from "./garageCasePrintPayment.helper";

const r2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const sumBy = <T>(items: readonly T[], pick: (item: T) => number) =>
  r2(items.reduce((total, item) => total + pick(item), 0));

/** Phiếu xe bảo hiểm: báo giá in theo mẫu tách bên trả. */
export const isGarageInsurancePrint = (record: GarageCaseDetail) =>
  Boolean(record.quoteDetail?.isInsuranceVehicle);

export interface GarageSettlementPrintRow extends GaragePrintLineRow {
  /** Đơn giá XHĐ: tiền dòng sau giảm giá cả phiếu (chia theo tỷ lệ). */
  invoiceAmount: number;
  /** KHTT: phần khách trả của dòng, trước thuế. */
  customerAmount: number;
  /** BHTT: phần bảo hiểm trả của dòng, trước thuế. */
  insurerAmount: number;
}

export interface GarageSettlementPartyAmounts {
  preTax: number;
  tax: number;
  afterTax: number;
}

/** Nội bộ thanh toán không có thuế. */
const untaxed = (value: number): GarageSettlementPartyAmounts => ({
  preTax: value,
  tax: 0,
  afterTax: value,
});
/** Tổng phiếu: phần khách và bảo hiểm phải trả cộng nội bộ thanh toán. */
const withInternal = (
  due: GarageSettlementPartyAmounts,
  internalPaid: number,
): GarageSettlementPartyAmounts => ({
  preTax: r2(due.preTax + internalPaid),
  tax: due.tax,
  afterTax: r2(due.afterTax + internalPaid),
});

const NONE: GarageSettlementPartyAmounts = {
  preTax: 0,
  tax: 0,
  afterTax: 0,
};

/**
 * Chia tiền cả phiếu theo bên trả, luôn tính từ dòng thực làm. Phiếu ERP dùng chung công thức với bảng "Điều
 * chỉnh & Phân bổ" của màn nhập. Phiếu KGara chỉ có số sau thuế của từng bên nên đổi về trước thuế theo thuế
 * suất bình quân của phiếu. Xe thường: khách trả toàn bộ theo tổng và thuế đã lưu của phiếu, bảo hiểm bằng 0.
 */
function buildSettlementSplit(record: GarageCaseDetail) {
  const { services, parts } = buildGarageRepairQuotePrint(record);
  const lines = [...services.rows, ...parts.rows];
  const lineTotal = sumBy(lines, (row) => row.afterDiscount);
  // Phiếu KGara in số đã lưu nên đối chiếu bằng đúng tổng các dòng đang lưu, không bằng số đã làm tròn để in.
  const amounts =
    record.origin === "KGARA_SYNC"
      ? sumGarageEntryLinesTotals(record.services)
      : {
          beforeTax: lineTotal,
          withTax: sumBy(
            lines,
            (row) => row.afterDiscount * (1 + (row.taxRate ?? 0) / 100),
          ),
        };
  const s = computeGarageCaseEntrySummary(
    record,
    createGarageCaseQuoteDraft(record),
    amounts.beforeTax,
    amounts.withTax,
  );
  // KGara lưu tỷ lệ 0 khi giảm giá bằng số tiền: suy tỷ lệ từ số tiền để không in 0%.
  const base = record.quoteDetail?.preTaxAmount || lineTotal;
  const displayRate =
    s.displayRate || (base > 0 ? r2((s.discount / base) * 100) : 0);
  if (!isGarageInsurancePrint(record)) {
    const afterTax = record.totalAmountWithTax ?? s.totalWithTax;
    const vat = record.vatAmount ?? s.totalTax;
    const total = { preTax: r2(afterTax - vat), tax: vat, afterTax };
    return {
      displayRate,
      // Dòng khác đã khai thuế thì dòng không có thuế suất là 0%, không lấy mức bình quân.
      ratePercent:
        lines.some((row) => row.taxRate) || total.preTax <= 0
          ? 0
          : r2((afterTax / total.preTax - 1) * 100),
      split: {
        internal: untaxed(s.internalPaid),
        customer: total,
        insurer: NONE,
        total: withInternal(total, s.internalPaid),
      },
    };
  }
  const tax = s.fromKgara ? (record.vatAmount ?? s.totalTax) : s.totalTax;
  const preTax = s.fromKgara
    ? r2(s.totalWithTax - tax)
    : r2(s.afterDiscount - s.internalPaid);
  const ratio = preTax > 0 ? s.totalWithTax / preTax : 1;
  const insurerPreTax = s.fromKgara
    ? r2(s.insurerAfterTax / ratio)
    : s.insurerPreTax;
  const insurerTax = r2(s.insurerAfterTax - insurerPreTax);
  return {
    displayRate,
    ratePercent: s.fromKgara ? r2((ratio - 1) * 100) : s.insurerRate,
    split: {
      internal: untaxed(s.internalPaid),
      customer: s.fromKgara
        ? {
            preTax: r2(preTax - insurerPreTax),
            tax: r2(tax - insurerTax),
            // Phần còn lại của phiếu: số khách trả KGara lưu có khi trống hoặc chỉ là phần còn nợ.
            afterTax: r2(s.totalWithTax - s.insurerAfterTax),
          }
        : {
            preTax: s.customerPreTax,
            tax: s.customerTax,
            afterTax: s.customerAfterTax,
          },
      insurer: {
        preTax: insurerPreTax,
        tax: insurerTax,
        afterTax: s.insurerAfterTax,
      },
      total: withInternal(
        { preTax, tax, afterTax: s.totalWithTax },
        s.internalPaid,
      ),
    } satisfies Record<string, GarageSettlementPartyAmounts>,
  };
}

/**
 * Dữ liệu bản in Quyết toán lệnh (mọi xe) và Báo giá sửa chữa của xe bảo hiểm: dòng dịch vụ trước, phụ tùng sau, STT đánh
 * liền. Dòng Tổng cộng của bảng hạng mục bằng Thành tiền cộng Tiền thuế như mẫu giấy; số phải thanh toán nằm ở
 * bảng chia cuối. In theo dịch vụ xuất hóa đơn thì chỉ thay dòng; tiền chia theo bên trả vẫn lấy của cả phiếu.
 */
export function buildGarageInsuranceSettlementPrint(
  record: GarageCaseDetail,
  invoiceLines?: readonly GarageCaseInvoiceLine[],
) {
  const base = invoiceLines
    ? buildGarageInvoiceQuotePrint(record, invoiceLines)
    : buildGarageRepairQuotePrint(record);
  const lines = [...base.services.rows, ...base.parts.rows];
  const amount = sumBy(lines, (row) => row.afterDiscount);
  const { split, displayRate, ratePercent } = buildSettlementSplit(record);
  const share = (value: number, partyPreTax: number, empty = 0) =>
    amount > 0 ? r2((value * partyPreTax) / amount) : empty;
  const rows: GarageSettlementPrintRow[] = lines.map((row, index) => ({
    ...row,
    stt: index + 1,
    taxRate: row.taxRate || ratePercent || null,
    invoiceAmount: share(
      row.afterDiscount,
      split.total.preTax,
      row.afterDiscount,
    ),
    customerAmount: share(row.afterDiscount, split.customer.preTax),
    insurerAmount: share(row.afterDiscount, split.insurer.preTax),
  }));
  const quote = record.quoteDetail;
  return {
    party: {
      ...base.party,
      insurerName: isGarageInsurancePrint(record)
        ? (quote?.insurerName ?? record.payerName ?? "")
        : "",
    },
    rows,
    totals: {
      amount,
      tax: split.total.tax,
      total: r2(amount + split.total.tax),
      invoiceTotal: split.total.preTax,
    },
    adjustments: {
      discountRate: displayRate,
      deductible: quote?.deductibleAmount ?? 0,
      penalty: quote?.penaltyAmount ?? 0,
      internalPromotion: 0,
    },
    split,
    /** Đã TT, Còn phải TT, Thu dư in dưới dòng Tổng cộng của bảng chia. */
    payments: buildGaragePrintPayments({
      insured: isGarageInsurancePrint(record),
      due: {
        customer: split.customer.afterTax,
        insurer: split.insurer.afterTax,
        // Nội bộ thanh toán không phải khoản chờ thu.
        total: r2(split.total.afterTax - split.internal.afterTax),
      },
      paid: record.paidAmount ?? 0,
      payerCollection: record.payerCollection,
    }),
  };
}

export type GarageInsuranceSettlementPrintModel = ReturnType<
  typeof buildGarageInsuranceSettlementPrint
>;
