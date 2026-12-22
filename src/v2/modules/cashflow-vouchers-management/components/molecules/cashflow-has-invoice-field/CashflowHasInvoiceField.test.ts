import { describe, expect, it } from "vitest";
import {
  CashflowHasInvoiceOption,
  fromHasInvoiceOption,
  toHasInvoiceOption,
} from "./CashflowHasInvoiceField";

describe("CashflowHasInvoiceField", () => {
  it("đổi qua lại giữa boolean và lựa chọn, giữ trạng thái chưa xác định", () => {
    expect(toHasInvoiceOption(true)).toBe(CashflowHasInvoiceOption.YES);
    expect(toHasInvoiceOption(false)).toBe(CashflowHasInvoiceOption.NO);
    expect(toHasInvoiceOption(null)).toBeNull();
    expect(toHasInvoiceOption(undefined)).toBeNull();
    expect(fromHasInvoiceOption("YES")).toBe(true);
    expect(fromHasInvoiceOption("NO")).toBe(false);
    expect(fromHasInvoiceOption(null)).toBeNull();
  });
});
