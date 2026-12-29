import { describe, expect, it } from "vitest";
import { emptyGoodsReceiptForm } from "./goodsReceipt";
import {
  compareReceiptWithOrder,
  isReceiptSupplierMissing,
} from "./goodsReceiptOrderAmounts";

const form = (over: object) => ({ ...emptyGoodsReceiptForm(), ...over });

describe("compareReceiptWithOrder", () => {
  it("nhận đủ một lần thì không cần dòng so sánh", () => {
    expect(
      compareReceiptWithOrder(
        form({ orderGoodsAmount: 500000, totalAmount: "500000" }),
      ),
    ).toBeNull();
  });

  it("nhận nhiều đợt: trừ cả các phiếu đã nhận trước", () => {
    expect(
      compareReceiptWithOrder(
        form({
          orderGoodsAmount: 500000,
          orderReceivedAmount: 100000,
          totalAmount: "300000",
        }),
      ),
    ).toEqual({
      ordered: 500000,
      receivedElsewhere: 100000,
      receipt: 300000,
      remaining: 100000,
    });
  });

  it("phiếu đã nhập kho: số đã nhận của đơn gồm cả phiếu này, không trừ hai lần", () => {
    expect(
      compareReceiptWithOrder(
        form({
          status: "POSTED",
          orderGoodsAmount: 500000,
          orderReceivedAmount: 400000,
          totalAmount: "300000",
        }),
      ),
    ).toMatchObject({ receivedElsewhere: 100000, remaining: 100000 });
  });

  it("phiếu không có đơn hoặc đã hủy thì không so", () => {
    expect(compareReceiptWithOrder(form({ totalAmount: "1" }))).toBeNull();
    expect(
      compareReceiptWithOrder(
        form({ status: "CANCELLED", orderGoodsAmount: 5, totalAmount: "1" }),
      ),
    ).toBeNull();
  });
});

describe("isReceiptSupplierMissing", () => {
  it("chỉ thiếu khi phiếu nháp có đơn mà chưa chọn nhà cung cấp", () => {
    const base = { sourceOrderId: "po", supplierName: "Minh A" };
    expect(isReceiptSupplierMissing(form(base))).toBe(true);
    expect(isReceiptSupplierMissing(form({ ...base, supplierId: "s" }))).toBe(
      false,
    );
    expect(
      isReceiptSupplierMissing(form({ ...base, supplierFromOrder: true })),
    ).toBe(false);
    expect(isReceiptSupplierMissing(form({ ...base, status: "POSTED" }))).toBe(
      false,
    );
    expect(isReceiptSupplierMissing(form({}))).toBe(false);
  });
});
