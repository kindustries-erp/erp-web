import { describe, expect, it } from "vitest";
import { garageVoucherCaseSettled } from "./garageVoucherCaseFinancials.rule";

describe("garageVoucherCaseSettled", () => {
  it("đã thu = BH + KH − còn phải thu; đã trả = phải trả − còn phải trả", () => {
    expect(
      garageVoucherCaseSettled({
        insurerReceivable: 4000,
        customerReceivable: 1000,
        balance: 2000,
        payableAmount: 3200,
        remainingPayable: 1200,
      }),
    ).toEqual({ collected: 3000, paid: 2000 });
  });

  it("thiếu số liệu thì null, không bao giờ âm", () => {
    expect(
      garageVoucherCaseSettled({
        insurerReceivable: 100,
        customerReceivable: 100,
        balance: null,
        payableAmount: 10,
        remainingPayable: 50,
      }),
    ).toEqual({ collected: null, paid: 0 });
  });
});
