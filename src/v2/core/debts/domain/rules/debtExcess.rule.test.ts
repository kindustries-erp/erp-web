import { describe, expect, it } from "vitest";
import { debtSummaryFixture } from "../../test/debts.fixtures";
import {
  debtExcessTotal,
  hasDebtExcess,
  parseDebtExcessKind,
} from "./debtExcess.rule";

describe("debtExcess.rule", () => {
  it("lấy đúng số tiền và số phiếu theo loại", () => {
    expect(debtExcessTotal(debtSummaryFixture, "over-collected")).toEqual({
      amount: 1_500_000,
      count: 2,
    });
    expect(debtExcessTotal(debtSummaryFixture, "supplier-excess")).toEqual({
      amount: 7_000_000,
      count: 3,
    });
  });

  it("API cũ chưa trả thì null, không coi là 0", () => {
    const old = { ...debtSummaryFixture };
    delete old.overCollected;
    delete old.overPaid;
    delete old.supplierExcess;
    expect(debtExcessTotal(old, "over-paid")).toBeNull();
    expect(hasDebtExcess(old)).toBe(false);
    expect(hasDebtExcess(undefined)).toBe(false);
    expect(hasDebtExcess(debtSummaryFixture)).toBe(true);
  });

  it("đọc loại từ URL, giá trị lạ thì null", () => {
    expect(parseDebtExcessKind("over-paid")).toBe("over-paid");
    expect(parseDebtExcessKind("abc")).toBeNull();
    expect(parseDebtExcessKind(null)).toBeNull();
  });
});
