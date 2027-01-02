import { describe, expect, it } from "vitest";
import {
  buildGaragePrintPayments,
  garageInternalPaidAsPayment,
  garageWholePayment,
  hasGarageOverPayment,
  type GaragePrintPaymentInput,
} from "./garageCasePrintPayment.helper";

/** Cùng bộ ca với `repair-quote-payment.spec.ts` phía API. */
const insured: GaragePrintPaymentInput = {
  insured: true,
  due: { customer: 2_000_000, insurer: 2_160_000, total: 4_160_000 },
  paid: 2_260_000,
  payerCollection: {
    customer: {
      due: 2_000_000,
      paid: 2_260_000,
      outstanding: 0,
      overCollected: 260_000,
    },
    insurer: {
      due: 2_160_000,
      paid: 0,
      outstanding: 2_160_000,
      overCollected: 0,
    },
  },
};

describe("buildGaragePrintPayments", () => {
  it("thu quá tổng: còn lại 0, phần quá là thu dư", () => {
    expect(garageWholePayment(2_484_000, 2_505_600)).toEqual({
      paid: 2_505_600,
      remaining: 0,
      over: 21_600,
    });
  });

  it("xe thường: khách trả toàn bộ, bảo hiểm bằng 0", () => {
    const r = buildGaragePrintPayments({
      insured: false,
      due: { customer: 1_000, insurer: 0, total: 1_000 },
      paid: 400,
    });
    expect(r.customer).toEqual({ paid: 400, remaining: 600, over: 0 });
    expect(r.insurer).toEqual({ paid: 0, remaining: 0, over: 0 });
    expect(r.total).toEqual(r.customer);
  });

  it("xe bảo hiểm: dư của khách không che số bảo hiểm còn nợ", () => {
    expect(buildGaragePrintPayments(insured)).toEqual({
      customer: { paid: 2_260_000, remaining: 0, over: 260_000 },
      insurer: { paid: 0, remaining: 2_160_000, over: 0 },
      total: { paid: 2_260_000, remaining: 2_160_000, over: 260_000 },
    });
  });

  it("chưa thu đồng nào: từng bên còn nguyên số phải trả, không cần sổ", () => {
    const r = buildGaragePrintPayments({
      ...insured,
      paid: 0,
      payerCollection: null,
    });
    expect(r.customer?.remaining).toBe(2_000_000);
    expect(r.insurer?.remaining).toBe(2_160_000);
    expect(r.total).toEqual({ paid: 0, remaining: 4_160_000, over: 0 });
  });

  it.each([
    ["không có sổ", { payerCollection: null }],
    [
      "đang sửa nên số in khác sổ",
      { due: { customer: 2_100_000, insurer: 2_060_000, total: 4_160_000 } },
    ],
  ])("đã thu mà %s: chỉ có số cả phiếu", (_name, over) => {
    expect(buildGaragePrintPayments({ ...insured, ...over })).toEqual({
      customer: null,
      insurer: null,
      total: { paid: 2_260_000, remaining: 1_900_000, over: 0 },
    });
  });

  it("nội bộ thanh toán tính vào Tổng cộng và Đã TT, không đổi số còn lại", () => {
    expect(
      garageInternalPaidAsPayment({
        internalPaid: 100_000,
        total: 972_000,
        ...garageWholePayment(972_000, 500_000),
      }),
    ).toEqual({
      internalPaid: 0,
      total: 1_072_000,
      paid: 600_000,
      remaining: 472_000,
      over: 0,
    });
  });

  it("dư dưới nửa đồng coi như không dư", () => {
    expect(hasGarageOverPayment({ paid: 1, remaining: 0, over: 0.4 })).toBe(
      false,
    );
  });
});
