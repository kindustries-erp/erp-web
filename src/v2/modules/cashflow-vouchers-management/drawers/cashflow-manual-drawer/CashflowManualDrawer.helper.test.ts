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

  it("mục đích phải đúng chiều thu/chi", () => {
    expect(
      validateCashflowManualForm({
        ...valid(),
        direction: "IN",
        purpose: "SALARY",
      }),
    ).toBe("purpose");
    expect(
      validateCashflowManualForm({
        ...valid(),
        direction: "OUT",
        purpose: "RENT",
      }),
    ).toBeNull();
  });
});

describe("patchCashflowManualForm", () => {
  it("đổi chiều mà mục đích không còn dùng được thì bỏ mục đích", () => {
    const form = { ...valid(), direction: "OUT" as const, purpose: "RENT" };
    expect(
      patchCashflowManualForm(form, { direction: "IN" }).purpose,
    ).toBeNull();
    expect(patchCashflowManualForm(form, { purpose: "LOAN" }).purpose).toBe(
      "LOAN",
    );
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

describe("tài khoản nhận của tiền ra", () => {
  const receiver = {
    correspondentBank: "VCB",
    correspondentAccount: "0011001234",
  };
  it("chỉ gửi khi là tiền ra của ngân hàng", () => {
    const form = { ...valid(), ...receiver };
    expect(
      toCashflowManualPayload({ ...form, direction: "OUT" }, "BANK"),
    ).toMatchObject(receiver);
    for (const payload of [
      toCashflowManualPayload(form, "BANK"),
      toCashflowManualPayload({ ...form, direction: "OUT" }, "CASH"),
    ])
      expect(payload).not.toHaveProperty("correspondentAccount");
  });

  it("số tài khoản sai định dạng thì chặn lưu", () => {
    expect(
      validateCashflowManualForm({
        ...valid(),
        direction: "OUT",
        correspondentAccount: "00/1?",
      }),
    ).toBe("correspondentAccount");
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

  describe("hóa đơn và nhóm của giao dịch nhập tay", () => {
    it("chưa chọn thì không gửi; Chưa có HĐ gửi PENDING", () => {
      expect(
        toCashflowManualPayload(valid(), "CASH").invoiceStatus,
      ).toBeUndefined();
      expect(
        toCashflowManualPayload(
          { ...valid(), invoiceStatus: "PENDING" },
          "CASH",
        ).invoiceStatus,
      ).toBe("PENDING");
    });

    it("nhóm gửi kèm theo mục đích", () => {
      const payload = toCashflowManualPayload(
        { ...valid(), direction: "OUT", purpose: "DIVIDEND_PAID" },
        "BANK",
      );
      expect(payload.cashflowClassification).toBe("FINANCING");
      expect(
        toCashflowManualPayload(valid(), "BANK").cashflowClassification,
      ).toBeUndefined();
    });
  });
});
