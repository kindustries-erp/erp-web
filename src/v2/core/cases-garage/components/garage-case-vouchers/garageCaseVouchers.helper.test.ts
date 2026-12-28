import { describe, expect, it } from "vitest";
import {
  garageVoucherStatusBadge,
  isKnownGarageVoucherStatus,
  sortGarageCaseVouchers,
  summarizeGarageCaseVouchers,
} from "./garageCaseVouchers.helper";
import { garageCaseVoucher as v } from "./mocks/garageCaseVouchers.fixture";

describe("garageCaseVouchers.helper", () => {
  it("cộng theo loại: PAID là đã thu chi, còn lại là chờ; bỏ phiếu hủy", () => {
    expect(
      summarizeGarageCaseVouchers([
        v({ amount: 100 }),
        v({ amount: 50, status: "PENDING" }),
        v({ amount: 30, voucherType: "PAYMENT" }),
        v({ amount: 20, voucherType: "PAYMENT", status: "EXPECTED" }),
        v({ amount: 999, status: "CANCELLED" }),
      ]),
    ).toEqual({
      receiptPaid: 100,
      paymentPaid: 30,
      receiptPending: 50,
      paymentPending: 20,
      receiptOther: 0,
      paymentOther: 0,
    });
  });

  it("phiếu chia nhiều phiếu dịch vụ: chỉ tính phần của phiếu này, phần Khác để riêng", () => {
    const caseShare = { amount: 60, otherAmount: 15, otherNote: "Gửi xe" };
    expect(
      summarizeGarageCaseVouchers([
        v({ amount: 500, caseShare }),
        v({ amount: 500, caseShare, status: "PENDING" }),
        v({
          amount: 500,
          voucherType: "PAYMENT",
          caseShare: { ...caseShare, amount: 0 },
        }),
      ]),
    ).toEqual({
      receiptPaid: 60,
      paymentPaid: 0,
      receiptPending: 75,
      paymentPending: 0,
      receiptOther: 15,
      paymentOther: 15,
    });
  });

  it("sắp mới nhất lên đầu, cùng ngày theo mã giảm dần", () => {
    const sorted = sortGarageCaseVouchers([
      v({ id: "a", transDate: "2026-11-01", voucherCode: "PT-1" }),
      v({ id: "b", transDate: "2026-12-01", voucherCode: "PT-2" }),
      v({ id: "c", transDate: "2026-12-01", voucherCode: "PT-3" }),
    ]);
    expect(sorted.map((row) => row.id)).toEqual(["c", "b", "a"]);
  });

  it("màu trạng thái; mã lạ dùng viền", () => {
    expect(garageVoucherStatusBadge("PAID")).toBe("success");
    expect(garageVoucherStatusBadge("CANCELLED")).toBe("destructive");
    expect(garageVoucherStatusBadge("X")).toBe("outline");
    expect(isKnownGarageVoucherStatus("APPROVED")).toBe(true);
    expect(isKnownGarageVoucherStatus("X")).toBe(false);
  });
});
