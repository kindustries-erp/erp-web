import { describe, expect, it } from "vitest";
import {
  applyPaidAdjustment,
  getCaseGeneralCommission,
  getCasePayableAmount,
  getCaseRemainingPayable,
  readPayableAdjustment,
  resolveGeneralCommissionAdjustment,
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

describe("resolveGeneralCommissionAdjustment", () => {
  // Ca GR-PDV2610-0004: chi phí 59.302.000 gồm HH chung 9.302.000, phải trả của API 50.000.000.
  const summary = { targetCost: 59302000, payableCost: 50000000 };

  it("dữ liệu chi tiết không có chiPhi: vẫn trừ HH chung theo phải trả của API", () => {
    const detail = { kgaraCommissions: { general: 9302000 } };
    expect(resolveGeneralCommissionAdjustment(59302000, summary, detail)).toBe(
      9302000,
    );
  });

  it("tổng chi phí đang hiện chưa gồm HH chung: không trừ thêm", () => {
    expect(resolveGeneralCommissionAdjustment(50000000, summary, {})).toBe(0);
  });

  it("chưa có tóm tắt: theo dòng (có chiPhi mới trừ)", () => {
    const row = { chiPhi: 59302000, kgaraCommissions: { general: 9302000 } };
    expect(resolveGeneralCommissionAdjustment(59302000, undefined, row)).toBe(
      9302000,
    );
    expect(
      resolveGeneralCommissionAdjustment(59302000, undefined, {
        kgaraCommissions: { general: 9302000 },
      }),
    ).toBe(0);
  });
});
