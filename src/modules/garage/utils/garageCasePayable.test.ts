import { describe, expect, it } from "vitest";
import {
  applyPaidAdjustment,
  getCaseGeneralCommission,
  getCasePayableAmount,
  getCaseRemainingPayable,
  readPayableAdjustment,
} from "./garageCasePayable";

const withGeneral = {
  chiPhi: 59302000,
  tienDaChi: 20000000,
  kgaraCommissions: { general: 9302000 },
};

describe("garageCasePayable", () => {
  it("phải trả và còn phải trả không gồm HH chung", () => {
    expect(getCasePayableAmount(withGeneral)).toBe(50000000);
    expect(getCaseRemainingPayable(withGeneral)).toBe(30000000);
  });

  it("phiếu không có HH chung giữ nguyên chi phí; trả dư thì còn lại bằng 0", () => {
    expect(getCaseRemainingPayable({ chiPhi: 100, tienDaChi: 40 })).toBe(60);
    expect(getCaseRemainingPayable({ chiPhi: 100, tienDaChi: 140 })).toBe(0);
  });

  it("chưa ghi nhận chi phí thì không trừ HH chung khỏi số dự phòng", () => {
    const item = { chiPhi: null, kgaraCommissions: { general: 50 } };
    expect(getCaseGeneralCommission(item)).toBe(0);
    expect(getCasePayableAmount(item, 300)).toBe(300);
    expect(getCasePayableAmount({ rawData: { ChiPhi: 200 } })).toBe(200);
  });

  it("đọc điều chỉnh từ tóm tắt tài chính và cộng vào số đã chi", () => {
    const adjustment = readPayableAdjustment({
      targetCost: 59302000,
      payableCost: 50000000,
      breakdown: { payments: { commissionPaid: 3000, supplierExcess: 1000 } },
    });

    expect(adjustment).toEqual({
      generalCommission: 9302000,
      commissionPaid: 3000,
      supplierExcess: 1000,
    });
    expect(applyPaidAdjustment(5000, adjustment)).toBe(7000);
    expect(applyPaidAdjustment(500, { supplierExcess: 900 })).toBe(0);
  });

  it("API bản cũ chưa trả payableCost: không đoán HH chung", () => {
    expect(readPayableAdjustment({ targetCost: 100 })).toEqual({
      generalCommission: 0,
      commissionPaid: 0,
      supplierExcess: 0,
    });
  });
});
