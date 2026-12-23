import { describe, expect, it } from "vitest";
import type { GarageCaseInvoiceLine } from "../../cases";
import {
  buildGarageInsuranceSettlementPrint,
  isGarageInsurancePrint,
} from "./garageInsuranceSettlementPrint.helper";
import {
  insuranceQuoteCase,
  settlementCase,
} from "./mocks/garageCasePrint.fixture";

describe("buildGarageInsuranceSettlementPrint", () => {
  it("chỉ phiếu xe bảo hiểm mới dùng mẫu báo giá tách bên trả", () => {
    expect(isGarageInsurancePrint(settlementCase())).toBe(true);
    const plain = settlementCase();
    plain.quoteDetail = { ...plain.quoteDetail!, isInsuranceVehicle: false };
    expect(isGarageInsurancePrint(plain)).toBe(false);
  });

  it("xe thường: khách trả toàn bộ theo số đã lưu, bảo hiểm bằng 0 và không có tên bảo hiểm", () => {
    const plain = {
      ...settlementCase(),
      payerName: "Khách A",
      totalAmountWithTax: 1_944_000,
      vatAmount: 144_000,
    };
    plain.quoteDetail = { ...plain.quoteDetail!, isInsuranceVehicle: false };
    const { party, split, rows } = buildGarageInsuranceSettlementPrint(plain);
    expect(party.insurerName).toBe("");
    expect(split.customer).toEqual({
      preTax: 1_800_000,
      tax: 144_000,
      afterTax: 1_944_000,
    });
    expect(split.insurer).toEqual({ preTax: 0, tax: 0, afterTax: 0 });
    expect(rows[0].customerAmount).toBe(rows[0].invoiceAmount);
  });

  it("dòng có Tổng thành và Đơn giá XHĐ sau giảm giá cả phiếu", () => {
    const { rows, party } =
      buildGarageInsuranceSettlementPrint(settlementCase());
    expect(party.insurerName).toBe("Bảo hiểm DBV");
    expect(rows.map((row) => row.afterDiscount)).toEqual([
      800_000, 800_000, 400_000, 0,
    ]);
    expect(rows.map((row) => row.invoiceAmount)).toEqual([
      720_000, 720_000, 360_000, 0,
    ]);
    expect(rows[0].taxRate).toBe(8);
  });

  it("tổng, điều chỉnh và bảng chia khớp tờ mẫu", () => {
    const { totals, adjustments, split } =
      buildGarageInsuranceSettlementPrint(settlementCase());
    expect(totals).toEqual({
      amount: 2_000_000,
      tax: 144_000,
      total: 2_144_000,
      invoiceTotal: 1_800_000,
    });
    expect(adjustments).toEqual({
      discountRate: 10,
      deductible: 500_000,
      penalty: 0,
      internalPromotion: 0,
    });
    expect(split.customer).toEqual({
      preTax: 500_000,
      tax: 40_000,
      afterTax: 540_000,
    });
    expect(split.insurer).toEqual({
      preTax: 1_300_000,
      tax: 104_000,
      afterTax: 1_404_000,
    });
    expect(split.total).toEqual({
      preTax: 1_800_000,
      tax: 144_000,
      afterTax: 1_944_000,
    });
  });
});

describe("chia KHTT/BHTT theo tờ báo giá mẫu GR-PDV2612-0024", () => {
  const round = (v: { preTax: number; tax: number; afterTax: number }) =>
    [v.preTax, v.tax, v.afterTax].map(Math.round);

  it.each(["NATIVE", "KGARA_SYNC"] as const)(
    "phiếu %s: dịch vụ trước phụ tùng sau, số từng dòng và bảng chia khớp giấy",
    (origin) => {
      const { rows, split, totals } = buildGarageInsuranceSettlementPrint(
        insuranceQuoteCase(origin),
      );
      expect(
        rows.map((row) => [
          row.stt,
          row.name,
          Math.round(row.customerAmount),
          Math.round(row.insurerAmount),
        ]),
      ).toEqual([
        [1, "Sơn nắp cabo", 218_329, 781_671],
        [2, "Sơn cản trước trái", 81_873, 293_127],
        [3, "Các việc còn lại", 1_277_226, 4_572_774],
        [4, "Đèn xi nhan trước trái", 130_998, 469_002],
      ]);
      expect(round(split.customer)).toEqual([1_708_426, 136_674, 1_845_100]);
      expect(round(split.insurer)).toEqual([6_116_574, 489_326, 6_605_900]);
      expect(totals).toMatchObject({
        amount: 7_825_000,
        tax: 626_000,
        total: 8_451_000,
      });
    },
  );

  it("phiếu KGara lưu thiếu số khách trả: vẫn bằng tổng trừ phần bảo hiểm", () => {
    const { split } = buildGarageInsuranceSettlementPrint({
      ...insuranceQuoteCase("KGARA_SYNC"),
      customerReceivableAmount: 0,
    });
    expect(Math.round(split.customer.afterTax)).toBe(1_845_100);
  });

  it("giảm giá bằng số tiền, tỷ lệ lưu là 0: in tỷ lệ suy ra từ số tiền", () => {
    const record = settlementCase();
    record.quoteDetail = {
      ...record.quoteDetail!,
      preTaxAmount: 2_000_000,
      discountRate: 0,
      discountAmount: 100_000,
    };
    expect(
      buildGarageInsuranceSettlementPrint(record).adjustments.discountRate,
    ).toBe(5);
  });

  it("in theo dịch vụ xuất hóa đơn không trừ giảm giá cả phiếu hai lần", () => {
    const line = {
      id: "hd1",
      lineNumber: 1,
      productTypeCode: "DV",
      productName: "Sơn xe",
      quantity: 1,
      unitPrice: 1_800_000,
      lineDiscountAmount: 0,
      taxRate: 8,
      amountBeforeTax: 1_800_000,
      amountWithTax: 1_944_000,
    } as GarageCaseInvoiceLine;
    const { rows, split } = buildGarageInsuranceSettlementPrint(
      settlementCase(),
      [line],
    );
    expect(split.total.preTax).toBe(1_800_000);
    expect(rows[0]).toMatchObject({
      invoiceAmount: 1_800_000,
      customerAmount: 500_000,
      insurerAmount: 1_300_000,
    });
  });
});
