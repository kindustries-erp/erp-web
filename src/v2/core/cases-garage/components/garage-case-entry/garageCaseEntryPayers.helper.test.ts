import { describe, expect, it } from "vitest";
import {
  caseDetail,
  caseLineOf,
  quoteDetail,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import { computeGarageCasePayers } from "./garageCaseEntryPayers.helper";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import { computeGarageCaseEntrySummary } from "./garageCaseEntrySummary.helper";

const payersOf = (
  patch: Partial<GarageCaseQuoteDraft>,
  [preTax, withTax]: [number, number],
  record = caseDetail({ origin: "NATIVE", totalAmountWithTax: 0 }),
) => {
  const values = {
    ...createGarageCaseQuoteDraft(record),
    discountRate: null,
    discountAmount: null,
    isInsuranceVehicle: true,
    wantsInvoice: true,
    insuranceSplitWithTax: null,
    ...patch,
  };
  return computeGarageCasePayers(
    computeGarageCaseEntrySummary(record, values, preTax, withTax),
    values,
  );
};

describe("computeGarageCasePayers", () => {
  it("tách tiền thuế từng bên, hai tổng cộng lại bằng tổng thanh toán", () => {
    const { insurer, customer } = payersOf(
      { deductibleAmount: 925_926, penaltyAmount: null },
      [4_950_000, 5_346_000],
    );
    expect(insurer).toEqual({
      preTax: 4_024_074,
      tax: 321_925.92,
      total: 4_345_999.92,
    });
    expect(customer).toEqual({
      difference: 0,
      preTax: 925_926,
      tax: 74_074.08,
      total: 1_000_000.08,
    });
    expect(insurer.total + customer.total).toBeCloseTo(5_346_000, 2);
  });

  it("không xuất hóa đơn thì không có thuế", () => {
    const { insurer, customer } = payersOf(
      {
        wantsInvoice: false,
        deductibleAmount: 500_000,
        penaltyAmount: 100_000,
      },
      [2_000_000, 2_000_000],
    );
    expect(insurer).toEqual({
      preTax: 1_400_000,
      tax: 0,
      total: 1_400_000,
    });
    expect(customer).toMatchObject({ tax: 0, total: 600_000, difference: 0 });
  });

  it("phiếu KGara có số đã lưu không khớp thì ra phần chênh lệch", () => {
    const { customer } = payersOf(
      { deductibleAmount: 500_000, penaltyAmount: null },
      [2_000_000, 2_000_000],
      caseDetail({
        origin: "KGARA_SYNC",
        services: [caseLineOf(2_000_000)],
        quoteDetail: quoteDetail({
          isInsuranceVehicle: true,
          discountRate: null,
          discountAmount: null,
          deductibleAmount: 500_000,
        }),
        totalAmountWithTax: 2_000_000,
        insurerReceivableAmount: 1_200_000,
        customerReceivableAmount: 800_000,
      }),
    );
    expect(customer).toMatchObject({ difference: 300_000, total: 800_000 });
  });

  it("phiếu KGara chỉ lưu số sau thuế: tách thuế theo thuế suất của phiếu, bỏ qua lệch làm tròn", () => {
    const { taxRate, insurer, customer } = payersOf(
      { deductibleAmount: 462_963, penaltyAmount: 0 },
      [2_050_000, 2_050_000],
      caseDetail({
        origin: "KGARA_SYNC",
        services: [caseLineOf(2_050_000)],
        quoteDetail: quoteDetail({
          isInsuranceVehicle: true,
          discountRate: 0,
          discountAmount: 0,
          deductibleAmount: 462_963,
          penaltyAmount: 0,
        }),
        totalAmountWithTax: 2_214_000,
        insurerReceivableAmount: 1_714_000,
        customerReceivableAmount: 500_000,
      }),
    );
    expect(taxRate).toBeCloseTo(8, 6);
    expect(insurer).toEqual({
      preTax: 1_587_037.04,
      tax: 126_962.96,
      total: 1_714_000,
    });
    expect(customer).toEqual({
      preTax: 462_963,
      tax: 37_037,
      total: 500_000,
      difference: 0,
    });
  });

  it("khấu trừ lớn hơn tổng phiếu: chênh lệch âm, các dòng vẫn cộng đúng", () => {
    const { insurer, customer } = payersOf(
      { deductibleAmount: 1_500_000, penaltyAmount: null },
      [1_000_000, 1_080_000],
    );
    expect(insurer.total).toBe(0);
    expect(customer.difference).toBe(-500_000);
    expect(1_500_000 + customer.difference + customer.tax).toBe(customer.total);
  });
});
