import { describe, expect, it } from "vitest";
import type { GarageCaseDetail } from "../../cases";
import { buildGarageInsuranceSettlementPrint } from "../garage-case-print/garageInsuranceSettlementPrint.helper";
import {
  buildGarageExpectedProfitPrint,
  buildGarageRepairQuotePrint,
} from "../garage-case-print/garageCasePrint.helper";
import {
  caseDetail,
  caseLineOf,
  quoteDetail,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import { computeGarageCaseInvoiceSplit } from "./garageCaseEntryInvoice.helper";
import { computeGarageCasePayers } from "./garageCaseEntryPayers.helper";
import { buildGarageCaseDraftPreview } from "./garageCaseEntryPreview.helper";
import {
  applyGarageCaseQuoteChange,
  buildGarageCaseQuotePayload,
  createGarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import { computeGarageCaseEntrySummary } from "./garageCaseEntrySummary.helper";
import {
  garageCaseInternalLimit,
  isGarageCaseInternalOverLimit,
} from "./garageCaseInternalPayment.helper";

const PRE_TAX = 3_250_000;
const WITH_TAX = 3_510_000;

/** Ví dụ đã duyệt: hạng mục 3.250.000, chiết khấu 325.000, miễn thường 1.500.000, nội bộ 1.000.000, thuế 8%. */
const example = (
  insured: boolean,
  patch: Partial<GarageCaseDetail> = {},
  quote: Parameters<typeof quoteDetail>[0] = {},
) =>
  caseDetail({
    origin: "NATIVE",
    status: "QUOTED",
    paidAmount: 0,
    services: [caseLineOf(PRE_TAX, 8)],
    totalAmountWithTax: 3_159_000,
    vatAmount: 234_000,
    insurerReceivableAmount: insured ? 1_539_000 : 0,
    customerReceivableAmount: insured ? 1_620_000 : 3_159_000,
    quoteDetail: quoteDetail({
      isInsuranceVehicle: insured,
      wantsInvoice: true,
      preTaxAmount: PRE_TAX,
      goodsTotalAmount: 2_925_000,
      discountRate: null,
      discountAmount: 325_000,
      deductibleAmount: insured ? 1_500_000 : null,
      generalCommissionAmount: 1_000_000,
      ...quote,
    }),
    ...patch,
  });
const editing = (record: GarageCaseDetail) =>
  createGarageCaseEntryDraft(record).quote;

describe("Nội bộ thanh toán", () => {
  it("xe bảo hiểm: trừ vào phần khách trước thuế, bảo hiểm giữ nguyên, khoản nội bộ không thuế", () => {
    const record = example(true);
    const quote = editing(record);
    const s = computeGarageCaseEntrySummary(record, quote, PRE_TAX, WITH_TAX);
    expect(s).toMatchObject({
      grandTotal: 3_079_000,
      totalWithTax: 2_079_000,
      totalTax: 154_000,
      internalPaid: 1_000_000,
      insurerPreTax: 1_425_000,
      insurerAfterTax: 1_539_000,
      customerPreTax: 500_000,
      customerTax: 40_000,
      customerAfterTax: 540_000,
    });
    expect(computeGarageCasePayers(s, quote).customer).toMatchObject({
      preTax: 500_000,
      tax: 40_000,
      total: 540_000,
      difference: 0,
    });
  });

  it("xe thường: khách trả và hóa đơn theo số thực trả", () => {
    const record = example(false);
    const quote = editing(record);
    const s = computeGarageCaseEntrySummary(record, quote, PRE_TAX, WITH_TAX);
    expect(s).toMatchObject({ totalWithTax: 2_079_000, grandTotal: 3_079_000 });
    expect(
      computeGarageCaseInvoiceSplit(record, quote, PRE_TAX, WITH_TAX, false)
        .customer,
    ).toEqual({ preTax: 1_925_000, tax: 154_000, afterTax: 2_079_000 });
  });

  it("phiếu cũ chỉ xem: giữ số cũ; mở sửa thì gửi lại số dù không đổi", () => {
    const record = example(true);
    const saved = createGarageCaseQuoteDraft(record);
    expect(
      computeGarageCaseEntrySummary(record, saved, PRE_TAX, WITH_TAX),
    ).toMatchObject({ customerAfterTax: 1_620_000, internalPaid: 0 });
    expect(buildGarageCaseQuotePayload(record, saved)).toBeUndefined();
    expect(buildGarageCaseQuotePayload(record, editing(record))).toEqual({
      generalCommissionAmount: 1_000_000,
    });
  });

  it("phiếu KGara đã trừ sẵn khoản này: lưu lại không trừ hai lần", () => {
    const record = example(true, {
      origin: "KGARA_SYNC",
      totalAmountWithTax: 3_159_000,
      customerReceivableAmount: 620_000,
    });
    expect(
      computeGarageCaseEntrySummary(record, editing(record), PRE_TAX, WITH_TAX),
    ).toMatchObject({ totalWithTax: 2_079_000, customerAfterTax: 540_000 });
  });

  it("giới hạn là phần khách trả trước thuế", () => {
    const quote = editing(example(true));
    expect(garageCaseInternalLimit(quote, PRE_TAX)).toBe(1_500_000);
    const at = (value: number) =>
      isGarageCaseInternalOverLimit(
        applyGarageCaseQuoteChange(quote, "generalCommissionAmount", value),
        PRE_TAX,
      );
    expect(at(1_500_000)).toBe(false);
    expect(at(1_500_001)).toBe(true);
    expect(garageCaseInternalLimit(editing(example(false)), PRE_TAX)).toBe(
      2_925_000,
    );
  });

  describe("bản in", () => {
    const preview = (insured: boolean) => {
      const record = example(insured);
      return buildGarageCaseDraftPreview(
        record,
        createGarageCaseEntryDraft(record),
      );
    };

    it("bảng chia: cột nội bộ có số, không thuế; còn phải trả không gồm nội bộ", () => {
      const model = buildGarageInsuranceSettlementPrint(preview(true));
      expect(model.split).toEqual({
        internal: { preTax: 1_000_000, tax: 0, afterTax: 1_000_000 },
        customer: { preTax: 500_000, tax: 40_000, afterTax: 540_000 },
        insurer: { preTax: 1_425_000, tax: 114_000, afterTax: 1_539_000 },
        total: { preTax: 2_925_000, tax: 154_000, afterTax: 3_079_000 },
      });
      expect(model.payments.total.remaining).toBe(2_079_000);
      expect(
        buildGarageInsuranceSettlementPrint(preview(false)).split,
      ).toMatchObject({
        internal: { afterTax: 1_000_000 },
        customer: { preTax: 1_925_000, afterTax: 2_079_000 },
        total: { afterTax: 3_079_000 },
      });
    });

    it("báo giá xe thường và lợi nhuận dự kiến", () => {
      expect(buildGarageRepairQuotePrint(preview(false)).totals).toMatchObject({
        internalPaid: 1_000_000,
        vat: 154_000,
        total: 2_079_000,
      });
      expect(
        buildGarageExpectedProfitPrint(preview(true)).totals,
      ).toMatchObject({
        customerPay: 540_000,
        insurerPay: 1_539_000,
        afterVat: 3_079_000,
        // 2.925.000 − nội bộ 1.000.000 − giá vốn dòng 200.000.
        profit: 1_725_000,
      });
    });
  });
});
