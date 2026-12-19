import { describe, expect, it } from "vitest";
import { mockLine } from "../../components/organisms/invoice-items-section/InvoiceItemsSection.mock";
import {
  countComputedFields,
  invoiceLinesDifference,
  isCountedInvoice,
  isCountedTaxStatus,
  resolveInvoiceGross,
  toSignedLineAmounts,
} from "./invoiceAmount.rule";

describe("invoiceAmount.rule", () => {
  it("chỉ loại hóa đơn bị thay thế và bị hủy", () => {
    expect([1, 2, 3, "4", 5, 6, null].map(isCountedTaxStatus)).toEqual([
      true,
      true,
      true,
      false,
      true,
      false,
      true,
    ]);
    expect(isCountedInvoice({ isCounted: false, taxInvoiceStatus: 1 })).toBe(
      false,
    );
  });

  it("Tiền hàng − Chiết khấu luôn bằng Tiền trước thuế, kể cả hóa đơn giảm", () => {
    for (const row of [
      { preVat: 10_000_000, discountAmount: 2_000_000 },
      { preVat: -876_833, discountAmount: -100_000 },
      { preVat: 500, discountAmount: 0 },
    ]) {
      expect(resolveInvoiceGross(row) - row.discountAmount).toBe(row.preVat);
    }
  });

  it("dòng chiết khấu lưu số dương vẫn thành số âm", () => {
    const line = mockLine({
      lineKind: "DISCOUNT",
      preVatAmount: 100,
      vatAmount: 8,
      totalAmount: 108,
    });
    expect(toSignedLineAmounts(line)).toEqual({
      preVatAmount: -100,
      vatAmount: -8,
      totalAmount: -108,
    });
  });

  it("bỏ qua lệch làm tròn, báo lệch thật", () => {
    const items = [mockLine({ totalAmount: 1_483_999 })];
    expect(invoiceLinesDifference(items, 1_484_000)).toBe(0);
    expect(invoiceLinesDifference(items, 1_283_999)).toBe(200_000);
    expect(invoiceLinesDifference([], 500)).toBe(0);
  });

  it("đếm số ô tự tính", () => {
    expect(
      countComputedFields([
        mockLine({ computedFields: ["vatAmount", "totalAmount"] }),
        mockLine(),
      ]),
    ).toBe(2);
  });
});
