import { describe, expect, it } from "vitest";
import {
  CashflowKind,
  cashflowKind,
  cashflowSignedAmount,
} from "./cashflowStatus.rule";

describe("cashflowKind", () => {
  it.each([
    ["RECEIPT", "PAID", CashflowKind.RECEIPT],
    ["PAYMENT", "APPROVED", CashflowKind.PAYMENT],
    ["RECEIPT", "EXPECTED", CashflowKind.EXPECTED_RECEIPT],
    ["PAYMENT", "EXPECTED", CashflowKind.EXPECTED_PAYMENT],
  ] as const)("%s + %s → %s", (voucherType, status, kind) => {
    expect(cashflowKind({ voucherType, status })).toBe(kind);
  });
});

describe("cashflowSignedAmount", () => {
  it("thu dương, chi âm", () => {
    expect(cashflowSignedAmount({ voucherType: "RECEIPT", amount: 100 })).toBe(
      100,
    );
    expect(cashflowSignedAmount({ voucherType: "PAYMENT", amount: 100 })).toBe(
      -100,
    );
  });
});
