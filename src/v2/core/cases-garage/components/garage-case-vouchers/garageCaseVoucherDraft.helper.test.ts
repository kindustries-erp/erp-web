import { describe, expect, it } from "vitest";
import {
  createGarageVoucherDraft,
  hasGarageVoucherErrors,
  localDateKey,
  switchGarageVoucherContent,
  switchGarageVoucherPayer,
  switchGarageVoucherType,
  toGarageVoucherPayload,
  validateGarageVoucherDraft,
} from "./garageCaseVoucherDraft.helper";

const context = {
  caseCode: "SC-202612-001",
  licensePlate: "30A-12345",
  customerName: " Anh Minh ",
  outstanding: 2_000_000,
};
const base = createGarageVoucherDraft(context, "RECEIPT", "2026-12-01");

describe("garageCaseVoucherDraft.helper", () => {
  it("phiếu thu mới: điền còn phải thu, khách, nội dung KH thanh toán, chuyển khoản", () => {
    expect(base).toEqual({
      voucherType: "RECEIPT",
      amount: 2_000_000,
      transDate: "2026-12-01",
      payerType: "KH",
      paymentMethod: "Chuyển khoản",
      partnerName: "Anh Minh",
      paymentContent: "1. KH thanh toán",
      note: "",
    });
    expect(localDateKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  it("phiếu chi hoặc không còn phải thu thì không điền số tiền, đối tượng", () => {
    const payment = createGarageVoucherDraft(context, "PAYMENT", "2026-12-01");
    expect(payment.amount).toBeNull();
    expect(payment.partnerName).toBe("");
    expect(payment.paymentContent).toBe("");
    expect(
      createGarageVoucherDraft({ caseCode: "SC-1", outstanding: 0 }).amount,
    ).toBeNull();
  });

  it("đổi loại: giá trị điền sẵn đổi theo, giá trị người dùng gõ giữ nguyên", () => {
    const toPayment = switchGarageVoucherType(base, "PAYMENT", context);
    expect(toPayment).toMatchObject({
      amount: null,
      partnerName: "",
      paymentContent: "",
    });
    expect(switchGarageVoucherType(toPayment, "RECEIPT", context)).toEqual(
      base,
    );
    const typed = { ...base, amount: 700, partnerName: "Gara B" };
    expect(switchGarageVoucherType(typed, "PAYMENT", context)).toMatchObject({
      amount: 700,
      partnerName: "Gara B",
    });
    expect(switchGarageVoucherType(base, "RECEIPT", context)).toBe(base);
  });

  it("đổi bên trả: nội dung chọn sẵn đổi theo, nội dung người dùng chọn giữ nguyên", () => {
    expect(switchGarageVoucherPayer(base, "BH")).toMatchObject({
      payerType: "BH",
      paymentContent: "3. BH thanh toán",
    });
    // Phiếu cũ lưu lệch bên trả vẫn theo bên trả vừa chọn.
    const skewed = { ...base, payerType: "BH" as const };
    expect(switchGarageVoucherPayer(skewed, "BH").paymentContent).toBe(
      "3. BH thanh toán",
    );
    const picked = { ...base, paymentContent: "2. Tất toán" };
    expect(switchGarageVoucherPayer(picked, "BH").paymentContent).toBe(
      "2. Tất toán",
    );
  });

  it.each([
    [{ amount: null }, { amount: "required" }],
    [{ amount: 0 }, { amount: "positive" }],
    [{ amount: 1e14 }, { amount: "tooLarge" }],
    [{ transDate: "" }, { transDate: "required" }],
    [{ partnerName: "x".repeat(256) }, { partnerName: "tooLong" }],
    [{ paymentContent: "" }, { paymentContent: "required" }],
    [{ paymentContent: "SC-1 30A-1" }, { paymentContent: "invalid" }],
    [{ paymentContent: "6. HH Xưởng" }, { paymentContent: "invalid" }],
    [{ note: "x".repeat(2001) }, { note: "tooLong" }],
    [{}, {}],
  ])("kiểm %j", (change, expected) => {
    const errors = validateGarageVoucherDraft({ ...base, ...change });
    expect(errors).toEqual(expected);
    expect(hasGarageVoucherErrors(errors)).toBe(
      Object.keys(expected).length > 0,
    );
  });

  it("payload: bỏ chuỗi rỗng, làm tròn 2 số lẻ; phiếu chi không gửi bên trả", () => {
    expect(
      toGarageVoucherPayload({ ...base, amount: 1000.456, note: " " }),
    ).toEqual({
      voucherType: "RECEIPT",
      amount: 1000.46,
      transDate: "2026-12-01",
      paymentMethod: "Chuyển khoản",
      payerType: "KH",
      partnerName: "Anh Minh",
      paymentContent: "1. KH thanh toán",
    });
    expect(
      toGarageVoucherPayload({ ...base, voucherType: "PAYMENT" }),
    ).not.toHaveProperty("payerType");
  });

  it("phiếu dự: gửi status EXPECTED; phiếu thường không gửi status", () => {
    expect(toGarageVoucherPayload({ ...base, expected: true })).toMatchObject({
      status: "EXPECTED",
    });
    expect(toGarageVoucherPayload(base)).not.toHaveProperty("status");
  });
});

describe("switchGarageVoucherContent", () => {
  it("phiếu thu chọn BH thanh toán thì bên trả là Bảo hiểm; KH thanh toán thì là Khách hàng", () => {
    const bh = switchGarageVoucherContent(base, "3. BH thanh toán");
    expect(bh.payerType).toBe("BH");
    expect(bh.paymentContent).toBe("3. BH thanh toán");
    const kh = switchGarageVoucherContent(bh, "1. KH thanh toán");
    expect(kh.payerType).toBe("KH");
  });

  it("nội dung khác (ví dụ Khác) giữ nguyên bên trả", () => {
    const next = switchGarageVoucherContent(base, "13. Khác");
    expect(next.payerType).toBe(base.payerType);
    expect(next.paymentContent).toBe("13. Khác");
  });

  it("phiếu chi không đổi bên trả", () => {
    const pay = switchGarageVoucherType(base, "PAYMENT", context);
    const next = switchGarageVoucherContent(pay, "3. BH thanh toán");
    expect(next.payerType).toBe(pay.payerType);
  });
});
