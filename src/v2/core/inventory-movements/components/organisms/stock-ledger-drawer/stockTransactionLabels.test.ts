import { describe, expect, it } from "vitest";
import {
  isBucketMoveDocument,
  stockTransactionLabel,
} from "./stockTransactionLabels";

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("stockTransactionLabel", () => {
  it("chuyển ngăn hóa đơn gọi theo việc kế toán đã làm, không gọi là điều chỉnh", () => {
    expect(
      stockTransactionLabel(t, "ADJUSTMENT", "GARAGE_RECEIPT_NO_INVOICE"),
    ).toBe("Chốt không có hóa đơn");
    expect(
      stockTransactionLabel(t, "ADJUSTMENT", "GARAGE_INVOICE_OFFSET"),
    ).toBe("Bù hóa đơn thay thế");
    expect(
      stockTransactionLabel(t, "ADJUSTMENT", "GARAGE_STOCK_ADJUSTMENT"),
    ).toBe("Điều chỉnh");
    expect(
      stockTransactionLabel(
        t,
        "ADJUSTMENT_CANCEL",
        "GARAGE_RECEIPT_NO_INVOICE",
      ),
    ).toBe("Hủy điều chỉnh");
  });

  it("chỉ chứng từ chuyển ngăn là không có phiếu để mở", () => {
    expect(isBucketMoveDocument("GARAGE_RECEIPT_NO_INVOICE")).toBe(true);
    expect(isBucketMoveDocument("GARAGE_STOCK_ISSUE")).toBe(false);
    expect(isBucketMoveDocument(undefined)).toBe(false);
  });
});
