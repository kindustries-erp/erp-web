import { describe, expect, it } from "vitest";
import {
  buildGarageInsuranceSettlementPrint,
  isGarageInsurancePrint,
} from "./garageInsuranceSettlementPrint.helper";
import { settlementCase } from "./mocks/garageCasePrint.fixture";

describe("buildGarageInsuranceSettlementPrint", () => {
  it("chỉ phiếu xe bảo hiểm mới in Quyết toán lệnh", () => {
    expect(isGarageInsurancePrint(settlementCase())).toBe(true);
    const plain = settlementCase();
    plain.quoteDetail = { ...plain.quoteDetail!, isInsuranceVehicle: false };
    expect(isGarageInsurancePrint(plain)).toBe(false);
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
