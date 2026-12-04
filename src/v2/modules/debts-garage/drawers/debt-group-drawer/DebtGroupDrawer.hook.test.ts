import { describe, expect, it } from "vitest";
import { debtGroupRow } from "../../test/debtsGarage.fixtures";
import { toDebtVoucherTarget } from "./DebtGroupDrawer.hook";

const row = (over: object = {}) => ({
  ...debtGroupRow(),
  caseId: "c1",
  caseCode: "PSC-0001",
  statusName: "",
  licensePlate: "30A12345",
  customerName: "Khách mẫu A",
  ...over,
});

describe("toDebtVoucherTarget", () => {
  it("điền sẵn phần khách còn nợ", () => {
    expect(toDebtVoucherTarget(row({ customerBalance: 7_000_000 }))).toEqual({
      caseId: "c1",
      context: {
        caseCode: "PSC-0001",
        licensePlate: "30A12345",
        customerName: "Khách mẫu A",
        outstanding: 7_000_000,
      },
    });
  });

  it("khách không còn nợ thì điền cả phiếu (phần bảo hiểm)", () => {
    expect(
      toDebtVoucherTarget(row({ customerBalance: 0, balanceAmount: 3_000_000 }))
        ?.context.outstanding,
    ).toBe(3_000_000);
  });

  it("không gắn vụ việc hoặc đã hết nợ thì không thu", () => {
    expect(toDebtVoucherTarget(row({ caseId: null }))).toBeNull();
    expect(toDebtVoucherTarget(row({ balanceAmount: 0 }))).toBeNull();
    expect(toDebtVoucherTarget(row({ balanceAmount: -100 }))).toBeNull();
  });
});
