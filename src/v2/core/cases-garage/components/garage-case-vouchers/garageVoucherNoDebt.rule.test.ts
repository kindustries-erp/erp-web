import { describe, expect, it } from "vitest";
import {
  garageVoucherNoDebtHintKey,
  garageVoucherNoDebtReason,
} from "./garageVoucherNoDebt.rule";

describe("garageVoucherNoDebtReason", () => {
  it.each([
    ["INTAKE", "notCompleted"],
    ["QUOTED", "notCompleted"],
    ["IN_PROGRESS", "notCompleted"],
    ["COMPLETED", "completed"],
    ["CANCELLED", "cancelled"],
    ["LẠ", "unknown"],
    [null, "unknown"],
    [undefined, "unknown"],
  ])("trạng thái %s: %s", (status, reason) => {
    expect(garageVoucherNoDebtReason(status)).toBe(reason);
  });

  it("câu giải thích tách theo thu, chi", () => {
    expect(garageVoucherNoDebtHintKey("PAYMENT", "QUOTED")).toBe(
      "noDebt.PAYMENT.notCompleted",
    );
  });
});
