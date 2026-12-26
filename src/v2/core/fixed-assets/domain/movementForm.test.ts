import { describe, expect, it } from "vitest";
import {
  movementError,
  toMovementForm,
  toMovementPayload,
} from "./movementForm";

const asset = {
  branchId: "pq",
  holderName: "An",
  location: null,
  months: 10,
  originalCost: 1000,
  accumulated: 400,
  chargedMonths: 4,
};
const form = { ...toMovementForm(asset, "2027-03-01"), reason: "lý do" };

describe("movementForm", () => {
  it("điều chuyển phải đổi ít nhất một thứ", () => {
    expect(movementError("TRANSFER", form, asset)).toBe("transferSame");
    expect(
      movementError("TRANSFER", { ...form, toBranchId: "dt" }, asset),
    ).toBeNull();
    expect(
      movementError("TRANSFER", { ...form, holderName: "Bình" }, asset),
    ).toBeNull();
  });

  it("đổi giá trị: không thấp hơn phần đã trích, số tháng phải còn", () => {
    expect(movementError("ADJUST", form, asset)).toBe("adjustEmpty");
    expect(movementError("ADJUST", { ...form, delta: -601 }, asset)).toBe(
      "adjustTooLow",
    );
    expect(movementError("ADJUST", { ...form, delta: -600 }, asset)).toBeNull();
    expect(movementError("ADJUST", { ...form, months: 4 }, asset)).toBe(
      "adjustMonths",
    );
  });

  it("thanh lý chỉ gửi ngày và lý do", () => {
    expect(movementError("DISPOSAL", { ...form, reason: " " }, asset)).toBe(
      "reason",
    );
    expect(toMovementPayload("DISPOSAL", form)).toEqual({
      movementType: "DISPOSAL",
      movementDate: "2027-03-01",
      reason: "lý do",
    });
  });
});
