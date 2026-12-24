import { describe, expect, it } from "vitest";
import { debtDirection, debtPaidPercent } from "./invoiceDebt";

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
