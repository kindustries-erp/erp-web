import { describe, expect, it } from "vitest";

import { purposeOptionsFor } from "./cashflowPurposeOptions";

const t = (key: string) => key.split(".").pop() ?? key;

describe("purposeOptionsFor", () => {
  it("dòng chi: không có mục đích chỉ dành cho thu, kèm mã B03", () => {
    const options = purposeOptionsFor("OUT", t);
    expect(options.map((o) => o.value)).not.toContain("CUSTOMER_PAYMENT");
    expect(options.find((o) => o.value === "INTEREST_EXPENSE")).toEqual({
      value: "INTEREST_EXPENSE",
      label: "INTEREST_EXPENSE",
      description: "b03Code 04",
    });
    expect(
      options.find((o) => o.value === "INTERNAL_TRANSFER")?.description,
    ).toBeUndefined();
  });

  it("dòng thu lấy mã chiều thu", () => {
    const loan = purposeOptionsFor("IN", t).find((o) => o.value === "LOAN");
    expect(loan?.description).toBe("b03Code 33");
  });

  it("chưa rõ chiều thì không gắn mã", () => {
    expect(purposeOptionsFor(null, t).every((o) => !o.description)).toBe(true);
  });
});
