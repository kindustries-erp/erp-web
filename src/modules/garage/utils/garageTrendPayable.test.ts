import { describe, it, expect } from "vitest";
import { payableTotalByInvoice, payableTotalOf } from "./garageTrendPayable";

describe("garageTrendPayable", () => {
  it("dùng tổng phải trả theo phiếu khi API có", () => {
    expect(payableTotalOf({ cost: 1552, payableTotal: 1536 })).toBe(1536);
    expect(
      payableTotalByInvoice({
        costWithInvoice: 10,
        payableTotalWithInvoice: 8,
        payableTotalNoInvoice: 0,
        costNoInvoice: 5,
      }),
    ).toEqual({ withInvoice: 8, noInvoice: 0 });
  });

  it("API cũ chưa có thì lùi về chi phí", () => {
    expect(payableTotalOf({ cost: 1552 })).toBe(1552);
    expect(payableTotalOf({})).toBe(0);
    expect(payableTotalByInvoice({ costWithInvoice: 10 })).toEqual({
      withInvoice: 10,
      noInvoice: 0,
    });
  });
});
