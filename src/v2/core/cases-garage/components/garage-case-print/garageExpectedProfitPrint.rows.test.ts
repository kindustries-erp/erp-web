import { describe, expect, it } from "vitest";

import { buildGarageExpectedProfitPrintRows } from "./garageExpectedProfitPrint.rows";

type Totals = Parameters<typeof buildGarageExpectedProfitPrintRows>[0];

/** Phiếu xe bảo hiểm có Nội bộ thanh toán 1.000.000. */
const totals: Totals = {
  amount: 26_273_000,
  discount: 0,
  afterDiscount: 26_273_000,
  deductible: 1_500_000,
  afterPenalty: 24_773_000,
  vat: 2_021_840,
  customerPay: 540_000,
  insurerPay: 26_754_840,
  afterVat: 28_294_840,
  commissions: { general: 1_000_000, insurer: 0, broker: 0 },
  costs: {
    partsInCase: 15_000_000,
    servicesInCase: 0,
    partsOutside: 0,
    outsource: 0,
  },
  totalCost: 15_000_000,
  profit: 10_273_000,
  profitWithTax: 12_294_840,
};

const notes = (value: Totals) =>
  Object.fromEntries(
    buildGarageExpectedProfitPrintRows(value).map((r) => [r.key, r.note]),
  );

describe("buildGarageExpectedProfitPrintRows", () => {
  it("đánh số theo thứ tự in, dòng tính ra kèm công thức", () => {
    expect(notes(totals)).toEqual({
      amount: "(1)",
      discount: "(2)",
      afterDiscount: "(3) = (1) - (2)",
      deductible: "(4)",
      afterPenalty: "(5) = (3) - (4)",
      vat: "(6)",
      customerPay: "(7)",
      insurerPay: "(8)",
      afterVat: "(9) = (3) + (6)",
      commission: "(10)",
      insurerCommission: "(11)",
      brokerCommission: "(12)",
      partsInCase: "(13)",
      partsOutside: "(14)",
      outsource: "(15)",
      totalCost: "(16) = (13) + (14) + (15)",
      profit: "(17) = (3) - (10) - (11) - (12) - (16)",
      profitWithTax: "(18) = (17) + (6)",
    });
  });

  it("có dòng chi phí dịch vụ thì các số phía sau dời theo", () => {
    const result = notes({
      ...totals,
      costs: { ...totals.costs, servicesInCase: 200_000 },
      totalCost: 15_200_000,
      profit: 10_073_000,
      profitWithTax: 12_094_840,
    });
    expect(result.servicesInCase).toBe("(14)");
    expect(result.totalCost).toBe("(17) = (13) + (14) + (15) + (16)");
    expect(result.profit).toBe("(18) = (3) - (10) - (11) - (12) - (17)");
  });

  it("số lưu không khớp công thức thì chỉ ghi số thứ tự", () => {
    expect(notes({ ...totals, afterVat: 27_294_840 }).afterVat).toBe("(9)");
  });
});
