import { describe, expect, it } from "vitest";
import {
  DEBT_GROUP_PREFIX,
  debtDirection,
  debtPaidPercent,
  isDebtGroupRow,
} from "./invoiceDebt";

describe("invoiceDebt", () => {
  it("phải thu đọc hóa đơn bán ra, phải trả đọc hóa đơn mua vào", () => {
    expect(debtDirection("CUSTOMER")).toBe("OUT");
    expect(debtDirection("SUPPLIER")).toBe("IN");
  });

  it("tính phần trăm đã thanh toán và chặn trong 0 đến 100", () => {
    expect(debtPaidPercent({ totalAmount: 200, paidAmount: 50 })).toBe(25);
    expect(debtPaidPercent({ totalAmount: 100, paidAmount: 150 })).toBe(100);
    expect(debtPaidPercent({ totalAmount: 100, paidAmount: -5 })).toBe(0);
  });

  it("tổng hóa đơn không dương thì không có phần trăm", () => {
    expect(debtPaidPercent({ totalAmount: 0, paidAmount: 0 })).toBeNull();
    expect(debtPaidPercent({ totalAmount: -10, paidAmount: 0 })).toBeNull();
  });
});

describe("isDebtGroupRow", () => {
  it("dòng nhóm liên kết có id mang tiền tố nhóm", () => {
    expect(isDebtGroupRow({ id: `${DEBT_GROUP_PREFIX}g1` })).toBe(true);
    expect(isDebtGroupRow({ id: "partner-1" })).toBe(false);
  });
});
