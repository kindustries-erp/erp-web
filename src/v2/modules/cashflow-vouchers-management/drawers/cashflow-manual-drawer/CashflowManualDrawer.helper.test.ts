import { describe, expect, it } from "vitest";
import {
  emptyCashflowManualForm,
  isCashflowManualFormDirty,
  patchCashflowManualForm,
  toCashflowManualPayload,
  validateCashflowManualForm,
} from "./CashflowManualDrawer.helper";

const valid = () => ({
  ...emptyCashflowManualForm("2026-12-10T10:30", "acc1"),
  amount: 5000,
});

describe("validateCashflowManualForm", () => {
  it("báo lần lượt tài khoản, thời điểm, số tiền", () => {
    expect(validateCashflowManualForm(emptyCashflowManualForm())).toBe(
      "accountId",
    );
    expect(validateCashflowManualForm(emptyCashflowManualForm("", "a"))).toBe(
      "transactedAt",
    );
    expect(
      validateCashflowManualForm(
        emptyCashflowManualForm("2026-12-10T10:30", "a"),
      ),
    ).toBe("amount");
    expect(validateCashflowManualForm({ ...valid(), amount: 0 })).toBe(
      "amount",
    );
    expect(validateCashflowManualForm(valid())).toBeNull();
  });

  it("phân loại và mục đích phải đi cặp", () => {
    expect(
      validateCashflowManualForm({ ...valid(), classification: "OPERATING" }),
    ).toBe("classification");
    expect(
      validateCashflowManualForm({
        ...valid(),
        classification: "OPERATING",
        purpose: "RENT",
      }),
    ).toBeNull();
  });
});

describe("patchCashflowManualForm", () => {
  it("bỏ mục đích khi phân loại mới không chứa nó", () => {
    const form = { ...valid(), classification: "OPERATING", purpose: "RENT" };
    expect(
      patchCashflowManualForm(form, { classification: "INVESTING" }).purpose,
    ).toBeNull();
  });
});

describe("toCashflowManualPayload", () => {
  it("BANK gửi bankAccountId, giờ VN đổi sang UTC, bỏ trường rỗng", () => {
    const payload = toCashflowManualPayload(
      { ...valid(), direction: "OUT", description: "  phí  " },
      "BANK",
    );
    expect(payload).toMatchObject({
      sourceType: "BANK",
      bankAccountId: "acc1",
      transactedAt: "2026-12-10T03:30:00.000Z",
      direction: "OUT",
      amount: 5000,
      description: "phí",
    });
    expect(payload.cashBookId).toBeUndefined();
    expect(payload.note).toBeUndefined();
    expect(payload.branchIds).toBeUndefined();
  });

  it("CASH gửi cashBookId và mã đối tác danh mục", () => {
    const payload = toCashflowManualPayload(
      { ...valid(), partner: "master:p1", branchIds: ["b1"] },
      "CASH",
    );
    expect(payload.cashBookId).toBe("acc1");
    expect(payload.bankAccountId).toBeUndefined();
    expect(payload.partnerId).toBe("p1");
    expect(payload.branchIds).toEqual(["b1"]);
  });
});

describe("isCashflowManualFormDirty", () => {
  it("so với bản đầu", () => {
    const initial = valid();
    expect(isCashflowManualFormDirty(initial, initial)).toBe(false);
    expect(isCashflowManualFormDirty({ ...initial, note: "x" }, initial)).toBe(
      true,
    );
  });

  describe("cờ hóa đơn của giao dịch nhập tay", () => {
    it("chưa chọn thì không gửi, chọn Không hóa đơn thì gửi false", () => {
      expect(
        toCashflowManualPayload(valid(), "CASH").hasInvoice,
      ).toBeUndefined();
      expect(
        toCashflowManualPayload({ ...valid(), hasInvoice: false }, "CASH")
          .hasInvoice,
      ).toBe(false);
    });
  });
});
