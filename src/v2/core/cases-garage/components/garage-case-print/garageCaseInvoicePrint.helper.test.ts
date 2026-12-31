import { describe, expect, it } from "vitest";
import type { GarageCaseInvoiceLine } from "../../cases";
import { buildGarageInvoiceQuotePrint } from "./garageCaseInvoicePrint.helper";
import { printCase } from "./mocks/garageCasePrint.fixture";

const line = (
  patch: Partial<GarageCaseInvoiceLine>,
): GarageCaseInvoiceLine => ({
  id: "x",
  lineNumber: 1,
  description: null,
  productCode: null,
  productName: null,
  productTypeCode: "PT",
  unitName: null,
  quantity: 1,
  unitPrice: 0,
  lineDiscountAmount: null,
  taxRate: null,
  amountBeforeTax: 0,
  amountWithTax: 0,
  sourceLineId: null,
  ...patch,
});

describe("buildGarageInvoiceQuotePrint", () => {
  const lines = [
    line({
      id: "p1",
      lineNumber: 2,
      productCode: "PT01",
      productName: "Lọc gió",
      quantity: 2,
      unitPrice: 100_000,
      lineDiscountAmount: 20_000,
      taxRate: 10,
      amountBeforeTax: 180_000,
      amountWithTax: 198_000,
    }),
    line({
      id: "s1",
      lineNumber: 1,
      productTypeCode: "DV",
      description: "Công thay lọc",
      quantity: null,
      unitPrice: 50_000,
      taxRate: 8,
      amountBeforeTax: 50_000,
      amountWithTax: 54_000,
    }),
  ];

  it("nhóm DV vào Nhân công - Dịch vụ, còn lại phụ tùng; tên thiếu thì lấy diễn giải", () => {
    const model = buildGarageInvoiceQuotePrint(printCase(), lines);
    expect(model.services.rows).toHaveLength(1);
    expect(model.services.rows[0]).toMatchObject({
      key: "s1",
      stt: 1,
      name: "Công thay lọc",
      amount: 50_000,
      afterDiscount: 50_000,
    });
    expect(model.parts.rows[0]).toMatchObject({
      code: "PT01",
      amount: 200_000,
      discountRate: 10,
      afterDiscount: 180_000,
      taxRate: 10,
    });
    expect(model.parts.amount).toBe(200_000);
  });

  it("tổng in: tạm tính, chiết khấu, VAT = tổng − (tạm tính − CK); đã thu và còn lại theo phiếu", () => {
    const record = {
      ...printCase(),
      totalAmountWithTax: 252_000,
      paidAmount: 100_000,
    };
    const { totals } = buildGarageInvoiceQuotePrint(record, lines);
    expect(totals).toEqual({
      subtotal: 250_000,
      discount: 20_000,
      internalPaid: 0,
      vat: 22_000,
      total: 252_000,
      paid: 100_000,
      remaining: 152_000,
      over: 0,
    });
  });
});
