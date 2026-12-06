import { describe, expect, it } from "vitest";
import { formatGarageMoney } from "../../cases/garageCaseMoney.format";
import { garageVoucherCaseDebtDetail } from "./garageVoucherCaseDebt.format";

const tr = (key: string, params?: Record<string, string>) =>
  `${key}:${params?.value ?? ""}`;

describe("garageVoucherCaseDebtDetail", () => {
  it("ghép BH, KH và phải trả theo thứ tự, bỏ phần không có số", () => {
    expect(
      garageVoucherCaseDebtDetail(tr, {
        insurerReceivable: 4000,
        customerReceivable: 1000,
        payableAmount: 3200,
      }),
    ).toBe(
      `debtInsurer:${formatGarageMoney(4000)} · debtCustomer:${formatGarageMoney(1000)} · debtPayable:${formatGarageMoney(3200)}`,
    );
    expect(
      garageVoucherCaseDebtDetail(tr, {
        customerReceivable: 500,
        payableAmount: null,
      }),
    ).toBe(`debtCustomer:${formatGarageMoney(500)}`);
  });

  it("không có số nào thì trả undefined", () => {
    expect(garageVoucherCaseDebtDetail(tr, {})).toBeUndefined();
  });
});
