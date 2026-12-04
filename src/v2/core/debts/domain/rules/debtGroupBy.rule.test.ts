import { describe, expect, it } from "vitest";
import {
  DEFAULT_DEBT_GROUP_BY,
  debtPartiesOf,
  debtPartyAmounts,
  isUnassignedDebtGroupKey,
  parseDebtGroupBy,
} from "./debtGroupBy.rule";
import type { DebtAmounts } from "../types/debtGroup.types";

const amounts: DebtAmounts = {
  caseCount: 1,
  totalAmount: 100,
  paidAmount: 20,
  balanceAmount: 80,
  customerBalance: 50,
  insurerBalance: 30,
  supplierBalance: 0,
  commissionBalance: 7,
  latestDate: null,
  oldestDate: null,
  maxAgingDays: 0,
  aging0_30: 80,
  aging31_60: 0,
  aging61_90: 0,
  agingOver90: 0,
};

describe("debtGroupBy.rule", () => {
  it("mặc định theo xe; giá trị lạ về mặc định", () => {
    expect(DEFAULT_DEBT_GROUP_BY).toBe("vehicle");
    expect(parseDebtGroupBy("customer")).toBe("customer");
    expect(parseDebtGroupBy("plate")).toBe("vehicle");
    expect(parseDebtGroupBy(undefined)).toBe("vehicle");
  });

  it("nhận khóa nhóm chưa gắn (đứng riêng theo phiếu)", () => {
    expect(isUnassignedDebtGroupKey("case:abc")).toBe(true);
    expect(isUnassignedDebtGroupKey("MAIN|case:abc")).toBe(true);
    expect(isUnassignedDebtGroupKey("30A12345")).toBe(false);
    expect(isUnassignedDebtGroupKey("MAIN|KH001")).toBe(false);
  });

  it("bên công nợ theo chiều nợ", () => {
    expect(debtPartiesOf("RECEIVABLE")).toEqual(["CUSTOMER", "INSURER"]);
    expect(debtPartiesOf("PAYABLE")).toEqual(["SUPPLIER", "COMMISSION_BROKER"]);
  });

  it("phần còn nợ theo bên, có thể bỏ phần 0", () => {
    expect(debtPartyAmounts("RECEIVABLE", amounts)).toEqual([
      { party: "CUSTOMER", amount: 50 },
      { party: "INSURER", amount: 30 },
    ]);
    expect(debtPartyAmounts("PAYABLE", amounts, true)).toEqual([
      { party: "COMMISSION_BROKER", amount: 7 },
    ]);
  });
});
