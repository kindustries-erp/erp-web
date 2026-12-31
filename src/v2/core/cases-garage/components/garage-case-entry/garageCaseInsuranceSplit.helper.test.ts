import { describe, expect, it } from "vitest";
import {
  caseDetail,
  caseLineOf,
  quoteDetail,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  buildGarageCaseQuotePayload,
  createGarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import {
  computeGarageCaseInsuranceFigures,
  isGarageCaseVatRateMissing,
  resolveGarageCaseInsuranceSplitWithTax,
} from "./garageCaseInsuranceSplit.helper";

/** Phiếu GR-PDV2611-0032: dòng không VAT, trước thuế 24.920.000. */
const PRE_TAX = 24_920_000;
const gr0032 = (origin: "NATIVE" | "KGARA_SYNC", wantsInvoice: boolean) =>
  caseDetail({
    origin,
    services: [caseLineOf(PRE_TAX)],
    totalAmountWithTax: 26_913_600,
    insurerReceivableAmount: 26_913_600,
    customerReceivableAmount: 0,
    quoteDetail: quoteDetail({
      isInsuranceVehicle: true,
      wantsInvoice,
      discountRate: null,
      discountAmount: 2_925_450,
      deductibleAmount: 1_500_000,
      penaltyAmount: 2_492_000,
    }),
  });

describe("resolveGarageCaseInsuranceSplitWithTax", () => {
  it("chưa chọn thì theo Khách muốn xuất hóa đơn, đã chọn thì theo cờ", () => {
    expect(
      resolveGarageCaseInsuranceSplitWithTax({
        insuranceSplitWithTax: null,
        wantsInvoice: true,
      }),
    ).toBe(true);
    expect(
      resolveGarageCaseInsuranceSplitWithTax({
        insuranceSplitWithTax: false,
        wantsInvoice: true,
      }),
    ).toBe(false);
  });
});

describe("computeGarageCaseInsuranceFigures", () => {
  it("dòng không VAT thì theo thuế suất đang cài của phiếu", () => {
    const record = { ...gr0032("NATIVE", true), defaultVatRate: 10 };
    const f = computeGarageCaseInsuranceFigures(
      record,
      createGarageCaseQuoteDraft(record),
      PRE_TAX,
      PRE_TAX,
    );
    expect(f).toMatchObject({
      ratePercent: 10,
      totalWithTax: 24_194_005,
      missingVatRate: false,
    });
  });

  it("chưa tải được thuế suất thì báo thiếu, chỉ với phiếu thật sự cần mức mặc định", () => {
    const record = gr0032("NATIVE", true);
    expect(isGarageCaseVatRateMissing(record)).toBe(true);
    expect(isGarageCaseVatRateMissing({ ...record, defaultVatRate: 0 })).toBe(
      false,
    );
    expect(
      isGarageCaseVatRateMissing({
        ...record,
        quoteDetail: { ...record.quoteDetail, isInsuranceVehicle: false },
      } as never),
    ).toBe(false);
  });

  it("NATIVE có hóa đơn, dòng không VAT: tính thuế 8%", () => {
    const record = { ...gr0032("NATIVE", true), defaultVatRate: 8 };
    const f = computeGarageCaseInsuranceFigures(
      record,
      createGarageCaseQuoteDraft(record),
      PRE_TAX,
      PRE_TAX,
    );
    expect(f).toMatchObject({
      fromKgara: false,
      withTax: true,
      ratePercent: 8,
      afterDiscount: 21_994_550,
      deductions: 3_992_000,
      afterPenalty: 18_002_550,
      totalWithTax: 23_754_114,
      insurer: 19_442_754,
      customer: 4_311_360,
    });
  });

  it("NATIVE tắt tính thuế: các số không thuế", () => {
    const record = gr0032("NATIVE", true);
    const draft = {
      ...createGarageCaseQuoteDraft(record),
      insuranceSplitWithTax: false,
    };
    expect(
      computeGarageCaseInsuranceFigures(record, draft, PRE_TAX, PRE_TAX),
    ).toMatchObject({
      withTax: false,
      ratePercent: 0,
      totalWithTax: 21_994_550,
      insurer: 18_002_550,
      customer: 3_992_000,
    });
  });

  it("NATIVE dòng có VAT: dùng VAT bình quân của dòng", () => {
    const record = gr0032("NATIVE", true);
    const f = computeGarageCaseInsuranceFigures(
      record,
      createGarageCaseQuoteDraft(record),
      10_000_000,
      11_000_000,
    );
    expect(f.ratePercent).toBe(10);
  });

  it("KGara chưa đổi gì: giữ tổng, BH trả và khách trả đang lưu", () => {
    const record = gr0032("KGARA_SYNC", true);
    expect(
      computeGarageCaseInsuranceFigures(
        record,
        createGarageCaseQuoteDraft(record),
        PRE_TAX,
        PRE_TAX,
      ),
    ).toMatchObject({
      fromKgara: true,
      totalWithTax: 26_913_600,
      insurer: 26_913_600,
      customer: 0,
    });
  });
});

describe("buildGarageCaseQuotePayload: insuranceSplitWithTax", () => {
  it("chỉ gửi cờ khi đổi so với phiếu gốc", () => {
    const record = gr0032("NATIVE", true);
    const draft = createGarageCaseQuoteDraft(record);
    expect(draft.insuranceSplitWithTax).toBeNull();
    expect(buildGarageCaseQuotePayload(record, draft)).toBeUndefined();
    expect(
      buildGarageCaseQuotePayload(record, {
        ...draft,
        insuranceSplitWithTax: false,
      }),
    ).toEqual({ insuranceSplitWithTax: false });
  });
});
